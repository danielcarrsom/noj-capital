import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["founder", "investor"])
});

export async function POST(request: Request) {
  const formData = await request.formData();
  const input = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role")
  });

  if (!input.success) {
    return NextResponse.json({ error: "Invalid form fields." }, { status: 400 });
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return NextResponse.redirect(new URL("/auth/sign-up?notice=supabase_env", request.url));
  }

  const { data, error } = await supabase.auth.signUp({
    email: input.data.email,
    password: input.data.password
  });

  if (error || !data.user) {
    return NextResponse.json({ error: error?.message ?? "Sign-up failed." }, { status: 400 });
  }

  const { error: insertError } = await supabase.from("profiles").insert({
    id: data.user.id,
    role: input.data.role,
    plan_tier: "free"
  });

  if (insertError) {
    if (isMissingDatabaseObjectError(insertError)) {
      return NextResponse.redirect(new URL("/auth/sign-up?notice=database", request.url));
    }
    return NextResponse.json({ error: insertError.message }, { status: 400 });
  }

  const nextPath =
    input.data.role === "investor" ? "/dashboard/investor" : "/dashboard/founder";
  return NextResponse.redirect(new URL(nextPath, request.url));
}
