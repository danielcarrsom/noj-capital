import type { createAdminClient } from "@/lib/supabase/admin";
import { NOJ_ADMIN_DEFAULT_NAME, nojAdminProfileSnippet } from "@/lib/messages-admin-branding";

export type SearchUserResult = {
  user_id: string;
  full_name: string | null;
  company_name?: string | null;
  avatar_url?: string | null;
  role: string;
};

export async function searchMessageUsers(
  admin: ReturnType<typeof createAdminClient>,
  searchQ: string,
  excludeUserId: string,
  options?: { searchAllProfiles?: boolean }
): Promise<SearchUserResult[]> {
  const q = searchQ.trim().toLowerCase();
  if (q.length < 2) return [];

  const { data: founders } = await admin
    .from("founder_profiles")
    .select("user_id,full_name,company_name,avatar_url")
    .neq("user_id", excludeUserId)
    .or(`full_name.ilike.%${q}%,company_name.ilike.%${q}%`)
    .limit(15);
  const { data: investors } = await admin
    .from("investor_profiles")
    .select("user_id,full_name,avatar_url")
    .neq("user_id", excludeUserId)
    .ilike("full_name", `%${q}%`)
    .limit(15);

  let adminHits: SearchUserResult[] = [];
  if (options?.searchAllProfiles) {
    const { data: adminProfiles } = await admin
      .from("admin_profiles")
      .select("user_id,full_name,avatar_url,profiles!inner(role)")
      .eq("profiles.role", "admin")
      .neq("user_id", excludeUserId)
      .or(`full_name.ilike.%${q}%`)
      .limit(5);
    adminHits = (adminProfiles ?? []).map((row) => {
      const snippet = nojAdminProfileSnippet(row.user_id as string, {
        full_name: (row.full_name as string | null) ?? null,
        avatar_url: (row.avatar_url as string | null) ?? null
      });
      return {
        user_id: snippet.user_id,
        full_name: snippet.full_name,
        company_name: snippet.company_name ?? null,
        avatar_url: snippet.avatar_url ?? null,
        role: snippet.role
      };
    });
    if (NOJ_ADMIN_DEFAULT_NAME.toLowerCase().includes(q)) {
      const { data: adminsWithoutRow } = await admin
        .from("profiles")
        .select("id")
        .eq("role", "admin")
        .neq("id", excludeUserId)
        .limit(5);
      const existing = new Set(adminHits.map((h) => h.user_id));
      for (const p of adminsWithoutRow ?? []) {
        const id = p.id as string;
        if (existing.has(id)) continue;
        const snippet = nojAdminProfileSnippet(id);
        adminHits.push({
          user_id: snippet.user_id,
          full_name: snippet.full_name,
          company_name: snippet.company_name ?? null,
          avatar_url: snippet.avatar_url ?? null,
          role: snippet.role
        });
        existing.add(id);
      }
    }
  }

  const userIds = [
    ...(founders ?? []).map((f) => f.user_id as string),
    ...(investors ?? []).map((i) => i.user_id as string)
  ].filter((id) => id !== excludeUserId);

  const { data: roles } = userIds.length
    ? await admin.from("profiles").select("id,role").in("id", userIds)
    : { data: [] };
  const roleMap = Object.fromEntries((roles ?? []).map((r) => [r.id, r.role]));

  const results: SearchUserResult[] = [
    ...adminHits,
    ...(founders ?? []).map((f) => ({
      user_id: f.user_id as string,
      full_name: f.full_name as string | null,
      company_name: f.company_name as string | null,
      avatar_url: f.avatar_url as string | null,
      role: roleMap[f.user_id as string] ?? "founder"
    })),
    ...(investors ?? []).map((i) => ({
      user_id: i.user_id as string,
      full_name: i.full_name as string | null,
      company_name: null,
      avatar_url: i.avatar_url as string | null,
      role: roleMap[i.user_id as string] ?? "investor"
    }))
  ]
    .filter((r) => r.user_id !== excludeUserId)
    .filter((r, idx, arr) => arr.findIndex((x) => x.user_id === r.user_id) === idx);

  return results.slice(0, 20);
}
