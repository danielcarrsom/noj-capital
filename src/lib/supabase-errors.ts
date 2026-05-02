/** PostgREST / Supabase errors when tables or schema are not deployed yet */
export function isMissingDatabaseObjectError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("schema cache") || msg.includes("does not exist") || msg.includes("relation");
}
