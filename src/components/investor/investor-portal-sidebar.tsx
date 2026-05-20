"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock } from "lucide-react";
import { clsx } from "clsx";
import { LogoutButton } from "@/components/auth/logout-button";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { INVESTOR_NAV_ITEMS, isInvestorNavLocked } from "@/lib/investor-portal-nav";
import { useLanguage } from "@/lib/language-context";

export function InvestorPortalSidebar({ isPro }: { isPro: boolean }) {
  const { t } = useLanguage();
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col border-b border-[rgba(244,244,246,0.08)] bg-[#0f0f11] px-6 py-6 md:h-screen md:w-60 md:border-b-0 md:border-r md:px-4 md:py-8">
      <div className="flex items-center justify-between gap-2">
        <Link href="/" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          {t("portal.brand")}
        </Link>
        <div className="md:hidden">
          <LanguageSwitcher />
        </div>
      </div>
      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
        {t("portal.sidebar.investorTitle")}
      </p>
      <nav className="mt-4 flex flex-row flex-wrap gap-1 md:mt-6 md:flex-col">
        {INVESTOR_NAV_ITEMS.map((item) => {
          const locked = isInvestorNavLocked(item.href, isPro);
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={locked ? "/pricing" : item.href}
              className={clsx(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition",
                active && !locked
                  ? "bg-[rgba(244,244,246,0.08)] text-ink-primary"
                  : "text-ink-body hover:bg-[rgba(244,244,246,0.05)] hover:text-ink-primary",
                locked && "opacity-70"
              )}
            >
              <span className="flex-1">{t(item.labelKey)}</span>
              {locked ? <Lock className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden /> : null}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto hidden flex-col gap-3 pt-8 md:flex">
        <LanguageSwitcher />
        <Link href="/pricing" className="text-[13px] text-ink-muted hover:text-ink-primary">
          {t("portal.sidebar.plansBilling")}
        </Link>
        <Link href="/terms" className="text-xs text-ink-muted hover:text-ink-primary">
          {t("portal.sidebar.terms")}
        </Link>
        <LogoutButton className="text-left text-[13px] font-medium text-ink-muted hover:text-semantic-error" />
      </div>
      <div className="mt-6 flex flex-col gap-3 border-t border-[rgba(244,244,246,0.08)] pt-6 md:hidden">
        <Link href="/pricing" className="text-[13px] text-ink-muted hover:text-ink-primary">
          {t("portal.sidebar.plansBilling")}
        </Link>
        <Link href="/terms" className="text-xs text-ink-muted hover:text-ink-primary">
          {t("portal.sidebar.terms")}
        </Link>
        <LogoutButton className="text-left text-[13px] font-medium text-ink-muted hover:text-semantic-error" />
      </div>
    </aside>
  );
}
