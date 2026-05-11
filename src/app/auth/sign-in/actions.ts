"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email."),
  password: z.string().min(1, "Password is required."),
  plan: z.string().optional()
});

export async function signInAction(formData: FormData) {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    plan: formData.get("plan") ?? undefined
  });

  const planParam = parsed.success && parsed.data.plan
    ? `&plan=${encodeURIComponent(parsed.data.plan)}`
    : "";

  if (!parsed.success) {
    redirect(`/auth/sign-in?error=${encodeURIComponent("Enter a valid email and password.")}${planParam}`);
  }

  const email = parsed.data.email.trim().toLowerCase();
  const { password, plan } = parsed.data;

  let supabase;
  try {
    supabase = await createClient();
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/malformed|supabase_url|invalid path/i.test(msg)) {
      redirect(`/auth/sign-in?notice=supabase_url${planParam}`);
    }
    redirect(`/auth/sign-in?notice=supabase_env${planParam}`);
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const em = (error.message ?? "").trim();
    if (/invalid path specified in request url/i.test(em)) {
      redirect(`/auth/sign-in?notice=supabase_url${planParam}`);
    }
    redirect(`/auth/sign-in?error=${encodeURIComponent(em || "Could not sign in.")}${planParam}`);
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    redirect(`/auth/sign-in?error=${encodeURIComponent("Could not complete sign-in.")}${planParam}`);
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (isMissingDatabaseObjectError(profileError)) {
    await supabase.auth.signOut();
    redirect(`/auth/sign-in?notice=database${planParam}`);
  }

  // If a paid plan was selected, carry it through to post-login for Stripe redirect
  const dest = plan ? `/post-login?plan=${encodeURIComponent(plan)}` : "/post-login";
  redirect(dest);
}
