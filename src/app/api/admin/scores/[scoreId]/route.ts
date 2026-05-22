import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/auth";
import { logAdminAudit } from "@/lib/admin-audit";

const patchSchema = z.object({
  overall_score: z.number().int().min(0).max(100),
  note: z.string().max(2000).optional()
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ scoreId: string }> }
) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;
  const auth = gate.auth;
  const { scoreId } = await params;
  const parsed = patchSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const { data: existing } = await auth.admin
    .from("noj_scores")
    .select("id,user_id,overall_score")
    .eq("id", scoreId)
    .maybeSingle();

  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { data, error } = await auth.admin
    .from("noj_scores")
    .update({
      overall_score: parsed.data.overall_score,
      approved_by: auth.user.id
    })
    .eq("id", scoreId)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    actorUserId: auth.user.id,
    actorScopes: auth.scopes,
    action: "noj_score_override",
    targetType: "noj_score",
    targetId: scoreId,
    targetUserId: existing.user_id as string,
    details: {
      overall_score: parsed.data.overall_score,
      previous_score: existing.overall_score,
      note: parsed.data.note ?? null
    }
  });

  return NextResponse.json({ data });
}
