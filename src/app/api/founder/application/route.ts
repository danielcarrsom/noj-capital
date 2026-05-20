import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/founder";

const avatarUrlField = z.string().url().optional().or(z.literal(""));

const schema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional().default(""),
  country: z.string().min(2),
  city: z.string().optional().default(""),
  avatar_url: avatarUrlField.optional(),
  team_size: z.coerce.number().int().min(0).optional().default(0),
  company_name: z.string().min(2),
  roc_number: z.string().optional().default(""),
  industry: z.string().min(2),
  operation_region: z.string().min(2),
  year_founded: z.coerce.number().int().min(1900).max(2100),
  annual_revenue: z.coerce.number().min(0),
  employee_count: z.coerce.number().int().min(0),
  business_description: z.string().min(10),
  website: z.string().optional().default(""),
  legal_entity_type: z.string().optional().default(""),
  current_stage: z.enum(["idea", "pre_seed", "seed", "series_a", "series_b_plus"]),
  capital_seeking: z.coerce.number().min(0),
  use_of_funds: z.string().min(10),
  previous_funding_raised: z.coerce.number().min(0)
});

export async function GET() {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.supabase
    .from("founder_profiles")
    .select("*")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    data: { ...(data ?? {}), user_id: auth.user.id }
  });
}

function stripNulls(row: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null && v !== undefined)) as Record<
    string,
    unknown
  >;
}

function baseDefaults() {
  const y = new Date().getFullYear();
  return {
    full_name: "",
    phone: "",
    country: "",
    city: "",
    team_size: 0,
    company_name: "",
    roc_number: "",
    industry: "",
    operation_region: "",
    year_founded: y,
    annual_revenue: 0,
    employee_count: 0,
    business_description: "",
    website: "",
    legal_entity_type: "",
    current_stage: "idea" as const,
    capital_seeking: 0,
    use_of_funds: "",
    previous_funding_raised: 0,
    avatar_url: ""
  };
}

const avatarOnlySchema = z.object({ avatar_url: avatarUrlField });

export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: existing } = await auth.supabase
    .from("founder_profiles")
    .select("*")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  const payload = await request.json().catch(() => ({}));

  const avatarOnly = avatarOnlySchema.safeParse(payload);
  if (avatarOnly.success && Object.keys(payload as object).length === 1) {
    const { error } = await auth.supabase.from("founder_profiles").upsert(
      {
        user_id: auth.user.id,
        avatar_url: avatarOnly.data.avatar_url || null
      },
      { onConflict: "user_id" }
    );
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  const partial = schema.partial().safeParse(payload);
  if (!partial.success) {
    return NextResponse.json({ error: "Invalid founder application." }, { status: 400 });
  }

  const merged = {
    ...baseDefaults(),
    ...stripNulls((existing ?? {}) as Record<string, unknown>),
    ...stripNulls(partial.data as Record<string, unknown>)
  } as Record<string, unknown>;

  if (typeof merged.operation_region === "string" && !merged.operation_region.trim() && typeof merged.country === "string") {
    merged.operation_region = merged.country;
  }
  if (typeof merged.use_of_funds !== "string" || !merged.use_of_funds.trim()) {
    merged.use_of_funds = "To be completed in the full application.";
  }
  if (typeof merged.business_description !== "string" || !merged.business_description.trim()) {
    merged.business_description = "Describe your startup (min 10 characters required).";
  }

  const parsed = schema.safeParse(merged);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid founder application." }, { status: 400 });
  }

  const avatarUrl =
    typeof merged.avatar_url === "string" && merged.avatar_url.trim() ? merged.avatar_url.trim() : null;

  const { error } = await auth.supabase.from("founder_profiles").upsert(
    {
      user_id: auth.user.id,
      ...parsed.data,
      avatar_url: avatarUrl
    },
    { onConflict: "user_id" }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
