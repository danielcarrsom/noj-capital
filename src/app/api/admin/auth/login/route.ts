import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export async function POST(request: Request) {
  const configured = process.env.ADMIN_EMAIL?.trim();
  if (!configured) {
    return NextResponse.json(
      { error: "Admin login is not configured (missing ADMIN_EMAIL)." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const inputNorm = parsed.data.email.trim().toLowerCase();
  const adminNorm = configured.toLowerCase();
  if (inputNorm !== adminNorm) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: configured,
    password: parsed.data.password
  });

  if (error || !data.user) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (isMissingDatabaseObjectError(profileError)) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Database tables are missing. Run supabase/FULL_SETUP.sql in the Supabase SQL editor." },
      { status: 503 }
    );
  }

  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  return NextResponse.json({ ok: true, redirect: "/dashboard/admin" });
}
