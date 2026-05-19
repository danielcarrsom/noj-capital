"use client";

import { useLanguage } from "@/lib/language-context";

export function FinprepPageHeader() {
  const { t } = useLanguage();
  return (
    <>
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">{t("finprep.kicker")}</p>
      <h1 className="font-display mt-4 text-display-lg text-ink">{t("finprep.title")}</h1>
      <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-ink-body">{t("finprep.subtitle")}</p>
    </>
  );
}
