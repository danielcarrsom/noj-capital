"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/language-context";

const tabs = [
  { href: "/portal/founder/package", labelKey: "founderTabs.package" },
  { href: "/portal/founder/profile", labelKey: "founderTabs.profile" },
  { href: "/portal/founder/noj-score", labelKey: "founderTabs.nojScore" },
  { href: "/portal/founder/messages", labelKey: "founderTabs.messages" },
  { href: "/portal/founder/intelligence", labelKey: "founderTabs.intelligence" },
  { href: "/portal/founder/summaries", labelKey: "founderTabs.summaries" },
  { href: "/portal/founder/marketplace", labelKey: "founderTabs.marketplace" }
] as const;

export function FounderTabNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <nav className="mb-8 flex flex-wrap gap-2 border-b border-hairline pb-4">
      {tabs.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(tab.href + "/");
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-full px-4 py-2 text-[14px] font-medium transition ${
              active
                ? "bg-ink-primary text-on-primary"
                : "text-ink-muted hover:bg-surface-strong hover:text-ink-primary"
            }`}
          >
            {t(tab.labelKey)}
          </Link>
        );
      })}
    </nav>
  );
}
