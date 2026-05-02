import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";
import { parseJsonOrForm } from "@/lib/parse-json-or-form";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters.")
});

export async function POST(request: Request) {
  const raw = await parseJsonOrForm(request);
  const input = schema.safeParse({
    email: raw.email,
    password: raw.password
  });

  if (!input.success) {
    return NextResponse.json(
      { error: "Invalid credentials input.", fieldErrors: input.error.flatten().fieldErrors },
      { status: 400 }
    );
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
