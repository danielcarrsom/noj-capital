"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/language-context";

export function InvestorStickyUpgradeBanner() {
  const { t } = useLanguage();
  return (
    <div className="sticky top-0 z-30 -mx-4 mb-6 border-b border-[rgba(244,244,246,0.08)] bg-[#060608]/95 px-4 py-3 backdrop-blur md:-mx-10 md:px-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-body">{t("portal.investor.stickyUpgrade")}</p>
        <Link href="/pricing" className="ds-btn-primary shrink-0 px-4 py-2 text-sm">
          {t("portal.investor.upgradeCta")}
        </Link>
      </div>
    </div>
  );
}
