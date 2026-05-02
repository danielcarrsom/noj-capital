import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { getSupabasePublishableOrAnonKey, getSupabaseUrl } from "./env";

function getSupabaseEnv(): { url: string; publicKey: string } | null {
  const url = getSupabaseUrl();
  const publicKey = getSupabasePublishableOrAnonKey();
  if (!url || !publicKey) return null;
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
