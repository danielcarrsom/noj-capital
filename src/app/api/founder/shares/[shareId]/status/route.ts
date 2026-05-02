import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";

const schema = z.object({
  status: z.enum(["viewed", "interested", "declined", "contacted"])
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ shareId: string }> }
) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { shareId } = await params;
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const { data: share } = await auth.supabase
    .from("package_shares")
    .select("id,package_id,founder_id,investor_id")
    .eq("id", shareId)
    .eq("investor_id", auth.user.id)
    .single();
  if (!share) return NextResponse.json({ error: "Share not found" }, { status: 404 });

  const patch: Record<string, unknown> = { status: parsed.data.status };
  if (parsed.data.status === "viewed") patch.viewed_at = new Date().toISOString();

  const { error } = await auth.supabase.from("package_shares").update(patch).eq("id", shareId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await auth.supabase.from("package_interactions").insert({
    package_id: share.package_id,
    founder_id: share.founder_id,
    investor_id: auth.user.id,
    share_id: share.id,
    interaction_type: `investor_${parsed.data.status}`,
    note: `Investor marked share as ${parsed.data.status}`,
    metadata: { share_status: parsed.data.status }
  });

  return NextResponse.json({ ok: true });
}
