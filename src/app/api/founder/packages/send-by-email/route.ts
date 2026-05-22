import { NextResponse } from "next/server";
import { z } from "zod";
import { sendResendEmail } from "@/lib/email/resend";
import { requireFounderMarketplace } from "@/lib/founder-marketplace-auth";

const postSchema = z.object({
  email: z.string().email(),
  name: z.string().max(120).optional(),
  message: z.string().max(500).optional(),
  package_id: z.string().uuid().optional()
});

function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

function packageEmailHtml(opts: {
  founderName: string;
  companyName: string;
  nojScore: number | null;
  description: string;
  secureLink: string;
  personalMessage?: string;
}): string {
  const scoreLine =
    opts.nojScore != null
      ? `<p style="margin:0 0 12px;font-size:15px;"><strong>NOJ Score:</strong> ${opts.nojScore}/100</p>`
      : "";
  const msg = opts.personalMessage?.trim()
    ? `<blockquote style="margin:16px 0;padding:12px 16px;border-left:3px solid #22c55e;background:#0f0f11;color:#e5e5e5;">${opts.personalMessage}</blockquote>`
    : "";

  return `<!DOCTYPE html><html><body style="margin:0;background:#060608;color:#fafafa;font-family:system-ui,sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;">
    <p style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#737373;margin:0 0 8px;">NOJ Capital</p>
    <h1 style="font-size:22px;font-weight:600;margin:0 0 16px;">Investment package</h1>
    <p style="margin:0 0 8px;font-size:15px;"><strong>${opts.founderName}</strong> · ${opts.companyName}</p>
    ${scoreLine}
    <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#a3a3a3;">${opts.description.slice(0, 400)}${opts.description.length > 400 ? "…" : ""}</p>
    ${msg}
    <a href="${opts.secureLink}" style="display:inline-block;background:#fafafa;color:#060608;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:600;">View secure package</a>
    <p style="margin:24px 0 0;font-size:12px;color:#525252;">Sent via NOJ Capital founder marketplace.</p>
  </div></body></html>`;
}

export async function GET() {
  const gate = await requireFounderMarketplace();
  if (!gate) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if ("forbidden" in gate) {
    return NextResponse.json({ error: "Verified Founder plan required." }, { status: 403 });
  }

  const { auth } = gate;
  const { data, error } = await auth.supabase
    .from("package_shares")
    .select("id,recipient_email,recipient_name,sent_at,viewed_at,status,share_type")
    .eq("founder_id", auth.user.id)
    .eq("share_type", "email")
    .order("sent_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const history = (data ?? []).map((row) => ({
    id: row.id,
    email: row.recipient_email,
    name: row.recipient_name,
    sent_at: row.sent_at,
    status: row.viewed_at ? "Opened" : "Sent"
  }));

  return NextResponse.json({ data: history });
}

export async function POST(request: Request) {
  const gate = await requireFounderMarketplace();
  if (!gate) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if ("forbidden" in gate) {
    return NextResponse.json({ error: "Verified Founder plan required." }, { status: 403 });
  }

  const parsed = postSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const { auth } = gate;
  const { data: founder } = await auth.supabase
    .from("founder_profiles")
    .select("full_name,company_name,business_description")
    .eq("user_id", auth.user.id)
    .single();

  const pkgSelect = "id,status,summary";
  const { data: pkg } = parsed.data.package_id
    ? await auth.supabase
        .from("packages")
        .select(pkgSelect)
        .eq("id", parsed.data.package_id)
        .eq("founder_id", auth.user.id)
        .maybeSingle()
    : await auth.supabase
        .from("packages")
        .select(pkgSelect)
        .eq("founder_id", auth.user.id)
        .in("status", ["ready", "shared", "under_review"])
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
  if (!pkg) {
    return NextResponse.json({ error: "No shareable package found. Complete your package first." }, { status: 400 });
  }

  const { data: nojRow } = await auth.supabase
    .from("noj_scores")
    .select("total_score")
    .eq("package_id", pkg.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: share, error: shareErr } = await auth.supabase
    .from("package_shares")
    .insert({
      founder_id: auth.user.id,
      package_id: pkg.id,
      recipient_email: parsed.data.email,
      recipient_name: parsed.data.name ?? null,
      personal_message: parsed.data.message ?? null,
      share_type: "email",
      status: "sent"
    })
    .select("id")
    .single();

  if (shareErr) return NextResponse.json({ error: shareErr.message }, { status: 500 });

  const secureLink = `${siteUrl()}/portal/investor/packages?from=email&share=${share?.id ?? ""}`;

  await auth.supabase.from("package_access_grants").insert({
    package_id: pkg.id,
    founder_id: auth.user.id,
    recipient_email: parsed.data.email,
    share_id: share?.id ?? null,
    permission: "summary_only"
  });

  await auth.supabase.from("package_interactions").insert({
    package_id: pkg.id,
    founder_id: auth.user.id,
    share_id: share?.id ?? null,
    interaction_type: "share_sent_email",
    note: `Email share to ${parsed.data.email}`,
    metadata: {
      recipient_email: parsed.data.email,
      recipient_name: parsed.data.name ?? null
    }
  });

  const founderName = founder?.full_name ?? "Founder";
  const companyName = founder?.company_name ?? "Company";
  const description =
    founder?.business_description ??
    String((pkg.summary as Record<string, unknown>)?.business_description ?? "NOJ Capital diligence package.");

  const emailResult = await sendResendEmail({
    to: parsed.data.email,
    subject: `${founderName} shared an investment package · NOJ Capital`,
    html: packageEmailHtml({
      founderName,
      companyName,
      nojScore: nojRow?.total_score != null ? Number(nojRow.total_score) : null,
      description,
      secureLink,
      personalMessage: parsed.data.message
    })
  });

  if (!emailResult.ok) {
    return NextResponse.json(
      { error: emailResult.error, share_id: share?.id, email_sent: false },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, share_id: share?.id, email_sent: true });
}
