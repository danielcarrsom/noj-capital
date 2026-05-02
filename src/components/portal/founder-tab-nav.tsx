"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/portal/founder/package", label: "My package" },
  { href: "/portal/founder/profile", label: "My profile" },
  { href: "/portal/founder/summaries", label: "Past summaries" },
  { href: "/portal/founder/marketplace", label: "Marketplace" }
];

export function FounderTabNav() {
  const pathname = usePathname();
  return (
    <nav className="mb-8 flex flex-wrap gap-2 border-b border-noj-line pb-4">
      {tabs.map((t) => {
        const active = pathname === t.href || pathname.startsWith(t.href + "/");
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`rounded-full px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm transition ${
              active ? "bg-noj-white text-noj-black" : "text-noj-dim hover:text-noj-white"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
