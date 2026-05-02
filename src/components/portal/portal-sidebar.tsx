import Link from "next/link";

type Item = { href: string; label: string };

export function PortalSidebar({ title, items }: { title: string; items: Item[] }) {
  return (
    <aside className="flex w-full flex-col border-b border-noj-line bg-noj-black px-6 py-6 md:h-screen md:w-56 md:border-b-0 md:border-r md:px-4 md:py-8">
      <Link href="/" className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-[0.18em] text-noj-dim">
        NOJ
      </Link>
      <p className="mt-6 font-[family-name:var(--font-dm-mono)] text-[10px] uppercase tracking-widest text-noj-dim">
        {title}
      </p>
      <nav className="mt-4 flex flex-row flex-wrap gap-2 md:mt-6 md:flex-col md:gap-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-lg px-3 py-2 font-[family-name:var(--font-dm-mono)] text-sm text-noj-white/90 transition hover:bg-white/5"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto hidden pt-8 md:block">
        <Link href="/pricing" className="font-[family-name:var(--font-dm-mono)] text-xs text-noj-dim hover:text-noj-white">
          Plans & billing
        </Link>
      </div>
    </aside>
  );
}
