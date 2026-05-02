import type { Metadata } from "next";
import { EB_Garamond, Inter } from "next/font/google";
import type { ReactNode } from "react";
import "./landing-v2.css";

/* Google ships EB Garamond as variable in next/font — use CSS font-weight 300 on `.font-display`. */
const display = EB_Garamond({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-landing-display",
  display: "swap"
});

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-landing-sans",
  display: "swap"
});

export const metadata: Metadata = {
  title: "NOJ Capital — Landing preview",
  description: "Investor readiness for LatAm founders — editorial preview layout.",
  robots: { index: false, follow: true }
};

export default function LandingV2Layout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`landing-v2-root ${display.variable} ${sans.variable} min-h-screen bg-[#f5f5f5] text-[#0c0a09] antialiased`}
      style={{ colorScheme: "light" }}
    >
      {children}
    </div>
  );
}
