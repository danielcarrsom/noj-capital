import { SiteHeader } from "@/components/layout/site-header";
import { AboutPageContent } from "@/components/marketing/about-page-content";
import { SiteFooter } from "@/components/marketing/site-footer";

export default function AboutPage() {
  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      <AboutPageContent />
      <SiteFooter />
    </div>
  );
}
