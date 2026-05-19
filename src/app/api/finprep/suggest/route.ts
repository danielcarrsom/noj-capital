import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/founder";

const schema = z.object({
  resource_name: z.string().min(2).max(300),
  url: z.string().url().max(2000),
  reason: z.string().min(10).max(4000)
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid suggestion." }, { status: 400 });
  }

  const auth = await requireUser();
  const userId = auth?.user.id ?? null;

  try {
    const admin = createAdminClient();
    const { error } = await admin.from("finprep_suggestions").insert({
      user_id: userId,
      resource_name: parsed.data.resource_name,
      url: parsed.data.url,
      reason: parsed.data.reason
    });
    if (error) {
      if (/relation|does not exist/i.test(error.message)) {
        return NextResponse.json(
          {
            error:
              "Suggestions table not found. Run supabase/phase13_finprep_bookmarks.sql in the Supabase SQL editor."
          },
          { status: 503 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } catch {
    return NextResponse.json({ error: "Could not save suggestion." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
