import { SiteHeader } from "@/components/layout/site-header";
import { SignInPageContent } from "@/components/auth/sign-in-page-content";
import { SiteFooter } from "@/components/marketing/site-footer";

type Props = { searchParams: Promise<{ notice?: string; error?: string; plan?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { notice, error: errorCode, plan } = await searchParams;

  return (
    <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      <SignInPageContent notice={notice} errorCode={errorCode} plan={plan} />
      <SiteFooter />
    </div>
  );
}
