import "./globals.css";
import "./marketing.css";
import { EB_Garamond, Inter } from "next/font/google";
import type { ReactNode } from "react";

const display = EB_Garamond({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-marketing-display",
  display: "swap"
});

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-marketing-sans",
  display: "swap"
});

export const metadata = {
  title: "NOJ Capital",
  description: "Investor readiness platform for LatAm founders"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.className} ${display.variable} ${sans.variable}`}>{children}</body>
    </html>
  );
}
