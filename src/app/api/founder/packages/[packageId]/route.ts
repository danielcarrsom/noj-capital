import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/founder";

const schema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  status: z.enum(["draft", "under_review", "ready", "shared"]).optional(),
  summary: z.record(z.any()).optional(),
  readiness_score: z.number().int().min(1).max(100).optional(),
  issues: z.array(z.string()).optional(),
  warnings: z.array(z.string()).optional(),
  verified: z.array(z.string()).optional(),
  next_steps: z.array(z.string()).optional()
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { packageId } = await params;

  const { data, error } = await auth.supabase
    .from("packages")
    .select("*")
    .eq("id", packageId)
    .eq("founder_id", auth.user.id)
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json({ data });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { packageId } = await params;

  const payload = schema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Invalid package payload" }, { status: 400 });
  }

  const { data: current } = await auth.supabase
    .from("packages")
    .select("version,summary,readiness_score,issues,warnings,verified,next_steps,status")
    .eq("id", packageId)
    .eq("founder_id", auth.user.id)
    .single();

  if (!current) return NextResponse.json({ error: "Package not found" }, { status: 404 });

  const { name, ...rest } = payload.data;
  const currentSummary =
    current.summary && typeof current.summary === "object" && !Array.isArray(current.summary)
      ? (current.summary as Record<string, unknown>)
      : {};
  const patch: Record<string, unknown> = { ...rest, updated_at: new Date().toISOString() };
  if (name !== undefined) {
    patch.summary = { ...currentSummary, display_name: name };
  }

  const { error } = await auth.supabase
    .from("packages")
    .update(patch)
    .eq("id", packageId)
    .eq("founder_id", auth.user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const substantiveKeys = Object.keys(rest).filter((k) => rest[k as keyof typeof rest] !== undefined);
  if (substantiveKeys.length > 0) {
    const snapshot = {
      ...current,
      ...rest,
      ...(name !== undefined ? { summary: patch.summary } : {}),
      captured_at: new Date().toISOString()
    };
    await auth.supabase.from("package_versions").insert({
      package_id: packageId,
      version: Number(current.version ?? 1),
      snapshot
    });
  }

  return NextResponse.json({ ok: true, data: name !== undefined ? { display_name: name } : undefined });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { packageId } = await params;

  const { data: pkg } = await auth.supabase
    .from("packages")
    .select("id")
    .eq("id", packageId)
    .eq("founder_id", auth.user.id)
    .maybeSingle();

  if (!pkg) return NextResponse.json({ error: "Package not found" }, { status: 404 });

  const { error } = await auth.supabase.from("packages").delete().eq("id", packageId).eq("founder_id", auth.user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
