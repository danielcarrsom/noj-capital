"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/language-context";
import type { PublicProfile } from "@/lib/public-profile";
import type { UserRole } from "@/lib/types";

function initials(name: string | null | undefined, company?: string | null): string {
  const src = (name?.trim() || company?.trim() || "?").split(/\s+/);
  return src
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function formatMoney(n: number | null | undefined, locale: string): string {
  if (n == null || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(n);
}

function stageLabel(stage: string, t: (k: string) => string): string {
  const key = `founderPackage.stage.${stage}`;
  const translated = t(key);
  return translated !== key ? translated : stage.replaceAll("_", " ");
}

const PROFILE_LABELS = {
  en: {
    back: "← Back",
    loading: "Loading profile…",
    notFound: "Profile not found",
    unknownUser: "Unknown user",
    industry: "Industry",
    investorType: "Investor type",
    about: "About",
    stage: "Stage",
    capitalSeeking: "Capital Seeking",
    investmentFocus: "Investment Focus",
    ticketSize: "Ticket Size",
    stages: "Stages",
    focusIndustries: "Focus industries",
    sendMessage: "Send Message"
  },
  es: {
    back: "← Regresar",
    loading: "Cargando perfil…",
    notFound: "Perfil no encontrado",
    unknownUser: "Usuario desconocido",
    industry: "Industria",
    investorType: "Tipo de inversionista",
    about: "Acerca de",
    stage: "Etapa",
    capitalSeeking: "Capital buscado",
    investmentFocus: "Enfoque de inversión",
    ticketSize: "Tamaño de ticket",
    stages: "Etapas",
    focusIndustries: "Industrias de enfoque",
    sendMessage: "Enviar mensaje"
  }
} as const;

function RoleBadge({ role }: { role: UserRole }) {
  const label = role === "investor" ? "INVESTOR" : role === "founder" ? "FOUNDER" : role.toUpperCase();
  return (
    <span className="rounded px-2 py-0.5 text-[10px] font-semibold tracking-wide text-ink-muted ring-1 ring-[rgba(244,244,246,0.12)]">
      {label}
    </span>
  );
}

export function PublicProfileView({
  userId,
  viewerRole
}: {
  userId: string;
  viewerRole: UserRole;
}) {
  const { t, lang } = useLanguage();
  const labels = PROFILE_LABELS[lang];
  const locale = lang === "es" ? "es-MX" : "en-US";
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    void fetch(`/api/profile/${encodeURIComponent(userId)}`)
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error ?? "Could not load profile");
        if (!cancelled) setProfile(json.data ?? null);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const messagesHref =
    viewerRole === "investor"
      ? `/portal/investor/messages?peer=${encodeURIComponent(userId)}`
      : `/portal/founder/messages?peer=${encodeURIComponent(userId)}`;

  const backHref =
    viewerRole === "investor" ? "/portal/investor/messages" : "/portal/founder/messages";

  if (loading) {
    return <p className="text-sm text-ink-muted">{labels.loading}</p>;
  }

  if (error || !profile) {
    return (
      <div className="space-y-4">
        <Link href={backHref} className="text-sm text-ink-muted hover:text-ink">
          {labels.back}
        </Link>
        <p className="text-sm text-red-300">{error ?? labels.notFound}</p>
      </div>
    );
  }

  const displayName = profile.full_name ?? profile.company_name ?? labels.unknownUser;
  const location = [profile.city, profile.country].filter(Boolean).join(", ");

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <Link href={backHref} className="inline-block text-sm text-ink-muted hover:text-ink">
        {labels.back}
      </Link>

      <div className="flex flex-col items-center text-center">
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt=""
            className="h-28 w-28 rounded-full object-cover ring-2 ring-[rgba(244,244,246,0.12)]"
          />
        ) : (
          <span className="flex h-28 w-28 items-center justify-center rounded-full bg-[rgba(244,244,246,0.1)] text-2xl font-medium text-ink">
            {initials(profile.full_name, profile.company_name)}
          </span>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <h1 className="font-display text-2xl font-light text-ink">{displayName}</h1>
          <RoleBadge role={profile.role} />
        </div>
        {profile.company_name ? (
          <p className="mt-1 text-sm text-ink-muted">{profile.company_name}</p>
        ) : null}
        {location ? (
          <p className="mt-1 text-sm text-ink-muted">{location}</p>
        ) : null}
      </div>

      <div className="space-y-4 rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0a0a0a] p-6">
        {profile.role === "founder" && profile.industry ? (
          <div>
            <p className="text-xs uppercase tracking-wider text-ink-muted">{labels.industry}</p>
            <p className="mt-1 text-sm text-ink-body">{profile.industry}</p>
          </div>
        ) : null}

        {profile.role === "investor" && profile.investor_type ? (
          <div>
            <p className="text-xs uppercase tracking-wider text-ink-muted">{labels.investorType}</p>
            <p className="mt-1 text-sm capitalize text-ink-body">
              {profile.investor_type.replaceAll("_", " ")}
            </p>
          </div>
        ) : null}

        {(profile.bio || profile.description) && (
          <div>
            <p className="text-xs uppercase tracking-wider text-ink-muted">{labels.about}</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-ink-body">
              {profile.bio ?? profile.description}
            </p>
          </div>
        )}

        {profile.role === "founder" && (
          <>
            {profile.current_stage ? (
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-muted">{labels.stage}</p>
                <p className="mt-1 text-sm text-ink-body">
                  {stageLabel(profile.current_stage, t)}
                </p>
              </div>
            ) : null}
            {profile.capital_seeking != null ? (
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-muted">
                  {labels.capitalSeeking}
                </p>
                <p className="mt-1 text-sm text-ink-body">
                  {formatMoney(profile.capital_seeking, locale)}
                </p>
              </div>
            ) : null}
          </>
        )}

        {profile.role === "investor" && (
          <>
            {profile.investment_focus ? (
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-muted">
                  {labels.investmentFocus}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-ink-body">{profile.investment_focus}</p>
              </div>
            ) : null}
            {(profile.min_ticket != null || profile.max_ticket != null) && (
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-muted">
                  {labels.ticketSize}
                </p>
                <p className="mt-1 text-sm text-ink-body">
                  {formatMoney(profile.min_ticket, locale)} – {formatMoney(profile.max_ticket, locale)}
                </p>
              </div>
            )}
            {profile.preferred_stages.length > 0 ? (
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-muted">{labels.stages}</p>
                <p className="mt-1 text-sm text-ink-body">
                  {profile.preferred_stages.map((s) => stageLabel(s, t)).join(" · ")}
                </p>
              </div>
            ) : null}
            {profile.focus_industries.length > 0 ? (
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-muted">
                  {labels.focusIndustries}
                </p>
                <p className="mt-1 text-sm text-ink-body">{profile.focus_industries.join(" · ")}</p>
              </div>
            ) : null}
          </>
        )}
      </div>

      <div className="flex justify-center">
        <Link href={messagesHref} className="ds-btn-primary px-6 py-2.5 text-sm">
          {labels.sendMessage}
        </Link>
      </div>
    </div>
  );
}
