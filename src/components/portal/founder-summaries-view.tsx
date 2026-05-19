"use client";

import { useLanguage } from "@/lib/language-context";
import { FounderSummariesTable, type FounderSummaryRow } from "@/components/portal/founder-summaries-table";

export function FounderSummariesView({ packages }: { packages: FounderSummaryRow[] }) {
  const { t } = useLanguage();

  return (
    <div>
      <h1 className="font-display text-2xl tracking-tight text-ink">{t("founderSummaries.title")}</h1>
      <p className="mt-2 text-sm text-noj-dim">{t("founderSummaries.subtitle")}</p>
      <div className="mt-8">
        <FounderSummariesTable packages={packages} />
      </div>
    </div>
  );
}
