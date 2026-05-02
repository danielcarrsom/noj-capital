import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";
import { assertPermission, getLatestActiveGrantForInvestor } from "@/lib/investor-package-access";
import { signedUrlTtlSeconds } from "@/lib/package-access";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { packageId } = await params;
  const { searchParams } = new URL(request.url);
  const withSigned = searchParams.get("signed") === "true";

  const admin = createAdminClient();
  const grant = await getLatestActiveGrantForInvestor(admin, auth.user.id, packageId);
  if (!grant) return NextResponse.json({ error: "No active access grant" }, { status: 403 });

  if (!assertPermission(grant, "documents_view")) {
    return NextResponse.json({ error: "Permission denied for documents" }, { status: 403 });
  }

  const { data: docs, error } = await admin
    .from("package_documents")
    .select("id,document_type,status,uploaded_at")
    .eq("package_id", packageId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let enriched = docs ?? [];

  if (withSigned) {
    const purpose =
      grant.permission === "documents_download" ? ("download" as const) : ("view" as const);
    const ttl = signedUrlTtlSeconds(grant.permission, purpose);

    enriched = await Promise.all(
      (docs ?? []).map(async (doc) => {
        const { data: full } = await admin
          .from("package_documents")
          .select("storage_path")
          .eq("id", doc.id)
          .single();

        if (!full?.storage_path) return { ...doc, signed_url: null };

        const { data: signed, error: signError } = await admin.storage
          .from("founder-documents")
          .createSignedUrl(full.storage_path, ttl);

        return {
          ...doc,
          signed_url: signError ? null : signed?.signedUrl ?? null,
          signed_expires_seconds: ttl
        };
      })
    );
  }

  return NextResponse.json({
    data: enriched,
    permission: grant.permission
  });
}
