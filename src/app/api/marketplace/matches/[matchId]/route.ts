import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { PlanTier } from "@/lib/types";

const statusSchema = z.enum(["sent", "viewed", "interested", "declined", "contacted"]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ matchId: string }> }
) {
  const { matchId } = await context.params;
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const parsed = z.object({ status: statusSchema }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const { data: profile } = await supabase.from("profiles").select("role,plan_tier").eq("id", user.id).maybeSingle();
  const role = profile?.role as "founder" | "investor" | "admin" | undefined;
  const plan =
    coercePlanTier(profile?.plan_tier as string | undefined, role) ??
    (role === "investor" ? ("free_investor" as PlanTier) : ("free_founder" as PlanTier));
  if (
    role === "investor" &&
    !canInvestorUseProDealTools(plan, role) &&
    (parsed.data.status === "interested" || parsed.data.status === "contacted")
  ) {
    return NextResponse.json(
      { error: "Investor Pro required to signal interest or contact founders from matches." },
      { status: 403 }
    );
  }

  const { data: row, error: fetchErr } = await supabase
    .from("marketplace_matches")
    .select("id,investor_id,founder_id")
    .eq("id", matchId)
    .maybeSingle();

  if (fetchErr || !row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (row.investor_id !== user.id && row.founder_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase
    .from("marketplace_matches")
    .update({ status: parsed.data.status })
    .eq("id", matchId);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
