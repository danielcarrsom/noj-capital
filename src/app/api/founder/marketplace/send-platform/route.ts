import { NextResponse } from "next/server";
import { z } from "zod";
import { requireFounderMarketplace } from "@/lib/founder-marketplace-auth";

const schema = z.object({
  investor_ids: z.array(z.string().uuid()).min(1).max(10),
  message: z.string().max(500).optional(),
  package_id: z.string().uuid().optional()
});

export async function GET() {
  const gate = await requireFounderMarketplace();
  if (!gate) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if ("forbidden" in gate) {
    return NextResponse.json({ error: "Verified Founder plan required." }, { status: 403 });
  }

  const { auth } = gate;
  const { data: shares, error } = await auth.supabase
    .from("package_shares")
    .select("id,investor_id,sent_at,viewed_at,status,package_id,personal_message")
    .eq("founder_id", auth.user.id)
    .eq("share_type", "platform")
    .not("investor_id", "is", null)
    .order("sent_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const investorIds = [...new Set((shares ?? []).map((s) => s.investor_id as string))];
  let nameMap: Record<string, string> = {};
  if (investorIds.length) {
    const { data: invs } = await auth.supabase
      .from("investor_profiles")
      .select("user_id,full_name")
      .in("user_id", investorIds);
    nameMap = Object.fromEntries((invs ?? []).map((i) => [i.user_id as string, String(i.full_name ?? "Investor")]));
  }

  const shareIds = (shares ?? []).map((s) => s.id);
  const viewedSet = new Set<string>();
  if (shareIds.length) {
    const { data: interactions } = await auth.supabase
      .from("package_interactions")
      .select("share_id,interaction_type")
      .in("share_id", shareIds)
      .in("interaction_type", ["investor_viewed", "investor_interested", "investor_contacted"]);
    for (const row of interactions ?? []) {
      if (row.share_id) viewedSet.add(row.share_id as string);
    }
    for (const s of shares ?? []) {
      if (s.viewed_at) viewedSet.add(s.id as string);
    }
  }

  const history = (shares ?? []).map((row) => ({
    id: row.id,
    investor_id: row.investor_id,
    investor_name: nameMap[row.investor_id as string] ?? "Investor",
    sent_at: row.sent_at,
    viewed: viewedSet.has(row.id as string) || Boolean(row.viewed_at)
  }));

  return NextResponse.json({ data: history });
}

export async function POST(request: Request) {
  const gate = await requireFounderMarketplace();
  if (!gate) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if ("forbidden" in gate) {
    return NextResponse.json({ error: "Verified Founder plan required." }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const { auth } = gate;
  const { data: pkg } = parsed.data.package_id
    ? await auth.supabase
        .from("packages")
        .select("id")
        .eq("id", parsed.data.package_id)
        .eq("founder_id", auth.user.id)
        .maybeSingle()
    : await auth.supabase
        .from("packages")
        .select("id")
        .eq("founder_id", auth.user.id)
        .in("status", ["ready", "shared", "under_review"])
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
  if (!pkg) {
    return NextResponse.json({ error: "No shareable package found." }, { status: 400 });
  }

  const sent: string[] = [];
  const errors: string[] = [];

  for (const investorId of parsed.data.investor_ids) {
    const { data: share, error } = await auth.supabase
      .from("package_shares")
      .insert({
        founder_id: auth.user.id,
        package_id: pkg.id,
        investor_id: investorId,
        share_type: "platform",
        personal_message: parsed.data.message ?? null,
        status: "sent"
      })
      .select("id")
      .single();

    if (error) {
      errors.push(`${investorId}: ${error.message}`);
      continue;
    }

    await auth.supabase.from("package_access_grants").insert({
      package_id: pkg.id,
      founder_id: auth.user.id,
      investor_id: investorId,
      share_id: share?.id ?? null,
      permission: "documents_view"
    });

    await auth.supabase.from("package_interactions").insert({
      package_id: pkg.id,
      founder_id: auth.user.id,
      investor_id: investorId,
      share_id: share?.id ?? null,
      interaction_type: "share_sent_platform",
      note: parsed.data.message ?? "Platform marketplace share",
      metadata: { share_type: "platform" }
    });

    sent.push(investorId);
  }

  return NextResponse.json({
    ok: errors.length === 0,
    sent_count: sent.length,
    investor_ids: sent,
    errors: errors.length ? errors : undefined
  });
}
