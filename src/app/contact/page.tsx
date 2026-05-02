import { SiteHeader } from "@/components/layout/site-header";

export default function ContactPage() {
  return (
    <main>
      <SiteHeader />
      <section className="mx-auto max-w-4xl px-6 py-16">
        <h1 className="text-4xl font-semibold">Contact Us</h1>
        <p className="mt-4 text-zinc-300">
          Reach us for partnerships, investor onboarding, or founder support:
          `hello@noj.capital`
        </p>
      </section>
    </main>
  );
}
