import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/founder";

const schema = z.object({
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

  const { error } = await auth.supabase
    .from("packages")
    .update({ ...payload.data, updated_at: new Date().toISOString() })
    .eq("id", packageId)
    .eq("founder_id", auth.user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const snapshot = {
    ...current,
    ...payload.data,
    captured_at: new Date().toISOString()
  };
  await auth.supabase.from("package_versions").insert({
    package_id: packageId,
    version: Number(current.version ?? 1),
    snapshot
  });

  return NextResponse.json({ ok: true });
}
