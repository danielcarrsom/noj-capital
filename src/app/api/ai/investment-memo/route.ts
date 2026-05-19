import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

const MODEL = "claude-sonnet-4-20250514";
const bodySchema = z.object({ package_id: z.string().uuid() });

export async function POST(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "investor") ?? ("free_investor" as PlanTier);
  if (!canInvestorUseProDealTools(plan, auth.profile.role as UserRole)) {
    return NextResponse.json({ error: "Investor Pro required" }, { status: 403 });
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ error: "ANTHROPIC_API_KEY is not configured." }, { status: 503 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "package_id required" }, { status: 400 });

  const admin = createAdminClient();
  const { data: pkg } = await admin
    .from("packages")
    .select("id,founder_id,status,readiness_score,summary,issues,warnings")
    .eq("id", parsed.data.package_id)
    .maybeSingle();
  if (!pkg) return NextResponse.json({ error: "Package not found" }, { status: 404 });

  const [{ data: founder }, { data: noj }, { data: docs }] = await Promise.all([
    admin.from("founder_profiles").select("*").eq("user_id", pkg.founder_id).maybeSingle(),
    admin
      .from("noj_scores")
      .select("total_score,breakdown,category_scores")
      .eq("package_id", parsed.data.package_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    admin.from("package_documents").select("document_type,status").eq("package_id", parsed.data.package_id)
  ]);

  const prompt = `Write a professional investment memo in Markdown (2-3 pages) for an investor reviewing this LATAM startup package.

Include sections: Executive Summary, Company Overview, Market Opportunity, Financial Overview, Team Assessment, Risk Factors, NOJ Score Analysis, Investment Recommendation (Pass/Watch/Invest).

Data:
${JSON.stringify({ founder, pkg, noj, docs }, null, 2)}`;

  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }]
    })
  });

  const json = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    return NextResponse.json({ error: json.error?.message ?? "AI request failed" }, { status: 502 });
  }

  const text =
    json.content?.find((b: { type: string }) => b.type === "text")?.text ??
    "Could not generate memo.";

  return NextResponse.json({ memo: text });
}
