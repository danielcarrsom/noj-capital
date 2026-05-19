import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";
import { canInvestorUseProDealTools, coercePlanTier } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

const patchSchema = z.object({
  company_name: z.string().min(1).max(200).optional(),
  founder_user_id: z.string().uuid().optional().nullable(),
  package_id: z.string().uuid().optional().nullable(),
  investment_date: z.string().optional().nullable(),
  investment_amount: z.number().optional().nullable(),
  equity_pct: z.number().optional().nullable(),
  status: z.enum(["active", "exited", "written_off"]).optional(),
  notes: z.string().max(5000).optional().nullable(),
  next_followup: z.string().optional().nullable()
});

async function assertPro(auth: NonNullable<Awaited<ReturnType<typeof requireUserRole>>>) {
  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "investor") ?? ("free_investor" as PlanTier);
  return canInvestorUseProDealTools(plan, auth.profile.role as UserRole);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await assertPro(auth))) return NextResponse.json({ error: "Investor Pro required" }, { status: 403 });

  const { id } = await params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const { data, error } = await auth.supabase
    .from("investor_portfolio")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("investor_id", auth.user.id)
    .select()
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await assertPro(auth))) return NextResponse.json({ error: "Investor Pro required" }, { status: 403 });

  const { id } = await params;
  const { error } = await auth.supabase
    .from("investor_portfolio")
    .delete()
    .eq("id", id)
    .eq("investor_id", auth.user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
