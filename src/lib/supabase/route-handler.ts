import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import {
  getRawSupabaseUrlFromEnv,
  getSupabasePublishableOrAnonKey,
  normalizeSupabaseProjectUrl
} from "./env";

/**
 * Supabase client for Route Handlers: reads cookies from the request and writes
 * auth cookies onto the outgoing Response (required for PKCE code exchange).
 */
export function createRouteHandlerSupabaseClient(request: NextRequest, response: NextResponse) {
  const publicKey = getSupabasePublishableOrAnonKey();
  const raw = getRawSupabaseUrlFromEnv();
  const url = raw ? normalizeSupabaseProjectUrl(raw) : null;

  if (!url || !publicKey) {
    return null;
  }

  return createServerClient(url, publicKey, {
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
