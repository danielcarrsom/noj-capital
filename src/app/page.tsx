import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main>
      <SiteHeader />
      <section className="mx-auto grid max-w-6xl gap-8 px-6 py-16 md:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">NOJ Capital</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">
            Build investor-ready companies from day one.
          </h1>
          <p className="mt-6 max-w-xl text-zinc-300">
            NOJ Capital helps founders in Mexico and Latin America standardize financial,
            legal, governance, and business documentation to unlock aligned capital.
          </p>
          <div className="mt-8 flex gap-4">
            <Link href="/auth/sign-up" className="rounded-lg bg-white px-4 py-2 text-black">
              Start Free
            </Link>
            <Link href="/pricing" className="rounded-lg border border-zinc-700 px-4 py-2">
              View Pricing
            </Link>
          </div>
        </div>
        <Card title="Platform Coverage">
          <ul className="space-y-2 text-sm text-zinc-300">
            <li>FINPREP education library by category and level</li>
            <li>Founder package creation workflow and checklist</li>
            <li>Document pre-verification and readiness score</li>
            <li>Curated investor marketplace and package sharing</li>
          </ul>
        </Card>
      </section>
    </main>
  );
}
