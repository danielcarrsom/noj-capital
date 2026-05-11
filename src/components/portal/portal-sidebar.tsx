import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";

type Item = { href: string; label: string };

export function PortalSidebar({ title, items }: { title: string; items: Item[] }) {
  return (
    <aside className="flex w-full flex-col border-b border-hairline bg-surface-card px-6 py-6 md:h-screen md:w-56 md:border-b-0 md:border-r md:border-hairline md:px-4 md:py-8">
      <Link href="/" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
        NOJ
      </Link>
      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{title}</p>
      <nav className="mt-4 flex flex-row flex-wrap gap-2 md:mt-6 md:flex-col md:gap-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-full px-3 py-2 text-[14px] font-medium text-ink-primary transition hover:bg-surface-strong"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto hidden flex-col gap-3 pt-8 md:flex">
        <Link href="/pricing" className="text-[13px] text-ink-muted hover:text-ink-primary">
          Plans &amp; billing
        </Link>
        <LogoutButton
          className="text-left text-[13px] font-medium text-ink-muted hover:text-semantic-error"
        />
      </div>
    </aside>
  );
}
