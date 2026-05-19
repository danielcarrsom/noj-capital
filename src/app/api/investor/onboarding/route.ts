import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  step: z.number().int().min(1).max(3),
  personal: z
    .object({
      full_name: z.string().min(2),
      phone: z.string().optional().default(""),
      country: z.string().min(2),
      city: z.string().optional().default(""),
      avatar_url: z.string().url().optional().or(z.literal(""))
    })
    .optional(),
  investor_type: z
    .enum(["vc", "accelerator", "angel", "family_office", "corporate_vc", "hedge_fund"])
    .optional(),
  thesis: z
    .object({
      industries: z.array(z.string()).min(1),
      regions: z.array(z.string()).default([]),
      stages: z.array(z.enum(["idea", "pre_seed", "seed", "series_a", "series_b_plus"])).min(1),
      ticket_min_cents: z.number().int().min(0),
      ticket_max_cents: z.number().int().min(0),
      entrepreneur_preference: z.string().optional().default("")
    })
    .optional()
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "investor") {
    return NextResponse.json({ error: "Investors only" }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { step, personal, investor_type, thesis } = parsed.data;

  if (step === 1 && personal) {
    const { error } = await supabase.from("investor_profiles").upsert(
      {
        user_id: user.id,
        full_name: personal.full_name,
        phone: personal.phone || null,
        country: personal.country,
        city: personal.city || null,
        avatar_url: personal.avatar_url || null,
        region: personal.country
      },
      { onConflict: "user_id" }
    );
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (step === 2 && investor_type) {
    const { error } = await supabase
      .from("investor_profiles")
      .update({ investor_type })
      .eq("user_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (step === 3 && thesis) {
    await supabase.from("investor_preferences").delete().eq("investor_id", user.id);
    const { error: pErr } = await supabase.from("investor_preferences").insert({
      investor_id: user.id,
      industries: thesis.industries,
      regions: thesis.regions,
      stages: thesis.stages,
      company_size: [],
      entrepreneur_type: thesis.entrepreneur_preference
        ? [thesis.entrepreneur_preference]
        : []
    });
    if (pErr) return NextResponse.json({ error: pErr.message }, { status: 400 });

    const { error: tErr } = await supabase
      .from("investor_profiles")
      .update({
        min_ticket: thesis.ticket_min_cents / 100,
        max_ticket: Math.max(thesis.ticket_max_cents / 100, thesis.ticket_min_cents / 100),
        onboarding_completed_at: new Date().toISOString()
      })
      .eq("user_id", user.id);
    if (tErr) return NextResponse.json({ error: tErr.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
