import { NextResponse } from "next/server";
import { requireUserRole } from "@/lib/founder";

/** Placeholder for inbox / push / email notification when a founder submits for verification. */
export async function POST() {
  const auth = await requireUserRole("founder");
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ ok: true, notified: false, message: "Notification dispatch stub — wire Resend or internal inbox." });
}
