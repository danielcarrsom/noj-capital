import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireFounderMarketplace } from "@/lib/founder-marketplace-auth";

export async function GET(request: Request) {
  const gate = await requireFounderMarketplace();
  if (!gate) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if ("forbidden" in gate) {
    return NextResponse.json({ error: "Verified Founder plan required." }, { status: 403 });
  }

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  if (q.length < 2) {
    return NextResponse.json({ data: [] });
  }

  const admin = createAdminClient();
  const { data: investors, error } = await admin
    .from("investor_profiles")
    .select("user_id,full_name,investor_type,city,country,region,avatar_url,investment_thesis,professional_info")
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const filtered = (investors ?? []).filter((inv) => {
    const hay = [
      inv.full_name,
      inv.investment_thesis,
      inv.professional_info,
      inv.city,
      inv.country,
      inv.region
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });

  return NextResponse.json({ data: filtered.slice(0, 20) });
}
