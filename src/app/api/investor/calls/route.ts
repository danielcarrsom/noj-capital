import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

const bodySchema = z.object({
  founder_id: z.string().uuid(),
  match_id: z.string().uuid().optional(),
  scheduled_at: z.string().datetime(),
  duration_minutes: z.number().int().min(15).max(180).optional(),
  notes: z.string().max(2000).optional()
});

export async function POST(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "investor") ?? ("free_investor" as PlanTier);
  if (!canInvestorUseProDealTools(plan, auth.profile.role as UserRole)) {
    return NextResponse.json({ error: "Investor Pro required" }, { status: 403 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const { data, error } = await auth.supabase
    .from("investor_calls")
    .insert({
      investor_id: auth.user.id,
      founder_id: parsed.data.founder_id,
      match_id: parsed.data.match_id ?? null,
      scheduled_at: parsed.data.scheduled_at,
      duration_minutes: parsed.data.duration_minutes ?? 30,
      notes: parsed.data.notes ?? null,
      status: "scheduled"
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
