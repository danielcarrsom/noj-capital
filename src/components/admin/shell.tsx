"use client";

import { type ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminToastProvider } from "@/components/admin/ui";
import { ADMIN_THEME } from "@/lib/admin/nav";

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AdminToastProvider>
      <div
        className="min-h-screen font-sans text-[#fafafa] antialiased"
        style={{ background: ADMIN_THEME.canvas, colorScheme: "dark" }}
      >
        <AdminSidebar />
        <main
          className="min-h-screen overflow-y-auto px-4 py-6 pt-16 lg:ml-[240px] lg:px-8 lg:py-8 lg:pt-8"
        >
          <div className="mx-auto max-w-6xl space-y-6">{children}</div>
        </main>
      </div>
    </AdminToastProvider>
  );
}
