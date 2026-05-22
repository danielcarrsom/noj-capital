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
  region: z.string().max(100).nullish(),
  avatar_url: z.string().max(500).nullish(),
  investor_type: z
    .enum(["vc", "accelerator", "angel", "family_office", "corporate_vc", "hedge_fund"])
    .nullish(),
  professional_info: z.string().max(500).nullish(),
  investment_thesis: z.string().max(2000).nullish(),
  min_ticket: z.number().nullish(),
  max_ticket: z.number().nullish(),
  email: z.string().max(200).nullish(),
  industries: z.array(z.union([industryEnum, z.string()])).optional()
});

function toProfileResponse(
  row: Record<string, unknown> | null,
  industries: string[],
  userId: string
) {
  if (!row) {
    return { user_id: userId, industries, bio: null };
  }
  const { professional_info, ...rest } = row;
  return {
    ...rest,
    bio: (professional_info as string | null) ?? null,
    industries
  };
}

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
    data: toProfileResponse(data as Record<string, unknown> | null, industries, auth.user.id),
    email: auth.user.email
  });
}

export async function PATCH(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  let bioFromForm: string | null | undefined = undefined;
  if ("bio" in body) {
    const bioRaw = body.bio;
    if (bioRaw === null) bioFromForm = null;
    else if (typeof bioRaw === "string") {
      if (bioRaw.length > 500) {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 });
      }
      bioFromForm = bioRaw;
    } else {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }
  }

  const { bio: _bio, ...bodyForSchema } = body;
  const parsed = patchSchema.safeParse(bodyForSchema);
  if (!parsed.success) {
    console.error("[investor/profile] PATCH validation failed", parsed.error.flatten());
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const { industries: rawIndustries, professional_info, ...profilePatch } = parsed.data;
  const industries =
    rawIndustries === undefined
      ? undefined
      : rawIndustries.filter((v): v is (typeof INVESTOR_INDUSTRIES)[number] =>
          (INVESTOR_INDUSTRIES as readonly string[]).includes(v)
        );

  const patch: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(profilePatch)) {
    if (value === undefined) continue;
    patch[key] = value;
  }

  const professionalInfo =
    bioFromForm !== undefined ? bioFromForm : professional_info;
  if (professionalInfo !== undefined) {
    patch.professional_info = professionalInfo;
  }

  if (patch.investor_type === "") patch.investor_type = null;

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

  let loadedIndustries: string[] = [];
  if (industries !== undefined) {
    loadedIndustries = industries;
  } else {
    const { data: prefs } = await auth.supabase
      .from("investor_preferences")
      .select("industries")
      .eq("investor_id", auth.user.id)
      .maybeSingle();
    loadedIndustries = Array.isArray(prefs?.industries) ? (prefs.industries as string[]) : [];
  }

  return NextResponse.json({
    data: toProfileResponse(data as Record<string, unknown>, loadedIndustries, auth.user.id)
  });
}
