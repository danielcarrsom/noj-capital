import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";

export default function PostLoginLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas font-sans text-ink antialiased" style={{ colorScheme: "dark" }}>
      <SiteHeader />
      {children}
    </div>
  );
}
