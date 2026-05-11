import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { dashboardPathForRole } from "@/lib/auth-redirect";
import { LogoutButton } from "@/components/auth/logout-button";

const nav = [
  { href: "/finprep", label: "FINPREP" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" }
];

function initialsFromEmail(email: string | undefined): string {
  if (!email) return "NC";
  const local = email.split("@")[0] ?? email;
  const parts = local.replace(/[^a-zA-Z0-9]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  return local.slice(0, 2).toUpperCase() || "NC";
}

/** Public shell — safe inside sync Server Components (no async boundary issues). */
export function SiteHeader() {
  return (
    <Suspense fallback={<SiteHeaderFallback />}>
      <SiteHeaderAuth />
    </Suspense>
  );
}

function SiteHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/90 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-content items-center justify-between px-6 md:h-16">
        <Link href="/" className="font-display text-[17px] text-ink no-underline hover:text-ink-primary">
          NOJ Capital
        </Link>
        <nav className="hidden items-center gap-10 text-[14px] font-semibold md:flex">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-ink-body no-underline hover:text-ink-primary">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/auth/sign-in"
            className="hidden text-[14px] font-semibold text-ink-body no-underline hover:text-ink-primary sm:inline"
          >
            Log in
          </Link>
          <Link href="/auth/sign-up" className="ds-btn-primary px-5 text-[14px]">
            Start free
          </Link>
          <details className="relative md:hidden">
            <summary className="flex h-10 cursor-pointer list-none items-center rounded-full border border-hairline-strong px-4 text-[13px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              Menu
            </summary>
            <div className="absolute right-0 top-12 z-50 w-52 rounded-xl border border-hairline bg-surface-card p-2 shadow-lift">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-body no-underline hover:bg-surface-strong hover:text-ink-primary"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/auth/sign-in"
                className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-body no-underline hover:bg-surface-strong hover:text-ink-primary"
              >
                Log in
              </Link>
              <Link
                href="/auth/sign-up"
                className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-primary no-underline hover:bg-surface-strong"
              >
                Start free
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

async function SiteHeaderAuth() {
  let user: { id: string; email?: string | null } | null = null;
  let dashHref: string | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user: u }
    } = await supabase.auth.getUser();
    if (u) {
      user = { id: u.id, email: u.email };
      const { data: profile, error } = await supabase.from("profiles").select("role").eq("id", u.id).maybeSingle();
      if (!error && profile?.role) {
        dashHref = dashboardPathForRole(profile.role as "founder" | "investor" | "admin");
      }
    }
  } catch {
    user = null;
    dashHref = null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/90 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-content items-center justify-between px-6 md:h-16">
        <Link href="/" className="font-display text-[17px] text-ink no-underline hover:text-ink-primary">
          NOJ Capital
        </Link>

        <nav className="hidden items-center gap-10 text-[14px] font-semibold md:flex">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-ink-body no-underline hover:text-ink-primary">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user && dashHref ? (
            <>
              <Link href={dashHref} className="hidden text-[14px] font-semibold text-ink-body no-underline hover:text-ink-primary sm:inline">
                Dashboard
              </Link>
              <LogoutButton />
              <Link
                href={dashHref}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline-strong bg-surface-card text-[12px] font-bold text-ink no-underline hover:border-ink-primary"
                aria-label="Open dashboard"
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
                Log in
              </Link>
              <Link href="/auth/sign-up" className="ds-btn-primary px-5 text-[14px]">
                Start free
              </Link>
            </>
          )}

          <details className="relative md:hidden">
            <summary className="flex h-10 cursor-pointer list-none items-center rounded-full border border-hairline-strong px-4 text-[13px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              Menu
            </summary>
            <div className="absolute right-0 top-12 z-50 w-52 rounded-xl border border-hairline bg-surface-card p-2 shadow-lift">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-body no-underline hover:bg-surface-strong hover:text-ink-primary"
                >
                  {item.label}
                </Link>
              ))}
              {user && dashHref ? (
                <>
                  <Link
                    href={dashHref}
                    className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-body no-underline hover:bg-surface-strong hover:text-ink-primary"
                  >
                    Dashboard
                  </Link>
                  <LogoutButton variant="menu-item" />
                </>
              ) : (
                <>
                  <Link
                    href="/auth/sign-in"
                    className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-body no-underline hover:bg-surface-strong hover:text-ink-primary"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/auth/sign-up"
                    className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-ink-primary no-underline hover:bg-surface-strong"
                  >
                    Start free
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
