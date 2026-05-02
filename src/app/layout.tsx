import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "NOJ Capital",
  description: "Investor readiness platform for LatAm founders"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
