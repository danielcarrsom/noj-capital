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
    <div className="min-h-screen bg-surface">
      <div className="mx-auto flex max-w-7xl gap-6 px-6 py-6">
        <aside className="w-64 rounded-xl border border-zinc-800 bg-soft p-4">
          <p className="mb-4 text-sm uppercase tracking-wide text-zinc-400">NOJ App</p>
          <nav className="space-y-2">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="block rounded px-3 py-2 hover:bg-zinc-800">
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
