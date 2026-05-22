import type { createAdminClient } from "@/lib/supabase/admin";
import { nojAdminProfileSnippet } from "@/lib/messages-admin-branding";

export type ProfileSnippet = {
  user_id: string;
  full_name: string | null;
  company_name?: string | null;
  avatar_url?: string | null;
  role: string;
};

export function roleDisplayLabel(role: string): string {
  if (role === "founder") return "Founder";
  if (role === "investor") return "Investor";
  if (role === "admin") return "Admin";
  return role.charAt(0).toUpperCase() + role.slice(1);
}

/** Primary label for inbox list / headers (name or company). */
export function snippetDisplayName(snippet: ProfileSnippet | null | undefined): string | null {
  if (!snippet) return null;
  if (snippet.role === "admin") {
    return snippet.full_name?.trim() || snippet.company_name?.trim() || null;
  }
  return snippet.full_name?.trim() || snippet.company_name?.trim() || null;
}

export const profileDisplayName = snippetDisplayName;

/** Admin inbox: "Daniel Carrillo — Founder"; others: name only. */
export function formatThreadListTitle(
  snippet: ProfileSnippet | null | undefined,
  options?: { showRoleSuffix?: boolean }
): string | null {
  const name = snippetDisplayName(snippet);
  if (!name) return null;
  if (options?.showRoleSuffix && snippet?.role && snippet.role !== "admin") {
    return `${name} — ${roleDisplayLabel(snippet.role)}`;
  }
  return name;
}

export type ThreadParticipantLabels = {
  participant_a_name: string | null;
  participant_b_name: string | null;
  participant_a_role: string | null;
  participant_b_role: string | null;
};

export function threadParticipantLabels(
  thread: { participant_a: string | null; participant_b: string | null },
  profileMap: Map<string, ProfileSnippet>
): ThreadParticipantLabels {
  const a = thread.participant_a ? profileMap.get(thread.participant_a) : undefined;
  const b = thread.participant_b ? profileMap.get(thread.participant_b) : undefined;
  return {
    participant_a_name: a ? snippetDisplayName(a) : null,
    participant_b_name: b ? snippetDisplayName(b) : null,
    participant_a_role: a?.role ?? null,
    participant_b_role: b?.role ?? null
  };
}

export const participantFieldsFromThread = threadParticipantLabels;

type AdminProfileRow = {
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  profiles: { role: string } | { role: string }[];
};

function adminRowFromJoin(row: AdminProfileRow): { user_id: string; full_name: string | null; avatar_url: string | null } {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
  if (profile?.role !== "admin") return { user_id: row.user_id, full_name: null, avatar_url: null };
  return {
    user_id: row.user_id,
    full_name: row.full_name,
    avatar_url: row.avatar_url
  };
}

export async function loadPeerProfiles(
  admin: ReturnType<typeof createAdminClient>,
  peerIds: string[]
): Promise<Map<string, ProfileSnippet>> {
  const map = new Map<string, ProfileSnippet>();
  const unique = [...new Set(peerIds.filter(Boolean))];
  if (!unique.length) return map;

  const [{ data: founders }, { data: investors }] = await Promise.all([
    admin
      .from("founder_profiles")
      .select("user_id,full_name,company_name,avatar_url")
      .in("user_id", unique),
    admin
      .from("investor_profiles")
      .select("user_id,full_name,avatar_url")
      .in("user_id", unique)
  ]);

  const founderById = new Map((founders ?? []).map((f) => [f.user_id as string, f]));
  const investorById = new Map((investors ?? []).map((i) => [i.user_id as string, i]));
  const unresolved: string[] = [];

  for (const id of unique) {
    const founder = founderById.get(id);
    if (founder) {
      map.set(id, {
        user_id: id,
        role: "founder",
        full_name: (founder.full_name ?? null) as string | null,
        company_name: (founder.company_name ?? null) as string | null,
        avatar_url: (founder.avatar_url ?? null) as string | null
      });
      continue;
    }

    const investor = investorById.get(id);
    if (investor) {
      map.set(id, {
        user_id: id,
        role: "investor",
        full_name: (investor.full_name ?? null) as string | null,
        company_name: null,
        avatar_url: (investor.avatar_url ?? null) as string | null
      });
      continue;
    }

    unresolved.push(id);
  }

  if (!unresolved.length) return map;

  const { data: adminRows } = await admin
    .from("admin_profiles")
    .select("user_id,full_name,avatar_url,profiles!inner(role)")
    .in("user_id", unresolved)
    .eq("profiles.role", "admin");

  const adminById = new Map(
    (adminRows ?? []).map((row) => {
      const parsed = adminRowFromJoin(row as AdminProfileRow);
      return [parsed.user_id, parsed] as const;
    })
  );

  const stillUnresolved: string[] = [];
  for (const id of unresolved) {
    const adminRow = adminById.get(id);
    if (adminRow) {
      map.set(
        id,
        nojAdminProfileSnippet(id, {
          full_name: adminRow.full_name,
          avatar_url: adminRow.avatar_url
        })
      );
      continue;
    }
    stillUnresolved.push(id);
  }

  if (stillUnresolved.length) {
    const { data: profiles } = await admin
      .from("profiles")
      .select("id,role")
      .in("id", stillUnresolved);

    const profileById = new Map((profiles ?? []).map((p) => [p.id as string, p]));

    for (const id of stillUnresolved) {
      const p = profileById.get(id);
      if (p?.role === "admin") {
        map.set(id, nojAdminProfileSnippet(id));
        continue;
      }

      map.set(id, {
        user_id: id,
        role: (p?.role as string | null) ?? "user",
        full_name: null,
        company_name: null,
        avatar_url: null
      });
    }
  }

  return map;
}
