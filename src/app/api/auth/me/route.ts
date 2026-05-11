import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Lightweight auth-check used by client components to detect login state
 * without exposing user data. Returns 200 when a valid session exists.
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false }, { status: 401 });
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    return NextResponse.json({ ok: true, id: user.id, role: profile?.role ?? null });
  } catch {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
}
