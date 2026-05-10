import { NextResponse, type NextRequest } from "next/server";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/route-handler";

const DEFAULT_NEXT = "/auth/reset-password";

function safeNextPath(raw: string | null): string {
  if (!raw) return DEFAULT_NEXT;
  const trimmed = raw.trim().slice(0, 512);
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return DEFAULT_NEXT;
  return trimmed;
}

function redirectAbsolute(requestUrl: URL, pathnameWithSearch: string): NextResponse {
  return NextResponse.redirect(new URL(pathnameWithSearch, requestUrl.origin));
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextPath = safeNextPath(requestUrl.searchParams.get("next"));

  const oauthError = requestUrl.searchParams.get("error");
  const oauthErrorDescription =
    requestUrl.searchParams.get("error_description") ?? oauthError ?? "";

  const redirectForgotWithMessage = (message: string) =>
    redirectAbsolute(
      requestUrl,
      `/auth/forgot-password?error=${encodeURIComponent(message)}`
    );

  if (oauthError) {
    return redirectForgotWithMessage(oauthErrorDescription || oauthError);
  }

  const redirectTarget = new URL(nextPath, requestUrl.origin);

  /** PKCE: exchange auth code for a session and persist cookies on the redirect response. */
  if (code) {
    const response = NextResponse.redirect(redirectTarget);
    const supabase = createRouteHandlerSupabaseClient(request, response);

    if (!supabase) {
      return redirectForgotWithMessage(
        "Missing NEXT_PUBLIC_SUPABASE_URL or publishable/anon key on the server."
      );
    }

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return redirectAbsolute(
        requestUrl,
        `/auth/reset-password?error=${encodeURIComponent(error.message)}`
      );
    }

    return response;
  }

  /** Non-PKCE recovery links (token_hash) — still establish session server-side. */
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");

  if (tokenHash && type === "recovery") {
    const response = NextResponse.redirect(redirectTarget);
    const supabase = createRouteHandlerSupabaseClient(request, response);

    if (!supabase) {
      return redirectForgotWithMessage(
        "Missing NEXT_PUBLIC_SUPABASE_URL or publishable/anon key on the server."
      );
    }

    const { error } = await supabase.auth.verifyOtp({
      type: "recovery",
      token_hash: tokenHash
    });

    if (error) {
      return redirectAbsolute(
        requestUrl,
        `/auth/reset-password?error=${encodeURIComponent(error.message)}`
      );
    }

    return response;
  }

  return redirectForgotWithMessage(
    "Missing authorization code. Use the latest link from your reset email, or request a new one."
  );
}
