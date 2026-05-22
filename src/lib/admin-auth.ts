import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/founder";

export function adminUnauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

/** Legacy: returns admin session or null. */
export async function requireAdminApi() {
  return requireAdmin();
}

/** Gate-style: `{ auth }` or `{ error: NextResponse }`. */
export async function requireAdminGate() {
  const auth = await requireAdmin();
  if (!auth) return { error: adminUnauthorized() };
  return { auth };
}
