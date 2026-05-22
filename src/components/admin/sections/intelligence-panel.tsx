"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useAdminApi } from "@/hooks/use-admin-api";
import { AdminButton, AdminCard, AdminError, AdminSkeleton } from "@/components/admin/ui";
import type { MarketInsights, MarketIntelligenceArticle } from "@/lib/market-intelligence";

type IntelData = {
  insights: MarketInsights;
  articles: MarketIntelligenceArticle[];
  generatedAt: string;
};

export function IntelligencePanel() {
  const [refreshKey, setRefreshKey] = useState(0);
  const url = `/api/admin/intelligence${refreshKey ? "?refresh=1" : ""}`;
  const { data, error, loading, reload } = useAdminApi<IntelData>(url, [refreshKey]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#fafafa]">Market Intelligence</h1>
        <AdminButton
          variant="ghost"
          loading={loading}
          onClick={() => {
            setRefreshKey((k) => k + 1);
            setTimeout(() => reload(), 0);
          }}
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </AdminButton>
      </div>
      {loading && !data ? <AdminSkeleton rows={5} /> : null}
      {error ? <AdminError message={error} onRetry={reload} /> : null}
      {data ? (
        <>
          <AdminCard title="LATAM deal activity">
            <p className="text-sm text-[#d4d4d8]">{data.insights.deal_activity}</p>
            {data.generatedAt ? (
              <p className="mt-2 text-xs text-[#71717a]">Generated {new Date(data.generatedAt).toLocaleString()}</p>
            ) : null}
          </AdminCard>
          <AdminCard title="Industry trends">
            <ul className="list-disc space-y-1 pl-5 text-sm text-[#d4d4d8]">
              {data.insights.industry_trends.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </AdminCard>
          <AdminCard title="News sources">
            <ul className="space-y-2 text-sm">
              {data.articles.slice(0, 8).map((a) => (
                <li key={a.url}>
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className="text-[#fafafa] hover:underline">
                    {a.title}
                  </a>
                  <span className="ml-2 text-[#71717a]">{a.source}</span>
                </li>
              ))}
            </ul>
          </AdminCard>
        </>
      ) : null}
    </div>
  );
}
