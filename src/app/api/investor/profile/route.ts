import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";
import { INVESTOR_INDUSTRIES } from "@/lib/investor-industries";

const industryEnum = z.enum(
  INVESTOR_INDUSTRIES as unknown as [typeof INVESTOR_INDUSTRIES[number], ...typeof INVESTOR_INDUSTRIES[number][]]
);

const patchSchema = z.object({
  full_name: z.string().max(200).optional(),
  phone: z.string().max(50).optional().nullable(),
  country: z.string().max(100).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  investor_type: z
    .enum(["vc", "accelerator", "angel", "family_office", "corporate_vc", "hedge_fund"])
    .optional()
    .nullable(),
  bio: z.string().max(500).optional().nullable(),
  investment_thesis: z.string().max(2000).optional().nullable(),
  linkedin_url: z.string().max(300).optional().nullable(),
  website_url: z.string().max(300).optional().nullable(),
  years_investing: z.string().max(50).optional().nullable(),
  investments_count: z.string().max(50).optional().nullable(),
  avg_check_size: z.string().max(50).optional().nullable(),
  notification_prefs: z
    .object({
      email_new_package: z.boolean().optional(),
      email_score_updates: z.boolean().optional(),
      email_weekly_digest: z.boolean().optional()
    })
    .optional(),
  industries: z.array(industryEnum).optional()
});

export async function GET() {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.supabase
    .from("investor_profiles")
    .select("*")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: prefs } = await auth.supabase
    .from("investor_preferences")
    .select("industries")
    .eq("investor_id", auth.user.id)
    .maybeSingle();

  const industries = Array.isArray(prefs?.industries) ? (prefs.industries as string[]) : [];

  return NextResponse.json({
    data: data ? { ...data, industries } : null,
    email: auth.user.email
  });
}

export async function PATCH(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const { industries, ...profilePatch } = parsed.data;
  const patch = { ...profilePatch };
  if (patch.notification_prefs) {
    const { data: existing } = await auth.supabase
      .from("investor_profiles")
      .select("notification_prefs")
      .eq("user_id", auth.user.id)
      .maybeSingle();
    patch.notification_prefs = {
      ...((existing?.notification_prefs as Record<string, boolean>) ?? {}),
      ...patch.notification_prefs
    };
  }

  const { data, error } = await auth.supabase
    .from("investor_profiles")
    .update(patch)
    .eq("user_id", auth.user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (industries !== undefined) {
    const { data: existingPref } = await auth.supabase
      .from("investor_preferences")
      .select("id")
      .eq("investor_id", auth.user.id)
      .maybeSingle();

    if (existingPref) {
      const { error: prefErr } = await auth.supabase
        .from("investor_preferences")
        .update({ industries })
        .eq("investor_id", auth.user.id);
      if (prefErr) return NextResponse.json({ error: prefErr.message }, { status: 500 });
    } else {
      const { error: prefErr } = await auth.supabase.from("investor_preferences").insert({
        investor_id: auth.user.id,
        industries,
        regions: [],
        stages: [],
        company_size: [],
        entrepreneur_type: []
      });
      if (prefErr) return NextResponse.json({ error: prefErr.message }, { status: 500 });
    }
  }

  let responseData = data;
  if (industries !== undefined && data) {
    responseData = { ...data, industries };
  } else if (data) {
    const { data: prefs } = await auth.supabase
      .from("investor_preferences")
      .select("industries")
      .eq("investor_id", auth.user.id)
      .maybeSingle();
    const loaded = Array.isArray(prefs?.industries) ? (prefs.industries as string[]) : [];
    responseData = { ...data, industries: loaded };
  }

  return NextResponse.json({ data: responseData });
}
