import { SiteHeader } from "@/components/layout/site-header";
import { HomePageContent } from "@/components/marketing/home-page-content";

export default function HomePage() {
  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      <HomePageContent />
    </div>
  );
}
