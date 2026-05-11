import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/founder";

const schema = z.object({
  email: z.string().email(),
  name: z.string().max(200).optional(),
  company: z.string().max(200).optional(),
  message: z.string().min(10).max(8000)
});

export async function POST(request: Request) {
  const auth = await requireUser();
  const body = await request.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid form." }, { status: 400 });
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.from("sales_inquiries").insert({
      email: parsed.data.email,
      name: parsed.data.name ?? null,
      company: parsed.data.company ?? null,
      message: parsed.data.message,
      user_id: auth?.user.id ?? null
    });
    if (error) {
      if (/relation|does not exist/i.test(error.message)) {
        return NextResponse.json(
          {
            error:
              "Sales inquiries table not found. Run supabase/phase11_plan_tiers_v2.sql in the Supabase SQL editor."
          },
          { status: 503 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } catch {
    return NextResponse.json({ error: "Could not save inquiry." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
