import type { ReactNode } from "react";

export default function PortalRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas font-sans text-ink antialiased" style={{ colorScheme: "light" }}>
      {children}
    </div>
  );
}
