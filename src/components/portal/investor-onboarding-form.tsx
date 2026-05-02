"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { StartupStage } from "@/lib/types";

const industries = ["Tech", "Fintech", "Healthcare", "Education", "E-commerce", "Agriculture", "Other"] as const;
const regions = ["Mexico", "Colombia", "Brazil", "Argentina", "Chile", "Peru", "All LATAM"] as const;
const stages: { label: string; value: StartupStage }[] = [
  { label: "Pre-seed", value: "pre_seed" },
  { label: "Seed", value: "seed" },
  { label: "Series A", value: "series_a" },
  { label: "Series B+", value: "series_b_plus" },
  { label: "Idea", value: "idea" }
];

const ticketBands = [
  { id: "u50", label: "Under $50K", minCents: 0, maxCents: 50_000 * 100 },
  { id: "50_250", label: "$50K–$250K", minCents: 50_000 * 100, maxCents: 250_000 * 100 },
  { id: "250_1m", label: "$250K–$1M", minCents: 250_000 * 100, maxCents: 1_000_000 * 100 },
  { id: "1m", label: "Over $1M", minCents: 1_000_000 * 100, maxCents: 10_000_000 * 100 }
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
      onClick={onClick}
      className={`rounded-full border px-3 py-1 font-[family-name:var(--font-dm-mono)] text-xs transition ${
        active ? "border-noj-white bg-noj-white text-noj-black" : "border-noj-line text-noj-dim hover:border-noj-white/40"
      }`}
    >
      {label}
    </button>
  );
}

export function InvestorOnboardingForm({ accountEmail }: { accountEmail: string }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [investorType, setInvestorType] = useState<"vc" | "accelerator" | "angel" | "family_office">("vc");

  const [selInd, setSelInd] = useState<string[]>([]);
  const [selReg, setSelReg] = useState<string[]>([]);
  const [selStages, setSelStages] = useState<StartupStage[]>([]);
  const [ticketBand, setTicketBand] = useState<(typeof ticketBands)[number]["id"]>("50_250");
  const [entrepreneurPref, setEntrepreneurPref] = useState("");

  function toggle<T extends string>(list: T[], set: (v: T[]) => void, v: T) {
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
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
      setErr(json.error ?? "Save failed");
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
    const ok = await postStep({ step: 2, investor_type: investorType });
    if (ok) setStep(3);
  }

  async function submitStep3() {
    const band = ticketBands.find((b) => b.id === ticketBand)!;
    const ok = await postStep({
      step: 3,
      thesis: {
        industries: selInd,
        regions: selReg,
        stages: selStages,
        ticket_min_cents: band.minCents,
        ticket_max_cents: band.maxCents,
        entrepreneur_preference: entrepreneurPref
      }
    });
    if (ok) {
      router.push("/portal/investor/deals");
      router.refresh();
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-[0.2em] text-noj-dim">Investor onboarding</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Calibrate your thesis</h1>
        <p className="mt-3 text-sm text-noj-dim">Three short steps. You can refine filters later from deal flow.</p>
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
          <p className="text-xs uppercase text-noj-dim">Step 1 · Personal</p>
          <label className="block space-y-1">
            <span className="text-noj-dim">Email</span>
            <input disabled value={accountEmail} className="w-full rounded-lg border border-noj-line px-3 py-2 text-noj-dim" />
          </label>
          <label className="block space-y-1">
            <span className="text-noj-dim">Full name</span>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" required />
          </label>
          <label className="block space-y-1">
            <span className="text-noj-dim">Phone</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-noj-dim">Country</span>
            <input value={country} onChange={(e) => setCountry(e.target.value)} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" required />
          </label>
          <label className="block space-y-1">
            <span className="text-noj-dim">City</span>
            <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-noj-dim">Profile photo URL (optional)</span>
            <input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" placeholder="https://…" />
          </label>
          <button
            type="button"
            disabled={busy || fullName.length < 2 || country.length < 2}
            onClick={() => void submitStep1()}
            className="rounded-full bg-noj-white px-6 py-2 text-sm font-medium text-noj-black disabled:opacity-40"
          >
            {busy ? "Saving…" : "Continue"}
          </button>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-4">
          <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">Step 2 · Investor type</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["vc", "VC fund"],
                ["accelerator", "Accelerator"],
                ["angel", "Angel"],
                ["family_office", "Family office"]
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setInvestorType(id)}
                className={`rounded-full border px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm ${
                  investorType === id ? "border-noj-white bg-noj-white text-noj-black" : "border-noj-line text-noj-dim"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void submitStep2()}
            className="rounded-full bg-noj-white px-6 py-2 text-sm font-medium text-noj-black disabled:opacity-40"
          >
            {busy ? "Saving…" : "Continue"}
          </button>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-6">
          <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">Step 3 · Investment thesis</p>
          <div>
            <p className="mb-2 font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">Industries</p>
            <div className="flex flex-wrap gap-2">
              {industries.map((i) => (
                <ToggleChip key={i} label={i} active={selInd.includes(i)} onClick={() => toggle(selInd, setSelInd, i)} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">Regions</p>
            <div className="flex flex-wrap gap-2">
              {regions.map((r) => (
                <ToggleChip key={r} label={r} active={selReg.includes(r)} onClick={() => toggle(selReg, setSelReg, r)} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">Company stage</p>
            <div className="flex flex-wrap gap-2">
              {stages.map((s) => (
                <ToggleChip
                  key={s.value}
                  label={s.label}
                  active={selStages.includes(s.value)}
                  onClick={() => toggle(selStages, setSelStages, s.value)}
                />
              ))}
            </div>
          </div>
          <label className="block space-y-2 font-[family-name:var(--font-dm-mono)] text-sm">
            <span className="text-xs uppercase text-noj-dim">Ticket size range</span>
            <select
              value={ticketBand}
              onChange={(e) => setTicketBand(e.target.value as (typeof ticketBands)[number]["id"])}
              className="w-full rounded-lg border border-noj-line bg-noj-black px-3 py-2 text-noj-white"
            >
              {ticketBands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-2 font-[family-name:var(--font-dm-mono)] text-sm">
            <span className="text-xs uppercase text-noj-dim">Entrepreneur profile you prefer</span>
            <textarea
              value={entrepreneurPref}
              onChange={(e) => setEntrepreneurPref(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white"
              placeholder="Operator-led, technical founders, repeat founders, etc."
            />
          </label>
          <button
            type="button"
            disabled={busy || selInd.length === 0 || selReg.length === 0 || selStages.length === 0}
            onClick={() => void submitStep3()}
            className="rounded-full bg-noj-white px-6 py-2 text-sm font-medium text-noj-black disabled:opacity-40"
          >
            {busy ? "Finishing…" : "Finish & open deal flow"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
