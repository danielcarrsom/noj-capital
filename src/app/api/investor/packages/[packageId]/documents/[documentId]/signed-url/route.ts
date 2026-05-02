import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { assertPermission, getLatestActiveGrantForInvestor } from "@/lib/investor-package-access";
import { signedUrlTtlSeconds } from "@/lib/package-access";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ packageId: string; documentId: string }> }
) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { packageId, documentId } = await params;
  const body = await request.json().catch(() => ({}));
  const purpose = body?.purpose === "download" ? "download" : "view";

  const admin = createAdminClient();
  const grant = await getLatestActiveGrantForInvestor(admin, auth.user.id, packageId);
  if (!grant) return NextResponse.json({ error: "No active access grant" }, { status: 403 });

  if (purpose === "download" && !assertPermission(grant, "documents_download")) {
    return NextResponse.json({ error: "Download not permitted" }, { status: 403 });
  }

  if (!assertPermission(grant, "documents_view")) {
    return NextResponse.json({ error: "Documents not permitted" }, { status: 403 });
  }

  const { data: doc, error } = await admin
    .from("package_documents")
    .select("id,storage_path")
    .eq("id", documentId)
    .eq("package_id", packageId)
    .maybeSingle();

  if (error || !doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });

  const ttl = signedUrlTtlSeconds(grant.permission, purpose === "download" ? "download" : "view");
  const { data: signed, error: signError } = await admin.storage
    .from("founder-documents")
    .createSignedUrl(doc.storage_path, ttl);

  if (signError || !signed?.signedUrl) {
    return NextResponse.json({ error: signError?.message ?? "Signed URL failed" }, { status: 500 });
  }

  return NextResponse.json({
    signed_url: signed.signedUrl,
    expires_in: ttl,
    purpose
  });
}
