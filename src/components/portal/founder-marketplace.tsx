"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import type { PlanTier } from "@/lib/types";
import { canAccessMarketplace } from "@/lib/plans";

type MatchRow = {
  id: string;
  investor_id: string;
  package_id: string | null;
  match_score: number;
  status: string;
  investor: Record<string, unknown> | null;
  preferences: Record<string, unknown> | null;
};

type Pkg = { id: string; status: string; readiness_score: number };

export function FounderMarketplace({ planTier }: { planTier: PlanTier }) {
  const paid = canAccessMarketplace(planTier);
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [packages, setPackages] = useState<Pkg[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [industryFilter, setIndustryFilter] = useState<string>("");
  const [regionFilter, setRegionFilter] = useState<string>("");

  const load = useCallback(async () => {
    if (!paid) return;
    setErr(null);
    const [mRes, pRes] = await Promise.all([fetch("/api/marketplace/matches"), fetch("/api/founder/packages")]);
    const mJson = await mRes.json().catch(() => ({}));
    const pJson = await pRes.json().catch(() => ({}));
    if (!mRes.ok) {
      setErr(mJson.error ?? "Could not load matches");
      return;
    }
    setMatches(mJson.data ?? []);
    setPackages(pJson.data ?? []);
  }, [paid]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    return matches.filter((m) => {
      const inv = m.investor;
      const pref = m.preferences;
      if (typeFilter !== "all" && String(inv?.investor_type ?? "") !== typeFilter) return false;
      if (industryFilter.trim()) {
        const ind = (pref?.industries as string[] | undefined) ?? [];
        if (!ind.some((x) => x.toLowerCase().includes(industryFilter.toLowerCase()))) return false;
      }
      if (regionFilter.trim()) {
        const reg = (pref?.regions as string[] | undefined) ?? [];
        if (!reg.some((x) => x.toLowerCase().includes(regionFilter.toLowerCase()))) return false;
      }
      return true;
    });
  }, [matches, typeFilter, industryFilter, regionFilter]);

  async function recompute() {
    setBusy("recompute");
    setErr(null);
    const res = await fetch("/api/marketplace/recompute", { method: "POST" });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) {
      setErr(json.error ?? "Recompute failed");
      return;
    }
    await load();
  }

  async function sendPackage(matchId: string, investorId: string, packageId: string) {
    setBusy(matchId);
    setErr(null);
    const res = await fetch("/api/founder/shares", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ package_id: packageId, investor_id: investorId })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setBusy(null);
      setErr(json.error ?? "Send failed");
      return;
    }
    await fetch(`/api/marketplace/matches/${matchId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "sent" })
    });
    setBusy(null);
    await load();
  }

  if (!paid) {
    return (
      <div>
        <h1 className="text-2xl font-semibold">Marketplace</h1>
        <div className="mt-8">
          <UpgradePrompt
            title="Marketplace is a paid feature"
            body="Upgrade to Investor-Ready ($200) or Growth ($30/mo after unlock) to browse matched investors, send your package, and track responses."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Marketplace</h1>
          <p className="mt-2 text-sm text-noj-dim">Matched investors from your profile. Recompute after you change thesis fields.</p>
        </div>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void recompute()}
          className="rounded-full border border-noj-line px-5 py-2 font-[family-name:var(--font-dm-mono)] text-sm text-noj-white hover:bg-white/5 disabled:opacity-50"
        >
          {busy === "recompute" ? "Refreshing…" : "Recompute matches"}
        </button>
      </div>

      {err ? <p className="text-sm text-red-400">{err}</p> : null}

      <div className="flex flex-wrap gap-3 font-[family-name:var(--font-dm-mono)] text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-xs uppercase text-noj-dim">Type</span>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-noj-line bg-noj-black px-3 py-2 text-noj-white"
          >
            <option value="all">All</option>
            <option value="vc">VC</option>
            <option value="accelerator">Accelerator</option>
            <option value="angel">Angel</option>
            <option value="family_office">Family office</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs uppercase text-noj-dim">Industry contains</span>
          <input
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            className="rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white"
            placeholder="e.g. Fintech"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs uppercase text-noj-dim">Region contains</span>
          <input
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white"
            placeholder="e.g. Mexico"
          />
        </label>
      </div>

      <div className="space-y-4">
        {filtered.map((m) => {
          const inv = m.investor;
          const name = String(inv?.full_name ?? "Investor");
          const ticket = `${inv?.min_ticket ?? 0} – ${inv?.max_ticket ?? 0} (USD)`;
          const industries = ((m.preferences?.industries as string[]) ?? []).join(", ") || "—";
          const regions = ((m.preferences?.regions as string[]) ?? []).join(", ") || "—";
          const pkgOptions = packages.filter((p) => p.status === "ready" || p.status === "shared" || p.status === "under_review");
          return (
            <div key={m.id} className="rounded-2xl border border-noj-line p-6">
              <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">
                    {String(inv?.investor_type ?? "investor").replaceAll("_", " ")} · Score {m.match_score}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">{name}</h2>
                  <p className="mt-2 text-sm text-noj-dim">
                    {String(inv?.city ?? "")} {String(inv?.country ?? inv?.region ?? "")}
                  </p>
                  <p className="mt-2 font-[family-name:var(--font-dm-mono)] text-xs text-noj-dim">
                    Industries: {industries}
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-dm-mono)] text-xs text-noj-dim">Regions: {regions}</p>
                  <p className="mt-1 font-[family-name:var(--font-dm-mono)] text-xs text-noj-dim">Ticket band: {ticket}</p>
                  <p className="mt-3 font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">
                    Connection: <span className="text-noj-white">{m.status}</span>
                  </p>
                </div>
                <div className="flex flex-col gap-2 md:items-end">
                  <label className="font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">
                    Package to send
                    <select
                      id={`pkg-${m.id}`}
                      className="mt-1 block w-full min-w-[200px] rounded-lg border border-noj-line bg-noj-black px-3 py-2 text-sm text-noj-white md:ml-auto"
                      defaultValue={pkgOptions[0]?.id ?? ""}
                    >
                      {pkgOptions.length ? (
                        pkgOptions.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.id.slice(0, 8)}… · {p.status} · {p.readiness_score}
                          </option>
                        ))
                      ) : (
                        <option value="">No package ready</option>
                      )}
                    </select>
                  </label>
                  <button
                    type="button"
                    disabled={busy === m.id || !pkgOptions.length}
                    onClick={() => {
                      const sel = document.getElementById(`pkg-${m.id}`) as HTMLSelectElement | null;
                      const packageId = sel?.value;
                      if (!packageId) return;
                      void sendPackage(m.id, m.investor_id, packageId);
                    }}
                    className="rounded-full bg-noj-white px-5 py-2 font-[family-name:var(--font-dm-mono)] text-sm font-medium text-noj-black disabled:opacity-40"
                  >
                    {busy === m.id ? "Sending…" : "Send official package"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {!filtered.length ? <p className="text-sm text-noj-dim">No matches yet. Complete your profile and tap Recompute matches.</p> : null}
      </div>
    </div>
  );
}
