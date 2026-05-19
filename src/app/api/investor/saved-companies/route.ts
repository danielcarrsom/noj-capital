import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";

const bodySchema = z.object({ founder_id: z.string().uuid() });

export async function POST(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "founder_id required" }, { status: 400 });

  const { error } = await auth.supabase.from("investor_saved_companies").upsert(
    { investor_id: auth.user.id, founder_id: parsed.data.founder_id },
    { onConflict: "investor_id,founder_id" }
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "founder_id required" }, { status: 400 });

  const { error } = await auth.supabase
    .from("investor_saved_companies")
    .delete()
    .eq("investor_id", auth.user.id)
    .eq("founder_id", parsed.data.founder_id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
