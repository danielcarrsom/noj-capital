"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ExternalLink,
  LineChart,
  Radio,
  RefreshCw,
  TrendingUp
} from "lucide-react";
import type { MarketInsights, MarketIntelligenceArticle } from "@/lib/market-intelligence";
import { coerceMarketInsights, coerceMarketArticles } from "@/lib/market-intelligence";

type ApiResponse = {
  insights: MarketInsights;
  articles: MarketIntelligenceArticle[];
  generated_at: string;
  cached: boolean;
};

function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
      <div className="mb-4 h-3 w-32 animate-pulse rounded bg-[rgba(244,244,246,0.08)]" />
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`mb-2 animate-pulse rounded bg-[rgba(244,244,246,0.06)] ${i === lines - 1 ? "h-3 w-2/3" : "h-3 w-full"}`}
        />
      ))}
    </div>
  );
}

function TempBadge({ temp }: { temp: string }) {
  const t = temp.toUpperCase();
  if (t === "HOT") {
    return (
      <span className="rounded-md bg-[#ef4444]/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#ef4444]">
        HOT
      </span>
    );
  }
  if (t === "WARM") {
    return (
      <span className="rounded-md bg-[#f59e0b]/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#f59e0b]">
        WARM
      </span>
    );
  }
  return (
    <span className="rounded-md bg-[#3b82f6]/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#3b82f6]">
      COOL
    </span>
  );
}

export function AdminIntelligenceView() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    setError(null);
    const url = refresh
      ? "/api/admin/market-intelligence?refresh=true"
      : "/api/admin/market-intelligence";
    const res = await fetch(url);
    const json = (await res.json().catch(() => ({}))) as ApiResponse & {
      error?: string;
      data?: { insights: unknown; articles: MarketIntelligenceArticle[]; generatedAt?: string };
      cached?: boolean;
    };
    setLoading(false);
    if (!res.ok) {
      setError(json.error ?? "Could not load market data. Try refreshing.");
      return;
    }

    const insights = coerceMarketInsights(json.insights ?? json.data?.insights);
    if (!insights) {
      setError("Could not parse market insights. Try refreshing.");
      return;
    }

    setData({
      insights,
      articles: coerceMarketArticles(json.articles ?? json.data?.articles),
      generated_at: json.generated_at ?? json.data?.generatedAt ?? new Date().toISOString(),
      cached: Boolean(json.cached)
    });
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !data) {
    return (
      <div className="space-y-6 bg-[#060608]">
        <header>
          <h1 className="font-display text-2xl font-light text-[#f4f4f6]">Market Intelligence</h1>
          <p className="mt-2 text-sm text-[#a1a1aa]">
            General LATAM venture and startup market briefing for NOJ admins.
          </p>
          <p className="mt-4 text-sm text-[#71717a]">Generating insights from live market data…</p>
        </header>
        <SkeletonCard lines={4} />
        <SkeletonCard lines={5} />
        <SkeletonCard lines={3} />
        <SkeletonCard lines={3} />
        <div className="grid gap-4 sm:grid-cols-2">
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 bg-[#060608] text-center">
        <AlertTriangle className="h-10 w-10 text-[#f59e0b]" aria-hidden />
        <p className="text-[#f4f4f6]">{error}</p>
        <p className="max-w-md text-sm text-[#71717a]">
          Could not load market data. Try refreshing.
        </p>
        <button
          type="button"
          onClick={() => void load(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0f0f11] px-4 py-2 text-sm text-[#f4f4f6] hover:border-[rgba(244,244,246,0.2)]"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>
    );
  }

  const insights = data?.insights;
  const articles = data?.articles ?? [];
  const trends = insights?.industry_trends ?? [];
  const signals = insights?.market_signals ?? [];
  const sectors = insights?.sector_temperature ?? [];

  return (
    <div className="space-y-8 bg-[#060608] pb-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-light text-[#f4f4f6]">Market Intelligence</h1>
          <p className="mt-2 text-sm text-[#a1a1aa]">
            General LATAM venture and startup market briefing for NOJ admins.
          </p>
          {data?.generated_at ? (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#71717a]">
              <span>Last updated: {new Date(data.generated_at).toLocaleString()}</span>
              {data.cached ? (
                <span className="rounded-md border border-[rgba(244,244,246,0.1)] bg-[#0f0f11] px-2 py-0.5 text-[#a1a1aa]">
                  Cached
                </span>
              ) : null}
            </div>
          ) : null}
          <p className="mt-3 max-w-2xl text-xs text-[#52525b]">
            Powered by real news sources. AI-summarized by NOJ for platform operations. Always verify
            before acting on insights.
          </p>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => void load(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-[rgba(244,244,246,0.12)] bg-[#0f0f11] px-4 py-2 text-sm text-[#f4f4f6] transition hover:border-[rgba(244,244,246,0.2)] disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Refreshing…" : "Refresh insights"}
        </button>
      </header>

      {loading ? (
        <p className="text-sm text-[#71717a]">Generating insights from live market data…</p>
      ) : null}

      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[#ef4444]" aria-hidden />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717a]">
            LATAM deal activity
          </h2>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#d4d4d8]">
          {insights?.deal_activity ?? "—"}
        </p>
      </section>

      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <div className="flex items-center gap-2">
          <LineChart className="h-4 w-4 text-[#f59e0b]" aria-hidden />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717a]">
            Industry trends
          </h2>
        </div>
        <ul className="mt-4 space-y-3">
          {trends.map((tr, i) => (
            <li key={`${i}-${tr.slice(0, 24)}`} className="flex gap-3 text-sm text-[#d4d4d8]">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef4444]" aria-hidden />
              <span>{tr}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-[#3b82f6]" aria-hidden />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717a]">
            Market signals
          </h2>
        </div>
        <ul className="mt-4 space-y-4">
          {signals.map((sig, i) => (
            <li key={`${i}-${sig.slice(0, 24)}`} className="flex gap-3 text-sm text-[#d4d4d8]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#f59e0b]" aria-hidden />
              <span>{sig}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717a]">
          Sector temperature
        </h2>
        <ul className="mt-4 space-y-4">
          {sectors.map((s) => (
            <li
              key={s.sector}
              className="border-t border-[rgba(244,244,246,0.06)] pt-4 first:border-0 first:pt-0"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-[#f4f4f6]">{s.sector}</span>
                <TempBadge temp={s.temp} />
              </div>
              <p className="mt-2 text-sm text-[#a1a1aa]">{s.reason}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717a]">
          Sources &amp; Articles
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {articles.map((a) => (
            <article
              key={a.url}
              className="overflow-hidden rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] transition hover:border-[rgba(244,244,246,0.16)]"
            >
              {a.urlToImage ? (
                <div className="aspect-video w-full overflow-hidden bg-[#18181b]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.urlToImage} alt="" className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className="aspect-video w-full bg-[#18181b]" aria-hidden />
              )}
              <div className="p-4">
                <p className="text-xs text-[#71717a]">
                  {a.source} · {new Date(a.publishedAt).toLocaleDateString()}
                </p>
                <h3 className="mt-2 line-clamp-2 font-medium text-[#f4f4f6]">{a.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-[#a1a1aa]">{a.description}</p>
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-sm text-[#ef4444] hover:underline"
                >
                  Read article
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
