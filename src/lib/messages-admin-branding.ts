import type { ProfileSnippet } from "@/lib/messages-profiles";

export const NOJ_ADMIN_DEFAULT_NAME = "NOJ Capital Admin";

/** Fallback when admin profile has no custom avatar URL. */
export function nojAdminProfileSnippet(userId: string): ProfileSnippet {
  return {
    user_id: userId,
    role: "admin",
    full_name: NOJ_ADMIN_DEFAULT_NAME,
    company_name: "NOJ Capital",
    avatar_url: null
  };
}
