import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  const formData = await request.formData();
  const input = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });

  if (!input.success) {
    return NextResponse.json({ error: "Invalid credentials input." }, { status: 400 });
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return NextResponse.redirect(new URL("/auth/sign-in?notice=supabase_env", request.url));
  }

  const { data, error } = await supabase.auth.signInWithPassword(input.data);
  if (error || !data.user) {
    return NextResponse.json({ error: "Authentication failed." }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (isMissingDatabaseObjectError(profileError)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL("/auth/sign-in?notice=database", request.url));
  }

  const redirectPath = profile?.role === "investor" ? "/dashboard/investor" : "/dashboard/founder";
  return NextResponse.redirect(new URL(redirectPath, request.url));
}
