import { createBrowserClient } from "@supabase/ssr";
import {
  getRawSupabaseUrlFromEnv,
  getSupabasePublishableOrAnonKey,
  normalizeSupabaseProjectUrl
} from "./env";

export function createClient() {
  const key = getSupabasePublishableOrAnonKey();
  const raw = getRawSupabaseUrlFromEnv();
  const url = normalizeSupabaseProjectUrl(raw);
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY. Add them to .env.local."
    );
  }
  return createBrowserClient(url, key);
}
