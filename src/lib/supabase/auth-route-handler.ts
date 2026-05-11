import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import {
  getRawSupabaseUrlFromEnv,
  getSupabasePublishableOrAnonKey,
  normalizeSupabaseProjectUrl
} from "@/lib/supabase/env";

/**
 * Supabase client for Route Handlers that perform auth (sign-in / sign-up).
 * Cookie writes must attach to the same {@link NextResponse} you return (including redirects),
 * otherwise the session is lost and middleware sends users back to sign-in.
 */
export function createSupabaseAuthRouteClient(request: NextRequest, response: NextResponse) {
  const key = getSupabasePublishableOrAnonKey();
  const url = normalizeSupabaseProjectUrl(getRawSupabaseUrlFromEnv());
  if (!url || !key) return null;

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      }
    }
  });
}
