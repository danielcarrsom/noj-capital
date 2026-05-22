import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { searchMessageUsers } from "@/lib/messages-search";

export async function GET(request: Request) {
  const gate = await requireAdminApi();
  if ("error" in gate) return gate.error;

  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ data: [] });

  const users = await searchMessageUsers(gate.auth.admin, q, gate.auth.user.id, {
    searchAllProfiles: true
  });
  return NextResponse.json({ data: users });
}
