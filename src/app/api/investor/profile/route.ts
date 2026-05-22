import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";
import { INVESTOR_INDUSTRIES } from "@/lib/investor-industries";

const industryEnum = z.enum(
  INVESTOR_INDUSTRIES as unknown as [typeof INVESTOR_INDUSTRIES[number], ...typeof INVESTOR_INDUSTRIES[number][]]
);

const patchSchema = z.object({
  full_name: z.string().max(200).nullish(),
  phone: z.string().max(50).nullish(),
  country: z.string().max(100).nullish(),
  city: z.string().max(100).nullish(),
  avatar_url: z.string().max(500).nullish(),
  investor_type: z
    .enum(["vc", "accelerator", "angel", "family_office", "corporate_vc", "hedge_fund"])
    .nullish(),
  bio: z.string().max(500).nullish(),
  investment_thesis: z.string().max(2000).nullish(),
  linkedin_url: z.string().max(300).nullish(),
  website_url: z.string().max(300).nullish(),
  years_investing: z.string().max(50).nullish(),
  investments_count: z.string().max(50).nullish(),
  avg_check_size: z.string().max(50).nullish(),
  notification_prefs: z
    .object({
      email_new_package: z.boolean().optional(),
      email_score_updates: z.boolean().optional(),
      email_weekly_digest: z.boolean().optional()
    })
    .nullish(),
  industries: z.array(z.union([industryEnum, z.string()])).optional()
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
    data: data ? { ...data, industries } : { user_id: auth.user.id, industries },
    email: auth.user.email
  });
}

export async function PATCH(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    console.error("[investor/profile] PATCH validation failed", parsed.error.flatten());
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { industries: rawIndustries, ...profilePatch } = parsed.data;
  const industries =
    rawIndustries === undefined
      ? undefined
      : rawIndustries.filter((v): v is (typeof INVESTOR_INDUSTRIES)[number] =>
          (INVESTOR_INDUSTRIES as readonly string[]).includes(v)
        );

  const patch: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(profilePatch)) {
    if (value === undefined) continue;
    // notification_prefs is NOT NULL in DB — omit null so upsert keeps the default/merged value
    if (key === "notification_prefs" && value === null) continue;
    patch[key] = value;
  }
  if (patch.investor_type === "") patch.investor_type = null;

  if (patch.notification_prefs) {
    const { data: existing } = await auth.supabase
      .from("investor_profiles")
      .select("notification_prefs")
      .eq("user_id", auth.user.id)
      .maybeSingle();
    patch.notification_prefs = {
      ...((existing?.notification_prefs as Record<string, boolean>) ?? {}),
      ...(patch.notification_prefs as Record<string, boolean>)
    };
  }

  const { data, error } = await auth.supabase
    .from("investor_profiles")
    .upsert({ user_id: auth.user.id, ...patch }, { onConflict: "user_id" })
    .select()
    .single();

  if (error) {
    console.error("[investor/profile] investor_profiles upsert failed", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (industries !== undefined) {
    const { error: prefErr } = await auth.supabase.from("investor_preferences").upsert(
      {
        investor_id: auth.user.id,
        industries,
        regions: [],
        stages: [],
        company_size: [],
        entrepreneur_type: []
      },
      { onConflict: "investor_id" }
    );
    if (prefErr) {
      console.error("[investor/profile] investor_preferences upsert failed", prefErr);
      return NextResponse.json({ error: prefErr.message }, { status: 500 });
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
