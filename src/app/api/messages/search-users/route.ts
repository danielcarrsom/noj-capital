import { NextResponse } from "next/server";
import { searchMessageUsers } from "@/lib/messages-search";
import { requireUser } from "@/lib/founder";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ data: [] });

  const admin = createAdminClient();
  const data = await searchMessageUsers(admin, q, auth.user.id);
  return NextResponse.json({ data });
}
