import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { POST_LOGIN_CHOICE_PATH } from "@/lib/auth-redirect";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";
import { createSupabaseAuthRouteClient } from "@/lib/supabase/auth-route-handler";
import { parseJsonOrForm } from "@/lib/parse-json-or-form";

/**
 * Optional JSON/programmatic sign-in. Always responds with **redirects** (303) so
 * browser navigations never end on a JSON body at this URL. Prefer the
 * `/auth/sign-in` Server Action for the HTML form.
 */
const schema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email."),
  password: z.string().min(1, "Password is required.")
});

function redirectTo(origin: string, pathname: string, query?: Record<string, string>) {
  const u = new URL(pathname, origin);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      u.searchParams.set(k, v);
    }
  }
  return NextResponse.redirect(u.toString(), 303);
}

export async function POST(request: NextRequest) {
  const origin = request.nextUrl.origin;

  const raw = await parseJsonOrForm(request);
  const input = schema.safeParse({
    email: raw.email,
    password: raw.password
  });

  if (!input.success) {
    return redirectTo(origin, "/auth/sign-in", { error: "Enter a valid email and password." });
  }

  const response = NextResponse.redirect(new URL(POST_LOGIN_CHOICE_PATH, origin).toString(), 303);
  const supabase = createSupabaseAuthRouteClient(request, response);
  if (!supabase) {
    return redirectTo(origin, "/auth/sign-in", { notice: "supabase_env" });
  }

  const email = input.data.email.trim().toLowerCase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: input.data.password
  });

  if (error || !data.user) {
    const message = (error?.message ?? "").trim() || "Could not sign in.";
    return redirectTo(origin, "/auth/sign-in", { error: message });
  }

  const { error: profileError } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();

  if (isMissingDatabaseObjectError(profileError)) {
    await supabase.auth.signOut();
    response.headers.set("Location", new URL("/auth/sign-in?notice=database", origin).toString());
    return response;
  }

  response.headers.set("Location", new URL(POST_LOGIN_CHOICE_PATH, origin).toString());
  return response;
}
