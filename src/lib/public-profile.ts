import type { InvestorType, StartupStage, UserRole } from "@/lib/types";
import type { createAdminClient } from "@/lib/supabase/admin";

export type PublicProfile = {
  user_id: string;
  role: UserRole;
  full_name: string | null;
  avatar_url: string | null;
  company_name: string | null;
  country: string | null;
  city: string | null;
  industry: string | null;
  bio: string | null;
  /** Founder: business_description; investor: investment_thesis fallback */
  description: string | null;
  current_stage: StartupStage | null;
  capital_seeking: number | null;
  investor_type: InvestorType | null;
  investment_focus: string | null;
  min_ticket: number | null;
  max_ticket: number | null;
  preferred_stages: StartupStage[];
  focus_industries: string[];
};

export async function fetchPublicProfile(
  admin: ReturnType<typeof createAdminClient>,
  userId: string
): Promise<PublicProfile | null> {
  const { data: profile } = await admin
    .from("profiles")
    .select("id,role")
    .eq("id", userId)
    .maybeSingle();

  if (!profile?.role || profile.role === "admin") return null;

  const role = profile.role as UserRole;

  if (role === "founder") {
    const { data: fp } = await admin
      .from("founder_profiles")
      .select(
        "user_id,full_name,avatar_url,company_name,country,city,industry,business_description,current_stage,capital_seeking"
      )
      .eq("user_id", userId)
      .maybeSingle();

    if (!fp) return null;

    return {
      user_id: userId,
      role: "founder",
      full_name: fp.full_name as string | null,
      avatar_url: fp.avatar_url as string | null,
      company_name: fp.company_name as string | null,
      country: fp.country as string | null,
      city: (fp.city as string | null) ?? null,
      industry: fp.industry as string | null,
      bio: null,
      description: fp.business_description as string | null,
      current_stage: fp.current_stage as StartupStage | null,
      capital_seeking: fp.capital_seeking != null ? Number(fp.capital_seeking) : null,
      investor_type: null,
      investment_focus: null,
      min_ticket: null,
      max_ticket: null,
      preferred_stages: [],
      focus_industries: []
    };
  }

  const [{ data: ip }, { data: prefs }] = await Promise.all([
    admin
      .from("investor_profiles")
      .select(
        "user_id,full_name,avatar_url,country,city,investor_type,bio,investment_thesis,professional_info,min_ticket,max_ticket"
      )
      .eq("user_id", userId)
      .maybeSingle(),
    admin
      .from("investor_preferences")
      .select("industries,stages")
      .eq("investor_id", userId)
      .maybeSingle()
  ]);

  if (!ip) return null;

  const focus =
    (ip.investment_thesis as string | null)?.trim() ||
    (ip.professional_info as string | null)?.trim() ||
    null;

  return {
    user_id: userId,
    role: "investor",
    full_name: ip.full_name as string | null,
    avatar_url: ip.avatar_url as string | null,
    company_name: null,
    country: ip.country as string | null,
    city: ip.city as string | null,
    industry: null,
    bio: ip.bio as string | null,
    description: focus,
    current_stage: null,
    capital_seeking: null,
    investor_type: ip.investor_type as InvestorType | null,
    investment_focus: focus,
    min_ticket: ip.min_ticket != null ? Number(ip.min_ticket) : null,
    max_ticket: ip.max_ticket != null ? Number(ip.max_ticket) : null,
    preferred_stages: (prefs?.stages as StartupStage[] | undefined) ?? [],
    focus_industries: (prefs?.industries as string[] | undefined) ?? []
  };
}
