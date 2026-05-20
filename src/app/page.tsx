import { SiteHeader } from "@/components/layout/site-header";
import { BetaBanner } from "@/components/marketing/beta-banner";
import { HomePageContent } from "@/components/marketing/home-page-content";
import { SiteFooter } from "@/components/marketing/site-footer";

export default function HomePage() {
  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <BetaBanner />
      <SiteHeader />
      <HomePageContent />
      <SiteFooter />
    </div>
  );
}
