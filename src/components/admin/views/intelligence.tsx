"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { AdminButton, AdminCard, AdminError, AdminSkeleton } from "@/components/admin/ui";

export function AdminIntelligenceView() {
  const [data, setData] = useState<{
    insights: Record<string, unknown>;
    articles: { title: string; url: string; source: string; description: string }[];
    generatedAt?: string;
  } | null>(null);
  const [cached, setCached] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/intelligence${refresh ? "?refresh=1" : ""}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed");
      setData(json.data);
      setCached(Boolean(json.cached));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !data) return <AdminSkeleton rows={6} />;
  if (error && !data) return <AdminError message={error} onRetry={() => void load(true)} />;

  const insights = data?.insights as Record<string, unknown> | undefined;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#fafafa]">Market Intelligence</h1>
          <p className="mt-1 text-sm text-[#a1a1aa]">
            LATAM news + Claude · {cached ? "cached" : "fresh"}
            {data?.generatedAt ? ` · ${new Date(data.generatedAt).toLocaleString()}` : ""}
          </p>
        </div>
        <AdminButton loading={loading} onClick={() => void load(true)}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </AdminButton>
      </header>

      {insights ? (
        <AdminCard title="Insights">
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap text-xs text-[#d4d4d8]">
            {JSON.stringify(insights, null, 2)}
          </pre>
        </AdminCard>
      ) : null}

      <AdminCard title="Articles">
        <ul className="space-y-3">
          {(data?.articles ?? []).map((a, i) => (
            <li key={i} className="border-b border-[rgba(244,244,246,0.06)] pb-3">
              <a href={a.url} target="_blank" rel="noopener noreferrer" className="font-medium text-white hover:underline">
                {a.title}
              </a>
              <p className="mt-1 text-xs text-[#71717a]">
                {a.source} · {a.description.slice(0, 120)}…
              </p>
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}
