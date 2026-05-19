import { SiteHeader } from "@/components/layout/site-header";
import { FinprepLibrary } from "@/components/finprep/finprep-library";
import { FinprepPageHeader } from "@/components/finprep/finprep-page-header";

export default function FinprepPage() {
  return (
    <div className="marketing-root min-h-screen bg-[#060608] text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-content px-6 py-16 md:py-20">
          <FinprepPageHeader />
          <div className="mt-12">
            <FinprepLibrary />
          </div>
        </section>
      </main>
    </div>
  );
}
