import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";

const patchSchema = z.object({
  min_noj_score: z.number().int().min(0).max(100).optional(),
  min_confidence: z.enum(["low", "medium", "high"]).optional(),
  min_verified_coverage: z.number().int().min(0).max(100).optional()
});

export async function GET() {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.supabase
    .from("investor_preferences")
    .select("min_noj_score,min_confidence,min_verified_coverage,industries,regions,stages")
    .eq("investor_id", auth.user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}

export async function PATCH(request: Request) {
  const auth = await requireUserRole("investor");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const { data, error } = await auth.supabase
    .from("investor_preferences")
    .update(parsed.data)
    .eq("investor_id", auth.user.id)
    .select()
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}
