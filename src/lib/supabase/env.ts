/**
 * Public Supabase URL + browser-safe key.
 * Prefer publishable keys; fall back to legacy anon JWT for compatibility.
 */

function readRawSupabaseUrlFromEnv(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.SUPABASE_URL?.trim() ||
    ""
  );
}

/**
 * Turn env text into a valid Supabase project origin.
 * - Trims whitespace
 * - Strips wrapping quotes often copied from docs
 * - Removes trailing slashes
 * - Uses URL.origin only so paths like `/auth/v1` or `/rest/v1` do not break the client
 */
export function normalizeSupabaseProjectUrl(input: string | null | undefined): string | null {
  if (input == null) return null;
  let s = String(input).trim();
  if (!s) return null;

  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }

  // Strip zero-width / BOM characters often pasted from docs or chat
  s = s.replace(/[\u200B-\u200D\uFEFF]/g, "");
  // Remove all ASCII whitespace (handles newlines inside .env values, spaces around URL, etc.)
  s = s.replace(/\s+/g, "");

  while (s.endsWith("/")) {
    s = s.slice(0, -1);
  }

  try {
    const u = new URL(s);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.origin;
  } catch {
    return null;
  }
}

export function getSupabaseUrl(): string | null {
  const raw = readRawSupabaseUrlFromEnv();
  if (!raw) return null;
  return normalizeSupabaseProjectUrl(raw);
}

export function getSupabasePublishableOrAnonKey(): string | null {
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return publishable || anon || null;
}

/** Raw value before normalization (for clearer server-side error messages). */
export function getRawSupabaseUrlFromEnv(): string {
  return readRawSupabaseUrlFromEnv();
}
