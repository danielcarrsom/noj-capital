import { NextResponse } from "next/server";
import { requireAdminApi, adminUnauthorized } from "@/lib/admin/auth";
import { daysAgo } from "@/lib/admin/format";

export async function GET() {
  try {
    const gate = await requireAdminApi();
    if (!gate || "error" in gate) {
      return gate && "error" in gate ? gate.error : adminUnauthorized();
    }

    const dayStart = daysAgo(1);
    const weekStart = daysAgo(7);

    const [profiles, interactions, packages, payments, founders] = await Promise.all([
      gate.auth.admin.from("profiles").select("id,role,created_at,plan_tier"),
      gate.auth.admin
        .from("package_interactions")
        .select("interaction_type,created_at")
        .gte("created_at", daysAgo(30)),
      gate.auth.admin.from("packages").select("id,status,created_at"),
      gate.auth.admin.from("payments").select("status,created_at"),
      gate.auth.admin.from("founder_profiles").select("country").not("country", "is", null)
    ]);

    const queryError =
      profiles.error?.message ||
      interactions.error?.message ||
      packages.error?.message ||
      payments.error?.message ||
      founders.error?.message;
    if (queryError) {
      return NextResponse.json({ error: queryError }, { status: 500 });
    }

    const profs = profiles.data ?? [];
    const dau = profs.filter((p) => p.created_at >= dayStart).length;
    const wau = profs.filter((p) => p.created_at >= weekStart).length;

    const featureUsage: Record<string, number> = {};
    for (const i of interactions.data ?? []) {
      const t = String(i.interaction_type ?? "unknown");
      featureUsage[t] = (featureUsage[t] ?? 0) + 1;
    }

    const signups = profs.filter((p) => p.role !== "admin").length;
    const withPackage = (packages.data ?? []).filter((p) => p.status !== "draft").length;
    const paid = (payments.data ?? []).filter((p) => p.status === "completed").length;

    const funnel = [
      { stage: "Signups", count: signups },
      { stage: "Active package", count: withPackage },
      { stage: "Paid", count: paid }
    ];

    const geo: Record<string, number> = {};
    for (const f of founders.data ?? []) {
      const c = String(f.country ?? "").trim();
      if (!c) continue;
      geo[c] = (geo[c] ?? 0) + 1;
    }
    const geoTable = Object.entries(geo)
      .sort((a, b) => b[1] - a[1])
      .map(([country, users]) => ({ country, users }));

    const roleCounts: Record<string, number> = {};
    for (const p of profs) {
      const role = String(p.role ?? "user");
      roleCounts[role] = (roleCounts[role] ?? 0) + 1;
    }
    const rolePie = Object.entries(roleCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return NextResponse.json({
      data: {
        dau,
        wau,
        featureUsage: Object.entries(featureUsage).map(([name, value]) => ({ name, value })),
        funnel,
        geoTable,
        rolePie
      }
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to load platform analytics";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
