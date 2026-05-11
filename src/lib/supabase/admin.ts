import { createClient } from "@supabase/supabase-js";
import { getRawSupabaseUrlFromEnv, normalizeSupabaseProjectUrl } from "@/lib/supabase/env";

export function createAdminClient() {
  const url = normalizeSupabaseProjectUrl(getRawSupabaseUrlFromEnv()) ?? "";
  return createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY || "");
}
