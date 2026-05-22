import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/auth";
import { logAdminAudit } from "@/lib/admin-audit";

const updateSchema = z.object({
  user_id: z.string().uuid(),
  role: z.enum(["founder", "investor", "admin"]).optional(),
  plan_tier: z
    .enum(["free_founder", "verified_founder", "free_investor", "investor_pro", "institutional"])
    .optional(),
  suspended: z.boolean().optional()
});

export async function GET(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const { admin } = gate.auth;

  const q = new URL(request.url).searchParams.get("q")?.trim().toLowerCase();
  const role = new URL(request.url).searchParams.get("role");
  const plan = new URL(request.url).searchParams.get("plan");

  let query = admin
    .from("profiles")
    .select("id,role,plan_tier,created_at,updated_at,suspended,last_active_at")
    .order("created_at", { ascending: false })
    .limit(500);

  if (role) query = query.eq("role", role);
  if (plan) query = query.eq("plan_tier", plan);

  const { data: profiles, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const ids = (profiles ?? []).map((p) => p.id);
  const [founders, investors, adminProfiles, emails] = await Promise.all([
    ids.length
      ? admin
          .from("founder_profiles")
          .select("user_id,full_name,company_name,country,city")
          .in("user_id", ids)
      : { data: [] },
    ids.length
      ? admin
          .from("investor_profiles")
          .select("user_id,full_name,country,investor_type,professional_info")
          .in("user_id", ids)
      : { data: [] },
    ids.length
      ? admin
          .from("admin_profiles")
          .select("user_id,full_name,title,bio,linkedin_url,avatar_url")
          .in("user_id", ids)
      : { data: [] },
    ids.length ? admin.auth.admin.listUsers({ perPage: 500 }) : { data: { users: [] } }
  ]);

  const founderMap = new Map((founders.data ?? []).map((f) => [f.user_id, f]));
  const investorMap = new Map((investors.data ?? []).map((i) => [i.user_id, i]));
  const adminProfileMap = new Map((adminProfiles.data ?? []).map((a) => [a.user_id, a]));
  const emailMap = new Map(
    (emails.data?.users ?? []).map((u) => [u.id, u.email ?? ""])
  );

  let rows = (profiles ?? []).map((p) => ({
    ...p,
    email: emailMap.get(p.id) ?? "",
    founder: founderMap.get(p.id) ?? null,
    investor: investorMap.get(p.id) ?? null,
    admin_profile: adminProfileMap.get(p.id) ?? null
  }));

  if (q) {
    rows = rows.filter((r) => {
      const hay = [
        r.email,
        r.founder?.full_name,
        r.founder?.company_name,
        r.investor?.full_name,
        r.investor?.professional_info,
        r.admin_profile?.full_name,
        r.id
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  return NextResponse.json({ data: rows });
}

export async function PATCH(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (parsed.data.role) patch.role = parsed.data.role;
  if (parsed.data.plan_tier) patch.plan_tier = parsed.data.plan_tier;
  if (parsed.data.suspended !== undefined) patch.suspended = parsed.data.suspended;

  const { data, error } = await gate.auth.admin
    .from("profiles")
    .update(patch)
    .eq("id", parsed.data.user_id)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    actorUserId: gate.auth.user.id,
    actorScopes: gate.auth.scopes,
    action: "user_profile_update",
    targetType: "profile",
    targetId: parsed.data.user_id,
    targetUserId: parsed.data.user_id,
    details: patch
  });

  return NextResponse.json({ data });
}

export async function DELETE(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const auth = gate.auth;
  const body = await request.json().catch(() => ({}));
  const userId = String((body as { user_id?: string }).user_id ?? "");
  if (!userId) return NextResponse.json({ error: "user_id required" }, { status: 400 });

  const { error } = await gate.auth.admin.auth.admin.deleteUser(userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    actorUserId: gate.auth.user.id,
    actorScopes: gate.auth.scopes,
    action: "user_delete",
    targetType: "profile",
    targetId: userId,
    targetUserId: userId
  });

  return NextResponse.json({ ok: true });
}
