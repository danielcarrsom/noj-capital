import "./globals.css";
import "./marketing.css";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-marketing-sans",
  display: "swap",
  adjustFontFallback: true
});

export const metadata = {
  title: "NOJ Capital",
  description: "Investor readiness platform for LatAm founders"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body className={`${sans.className} antialiased`}>{children}</body>
    </html>
  );
}
