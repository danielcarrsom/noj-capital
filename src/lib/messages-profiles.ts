import type { createAdminClient } from "@/lib/supabase/admin";
import { NOJ_ADMIN_DEFAULT_NAME, nojAdminProfileSnippet } from "@/lib/messages-admin-branding";

export type ProfileSnippet = {
  user_id: string;
  full_name: string | null;
  company_name?: string | null;
  avatar_url?: string | null;
  role: string;
};

export async function loadPeerProfiles(
  admin: ReturnType<typeof createAdminClient>,
  peerIds: string[]
): Promise<Map<string, ProfileSnippet>> {
  const map = new Map<string, ProfileSnippet>();
  const unique = [...new Set(peerIds.filter(Boolean))];
  if (!unique.length) return map;

  const { data: profiles } = await admin
    .from("profiles")
    .select("id,role,admin_display_name,admin_avatar_url")
    .in("id", unique);
  const founderIds = (profiles ?? []).filter((p) => p.role === "founder").map((p) => p.id as string);
  const investorIds = (profiles ?? []).filter((p) => p.role === "investor").map((p) => p.id as string);
  const adminIds = (profiles ?? []).filter((p) => p.role === "admin").map((p) => p.id as string);

  const [{ data: founders }, { data: investors }] = await Promise.all([
    founderIds.length
      ? admin
          .from("founder_profiles")
          .select("user_id,full_name,company_name,avatar_url")
          .in("user_id", founderIds)
      : Promise.resolve({ data: [] }),
    investorIds.length
      ? admin
          .from("investor_profiles")
          .select("user_id,full_name,avatar_url")
          .in("user_id", investorIds)
      : Promise.resolve({ data: [] })
  ]);

  for (const p of profiles ?? []) {
    const id = p.id as string;
    if (p.role === "admin") {
      const display =
        (p.admin_display_name as string | null)?.trim() || NOJ_ADMIN_DEFAULT_NAME;
      const avatar = (p.admin_avatar_url as string | null) ?? null;
      map.set(id, {
        user_id: id,
        role: "admin",
        full_name: display,
        company_name: "NOJ Capital",
        avatar_url: avatar
      });
      continue;
    }
    const founder = (founders ?? []).find((f) => f.user_id === id);
    const investor = (investors ?? []).find((i) => i.user_id === id);
    map.set(id, {
      user_id: id,
      role: String(p.role),
      full_name: (founder?.full_name ?? investor?.full_name ?? null) as string | null,
      company_name: (founder?.company_name ?? null) as string | null,
      avatar_url: (founder?.avatar_url ?? investor?.avatar_url ?? null) as string | null
    });
  }

  for (const id of adminIds) {
    if (!map.has(id)) map.set(id, nojAdminProfileSnippet(id));
  }

  return map;
}
