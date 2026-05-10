"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email.")
});

async function siteOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = (h.get("x-forwarded-proto") ?? "http").split(",")[0].trim();
  if (host) return `${proto}://${host.split(",")[0].trim()}`;

  return "http://localhost:3000";
}

export async function requestPasswordResetAction(formData: FormData) {
  const parsed = schema.safeParse({
    email: formData.get("email")
  });

  if (!parsed.success) {
    const msg = parsed.error.flatten().formErrors[0] ?? "Enter a valid email.";
    redirect(`/auth/forgot-password?error=${encodeURIComponent(msg)}`);
  }

  const email = parsed.data.email.trim().toLowerCase();

  let supabase;
  try {
    supabase = await createClient();
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/malformed|supabase_url|invalid path/i.test(msg)) {
      redirect("/auth/forgot-password?notice=supabase_url");
    }
    redirect("/auth/forgot-password?notice=supabase_env");
  }

  const origin = await siteOrigin();
  /** Email opens `/auth/callback` so PKCE `code` is exchanged server-side (cookies on Response). */
  const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent("/auth/reset-password")}`;

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo
  });

  if (error) {
    const em = (error.message ?? "").trim();
    if (/invalid path specified in request url/i.test(em)) {
      redirect("/auth/forgot-password?notice=supabase_url");
    }
    redirect(`/auth/forgot-password?error=${encodeURIComponent(em || "Could not send reset email.")}`);
  }

  redirect("/auth/forgot-password?sent=1");
}
