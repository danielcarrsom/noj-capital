import { DocumentStatus, FounderApplication } from "@/lib/types";

interface ScoreInput {
  requiredDocumentTypes: string[];
  uploadedDocumentTypes: string[];
  documentStatuses: DocumentStatus[];
  application: Partial<FounderApplication>;
}

interface ScoreResult {
  score: number;
  issues: string[];
  warnings: string[];
  verified: string[];
  nextSteps: string[];
}

const requiredApplicationFields: (keyof FounderApplication)[] = [
  "founderName",
  "email",
  "country",
  "companyName",
  "industry",
  "operationRegion",
  "yearFounded",
  "annualRevenue",
  "businessDescription",
  "currentStage",
  "capitalSeeking",
  "useOfFunds"
];

export function calculateReadinessScore(input: ScoreInput): ScoreResult {
  const issues: string[] = [];
  const warnings: string[] = [];
  const verified: string[] = [];
  const nextSteps: string[] = [];

  const uploadedSet = new Set(input.uploadedDocumentTypes);
  const missing = input.requiredDocumentTypes.filter((doc) => !uploadedSet.has(doc));
  const completeDocsPercent =
    (input.requiredDocumentTypes.length - missing.length) /
    input.requiredDocumentTypes.length;

  const verifiedCount = input.documentStatuses.filter((s) => s === "verified").length;
  const actionRequiredCount = input.documentStatuses.filter(
    (s) => s === "action_required"
  ).length;
  const reviewQuality =
    input.documentStatuses.length === 0
      ? 0
      : (verifiedCount - actionRequiredCount) / input.documentStatuses.length;

  const filledFields = requiredApplicationFields.filter((field) => {
    const value = input.application[field];
    if (typeof value === "number") return value >= 0;
    return Boolean(value);
  }).length;
  const applicationPercent = filledFields / requiredApplicationFields.length;

  let score = Math.round(
    completeDocsPercent * 45 + Math.max(0, reviewQuality) * 30 + applicationPercent * 25
  );

  if (missing.length > 0) {
    issues.push(`Missing required documents: ${missing.join(", ")}`);
    nextSteps.push("Upload all missing required documents.");
    score -= Math.min(20, missing.length * 3);
  } else {
    verified.push("All required checklist documents are uploaded.");
  }

  if (actionRequiredCount > 0) {
    issues.push(`${actionRequiredCount} document(s) marked as action required.`);
    nextSteps.push("Resolve flagged document issues and re-upload corrections.");
  }

  if (applicationPercent < 1) {
    warnings.push("Founder application has incomplete required fields.");
    nextSteps.push("Complete all company and funding fields in Founder Application.");
  } else {
    verified.push("Founder application is complete.");
  }

  if (score >= 80) {
    verified.push("Startup appears investor-ready for initial screening.");
  } else if (score >= 60) {
    warnings.push("Startup needs minor improvements before distribution.");
  } else {
    issues.push("Startup is not yet investor-ready for broad sharing.");
  }

  score = Math.max(1, Math.min(100, score));

  return { score, issues, warnings, verified, nextSteps };
}
