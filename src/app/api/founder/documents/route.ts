import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireUserRole } from "@/lib/founder";

export async function GET(request: Request) {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const packageId = searchParams.get("packageId");
  if (!packageId) return NextResponse.json({ error: "packageId is required" }, { status: 400 });

  const { data, error } = await auth.supabase
    .from("package_documents")
    .select("*")
    .eq("package_id", packageId)
    .eq("founder_id", auth.user.id)
    .order("uploaded_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const formData = await request.formData();
  const packageId = String(formData.get("packageId"));
  const documentType = String(formData.get("documentType"));
  const file = formData.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  const filePath = `${auth.user.id}/${packageId}/${Date.now()}-${file.name}`;
  const supabase = await createClient();

  const { data: packageRow } = await supabase
    .from("packages")
    .select("id")
    .eq("id", packageId)
    .eq("founder_id", auth.user.id)
    .maybeSingle();
  if (!packageRow) {
    return NextResponse.json({ error: "Package does not belong to founder." }, { status: 403 });
  }

  const { error: storageError } = await supabase.storage
    .from("founder-documents")
    .upload(filePath, file, { upsert: true });

  if (storageError) {
    return NextResponse.json({ error: storageError.message }, { status: 500 });
  }

  const { error: insertError } = await supabase.from("package_documents").insert({
    package_id: packageId,
    founder_id: auth.user.id,
    document_type: documentType,
    status: "pending",
    storage_path: filePath
  });

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, storagePath: filePath });
}

export async function DELETE(request: Request) {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const documentId = searchParams.get("documentId");
  const storagePath = searchParams.get("storagePath");
  if (!documentId || !storagePath) {
    return NextResponse.json({ error: "documentId and storagePath are required" }, { status: 400 });
  }

  const supabase = await createClient();
  await supabase.storage.from("founder-documents").remove([storagePath]);
  const { error } = await supabase
    .from("package_documents")
    .delete()
    .eq("id", documentId)
    .eq("founder_id", auth.user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
