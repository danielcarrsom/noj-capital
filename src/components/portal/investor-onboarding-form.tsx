"use client";

import {
  BarChart2,
  Building2,
  Shield,
  TrendingUp,
  User,
  Zap,
  type LucideIcon
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type Dispatch, type SetStateAction } from "react";
import { CityCombobox } from "@/components/portal/city-combobox";
import { CountryCombobox } from "@/components/portal/country-combobox";
import { InvestorAvatarUpload } from "@/components/portal/investor-avatar-upload";
import { COUNTRIES } from "@/lib/countries";
import { useLanguage } from "@/lib/language-context";
import type { InvestorProfileRow, InvestorType, StartupStage } from "@/lib/types";

const investorTypeOptions: {
  id: InvestorType;
  icon: LucideIcon;
  titleKey: string;
  descriptionKey: string;
}[] = [
  {
    id: "vc",
    icon: TrendingUp,
    titleKey: "investorOnboarding.type.vc.title",
    descriptionKey: "investorOnboarding.type.vc.description"
  },
  {
    id: "accelerator",
    icon: Zap,
    titleKey: "investorOnboarding.type.accelerator.title",
    descriptionKey: "investorOnboarding.type.accelerator.description"
  },
  {
    id: "angel",
    icon: User,
    titleKey: "investorOnboarding.type.angel.title",
    descriptionKey: "investorOnboarding.type.angel.description"
  },
  {
    id: "family_office",
    icon: Shield,
    titleKey: "investorOnboarding.type.family_office.title",
    descriptionKey: "investorOnboarding.type.family_office.description"
  },
  {
    id: "corporate_vc",
    icon: Building2,
    titleKey: "investorOnboarding.type.corporate_vc.title",
    descriptionKey: "investorOnboarding.type.corporate_vc.description"
  },
  {
    id: "hedge_fund",
    icon: BarChart2,
    titleKey: "investorOnboarding.type.hedge_fund.title",
    descriptionKey: "investorOnboarding.type.hedge_fund.description"
  }
];

const industries = [
  "Tech",
  "SaaS",
  "AI/ML",
  "Fintech",
  "Healthcare",
  "Education",
  "E-commerce",
  "Real Estate",
  "Consumer",
  "Manufacturing",
  "Logistics",
  "Media",
  "Gaming",
  "Clean Energy",
  "Food & Beverage",
  "Agriculture",
  "Other"
] as const;
const regions = [
  "North America",
  "Europe",
  "Asia",
  "Africa",
  "Oceania",
  "Mexico",
  "Colombia",
  "Brazil",
  "Argentina",
  "Chile",
  "Peru",
  "All LATAM"
] as const;
const stages: { label: string; value: StartupStage }[] = [
  { label: "Pre-seed", value: "pre_seed" },
  { label: "Seed", value: "seed" },
  { label: "Series A", value: "series_a" },
  { label: "Series B+", value: "series_b_plus" },
  { label: "Idea", value: "idea" }
];

const ticketPresets = [
  { id: "10_50", labelKey: "investorOnboarding.ticket.preset10_50", min: 10_000, max: 50_000 },
  { id: "50_250", labelKey: "investorOnboarding.ticket.preset50_250", min: 50_000, max: 250_000 },
  { id: "250_1m", labelKey: "investorOnboarding.ticket.preset250_1m", min: 250_000, max: 1_000_000 },
  { id: "1m_5m", labelKey: "investorOnboarding.ticket.preset1m_5m", min: 1_000_000, max: 5_000_000 },
  { id: "5m_plus", labelKey: "investorOnboarding.ticket.preset5m_plus", min: 5_000_000, max: 50_000_000 }
] as const;

function ToggleChip({
  active,
  label,
  onClick
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      className={`relative z-10 shrink-0 cursor-pointer rounded-full border px-3 py-1 font-[family-name:var(--font-dm-mono)] text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noj-white/50 ${
        active
          ? "border-noj-white bg-noj-white text-noj-black"
          : "border-noj-line bg-noj-black text-noj-white hover:border-noj-white/40"
      }`}
    >
      {label}
    </button>
  );
}

export type InvestorOnboardingInitial = Pick<
  InvestorProfileRow,
  "full_name" | "phone" | "country" | "city" | "avatar_url"
>;

export function InvestorOnboardingForm({
  accountEmail,
  userId,
  initial
}: {
  accountEmail: string;
  userId: string;
  initial?: Partial<InvestorOnboardingInitial>;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [fullName, setFullName] = useState(initial?.full_name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [country, setCountry] = useState(initial?.country ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [avatarUrl, setAvatarUrl] = useState(initial?.avatar_url ?? "");

  const [investorType, setInvestorType] = useState<InvestorType | null>(null);

  const [selInd, setSelInd] = useState<(typeof industries)[number][]>([]);
  const [selReg, setSelReg] = useState<(typeof regions)[number][]>([]);
  const [selStages, setSelStages] = useState<StartupStage[]>([]);
  const [ticketMin, setTicketMin] = useState("50000");
  const [ticketMax, setTicketMax] = useState("250000");
  const [entrepreneurPref, setEntrepreneurPref] = useState("");

  const countryValid = (COUNTRIES as readonly string[]).includes(country);

  function toggle<T extends string>(set: Dispatch<SetStateAction<T[]>>, v: T) {
    set((list) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]));
  }

  const parsedTicketMin = Number.parseInt(ticketMin.replace(/\D/g, ""), 10) || 0;
  const parsedTicketMax = Number.parseInt(ticketMax.replace(/\D/g, ""), 10) || 0;
  const ticketValid = parsedTicketMin > 0 && parsedTicketMax >= parsedTicketMin;
  const step3Ready = selInd.length > 0 && selStages.length > 0 && ticketValid;

  function applyTicketPreset(min: number, max: number) {
    setTicketMin(String(min));
    setTicketMax(String(max));
  }

  function activePresetId() {
    return ticketPresets.find((p) => p.min === parsedTicketMin && p.max === parsedTicketMax)?.id ?? null;
  }

  async function postStep(body: Record<string, unknown>) {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/investor/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setErr(json.error ?? t("investorOnboarding.saveFailed"));
      return false;
    }
    return true;
  }

  async function submitStep1() {
    const ok = await postStep({
      step: 1,
      personal: {
        full_name: fullName,
        phone,
        country,
        city,
        avatar_url: avatarUrl || undefined
      }
    });
    if (ok) setStep(2);
  }

  async function submitStep2() {
    if (!investorType) return;
    const ok = await postStep({ step: 2, investor_type: investorType });
    if (ok) setStep(3);
  }

  async function submitStep3() {
    if (!step3Ready) return;
    const ok = await postStep({
      step: 3,
      thesis: {
        industries: selInd,
        regions: selReg,
        stages: selStages,
        ticket_min_cents: parsedTicketMin * 100,
        ticket_max_cents: parsedTicketMax * 100,
        entrepreneur_preference: entrepreneurPref
      }
    });
    if (ok) {
      router.push("/portal/investor/deal-flow");
      router.refresh();
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-[0.2em] text-noj-dim">
          {t("investorOnboarding.kicker")}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{t("investorOnboarding.title")}</h1>
        <p className="mt-3 text-sm text-noj-dim">{t("investorOnboarding.subtitle")}</p>
      </div>

      <div className="flex gap-2">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className={`h-1 flex-1 rounded-full transition ${step >= n ? "bg-noj-white" : "bg-noj-line"}`}
          />
        ))}
      </div>

      {err ? <p className="text-sm text-red-400">{err}</p> : null}

      {step === 1 ? (
        <div className="space-y-4 font-[family-name:var(--font-dm-mono)] text-sm">
          <p className="text-xs uppercase text-noj-dim">{t("investorOnboarding.step1")}</p>

          <InvestorAvatarUpload
            userId={userId}
            value={avatarUrl}
            onChange={setAvatarUrl}
            onError={(msg) => setErr(msg)}
          />

          <label className="block space-y-1">
            <span className="text-noj-dim">{t("investorOnboarding.email")}</span>
            <input disabled value={accountEmail} className="w-full rounded-lg border border-noj-line px-3 py-2 text-noj-dim" />
          </label>
          <label className="block space-y-1">
            <span className="text-noj-dim">{t("investorOnboarding.fullName")}</span>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white"
              required
            />
          </label>
          <label className="block space-y-1">
            <span className="text-noj-dim">{t("investorOnboarding.phone")}</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white"
            />
          </label>
          <CountryCombobox
            value={country}
            onChange={(next) => {
              setCountry(next);
              setCity("");
            }}
            required
          />
          <CityCombobox country={country} value={city} onChange={setCity} />
          <button
            type="button"
            disabled={busy || fullName.length < 2 || !countryValid}
            onClick={() => void submitStep1()}
            className="rounded-full bg-noj-white px-6 py-2 text-sm font-medium text-noj-black disabled:opacity-40"
          >
            {busy ? t("investorOnboarding.saving") : t("investorOnboarding.continue")}
          </button>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-6">
          <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">{t("investorOnboarding.step2")}</p>
          <div>
            <p className="mb-4 font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-wide text-noj-dim">
              {t("investorOnboarding.typeQuestion")}
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {investorTypeOptions.map(({ id, icon: Icon, titleKey, descriptionKey }) => {
                const selected = investorType === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setInvestorType(id)}
                    className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-white bg-white/5"
                        : "border-hairline bg-surface-card hover:bg-surface-strong"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0 text-noj-white" aria-hidden />
                    <span className="font-[family-name:var(--font-dm-mono)] text-sm font-medium text-noj-white">
                      {t(titleKey)}
                    </span>
                    <span className="text-xs leading-relaxed text-noj-dim">{t(descriptionKey)}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            disabled={busy || !investorType}
            onClick={() => void submitStep2()}
            className="rounded-full bg-noj-white px-6 py-2 text-sm font-medium text-noj-black disabled:opacity-40"
          >
            {busy ? t("investorOnboarding.saving") : t("investorOnboarding.continue")}
          </button>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-6">
          <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">{t("investorOnboarding.step3")}</p>
          <div>
            <p className="mb-2 font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">
              {t("investorOnboarding.thesis.industries")}
            </p>
            <div className="flex flex-wrap gap-2">
              {industries.map((i) => (
                <ToggleChip key={i} label={i} active={selInd.includes(i)} onClick={() => toggle(setSelInd, i)} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">
              {t("investorOnboarding.thesis.regions")}
            </p>
            <div className="flex flex-wrap gap-2">
              {regions.map((r) => (
                <ToggleChip key={r} label={r} active={selReg.includes(r)} onClick={() => toggle(setSelReg, r)} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">
              {t("investorOnboarding.thesis.stages")}
            </p>
            <div className="flex flex-wrap gap-2">
              {stages.map((s) => (
                <ToggleChip
                  key={s.value}
                  label={s.label}
                  active={selStages.includes(s.value)}
                  onClick={() => toggle(setSelStages, s.value)}
                />
              ))}
            </div>
          </div>
          <div className="space-y-3 font-[family-name:var(--font-dm-mono)] text-sm">
            <span className="block text-xs uppercase text-noj-dim">{t("investorOnboarding.ticket.label")}</span>
            <div className="flex flex-wrap gap-2">
              {ticketPresets.map((p) => (
                <ToggleChip
                  key={p.id}
                  label={t(p.labelKey)}
                  active={activePresetId() === p.id}
                  onClick={() => applyTicketPreset(p.min, p.max)}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs text-noj-dim">{t("investorOnboarding.ticket.min")}</span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={ticketMin}
                  onChange={(e) => setTicketMin(e.target.value)}
                  className="w-full rounded-lg border border-noj-line bg-noj-black px-3 py-2 text-noj-white"
                  placeholder="50000"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-noj-dim">{t("investorOnboarding.ticket.max")}</span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={ticketMax}
                  onChange={(e) => setTicketMax(e.target.value)}
                  className="w-full rounded-lg border border-noj-line bg-noj-black px-3 py-2 text-noj-white"
                  placeholder="250000"
                />
              </label>
            </div>
          </div>
          <label className="block space-y-2 font-[family-name:var(--font-dm-mono)] text-sm">
            <span className="text-xs uppercase text-noj-dim">{t("investorOnboarding.thesis.entrepreneur")}</span>
            <textarea
              value={entrepreneurPref}
              onChange={(e) => setEntrepreneurPref(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-noj-line bg-noj-black px-3 py-2 text-noj-white"
              placeholder={t("investorOnboarding.thesis.entrepreneurPlaceholder")}
            />
          </label>
          <button
            type="button"
            disabled={busy || !step3Ready}
            onClick={() => void submitStep3()}
            className="rounded-full bg-noj-white px-6 py-2 text-sm font-medium text-noj-black disabled:opacity-40"
          >
            {busy ? t("investorOnboarding.finishing") : t("investorOnboarding.finish")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
