"use client";

import { useCallback, useEffect, useState } from "react";
import { IndustryToggleGrid } from "@/components/portal/industry-toggle-chips";
import { InvestorAvatarUpload } from "@/components/portal/investor-avatar-upload";
import { useLanguage } from "@/lib/language-context";
import type { InvestorType } from "@/lib/types";

const INVESTOR_TYPES: InvestorType[] = [
  "vc",
  "accelerator",
  "angel",
  "family_office",
  "corporate_vc",
  "hedge_fund"
];

type Profile = Record<string, unknown>;

export function InvestorProfilePortal() {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/investor/profile");
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      setProfile(json.data ?? {});
      setEmail(json.email ?? "");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function setField(key: string, value: unknown) {
    setProfile((p) => ({ ...(p ?? {}), [key]: value }));
  }

  async function save() {
    if (!profile) return;
    setSaving(true);
    const res = await fetch("/api/investor/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: profile.full_name ?? null,
        phone: profile.phone ?? null,
        country: profile.country ?? null,
        city: profile.city ?? null,
        avatar_url: profile.avatar_url ?? null,
        investor_type: profile.investor_type ?? null,
        bio: profile.bio ?? null,
        investment_thesis: profile.investment_thesis ?? null,
        industries: Array.isArray(profile.industries) ? profile.industries : [],
        linkedin_url: profile.linkedin_url ?? null,
        website_url: profile.website_url ?? null,
        years_investing: profile.years_investing ?? null,
        investments_count: profile.investments_count ?? null,
        avg_check_size: profile.avg_check_size ?? null,
        ...(profile.notification_prefs != null
          ? { notification_prefs: profile.notification_prefs }
          : {})
      })
    });
    setSaving(false);
    setMsg(res.ok ? t("portal.investor.profile.saved") : t("portal.investor.profile.error"));
  }

  const prefs = (profile?.notification_prefs as Record<string, boolean>) ?? {};

  if (!profile) return <p className="text-sm text-ink-muted">Loading…</p>;

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="space-y-6">
        <header>
          <h1 className="font-display text-2xl font-light text-ink">{t("portal.investor.nav.profile")}</h1>
        </header>
        <InvestorAvatarUpload
          userId={String(profile.user_id)}
          value={String(profile.avatar_url ?? "")}
          onChange={(url) => setField("avatar_url", url)}
        />
        <label className="block text-sm text-ink-muted">
          {t("investorOnboarding.fullName")}
          <input
            className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm text-ink"
            value={String(profile.full_name ?? "")}
            onChange={(e) => setField("full_name", e.target.value)}
          />
        </label>
        <label className="block text-sm text-ink-muted">
          {t("investorOnboarding.email")}
          <input disabled className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] px-3 py-2 text-sm opacity-60" value={email} />
        </label>
        <label className="block text-sm text-ink-muted">
          Bio
          <textarea
            maxLength={500}
            rows={4}
            className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm"
            value={String(profile.bio ?? "")}
            onChange={(e) => setField("bio", e.target.value)}
          />
          <span className="text-xs">{String(profile.bio ?? "").length}/500</span>
        </label>
        <label className="block text-sm text-ink-muted">
          Investment thesis
          <textarea
            rows={3}
            className="mt-1 w-full rounded-lg border border-[rgba(244,244,246,0.08)] bg-[#060608] px-3 py-2 text-sm"
            value={String(profile.investment_thesis ?? "")}
            onChange={(e) => setField("investment_thesis", e.target.value)}
          />
        </label>
        <div>
          <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-wider text-ink-muted">
            {t("portal.investor.profile.industries")}
          </p>
          <div className="mt-2">
            <IndustryToggleGrid
              selected={Array.isArray(profile.industries) ? (profile.industries as string[]) : []}
              onChange={(industries) => setField("industries", industries)}
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {INVESTOR_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setField("investor_type", type)}
              className={
                profile.investor_type === type
                  ? "rounded-xl border border-ink-primary bg-[rgba(244,244,246,0.08)] p-3 text-left text-sm"
                  : "rounded-xl border border-[rgba(244,244,246,0.08)] p-3 text-left text-sm text-ink-muted"
              }
            >
              {t(`investorOnboarding.type.${type}.title`)}
            </button>
          ))}
        </div>
        <fieldset className="space-y-2">
          <legend className="text-sm text-ink-muted">{t("portal.investor.profile.notifications")}</legend>
          {[
            ["email_new_package", "New package emails"],
            ["email_score_updates", "NOJ score updates"],
            ["email_weekly_digest", "Weekly digest"]
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm text-ink-body">
              <input
                type="checkbox"
                checked={prefs[key] ?? false}
                onChange={(e) =>
                  setField("notification_prefs", { ...prefs, [key]: e.target.checked })
                }
              />
              {label}
            </label>
          ))}
        </fieldset>
        <button type="button" disabled={saving} onClick={() => void save()} className="ds-btn-primary px-6 py-2.5">
          {saving ? "…" : t("portal.investor.profile.save")}
        </button>
        {msg ? <p className="text-sm text-ink-muted">{msg}</p> : null}
      </div>
      <aside className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <p className="text-xs uppercase tracking-wider text-ink-muted">{t("portal.investor.profile.preview")}</p>
        <div className="mt-4 space-y-2">
          <p className="text-lg font-semibold text-ink">{String(profile.full_name ?? "Investor")}</p>
          <p className="text-sm text-ink-muted">{String(profile.investor_type ?? "").replaceAll("_", " ")}</p>
          <p className="text-sm text-ink-body">{String(profile.bio ?? "")}</p>
          <p className="text-xs text-ink-muted">
            {[profile.country, profile.city].filter(Boolean).join(", ")}
          </p>
          {Array.isArray(profile.industries) && profile.industries.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(profile.industries as string[]).map((industry) => (
                <span
                  key={industry}
                  className="rounded-full border border-[rgba(244,244,246,0.12)] bg-[rgba(244,244,246,0.06)] px-2 py-0.5 font-[family-name:var(--font-dm-mono)] text-[10px] uppercase tracking-wide text-ink-body"
                >
                  {industry}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
