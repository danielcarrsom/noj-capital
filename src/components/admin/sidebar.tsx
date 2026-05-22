"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { clsx } from "clsx";
import { useState } from "react";
import { LogoutButton } from "@/components/auth/logout-button";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { useLanguage } from "@/lib/language-context";
import { ADMIN_NAV, ADMIN_THEME } from "@/lib/admin/nav";
import { openAdminAssistant } from "@/components/admin/admin-assistant";

export function AdminSidebar() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const es = lang === "es";

  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto py-2">
      {ADMIN_NAV.map((item) => {
        const active =
          !item.assistant &&
          (item.href === "/dashboard/admin"
            ? pathname === item.href
            : pathname.startsWith(item.href));
        const label = es ? item.labelEs : item.labelEn;
        const Icon = item.icon;

        if (item.assistant) {
          return (
            <button
              key={item.href}
              type="button"
              onClick={() => {
                openAdminAssistant();
                setMobileOpen(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#d4d4d8] transition hover:bg-[rgba(244,244,246,0.06)]"
            >
              <Icon className="h-4 w-4 shrink-0 opacity-70" />
              {label}
            </button>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={clsx(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition",
              active
                ? "bg-[rgba(244,244,246,0.1)] text-[#fafafa]"
                : "text-[#a1a1aa] hover:bg-[rgba(244,244,246,0.06)] hover:text-[#fafafa]"
            )}
          >
            <Icon className="h-4 w-4 shrink-0 opacity-70" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  const sidebarInner = (
    <>
      <div className="border-b border-[rgba(244,244,246,0.08)] px-4 py-5">
        <Link href="/" className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#fafafa]">
          NOJ Capital
        </Link>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
          {es ? "Consola Admin" : "Admin Console"}
        </p>
      </div>
      {nav}
      <div className="mt-auto border-t border-[rgba(244,244,246,0.08)] px-4 py-4">
        <LanguageSwitcher />
        <Link
          href="/dashboard/founder"
          className="mt-3 block text-xs text-[#71717a] hover:text-[#fafafa]"
        >
          {es ? "Volver al portal" : "Back to portal"}
        </Link>
        <LogoutButton className="mt-2 text-left text-xs font-medium text-[#71717a] hover:text-red-400" />
      </div>
    </>
  );

  return (
    <>
      <button
        type="button"
        className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0a0a0a] text-[#fafafa] lg:hidden"
        onClick={() => setMobileOpen((o) => !o)}
        aria-label="Menu"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
      ) : null}

      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 flex w-[240px] flex-col border-r border-[rgba(244,244,246,0.08)] transition-transform lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        style={{ background: ADMIN_THEME.sidebar }}
      >
        {sidebarInner}
      </aside>
    </>
  );
}
