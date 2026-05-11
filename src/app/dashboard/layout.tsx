import Link from "next/link";
import { ReactNode } from "react";
import { guardDashboard } from "@/lib/authz";

const links = [
  { href: "/dashboard/founder", label: "Founder" },
  { href: "/dashboard/investor", label: "Investor" },
  { href: "/dashboard/marketplace", label: "Marketplace" },
  { href: "/dashboard/settings", label: "Settings" },
  { href: "/dashboard/admin", label: "Admin" }
];

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  await guardDashboard();
  return (
    <div className="min-h-screen bg-canvas font-sans text-ink antialiased" style={{ colorScheme: "dark" }}>
      <div className="mx-auto flex max-w-7xl gap-6 px-6 py-8">
        <aside className="w-64 shrink-0 rounded-2xl border border-hairline bg-surface-card p-5 shadow-card">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">NOJ App</p>
          <nav className="space-y-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block rounded-full px-3 py-2 text-[14px] font-medium text-ink-primary hover:bg-surface-strong"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
