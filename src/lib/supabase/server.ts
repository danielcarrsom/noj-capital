import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import {
  getRawSupabaseUrlFromEnv,
  getSupabasePublishableOrAnonKey,
  normalizeSupabaseProjectUrl
} from "./env";

function getSupabaseEnv(): { url: string; publicKey: string } | null {
  const publicKey = getSupabasePublishableOrAnonKey();
  if (!publicKey) return null;

  const raw = getRawSupabaseUrlFromEnv();
  if (!raw) return null;

  const url = normalizeSupabaseProjectUrl(raw);
  if (!url) {
    throw new Error(
      "Malformed NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL): use https://YOUR_PROJECT_REF.supabase.co with no trailing slash, no quotes, and no /auth/v1 or /rest/v1 path."
    );
  }

  return { url, publicKey };
}

/**
 * Supabase browser/server client for Route Handlers and Server Components.
 * Uses `getAll` / `setAll` so cookie writes in RSC do not throw (Next.js only allows
 * cookie mutation in Server Actions / Route Handlers — writes are no-ops in RSC).
 */
export async function createClient() {
  const env = getSupabaseEnv();
  if (!env) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY. Add them to .env.local."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(env.url, env.publicKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          /* ignore: Server Component — session refresh cannot set cookies here */
        }
      }
    }
  });
}
