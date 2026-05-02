import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  path: z.enum(["founder", "investor"])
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

  const role = parsed.data.path === "founder" ? "founder" : "investor";

  const { data: existing } = await supabase.from("profiles").select("plan_tier").eq("id", user.id).maybeSingle();

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      role,
      plan_tier: (existing?.plan_tier as "free" | "investor_ready" | "growth" | undefined) ?? "free",
      updated_at: new Date().toISOString()
    },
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
