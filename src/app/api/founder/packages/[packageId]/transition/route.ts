import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole, requiredDocumentTypes } from "@/lib/founder";

const schema = z.object({
  target_status: z.enum(["draft", "under_review", "ready", "shared"])
});

const allowedTransitions: Record<string, string[]> = {
  draft: ["under_review"],
  under_review: ["ready", "draft"],
  ready: ["shared", "under_review"],
  shared: ["ready"]
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { packageId } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid transition" }, { status: 400 });

  const [{ data: pkg }, { data: docs }, { data: shares }] = await Promise.all([
    auth.supabase
      .from("packages")
      .select("id,status,readiness_score")
      .eq("id", packageId)
      .eq("founder_id", auth.user.id)
      .single(),
    auth.supabase
      .from("package_documents")
      .select("document_type,status")
      .eq("package_id", packageId)
      .eq("founder_id", auth.user.id),
    auth.supabase
      .from("package_shares")
      .select("id")
      .eq("package_id", packageId)
      .eq("founder_id", auth.user.id)
      .limit(1)
  ]);

  if (!pkg) return NextResponse.json({ error: "Package not found" }, { status: 404 });
  if (!allowedTransitions[pkg.status]?.includes(parsed.data.target_status)) {
    return NextResponse.json({ error: "Transition not allowed from current status." }, { status: 400 });
  }

  const uploaded = new Set((docs ?? []).map((d) => d.document_type));
  const missingRequired = requiredDocumentTypes.filter((type) => !uploaded.has(type));
  const hasActionRequired = (docs ?? []).some((d) => d.status === "action_required");

  if (parsed.data.target_status === "under_review" && missingRequired.length > 0) {
    return NextResponse.json(
      { error: `Upload required docs before review: ${missingRequired.join(", ")}` },
      { status: 400 }
    );
  }

  if (parsed.data.target_status === "ready") {
    if (pkg.readiness_score < 70) {
      return NextResponse.json({ error: "Readiness score must be at least 70." }, { status: 400 });
    }
    if (hasActionRequired) {
      return NextResponse.json({ error: "Resolve action required documents first." }, { status: 400 });
    }
  }

  if (parsed.data.target_status === "shared" && (shares ?? []).length === 0) {
    return NextResponse.json(
      { error: "Create at least one distribution share before marking as shared." },
      { status: 400 }
    );
  }

  const { error } = await auth.supabase
    .from("packages")
    .update({ status: parsed.data.target_status, updated_at: new Date().toISOString() })
    .eq("id", packageId)
    .eq("founder_id", auth.user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await auth.supabase.from("package_interactions").insert({
    package_id: packageId,
    founder_id: auth.user.id,
    interaction_type: "status_changed",
    note: `Package moved to ${parsed.data.target_status}`,
    metadata: { target_status: parsed.data.target_status }
  });

  return NextResponse.json({ ok: true, status: parsed.data.target_status });
}
