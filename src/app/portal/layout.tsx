import { DM_Mono, Syne } from "next/font/google";
import type { ReactNode } from "react";

const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap" });
const dm = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono", display: "swap" });

export default function PortalRootLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${syne.variable} ${dm.variable} min-h-screen bg-noj-black font-noj text-noj-white antialiased`}
    >
      {children}
    </div>
  );
}
