import { NextResponse } from "next/server";
import { requireUser } from "@/lib/founder";
import { fetchPublicProfile } from "@/lib/public-profile";
import { createAdminClient } from "@/lib/supabase/admin";

type RouteContext = { params: Promise<{ userId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireUser();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId } = await context.params;
  if (!userId?.trim()) {
    return NextResponse.json({ error: "Missing user id" }, { status: 400 });
  }

  const admin = createAdminClient();
  const profile = await fetchPublicProfile(admin, userId.trim());
  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  return NextResponse.json({ data: profile });
}
