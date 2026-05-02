import type { UserRole } from "@/lib/types";

/** Default path when the user must pick Entrepreneur vs Investor (no `profiles` row yet). */
export const POST_LOGIN_CHOICE_PATH = "/post-login";

export function dashboardPathForRole(role: UserRole | string | null | undefined): string | null {
  if (!role) return null;
  if (role === "admin") return "/dashboard/admin";
  if (role === "investor") return "/portal/investor";
  if (role === "founder") return "/portal/founder";
  return null;
}
