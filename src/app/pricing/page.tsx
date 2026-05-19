import { SiteHeader } from "@/components/layout/site-header";
import { PricingPageContent } from "@/components/pricing/pricing-page-content";

export default function PricingPage() {
  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      <PricingPageContent />
    </div>
  );
}
