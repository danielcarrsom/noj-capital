"use client";

import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { useLanguage } from "@/lib/language-context";

type Item = { href: string; labelKey: string };

export function PortalSidebar({ titleKey, items }: { titleKey: string; items: readonly Item[] }) {
  const { t } = useLanguage();

  return (
    <aside className="flex w-full flex-col border-b border-hairline bg-surface-card px-6 py-6 md:h-screen md:w-56 md:border-b-0 md:border-r md:border-hairline md:px-4 md:py-8">
      <div className="flex items-center justify-between gap-2">
        <Link href="/" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          {t("portal.brand")}
        </Link>
        <div className="md:hidden">
          <LanguageSwitcher />
        </div>
      </div>
      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{t(titleKey)}</p>
      <nav className="mt-4 flex flex-row flex-wrap gap-2 md:mt-6 md:flex-col md:gap-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-full px-3 py-2 text-[14px] font-medium text-ink-primary transition hover:bg-surface-strong"
          >
            {t(item.labelKey)}
          </Link>
        ))}
      </nav>
      <div className="mt-auto hidden flex-col gap-3 pt-8 md:flex">
        <div className="pb-2">
          <LanguageSwitcher />
        </div>
        <Link href="/pricing" className="text-[13px] text-ink-muted hover:text-ink-primary">
          {t("portal.sidebar.plansBilling")}
        </Link>
        <Link href="/terms" className="text-xs text-ink-muted hover:text-ink-primary">
          {t("portal.sidebar.terms")}
        </Link>
        <LogoutButton className="text-left text-[13px] font-medium text-ink-muted hover:text-semantic-error" />
      </div>
      <div className="mt-6 flex flex-col gap-3 border-t border-hairline pt-6 md:hidden">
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
