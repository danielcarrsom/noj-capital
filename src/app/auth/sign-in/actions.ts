"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isMissingDatabaseObjectError } from "@/lib/supabase-errors";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email."),
  password: z.string().min(1, "Password is required.")
});

/**
 * App sign-in for any Supabase user. Uses a Server Action so the browser never
 * navigates to `/api/auth/...` or shows a JSON body — only `redirect()` targets.
 */
export async function signInAction(formData: FormData) {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });

  if (!parsed.success) {
    redirect(`/auth/sign-in?error=${encodeURIComponent("Enter a valid email and password.")}`);
  }

  const email = parsed.data.email.trim().toLowerCase();
  const { password } = parsed.data;

  let supabase;
  try {
    supabase = await createClient();
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/malformed|supabase_url|invalid path/i.test(msg)) {
      redirect("/auth/sign-in?notice=supabase_url");
    }
    redirect("/auth/sign-in?notice=supabase_env");
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const em = (error.message ?? "").trim();
    if (/invalid path specified in request url/i.test(em)) {
      redirect("/auth/sign-in?notice=supabase_url");
    }
    redirect(`/auth/sign-in?error=${encodeURIComponent(em || "Could not sign in.")}`);
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    redirect(`/auth/sign-in?error=${encodeURIComponent("Could not complete sign-in.")}`);
  }

  const { error: profileError } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();

  if (isMissingDatabaseObjectError(profileError)) {
    await supabase.auth.signOut();
    redirect("/auth/sign-in?notice=database");
  }

  redirect("/post-login");
}
