import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUserRole } from "@/lib/founder";

const revokeSchema = z.object({
  grant_id: z.string().uuid()
});

export async function GET() {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await auth.supabase
    .from("package_access_grants")
    .select("*")
    .eq("founder_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = revokeSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const { data: grantRow } = await auth.supabase
    .from("package_access_grants")
    .select("package_id")
    .eq("id", parsed.data.grant_id)
    .eq("founder_id", auth.user.id)
    .maybeSingle();

  if (!grantRow) return NextResponse.json({ error: "Grant not found" }, { status: 404 });

  const { error } = await auth.supabase
    .from("package_access_grants")
    .update({ revoked_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq("id", parsed.data.grant_id)
    .eq("founder_id", auth.user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await auth.supabase.from("package_interactions").insert({
    package_id: grantRow.package_id,
    founder_id: auth.user.id,
    interaction_type: "access_grant_revoked",
    note: "Founder revoked investor package access grant",
    metadata: { grant_id: parsed.data.grant_id }
  });

  return NextResponse.json({ ok: true });
}
