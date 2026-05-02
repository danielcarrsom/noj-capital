import { SiteHeader } from "@/components/layout/site-header";
import { Card } from "@/components/ui/card";

const categories = [
  "Financial documents",
  "Legal documents",
  "Government documents",
  "Governance documents",
  "Investor materials",
  "Startup documentation"
];

export default function FinprepPage() {
  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="text-4xl font-semibold">FINPREP Library</h1>
        <p className="mt-3 text-zinc-300">
          Practical guides and videos to prepare investor-grade documentation.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {categories.map((category) => (
            <Card key={category} title={category}>
              <p className="text-sm text-zinc-300">
                Dynamic content is served from `/api/finprep/resources`.
              </p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
