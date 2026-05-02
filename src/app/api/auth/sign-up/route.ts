import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";
import { parseJsonOrForm } from "@/lib/parse-json-or-form";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["founder", "investor"], {
    errorMap: () => ({ message: "Choose Founder or Investor." })
  })
});

export async function POST(request: Request) {
  const raw = await parseJsonOrForm(request);
  const input = schema.safeParse({
    email: raw.email,
    password: raw.password,
    role: raw.role
  });

  if (!input.success) {
    const fieldErrors = input.error.flatten().fieldErrors;
    return NextResponse.json(
      { error: "Invalid form fields.", fieldErrors },
      { status: 400 }
    );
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

  /*
   * Profile row must exist for dashboards. RLS policy `profiles_insert_own` requires
   * auth.uid() = id, but right after signUp there is often no JWT yet (email confirmation
   * enabled, or cookies not bound for the next call in the same handler). Bootstrap the
   * row with the service role — only for the id returned by signUp.
   */
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceKey) {
    return NextResponse.json(
      {
        error:
          "Server is missing SUPABASE_SERVICE_ROLE_KEY. Add it to .env / Vercel so the initial profile row can be created after sign-up."
      },
      { status: 500 }
    );
  }

  const admin = createAdminClient();
  const { error: insertError } = await admin.from("profiles").insert({
    id: data.user.id,
    role: input.data.role,
    plan_tier: "free"
  });

  if (insertError) {
    if (isMissingDatabaseObjectError(insertError)) {
      return NextResponse.redirect(new URL("/auth/sign-up?notice=database", request.url));
    }
    /* Unique violation: profile row already exists (retry / trigger). */
    if (insertError.code !== "23505") {
      return NextResponse.json({ error: insertError.message }, { status: 400 });
    }
  }

  const nextPath =
    input.data.role === "investor" ? "/dashboard/investor" : "/dashboard/founder";
  return NextResponse.redirect(new URL(nextPath, request.url));
}
