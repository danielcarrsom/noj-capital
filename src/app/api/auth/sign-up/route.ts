import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";
import { createSupabaseAuthRouteClient } from "@/lib/supabase/auth-route-handler";
import { parseJsonOrForm } from "@/lib/parse-json-or-form";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  plan: z.string().optional()
});

function friendlyError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid path") || m.includes("request url")) return "__supabase_url__";
  if (m.includes("already registered") || m.includes("already in use") || m.includes("email address is already")) {
    return "already_registered";
  }
  if (m.includes("invalid email") || m.includes("valid email")) return "invalid_email";
  if (m.includes("password")) return "weak_password";
  return encodeURIComponent(msg);
}

export async function POST(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const redirectTo = (pathname: string) => NextResponse.redirect(new URL(pathname, origin));

  let planForCatch = "";

  try {
    const raw = await parseJsonOrForm(request);
    const plan = typeof raw.plan === "string" && raw.plan ? raw.plan : undefined;
    planForCatch = plan ?? "";
    const planParam = plan ? `&plan=${encodeURIComponent(plan)}` : "";
    const submitted = "&submitted=1";

    // eslint-disable-next-line no-console
    console.log("[api/auth/sign-up] parsed body keys", Object.keys(raw), "plan=", plan);

    const input = schema.safeParse({
      email: raw.email,
      password: raw.password,
      plan
    });

    if (!input.success) {
      const errs = input.error.flatten().fieldErrors;
      const first = errs.email?.[0] ?? errs.password?.[0] ?? "Invalid form fields.";
      // eslint-disable-next-line no-console
      console.log("[api/auth/sign-up] validation failed", first);
      return redirectTo(`/auth/sign-up?error=${encodeURIComponent(first)}${planParam}${submitted}`);
    }

    const destPath = plan ? `/post-login?plan=${encodeURIComponent(plan)}` : "/post-login";
    const response = redirectTo(destPath);
    const supabase = createSupabaseAuthRouteClient(request, response);
    if (!supabase) {
      // eslint-disable-next-line no-console
      console.warn("[api/auth/sign-up] createSupabaseAuthRouteClient returned null (missing URL/key)");
      return redirectTo(`/auth/sign-up?notice=supabase_env${planParam}${submitted}`);
    }

    const { data, error } = await supabase.auth.signUp({
      email: input.data.email,
      password: input.data.password
    });

    if (error || !data.user) {
      const msg = error?.message ?? "Sign-up failed.";
      // eslint-disable-next-line no-console
      console.log("[api/auth/sign-up] signUp error or no user", { msg, hasUser: Boolean(data?.user) });
      const code = friendlyError(msg);

      if (code === "__supabase_url__") {
        return redirectTo(`/auth/sign-up?notice=supabase_url${planParam}${submitted}`);
      }

      if (code === "already_registered") {
        return redirectTo(`/auth/sign-in?error=already_registered${planParam}`);
      }

      return redirectTo(`/auth/sign-up?error=${code}${planParam}${submitted}`);
    }

    // eslint-disable-next-line no-console
    console.log("[api/auth/sign-up] signUp ok", {
      userId: data.user.id,
      hasSession: Boolean(data.session),
      plan
    });

    // Email confirmation enabled → no session cookie yet; send user to sign-in with context.
    if (!data.session) {
      // eslint-disable-next-line no-console
      console.log("[api/auth/sign-up] no session after signUp — likely email confirmation required");
      return redirectTo(`/auth/sign-in?notice=check_email${planParam}`);
    }

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!serviceKey) {
      await supabase.auth.signOut();
      return redirectTo(`/auth/sign-up?notice=service_role${planParam}${submitted}`);
    }

    const admin = createAdminClient();
    const { error: insertError } = await admin.from("profiles").insert({
      id: data.user.id,
      role: null,
      plan_tier: null
    });

    if (insertError) {
      if (isMissingDatabaseObjectError(insertError)) {
        await supabase.auth.signOut();
        return redirectTo(`/auth/sign-up?notice=database${planParam}${submitted}`);
      }
      if (insertError.code !== "23505") {
        await supabase.auth.signOut();
        return redirectTo(`/auth/sign-up?error=${encodeURIComponent(insertError.message)}${planParam}${submitted}`);
      }
    }

    response.headers.set("Location", new URL(destPath, origin).toString());
    // eslint-disable-next-line no-console
    console.log("[api/auth/sign-up] success → redirect", destPath);
    return response;
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("[api/auth/sign-up] unhandled exception", e);
    const msg = e instanceof Error ? e.message : "Unexpected error";
    const p = planForCatch ? `&plan=${encodeURIComponent(planForCatch)}` : "";
    return redirectTo(`/auth/sign-up?error=${encodeURIComponent(msg)}${p}&submitted=1`);
  }
}
