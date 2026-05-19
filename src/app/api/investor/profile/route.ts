import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";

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
    .optional()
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
  return NextResponse.json({
    data,
    email: auth.user.email
  });
}

export async function PATCH(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const patch = { ...parsed.data };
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
  return NextResponse.json({ data });
}
