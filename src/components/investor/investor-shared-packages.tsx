"use client";

import { useState } from "react";

type SharedRow = {
  grant_id: string;
  permission: string;
  expires_at: string | null;
  package_id: string;
  package_status?: string;
  readiness_score?: number;
  company_name?: string;
  industry?: string;
};

export function InvestorSharedPackages() {
  const [rows, setRows] = useState<SharedRow[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [overview, setOverview] = useState<unknown>(null);
  const [docs, setDocs] = useState<unknown>(null);
  const [msg, setMsg] = useState("");

  async function loadShared() {
    const res = await fetch("/api/investor/shared-packages");
    const json = await res.json();
    setRows(json.data ?? []);
    setMsg(res.ok ? `Loaded ${(json.data ?? []).length} shared packages.` : json.error);
  }

  async function loadOverview() {
    if (!selectedId) return;
    const res = await fetch(`/api/investor/packages/${selectedId}/overview`);
    const json = await res.json();
    setOverview(json.data ?? json);
    setMsg(res.ok ? "Overview loaded." : json.error);
  }

  async function loadDocs(signed: boolean) {
    if (!selectedId) return;
    const res = await fetch(`/api/investor/packages/${selectedId}/documents?signed=${signed}`);
    const json = await res.json();
    setDocs(json);
    setMsg(res.ok ? "Documents loaded." : json.error);
  }

  return (
    <div className="space-y-3 text-sm">
      <button type="button" className="ds-btn-outline" onClick={loadShared}>
        Refresh shared with me
      </button>
      <select
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
        className="ds-input-select ml-2 inline-block min-w-[12rem] py-2"
      >
        <option value="">Select package</option>
        {rows.map((r) => (
          <option key={r.grant_id} value={r.package_id}>
            {(r.company_name ?? r.package_id.slice(0, 8)) + ` · ${r.permission}`}
          </option>
        ))}
      </select>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="ds-btn-outline" onClick={loadOverview}>
          Load overview
        </button>
        <button type="button" className="ds-btn-outline" onClick={() => loadDocs(false)}>
          List documents
        </button>
        <button type="button" className="ds-btn-outline" onClick={() => loadDocs(true)}>
          List + signed URLs
        </button>
      </div>
      {overview ? (
        <pre className="ds-pre max-h-48 overflow-y-auto">{JSON.stringify(overview, null, 2)}</pre>
      ) : null}
      {docs ? (
        <pre className="ds-pre max-h-48 overflow-y-auto">{JSON.stringify(docs, null, 2)}</pre>
      ) : null}
      {msg ? <p className="text-xs text-ink-muted-soft">{msg}</p> : null}
    </div>
  );
}
