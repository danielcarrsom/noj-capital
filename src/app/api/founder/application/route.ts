import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/founder";

const schema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional().default(""),
  country: z.string().min(2),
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
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const payload = await request.json();
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid founder application." }, { status: 400 });
  }

  const { error } = await auth.supabase.from("founder_profiles").upsert(
    {
      user_id: auth.user.id,
      ...parsed.data
    },
    { onConflict: "user_id" }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
