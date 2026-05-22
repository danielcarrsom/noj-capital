import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";
import { canFounderAccessMarketplace, coercePlanTier } from "@/lib/plans";
import type { PlanTier, UserRole } from "@/lib/types";

const permissionEnum = z.enum(["summary_only", "documents_view", "documents_download"]);

const schema = z
  .object({
    package_id: z.string().uuid(),
    recipient_email: z.string().email().optional(),
    investor_id: z.string().uuid().optional(),
    recipient_name: z.string().max(120).optional(),
    personal_message: z.string().max(500).optional(),
    share_type: z.enum(["platform", "email"]).optional(),
    permission: permissionEnum.optional(),
    expires_in_days: z.coerce.number().int().min(1).max(365).optional(),
    expires_at: z.string().datetime().optional()
  })
  .refine((data) => data.recipient_email || data.investor_id, {
    message: "Provide recipient_email and/or investor_id"
  });

export async function GET() {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.supabase
    .from("package_shares")
    .select("*")
    .eq("founder_id", auth.user.id)
    .order("sent_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const plan =
    coercePlanTier(auth.profile.plan_tier as string, "founder") ?? ("free_founder" as PlanTier);
  if (!canFounderAccessMarketplace(plan, auth.profile.role as UserRole)) {
    return NextResponse.json({ error: "Verified Founder plan required to share packages with investors." }, { status: 403 });
  }
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const defaultPermission = parsed.data.investor_id ? "documents_view" : "summary_only";
  const permission = parsed.data.permission ?? defaultPermission;

  let expiresAt: string | null = null;
  if (parsed.data.expires_at) expiresAt = parsed.data.expires_at;
  else if (parsed.data.expires_in_days) {
    const d = new Date();
    d.setDate(d.getDate() + parsed.data.expires_in_days);
    expiresAt = d.toISOString();
  }

  const { data: pkg } = await auth.supabase
    .from("packages")
    .select("id")
    .eq("id", parsed.data.package_id)
    .eq("founder_id", auth.user.id)
    .maybeSingle();
  if (!pkg) return NextResponse.json({ error: "Package not owned by founder." }, { status: 403 });

  const shareType =
    parsed.data.share_type ?? (parsed.data.recipient_email ? "email" : "platform");

  const { data: share, error } = await auth.supabase
    .from("package_shares")
    .insert({
      founder_id: auth.user.id,
      package_id: parsed.data.package_id,
      recipient_email: parsed.data.recipient_email,
      recipient_name: parsed.data.recipient_name,
      personal_message: parsed.data.personal_message,
      investor_id: parsed.data.investor_id,
      share_type: shareType,
      status: "sent"
    })
    .select("id")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await auth.supabase.from("package_interactions").insert({
    package_id: parsed.data.package_id,
    founder_id: auth.user.id,
    investor_id: parsed.data.investor_id ?? null,
    share_id: share?.id ?? null,
    interaction_type: "share_sent",
    note: parsed.data.recipient_email
      ? `Shared by email to ${parsed.data.recipient_email}`
      : "Shared with marketplace investor",
    metadata: {
      recipient_email: parsed.data.recipient_email ?? null,
      permission,
      expires_at: expiresAt
    }
  });

  const { error: grantError } = await auth.supabase.from("package_access_grants").insert({
    package_id: parsed.data.package_id,
    founder_id: auth.user.id,
    investor_id: parsed.data.investor_id ?? null,
    recipient_email: parsed.data.recipient_email ?? null,
    share_id: share?.id ?? null,
    permission,
    expires_at: expiresAt
  });
  if (grantError) return NextResponse.json({ error: grantError.message }, { status: 500 });

  return NextResponse.json({ ok: true, share_id: share?.id });
}
