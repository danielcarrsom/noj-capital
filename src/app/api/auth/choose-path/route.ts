import { NextResponse } from "next/server";
import { z } from "zod";
import { completeRoleAndStripeCheckout, isPaidCheckoutPlan } from "@/lib/auth-paid-checkout";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  path: z.enum(["founder", "investor"]),
  plan: z.string().optional()
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const requestedPlan = parsed.data.plan;

  if (isPaidCheckoutPlan(requestedPlan)) {
    const pathMatches =
      (requestedPlan === "verified_founder" && parsed.data.path === "founder") ||
      (requestedPlan === "investor_pro" && parsed.data.path === "investor");
    if (!pathMatches) {
      return NextResponse.json({ error: "Plan does not match selected role." }, { status: 400 });
    }

    const result = await completeRoleAndStripeCheckout(supabase, user, requestedPlan);
    if (result.ok) {
      return NextResponse.json({ ok: true, checkoutUrl: result.checkoutUrl });
    }
    if (result.phase === "profile") {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }
    return NextResponse.json({ error: result.message, next: result.next }, { status: 502 });
  }

  const role = parsed.data.path === "founder" ? "founder" : "investor";
  const plan_tier = role === "founder" ? "free_founder" : "free_investor";

  const { error } = await supabase.from("profiles").upsert(
    { id: user.id, role, plan_tier, updated_at: new Date().toISOString() },
    { onConflict: "id" }
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (role === "founder") {
    await supabase.from("founder_profiles").upsert({ user_id: user.id }, { onConflict: "user_id" });
  } else {
    await supabase.from("investor_profiles").upsert({ user_id: user.id }, { onConflict: "user_id" });
  }

  const next = role === "founder" ? "/portal/founder" : "/portal/investor";
  return NextResponse.json({ ok: true, next });
}
