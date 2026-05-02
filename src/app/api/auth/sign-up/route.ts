import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { dashboardPathForRole } from "@/lib/auth-redirect";
import { createAdminClient } from "@/lib/supabase/admin";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";
import { createSupabaseAuthRouteClient } from "@/lib/supabase/auth-route-handler";
import { parseJsonOrForm } from "@/lib/parse-json-or-form";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["founder", "investor"], {
    errorMap: () => ({ message: "Choose Founder or Investor." })
  })
});

export async function POST(request: NextRequest) {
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

  const origin = request.nextUrl.origin;
  const redirectTo = (pathname: string) => NextResponse.redirect(new URL(pathname, origin));

  const destPath = dashboardPathForRole(input.data.role) ?? "/portal/founder";
  const response = redirectTo(destPath);
  const supabase = createSupabaseAuthRouteClient(request, response);
  if (!supabase) {
    return redirectTo("/auth/sign-up?notice=supabase_env");
  }

  const { data, error } = await supabase.auth.signUp({
    email: input.data.email,
    password: input.data.password
  });

  if (error || !data.user) {
    return NextResponse.json({ error: error?.message ?? "Sign-up failed." }, { status: 400 });
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceKey) {
    await supabase.auth.signOut();
    response.headers.set("Location", new URL("/auth/sign-up?notice=service_role", origin).toString());
    return response;
  }

  const admin = createAdminClient();
  const { error: insertError } = await admin.from("profiles").insert({
    id: data.user.id,
    role: input.data.role,
    plan_tier: "free"
  });

  if (insertError) {
    if (isMissingDatabaseObjectError(insertError)) {
      await supabase.auth.signOut();
      response.headers.set("Location", new URL("/auth/sign-up?notice=database", origin).toString());
      return response;
    }
    if (insertError.code !== "23505") {
      await supabase.auth.signOut();
      return NextResponse.json({ error: insertError.message }, { status: 400 });
    }
  }

  response.headers.set("Location", new URL(destPath, origin).toString());
  return response;
}
