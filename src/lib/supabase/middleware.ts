import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { getRawSupabaseUrlFromEnv, getSupabasePublishableOrAnonKey, normalizeSupabaseProjectUrl } from "./env";

/**
 * Refreshes the Auth session and returns the response that carries updated cookies.
 * Call from root `middleware.ts` on every matched request (see Supabase Next.js SSR guide).
 */
export async function updateSession(request: NextRequest) {
  const url = normalizeSupabaseProjectUrl(getRawSupabaseUrlFromEnv());
  const key = getSupabasePublishableOrAnonKey();
  if (!url || !key) {
    return { response: NextResponse.next(), user: null as null };
  }

  /*
   * Next.js 15 expects `request` to be `{ headers: Headers }`, not the raw NextRequest.
   * Passing the wrong shape can throw during `handleMiddlewareField` (E119) and yield 500s.
   */
  let supabaseResponse = NextResponse.next({
    request: {
      headers: new Headers(request.headers)
    }
  });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({
          request: {
            headers: new Headers(request.headers)
          }
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      }
    }
  });

  const {
    data: { user }
  } = await supabase.auth.getUser();

  return { response: supabaseResponse, user };
}
