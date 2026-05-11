import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

const statusSchema = z.enum(["sent", "viewed", "interested", "declined", "contacted"]);

export async function PATCH(_request: Request, context: { params: Promise<{ shareId: string }> }) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { shareId } = await context.params;
  const body = await _request.json().catch(() => ({}));
  const parsed = z.object({ status: statusSchema }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "investor") ?? ("free_investor" as PlanTier);
  if (
    !canInvestorUseProDealTools(plan, auth.profile.role as UserRole) &&
    (parsed.data.status === "interested" || parsed.data.status === "contacted")
  ) {
    return NextResponse.json(
      { error: "Investor Pro required to signal interest or contact founders." },
      { status: 403 }
    );
  }

  const admin = createAdminClient();
  const { data: row } = await admin.from("package_shares").select("id,investor_id").eq("id", shareId).maybeSingle();
  if (!row || row.investor_id !== auth.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { error } = await admin.from("package_shares").update({ status: parsed.data.status }).eq("id", shareId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
