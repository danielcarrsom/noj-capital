"use client";

import { FormEvent, useEffect, useState } from "react";

type Row = Record<string, unknown>;

const stages = ["idea", "pre_seed", "seed", "series_a", "series_b_plus"] as const;

export function FounderProfileForm() {
  const [row, setRow] = useState<Row | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/founder/application");
      const json = await res.json();
      setRow(json.data ?? {});
    })();
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    const team = Number(payload.team_size ?? 0);
    const body = {
      ...payload,
      team_size: team,
      employee_count: Number(payload.employee_count ?? team),
      year_founded: Number(payload.year_founded),
      annual_revenue: Number(payload.annual_revenue),
      capital_seeking: Number(payload.capital_seeking),
      previous_funding_raised: Number(payload.previous_funding_raised)
    };
    const res = await fetch("/api/founder/application", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    setMsg(res.ok ? "Saved." : "Could not save.");
  }

  if (!row) return <p className="text-sm text-ink-muted">Loading…</p>;

  const g = (k: string) => (row[k] == null ? "" : String(row[k]));

  return (
    <form onSubmit={onSubmit} className="space-y-8 font-sans text-sm">
      <section className="space-y-4">
        <h2 className="font-sans text-xs uppercase tracking-widest text-ink-muted">Founder</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-ink-muted">Full name</span>
            <input
              name="full_name"
              defaultValue={g("full_name")}
              required
              minLength={2}
              className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Phone</span>
            <input name="phone" defaultValue={g("phone")} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Country</span>
            <input name="country" defaultValue={g("country")} required minLength={2} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">City</span>
            <input name="city" defaultValue={g("city")} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-sans text-xs uppercase tracking-widest text-ink-muted">Company</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-ink-muted">Company name</span>
            <input name="company_name" defaultValue={g("company_name")} required minLength={2} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Industry</span>
            <input name="industry" defaultValue={g("industry")} required minLength={2} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Operating region</span>
            <input
              name="operation_region"
              defaultValue={g("operation_region") || g("country")}
              required
              minLength={2}
              className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Stage</span>
            <select name="current_stage" defaultValue={g("current_stage") || "idea"} required className="w-full rounded-lg border border-hairline-strong bg-surface-card px-3 py-2 text-ink">
              {stages.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Founded (year)</span>
            <input name="year_founded" type="number" defaultValue={g("year_founded") || new Date().getFullYear()} required className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Team size</span>
            <input name="team_size" type="number" min={0} defaultValue={g("team_size") || g("employee_count") || "0"} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Employees (optional)</span>
            <input name="employee_count" type="number" min={0} defaultValue={g("employee_count") || "0"} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-ink-muted">Revenue (USD, annual)</span>
            <select name="annual_revenue" defaultValue={g("annual_revenue") || "0"} className="w-full rounded-lg border border-hairline-strong bg-surface-card px-3 py-2 text-ink">
              <option value="0">Pre-revenue / not disclosed</option>
              <option value="50000">Under $50K</option>
              <option value="150000">$50K–$250K</option>
              <option value="500000">$250K–$1M</option>
              <option value="2000000">Over $1M</option>
            </select>
          </label>
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-ink-muted">Brief description</span>
            <textarea name="business_description" defaultValue={g("business_description")} required minLength={10} rows={4} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-hairline-strong p-5">
        <h2 className="font-sans text-xs uppercase tracking-widest text-ink-muted">Fundraising details</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Capital seeking (USD)</span>
            <input name="capital_seeking" type="number" min={0} defaultValue={g("capital_seeking") || "0"} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Previous funding raised (USD)</span>
            <input name="previous_funding_raised" type="number" min={0} defaultValue={g("previous_funding_raised") || "0"} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-ink-muted">Use of funds</span>
            <textarea name="use_of_funds" defaultValue={g("use_of_funds")} required minLength={10} rows={3} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">ROC / registration (optional)</span>
            <input name="roc_number" defaultValue={g("roc_number")} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-ink-muted">Website (optional)</span>
            <input name="website" defaultValue={g("website")} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-ink-muted">Legal entity type (optional)</span>
            <input name="legal_entity_type" defaultValue={g("legal_entity_type")} className="w-full rounded-lg border border-hairline-strong bg-transparent px-3 py-2 text-ink" />
          </label>
        </div>
      </section>

      <button type="submit" className="rounded-full bg-ink-primary px-6 py-2 text-sm font-medium text-on-primary">
        Save profile
      </button>
      {msg ? <p className="text-xs text-ink-muted">{msg}</p> : null}
    </form>
  );
}
