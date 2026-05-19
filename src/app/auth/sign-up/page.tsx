import { SiteHeader } from "@/components/layout/site-header";
import { SignUpPageContent } from "@/components/auth/sign-up-page-content";
import { SignUpErrorShell } from "@/components/auth/sign-up-error-shell";

type Props = {
  searchParams: Promise<{ notice?: string; plan?: string; error?: string; submitted?: string }>;
};

export default async function SignUpPage({ searchParams }: Props) {
  try {
    const { notice, plan, error: errorCode, submitted } = await searchParams;
    return (
      <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
        <SiteHeader />
        <SignUpPageContent
          submitted={submitted === "1"}
          notice={notice}
          plan={plan}
          error={errorCode}
        />
      </div>
    );
  } catch {
    return (
      <div className="marketing-root min-h-screen bg-canvas text-ink antialiased" style={{ colorScheme: "dark" }}>
        <SiteHeader />
        <SignUpErrorShell />
      </div>
    );
  }
}
