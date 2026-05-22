import type { ProfileSnippet } from "@/lib/messages-profiles";

/** Fallback display name when admin has no custom full_name in admin_profiles. */
export const NOJ_ADMIN_DEFAULT_NAME = "NOJ Capital Admin";

/** Fallback when admin profile has no custom avatar URL. */
export function nojAdminProfileSnippet(
  userId: string,
  options?: { full_name?: string | null; avatar_url?: string | null }
): ProfileSnippet {
  const full_name = options?.full_name?.trim() || NOJ_ADMIN_DEFAULT_NAME;
  return {
    user_id: userId,
    role: "admin",
    full_name,
    company_name: "NOJ Capital",
    avatar_url: options?.avatar_url ?? null
  };
}
