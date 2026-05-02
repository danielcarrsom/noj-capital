import { SiteHeader } from "@/components/layout/site-header";

export default function AboutPage() {
  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-4xl px-6 py-16">
        <h1 className="text-4xl font-semibold">About NOJ Capital</h1>
        <p className="mt-6 text-zinc-300">
          NOJ Capital expands access to capital by reducing structural barriers that prevent
          high-potential entrepreneurs in Latin America from being evaluated and funded.
        </p>
        <h2 className="mt-10 text-2xl font-semibold">Mission & Vision</h2>
        <p className="mt-3 text-zinc-300">
          Standardize startup readiness, increase transparency, and connect credible founders
          with aligned investors through trusted infrastructure.
        </p>
      </section>
    </main>
  );
}
