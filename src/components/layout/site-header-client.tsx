"use client";

import Link from "next/link";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { LogoutButton } from "@/components/auth/logout-button";
import { useLanguage } from "@/lib/language-context";

const NAV = [
  { href: "/finprep", labelKey: "nav.finprep" },
  { href: "/pricing", labelKey: "nav.pricing" },
  { href: "/about", labelKey: "nav.about" },
  { href: "/contact", labelKey: "nav.contact" }
] as const;

function initialsFromEmail(email: string | undefined): string {
  if (!email) return "NC";
  const local = email.split("@")[0] ?? email;
  const parts = local.replace(/[^a-zA-Z0-9]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  return local.slice(0, 2).toUpperCase() || "NC";
}

export function SiteHeaderClient({
  user,
  dashHref
}: {
  user: { email?: string | null } | null;
  dashHref: string | null;
}) {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/90 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-content items-center justify-between px-6 md:h-16">
        <Link href="/" className="font-display text-[17px] text-ink no-underline hover:text-ink-primary">
          NOJ Capital
        </Link>

        <nav className="hidden items-center gap-10 text-[14px] font-semibold md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-ink-body no-underline hover:text-ink-primary">
              {t(item.labelKey)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>

          {user && dashHref ? (
            <>
              <Link
                href={dashHref}
                className="hidden text-[14px] font-semibold text-ink-body no-underline hover:text-ink-primary sm:inline"
              >
                {t("nav.dashboard")}
              </Link>
              <LogoutButton />
              <Link
                href={dashHref}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline-strong bg-surface-card text-[12px] font-bold text-ink no-underline hover:border-ink-primary"
                aria-label={t("nav.openDashboard")}
              >
                {initialsFromEmail(user.email ?? undefined)}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/auth/sign-in"
                className="hidden text-[14px] font-semibold text-ink-body no-underline hover:text-ink-primary sm:inline"
              >
                {t("nav.login")}
              </Link>
              <Link href="/auth/sign-up" className="ds-btn-primary px-5 text-[14px]">
                {t("nav.startFree")}
              </Link>
            </>
          )}

          <details className="relative md:hidden">
            <summary className="flex h-10 cursor-pointer list-none items-center rounded-full border border-hairline-strong px-4 text-[13px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {t("nav.menu")}
            </summary>
            <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-hairline bg-surface-card p-2 shadow-lift">
              <div className="mb-2 flex justify-end px-2 py-1">
                <LanguageSwitcher />
              </div>
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-body no-underline hover:bg-surface-strong hover:text-ink-primary"
                >
                  {t(item.labelKey)}
                </Link>
              ))}
              {user && dashHref ? (
                <>
                  <Link
                    href={dashHref}
                    className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-body no-underline hover:bg-surface-strong hover:text-ink-primary"
                  >
                    {t("nav.dashboard")}
                  </Link>
                  <LogoutButton variant="menu-item" />
                </>
              ) : (
                <>
                  <Link
                    href="/auth/sign-in"
                    className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-body no-underline hover:bg-surface-strong hover:text-ink-primary"
                  >
                    {t("nav.login")}
                  </Link>
                  <Link
                    href="/auth/sign-up"
                    className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-primary no-underline hover:bg-surface-strong"
                  >
                    {t("nav.startFree")}
                  </Link>
                </>
              )}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
