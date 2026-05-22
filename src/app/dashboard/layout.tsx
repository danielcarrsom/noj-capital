import { ReactNode } from "react";
import { guardDashboard } from "@/lib/authz";

/** Auth guard only — section layouts provide chrome (admin shell vs main dashboard). */
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  await guardDashboard();
  return <>{children}</>;
}
