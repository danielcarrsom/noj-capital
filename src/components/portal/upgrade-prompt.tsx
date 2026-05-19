"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/language-context";

export function UpgradePrompt({ title, body }: { title: string; body: string }) {
  const { t } = useLanguage();
  return (
    <div className="rounded-2xl border border-hairline bg-surface-card p-8 shadow-card">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">{t("founderPackage.upgradeLabel")}</p>
      <h3 className="font-display mt-3 text-xl font-light tracking-tight text-ink">{title}</h3>
      <p className="mt-2 text-sm tracking-[0.01em] text-ink-body">{body}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/pricing" className="ds-btn-primary px-5">
          {t("founderPackage.viewPlans")}
        </Link>
      </div>
    </div>
  );
}
