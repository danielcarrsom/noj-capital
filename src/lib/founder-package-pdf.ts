import { slugToLabel } from "@/lib/founder-constants";

export type PackagePdfDocument = {
  document_type: string;
  status: string;
};

export type PackagePdfPayload = {
  company_name?: string | null;
  founder_name?: string | null;
  industry?: string | null;
  region?: string | null;
  readiness_score?: number | null;
  noj_score_total?: number | null;
  documents?: PackagePdfDocument[];
  filename?: string;
};

export async function downloadFounderPackagePdf(payload: PackagePdfPayload): Promise<void> {
  const jsPDFModule = await import("jspdf");
  const jsPDF = jsPDFModule.default;
  const pdf = new jsPDF();
  let y = 16;
  pdf.setFontSize(14);
  pdf.text("NOJ Capital — Verification summary", 14, y);
  y += 10;
  pdf.setFontSize(10);
  const lines = [
    `Company: ${String(payload.company_name ?? "—")}`,
    `Founder: ${String(payload.founder_name ?? "—")}`,
    `Industry: ${String(payload.industry ?? "—")}`,
    `Region: ${String(payload.region ?? "—")}`,
    `Readiness snapshot: ${String(payload.readiness_score ?? "—")}`,
    payload.noj_score_total != null ? `NOJ Score (verified): ${payload.noj_score_total}` : null,
    `Generated: ${new Date().toISOString().slice(0, 10)}`
  ].filter(Boolean) as string[];
  for (const line of lines) {
    pdf.text(line, 14, y);
    y += 6;
  }
  y += 4;
  pdf.setFont("helvetica", "bold");
  pdf.text("Document snapshot", 14, y);
  pdf.setFont("helvetica", "normal");
  y += 6;
  const docs = payload.documents ?? [];
  for (const d of docs.slice(0, 40)) {
    pdf.text(`• ${slugToLabel(d.document_type)} — ${d.status}`, 14, y);
    y += 5;
    if (y > 280) {
      pdf.addPage();
      y = 16;
    }
  }

  pdf.save(payload.filename ?? "noj-verification-summary.pdf");
}

export async function fetchAndDownloadPackagePdf(packageId: string): Promise<void> {
  const [summaryRes, scoreRes] = await Promise.all([
    fetch(`/api/founder/packages/${packageId}/summary`),
    fetch(`/api/founder/packages/${packageId}/noj-score`)
  ]);
  const summaryJson = await summaryRes.json();
  if (!summaryRes.ok) {
    throw new Error(summaryJson.error ?? "Could not load package summary.");
  }
  const scoreJson = scoreRes.ok ? await scoreRes.json() : { data: null };
  const data = summaryJson.data as Record<string, unknown>;
  const docs = (data.documents as PackagePdfDocument[] | undefined) ?? [];

  await downloadFounderPackagePdf({
    company_name: data.company_name as string | undefined,
    founder_name: data.founder_name as string | undefined,
    industry: data.industry as string | undefined,
    region: data.region as string | undefined,
    readiness_score: data.readiness_score as number | undefined,
    noj_score_total: scoreJson.data?.total_score ?? null,
    documents: docs,
    filename: `noj-package-${packageId.slice(0, 8)}.pdf`
  });
}
