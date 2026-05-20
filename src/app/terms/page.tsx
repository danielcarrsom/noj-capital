import { SiteHeader } from "@/components/layout/site-header";
import { TermsPageContent } from "@/components/legal/terms-page-content";

export default function TermsPage() {
  return (
    <div
      className="marketing-root min-h-screen scroll-smooth bg-[#060608] text-ink antialiased"
      style={{ colorScheme: "dark" }}
    >
      <SiteHeader />
      <TermsPageContent />
    </div>
  );
}
