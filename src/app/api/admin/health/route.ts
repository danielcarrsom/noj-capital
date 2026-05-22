import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getRawSupabaseUrlFromEnv, normalizeSupabaseProjectUrl } from "@/lib/supabase/env";

const ENV_CHECKS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "ANTHROPIC_API_KEY",
  "STRIPE_SECRET_KEY",
  "NEWS_API_KEY",
  "RESEND_API_KEY"
] as const;

export async function GET() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const url = normalizeSupabaseProjectUrl(getRawSupabaseUrlFromEnv());
  let supabaseOk = false;
  let supabaseLatency = 0;
  if (url) {
    const t0 = Date.now();
    const { error } = await gate.auth.admin.from("profiles").select("id").limit(1);
    supabaseLatency = Date.now() - t0;
    supabaseOk = !error;
  }

  const envStatus = ENV_CHECKS.map((key) => ({
    key,
    configured: Boolean(process.env[key]?.trim())
  }));

  const { data: errors } = await gate.auth.admin
    .from("error_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  return NextResponse.json({
    data: {
      supabase: { ok: supabaseOk, latencyMs: supabaseLatency },
      envStatus,
      recentErrors: errors ?? []
    }
  });
}

export async function POST() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const checks: Record<string, boolean> = {};
  const url = normalizeSupabaseProjectUrl(getRawSupabaseUrlFromEnv());
  if (url) {
    const { error } = await gate.auth.admin.from("profiles").select("count").limit(1);
    checks.database = !error;
  } else {
    checks.database = false;
  }
  checks.anthropic = Boolean(process.env.ANTHROPIC_API_KEY);
  checks.stripe = Boolean(process.env.STRIPE_SECRET_KEY);
  checks.newsapi = Boolean(process.env.NEWS_API_KEY);

  const allOk = Object.values(checks).every(Boolean);
  if (!allOk) {
    await gate.auth.admin.from("error_logs").insert({
      source: "health_check",
      message: "Admin health check reported failures",
      metadata: checks
    });
  }

  return NextResponse.json({ data: { checks, ok: allOk } });
}
