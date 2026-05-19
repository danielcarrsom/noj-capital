import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { buildMatchReasons, confidenceFromScore } from "@/lib/investor-match-reasons";
import { createAdminClient } from "@/lib/supabase/admin";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { PlanTier, StartupStage, UserRole } from "@/lib/types";

function redactFounder(row: Record<string, unknown>): Record<string, unknown> {
  return {
    user_id: row.user_id,
    company_name: row.company_name,
    industry: row.industry,
    operation_region: row.operation_region,
    current_stage: row.current_stage,
    year_founded: row.year_founded
  };
}

export async function GET() {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "investor") ?? ("free_investor" as PlanTier);
  const pro = canInvestorUseProDealTools(plan, auth.profile.role as UserRole);

  const admin = createAdminClient();

  const [{ data: shares }, { data: matches }, { data: prefs }, { data: saved }] = await Promise.all([
    admin
      .from("package_shares")
      .select("id,package_id,founder_id,status,sent_at,viewed_at")
      .eq("investor_id", auth.user.id)
      .order("sent_at", { ascending: false })
      .limit(40),
    admin
      .from("marketplace_matches")
      .select("id,package_id,founder_id,status,match_score,created_at")
      .eq("investor_id", auth.user.id)
      .order("created_at", { ascending: false })
      .limit(40),
    auth.supabase
      .from("investor_preferences")
      .select("industries,regions,stages")
      .eq("investor_id", auth.user.id)
      .maybeSingle(),
    auth.supabase.from("investor_saved_companies").select("founder_id").eq("investor_id", auth.user.id)
  ]);

  const investorPref = {
    industries: (prefs?.industries as string[]) ?? [],
    regions: (prefs?.regions as string[]) ?? [],
    stages: (prefs?.stages as StartupStage[]) ?? [],
    minTicket: 0,
    maxTicket: Number.MAX_SAFE_INTEGER
  };

  const { data: invProfile } = await auth.supabase
    .from("investor_profiles")
    .select("min_ticket,max_ticket")
    .eq("user_id", auth.user.id)
    .maybeSingle();
  if (invProfile) {
    investorPref.minTicket = Number(invProfile.min_ticket ?? 0);
    investorPref.maxTicket = Number(invProfile.max_ticket ?? Number.MAX_SAFE_INTEGER);
  }

  const founderIds = new Set<string>();
  for (const s of shares ?? []) founderIds.add(s.founder_id as string);
  for (const m of matches ?? []) founderIds.add(m.founder_id as string);

  const packageIds = new Set<string>();
  for (const s of shares ?? []) if (s.package_id) packageIds.add(s.package_id as string);
  for (const m of matches ?? []) if (m.package_id) packageIds.add(m.package_id as string);

  const founderIdsArr = [...founderIds];
  const packageIdsArr = [...packageIds];

  const [{ data: founders }, { data: packages }, { data: nojRows }] = await Promise.all([
    founderIdsArr.length
      ? admin
          .from("founder_profiles")
          .select(
            "user_id,company_name,industry,operation_region,current_stage,capital_seeking,business_description,year_founded,annual_revenue,employee_count"
          )
          .in("user_id", founderIdsArr)
      : Promise.resolve({ data: [] as Record<string, unknown>[] }),
    packageIdsArr.length
      ? admin.from("packages").select("id,status,readiness_score,updated_at,founder_id").in("id", packageIdsArr)
      : Promise.resolve({ data: [] as Record<string, unknown>[] }),
    packageIdsArr.length
      ? admin
          .from("noj_scores")
          .select("package_id,total_score,breakdown,created_at")
          .in("package_id", packageIdsArr)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as Record<string, unknown>[] })
  ]);

  const latestNoj = new Map<string, { total_score: number; breakdown?: unknown }>();
  for (const row of nojRows ?? []) {
    const pid = row.package_id as string;
    if (!latestNoj.has(pid)) {
      latestNoj.set(pid, { total_score: row.total_score as number, breakdown: row.breakdown });
    }
  }

  const coInvestCounts: Record<string, number> = {};
  if (founderIdsArr.length) {
    const { data: coRows } = await admin
      .from("marketplace_matches")
      .select("founder_id,status")
      .in("founder_id", founderIdsArr)
      .in("status", ["interested", "sent"]);
    for (const row of coRows ?? []) {
      const fid = row.founder_id as string;
      coInvestCounts[fid] = (coInvestCounts[fid] ?? 0) + 1;
    }
    for (const fid of founderIdsArr) {
      if (coInvestCounts[fid]) coInvestCounts[fid] = Math.max(0, coInvestCounts[fid]! - 1);
    }
  }

  let founderMap = Object.fromEntries((founders ?? []).map((f) => [f.user_id as string, f]));
  if (!pro) {
    founderMap = Object.fromEntries(
      Object.entries(founderMap).map(([k, v]) => [k, redactFounder(v as Record<string, unknown>)])
    );
  }
  const packageMapRaw = Object.fromEntries((packages ?? []).map((p) => [p.id as string, p]));
  const packageMap = pro
    ? packageMapRaw
    : Object.fromEntries(
        Object.entries(packageMapRaw).map(([k, p]) => [
          k,
          {
            id: (p as Record<string, unknown>).id,
            status: (p as Record<string, unknown>).status,
            updated_at: (p as Record<string, unknown>).updated_at,
            founder_id: (p as Record<string, unknown>).founder_id
          }
        ])
      );

  const savedIds = new Set((saved ?? []).map((s) => s.founder_id as string));

  const deals = [
    ...(matches ?? []).map((m) => {
      const f = founderMap[m.founder_id as string] as Record<string, unknown> | undefined;
      const pkgId = m.package_id as string | null;
      const noj = pkgId ? latestNoj.get(pkgId) : undefined;
      return {
        id: m.id,
        kind: "match" as const,
        founderId: m.founder_id,
        packageId: pkgId,
        matchScore: m.match_score,
        status: m.status,
        createdAt: m.created_at,
        nojScore: noj?.total_score ?? null,
        confidence: confidenceFromScore(noj?.total_score ?? null),
        matchReasons: f
          ? buildMatchReasons(investorPref, {
              industry: String(f.industry ?? ""),
              region: String(f.operation_region ?? ""),
              stage: (f.current_stage as StartupStage) ?? "idea",
              capitalSeeking: Number(f.capital_seeking ?? 0)
            })
          : [],
        coInvestCount: coInvestCounts[m.founder_id as string] ?? 0,
        saved: savedIds.has(m.founder_id as string),
        founder: f
      };
    }),
    ...(shares ?? []).map((s) => {
      const f = founderMap[s.founder_id as string] as Record<string, unknown> | undefined;
      const pkgId = s.package_id as string;
      const noj = latestNoj.get(pkgId);
      return {
        id: s.id,
        kind: "share" as const,
        founderId: s.founder_id,
        packageId: pkgId,
        matchScore: 100,
        status: s.status,
        createdAt: s.sent_at,
        nojScore: noj?.total_score ?? null,
        confidence: confidenceFromScore(noj?.total_score ?? null),
        matchReasons: f
          ? buildMatchReasons(investorPref, {
              industry: String(f.industry ?? ""),
              region: String(f.operation_region ?? ""),
              stage: (f.current_stage as StartupStage) ?? "idea",
              capitalSeeking: Number(f.capital_seeking ?? 0)
            })
          : ["Inbound package share"],
        coInvestCount: coInvestCounts[s.founder_id as string] ?? 0,
        saved: savedIds.has(s.founder_id as string),
        founder: f
      };
    })
  ];

  return NextResponse.json({
    data: {
      shares: shares ?? [],
      matches: matches ?? [],
      founders: founderMap,
      packages: packageMap,
      nojScores: Object.fromEntries(latestNoj),
      coInvestCounts,
      savedFounderIds: [...savedIds],
      deals,
      access: pro ? "full" : "read_only"
    }
  });
}
