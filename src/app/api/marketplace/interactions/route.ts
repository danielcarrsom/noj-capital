import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/founder";

const updateSchema = z.object({
  interaction_id: z.string().uuid(),
  note: z.string().min(1).optional(),
  metadata: z.record(z.any()).optional()
});

export async function GET() {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .single();
  if (!profile) return NextResponse.json({ error: "Missing profile" }, { status: 404 });

  const query = auth.supabase
    .from("package_interactions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  const filtered =
    profile.role === "founder"
      ? query.eq("founder_id", auth.user.id)
      : query.eq("investor_id", auth.user.id);
  const { data, error } = await filtered;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const { data: interaction } = await auth.supabase
    .from("package_interactions")
    .select("id,founder_id,investor_id,metadata")
    .eq("id", parsed.data.interaction_id)
    .single();
  if (!interaction) return NextResponse.json({ error: "Interaction not found" }, { status: 404 });
  if (!(interaction.founder_id === auth.user.id || interaction.investor_id === auth.user.id)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const mergedMetadata = {
    ...(interaction.metadata ?? {}),
    ...(parsed.data.metadata ?? {}),
    updated_by: auth.user.id,
    updated_at: new Date().toISOString()
  };

  const { error } = await auth.supabase
    .from("package_interactions")
    .update({
      note: parsed.data.note,
      metadata: mergedMetadata
    })
    .eq("id", parsed.data.interaction_id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
