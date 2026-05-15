import type { DocumentStatus } from "@/lib/types";

/** Minimum document set before submit for verification. */
export const requiredDocumentTypes = [
  "incorporation_documents",
  "roc_certificate",
  "financial_statements",
  "cap_table",
  "bank_statements",
  "business_plan",
  "tax_returns",
  "legal_contracts",
  "governance_documents",
  "pitch_deck"
] as const;

export type RequiredDocumentType = (typeof requiredDocumentTypes)[number];

export const optionalDocumentTypes = [
  "product_roadmap",
  "customer_references",
  "media_kit",
  "prior_investor_updates"
] as const;

export type OptionalDocumentType = (typeof optionalDocumentTypes)[number];

export type FounderDocumentSlug = RequiredDocumentType | OptionalDocumentType;

export type FounderDocumentCategoryKind = "legal" | "financial" | "strategy" | "governance";

export type FounderDocDef = {
  slug: FounderDocumentSlug;
  label: string;
  optional?: boolean;
};

export type FounderDocumentCategoryGroup = {
  kind: FounderDocumentCategoryKind;
  heading: string;
  description: string;
  documents: FounderDocDef[];
};

const req = (
  slug: RequiredDocumentType,
  label: string,
  overrides: Partial<Omit<FounderDocDef, "slug">> = {}
): FounderDocDef => ({ slug, label, optional: false, ...overrides });

const opt = (
  slug: OptionalDocumentType,
  label: string,
  overrides: Partial<Omit<FounderDocDef, "slug">> = {}
): FounderDocDef => ({ slug, label, optional: true, ...overrides });

/** Groupings for Documentation tab UX. */
export const founderDocumentCategoryGroups: FounderDocumentCategoryGroup[] = [
  {
    kind: "legal",
    heading: "Corporate & legal",
    description: "Incorporation, registry, contracts, regulatory footprint.",
    documents: [
      req("incorporation_documents", "Incorporation & formation"),
      req("roc_certificate", "ROC / registrar certificate"),
      req("legal_contracts", "Material contracts")
    ]
  },
  {
    kind: "financial",
    heading: "Financial & tax",
    description: "Performance, treasury, capitalization, filings.",
    documents: [
      req("financial_statements", "Financial statements (management or audited)"),
      req("bank_statements", "Bank statements (recent months)"),
      req("tax_returns", "Corporate tax filings"),
      req("cap_table", "Capitalization table"),
      req("pitch_deck", "Pitch deck (latest)"),
      opt("prior_investor_updates", "Prior investor letters / updates"),
      opt("customer_references", "Customer testimonials / logos")
    ]
  },
  {
    kind: "strategy",
    heading: "Strategy & traction",
    description: "Explain the business, roadmap, and go-to-market evidence.",
    documents: [
      req("business_plan", "Business plan or narrative memo"),
      opt("product_roadmap", "Product roadmap (optional)"),
      opt("media_kit", "Press / media kit (optional)")
    ]
  },
  {
    kind: "governance",
    heading: "Governance",
    description: "Board, shareholders, approvals.",
    documents: [req("governance_documents", "Board minutes · shareholder agreements")]
  }
];

export function slugToLabel(slug: string): string {
  for (const g of founderDocumentCategoryGroups) {
    const d = g.documents.find((x) => x.slug === slug);
    if (d) return d.label;
  }
  return slug.replaceAll("_", " ");
}

/** Badge styles for document workflow states. */
export function documentStatusBadgeClass(status: DocumentStatus): string {
  switch (status) {
    case "verified":
      return "border-semantic-success/40 bg-semantic-success/10 text-semantic-success";
    case "under_review":
      return "border-amber-400/40 bg-amber-400/10 text-amber-200";
    case "action_required":
      return "border-red-400/40 bg-red-400/10 text-red-200";
    default:
      return "border-hairline-strong bg-canvas-soft text-ink-muted";
  }
}
