import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";

const bodySchema = z.object({
  channel: z.enum(["email_stub", "portal_only"]).optional(),
  recipient_email: z.string().email().optional()
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { packageId } = await params;
  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const { data: pkg, error: loadErr } = await auth.supabase
    .from("packages")
    .select("id,status,official_report_sent_at")
    .eq("id", packageId)
    .eq("founder_id", auth.user.id)
    .maybeSingle();

  if (loadErr || !pkg) return NextResponse.json({ error: "Package not found." }, { status: 404 });

  if (pkg.status !== "ready" && pkg.status !== "shared") {
    return NextResponse.json({ error: "Official report is available after verification approval." }, { status: 400 });
  }

  const stamp = new Date().toISOString();
  const { error: updErr } = await auth.supabase
    .from("packages")
    .update({ official_report_sent_at: stamp, updated_at: stamp })
    .eq("id", packageId)
    .eq("founder_id", auth.user.id);

  if (updErr) return NextResponse.json({ error: updErr.message }, { status: 500 });

  await auth.supabase.from("package_interactions").insert({
    package_id: packageId,
    founder_id: auth.user.id,
    interaction_type: "verification_report_sent",
    note: parsed.data.recipient_email
      ? `Official verification report dispatched to ${parsed.data.recipient_email} (stub — wire email provider).`
      : parsed.data.channel === "email_stub"
        ? "Official verification report dispatched (stub — wire email provider)."
        : "Official verification report acknowledged from portal.",
    metadata: {
      channel: parsed.data.channel ?? "portal_only",
      sent_at: stamp,
      recipient_email: parsed.data.recipient_email ?? null
    }
  });

  return NextResponse.json({ ok: true, data: { official_report_sent_at: stamp } });
}
