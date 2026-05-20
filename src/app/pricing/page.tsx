import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { PricingPageContent } from "@/components/pricing/pricing-page-content";

export default function PricingPage() {
  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      <PricingPageContent />
      <SiteFooter />
    </div>
  );
}
