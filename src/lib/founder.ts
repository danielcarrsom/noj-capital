import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { supabase, user: data.user };
}

export async function requireUserRole(role: "founder" | "investor" | "admin") {
  const auth = await requireUser();
  if (!auth) return null;
  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("role,plan_tier")
    .eq("id", auth.user.id)
    .single();
  if (!profile || profile.role !== role) return null;
  return { ...auth, profile };
}

export async function requireAdmin() {
  const auth = await requireUserRole("admin");
  if (!auth) return null;
  const admin = createAdminClient();
  const { data: scopeRow } = await admin
    .from("admin_scopes")
    .select("scopes")
    .eq("user_id", auth.user.id)
    .maybeSingle();
  const scopes = scopeRow?.scopes?.length ? scopeRow.scopes : ["super_admin"];
  return { ...auth, admin, scopes };
}

export async function requireAdminScopes(required: string[]) {
  const auth = await requireAdmin();
  if (!auth) return null;
  const has = auth.scopes.includes("super_admin") || required.some((s) => auth.scopes.includes(s));
  if (!has) return null;
  return auth;
}

export const requiredDocumentTypes = [
  "incorporation_documents",
  "roc_certificate",
  "financial_statements",
  "cap_table",
  "bank_statements",
  "business_plan",
  "tax_returns",
  "legal_contracts",
  "governance_documents",
  "pitch_deck"
];
