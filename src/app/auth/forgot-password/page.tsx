import { SiteHeader } from "@/components/layout/site-header";
import { ForgotPasswordPageContent } from "@/components/auth/forgot-password-page-content";

type Props = {
  searchParams: Promise<{ notice?: string; error?: string; sent?: string }>;
};

export default async function ForgotPasswordPage({ searchParams }: Props) {
  const { notice, error, sent } = await searchParams;

  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "light" }}>
      <SiteHeader />
      <ForgotPasswordPageContent notice={notice} error={error} sent={sent} />
    </div>
  );
}
