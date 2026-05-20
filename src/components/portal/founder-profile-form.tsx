"use client";

import { FormEvent, useEffect, useState } from "react";
import { FounderAvatarUpload } from "@/components/portal/founder-avatar-upload";

type Row = Record<string, unknown>;

const stages = ["idea", "pre_seed", "seed", "series_a", "series_b_plus"] as const;

export function FounderProfileForm() {
  const [row, setRow] = useState<Row | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/founder/application");
      const json = await res.json();
      const data = (json.data ?? {}) as Row;
      setRow(data);
      setAvatarUrl(data.avatar_url == null ? "" : String(data.avatar_url));
      setFullName(data.full_name == null ? "" : String(data.full_name));
    })();
  }, []);

  async function persistAvatar(url: string) {
    const res = await fetch("/api/founder/application", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatar_url: url })
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return { ok: false, error: (json as { error?: string }).error ?? "Could not save." };
    }
    setRow((r) => (r ? { ...r, avatar_url: url } : r));
    return { ok: true };
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    const team = Number(payload.team_size ?? 0);
    const body = {
      ...payload,
      avatar_url: avatarUrl || undefined,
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

  if (!row) return <p className="text-sm text-noj-dim">Loading…</p>;

  const g = (k: string) => (row[k] == null ? "" : String(row[k]));

  const userId = g("user_id");

  return (
    <form onSubmit={onSubmit} className="space-y-8 font-[family-name:var(--font-dm-mono)] text-sm">
      <section className="space-y-4">
        <FounderAvatarUpload
          userId={userId}
          fullName={fullName}
          value={avatarUrl}
          onChange={setAvatarUrl}
          onPersist={persistAvatar}
        />
        <h2 className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">Founder</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-noj-dim">Full name</span>
            <input
              name="full_name"
              defaultValue={g("full_name")}
              required
              minLength={2}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Phone</span>
            <input name="phone" defaultValue={g("phone")} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Country</span>
            <input name="country" defaultValue={g("country")} required minLength={2} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">City</span>
            <input name="city" defaultValue={g("city")} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">Company</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-noj-dim">Company name</span>
            <input name="company_name" defaultValue={g("company_name")} required minLength={2} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Industry</span>
            <input name="industry" defaultValue={g("industry")} required minLength={2} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Operating region</span>
            <input
              name="operation_region"
              defaultValue={g("operation_region") || g("country")}
              required
              minLength={2}
              className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Stage</span>
            <select name="current_stage" defaultValue={g("current_stage") || "idea"} required className="w-full rounded-lg border border-noj-line bg-noj-black px-3 py-2 text-noj-white">
              {stages.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Founded (year)</span>
            <input name="year_founded" type="number" defaultValue={g("year_founded") || new Date().getFullYear()} required className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Team size</span>
            <input name="team_size" type="number" min={0} defaultValue={g("team_size") || g("employee_count") || "0"} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Employees (optional)</span>
            <input name="employee_count" type="number" min={0} defaultValue={g("employee_count") || "0"} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-noj-dim">Revenue (USD, annual)</span>
            <select name="annual_revenue" defaultValue={g("annual_revenue") || "0"} className="w-full rounded-lg border border-noj-line bg-noj-black px-3 py-2 text-noj-white">
              <option value="0">Pre-revenue / not disclosed</option>
              <option value="50000">Under $50K</option>
              <option value="150000">$50K–$250K</option>
              <option value="500000">$250K–$1M</option>
              <option value="2000000">Over $1M</option>
            </select>
          </label>
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-noj-dim">Brief description</span>
            <textarea name="business_description" defaultValue={g("business_description")} required minLength={10} rows={4} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-noj-line p-5">
        <h2 className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">Fundraising details</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Capital seeking (USD)</span>
            <input name="capital_seeking" type="number" min={0} defaultValue={g("capital_seeking") || "0"} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Previous funding raised (USD)</span>
            <input name="previous_funding_raised" type="number" min={0} defaultValue={g("previous_funding_raised") || "0"} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-noj-dim">Use of funds</span>
            <textarea name="use_of_funds" defaultValue={g("use_of_funds")} required minLength={10} rows={3} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">ROC / registration (optional)</span>
            <input name="roc_number" defaultValue={g("roc_number")} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase text-noj-dim">Website (optional)</span>
            <input name="website" defaultValue={g("website")} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
          <label className="block space-y-1 md:col-span-2">
            <span className="text-xs uppercase text-noj-dim">Legal entity type (optional)</span>
            <input name="legal_entity_type" defaultValue={g("legal_entity_type")} className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white" />
          </label>
        </div>
      </section>

      <button type="submit" className="rounded-full bg-noj-white px-6 py-2 text-sm font-medium text-noj-black">
        Save profile
      </button>
      {msg ? <p className="text-xs text-noj-dim">{msg}</p> : null}
    </form>
  );
}
