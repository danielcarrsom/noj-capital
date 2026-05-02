import Link from "next/link";

const nav = [
  { href: "/finprep", label: "FINPREP" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" }
];

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between p-6">
        <Link href="/" className="text-xl font-semibold tracking-tight">
          NOJ Capital
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          {nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/auth/sign-in" className="text-sm">
          Login
        </Link>
      </div>
    </header>
  );
}
