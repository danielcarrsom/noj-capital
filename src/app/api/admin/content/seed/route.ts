import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { logAdminAudit } from "@/lib/admin-audit";

const SEED = [
  {
    category: "Fundraising",
    title: "Building an investor-ready data room",
    description: "Checklist for LatAm founders preparing diligence materials.",
    content_link: "https://noj.capital/finprep",
    difficulty: "intermediate",
    resource_type: "article",
    tags: ["diligence", "data-room"],
    published: true
  },
  {
    category: "Governance",
    title: "Cap table hygiene before your seed round",
    description: "Common cap table mistakes and how to fix them pre-raise.",
    content_link: "https://noj.capital/finprep",
    difficulty: "beginner",
    resource_type: "article",
    tags: ["cap-table", "seed"],
    published: true
  }
];

export async function POST() {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const { count } = await gate.auth.admin.from("finprep_resources").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) {
    return NextResponse.json({ error: "Resources already exist — seed skipped." }, { status: 400 });
  }

  const { error } = await gate.auth.admin.from("finprep_resources").insert(SEED);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminAudit({
    actorUserId: gate.auth.user.id,
    actorScopes: gate.auth.scopes,
    action: "finprep_seed",
    targetType: "finprep_resources",
    details: { count: SEED.length }
  });

  return NextResponse.json({ data: { inserted: SEED.length } });
}
