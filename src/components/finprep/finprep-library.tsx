"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bookmark, ChevronDown, Search } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import {
  FINPREP_CATEGORIES,
  type Difficulty,
  type FinprepResource,
  type ResourceType
} from "@/components/finprep/finprep-resources";

type TypeFilter = "all" | "Article" | "Video" | "Guide" | "Template";

type BookmarkRow = {
  id: string;
  resource_url: string;
  title: string;
  category: string;
};

const TYPE_FILTERS: { id: TypeFilter; key: string }[] = [
  { id: "all", key: "finprep.filter.all" },
  { id: "Article", key: "finprep.filter.articles" },
  { id: "Video", key: "finprep.filter.videos" },
  { id: "Guide", key: "finprep.filter.guides" },
  { id: "Template", key: "finprep.filter.templates" }
];

const TYPE_BADGE: Record<ResourceType, string> = {
  Article: "bg-blue-500/15 text-blue-300 ring-blue-500/30",
  Video: "bg-red-500/15 text-red-300 ring-red-500/30",
  Guide: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  Template: "bg-purple-500/15 text-purple-300 ring-purple-500/30"
};

const DIFFICULTY_BADGE: Record<Difficulty, string> = {
  Beginner: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/25",
  Intermediate: "bg-amber-500/10 text-amber-300 ring-amber-500/25",
  Advanced: "bg-orange-500/10 text-orange-300 ring-orange-500/25"
};

function sourceInitials(source: string): string {
  const words = source.replace(/[()]/g, " ").split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function matchesQuery(
  q: string,
  resource: FinprepResource,
  categoryId: string,
  categoryLabel: string
): boolean {
  if (!q.trim()) return true;
  const hay = [resource.title, resource.description, resource.source, categoryId, categoryLabel]
    .join(" ")
    .toLowerCase();
  return hay.includes(q.trim().toLowerCase());
}

export function FinprepLibrary() {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(FINPREP_CATEGORIES.map((c) => [c.id, true]))
  );
  const [bookmarks, setBookmarks] = useState<BookmarkRow[]>([]);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestBusy, setSuggestBusy] = useState(false);
  const [suggestMsg, setSuggestMsg] = useState<string | null>(null);
  const [bookmarkMsg, setBookmarkMsg] = useState<string | null>(null);

  const bookmarkedUrls = useMemo(() => new Set(bookmarks.map((b) => b.resource_url)), [bookmarks]);

  const loadBookmarks = useCallback(async () => {
    const me = await fetch("/api/auth/me");
    if (!me.ok) {
      setAuthed(false);
      setBookmarks([]);
      return;
    }
    setAuthed(true);
    const res = await fetch("/api/finprep/bookmarks");
    if (!res.ok) {
      setBookmarks([]);
      return;
    }
    const json = await res.json().catch(() => ({}));
    setBookmarks(Array.isArray(json.data) ? json.data : []);
  }, []);

  useEffect(() => {
    void loadBookmarks();
  }, [loadBookmarks]);

  const filteredCategories = useMemo(() => {
    return FINPREP_CATEGORIES.map((cat) => {
      const categoryLabel = t(`finprep.category.${cat.id}.title`);
      const resources = cat.resources.filter((r) => {
        if (typeFilter !== "all" && r.type !== typeFilter) return false;
        return matchesQuery(query, r, cat.id, categoryLabel);
      });
      return { ...cat, resources, categoryLabel };
    }).filter((c) => c.resources.length > 0);
  }, [query, typeFilter, t]);

  async function toggleBookmark(resource: FinprepResource, categoryId: string) {
    setBookmarkMsg(null);
    if (!authed) {
      setBookmarkMsg(t("finprep.bookmark.loginRequired"));
      return;
    }
    const url = resource.url;
    const existing = bookmarks.find((b) => b.resource_url === url);
    if (existing) {
      const res = await fetch(`/api/finprep/bookmarks?id=${encodeURIComponent(existing.id)}`, {
        method: "DELETE"
      });
      if (!res.ok) {
        setBookmarkMsg(t("finprep.bookmark.error"));
        return;
      }
      setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
      return;
    }
    const res = await fetch("/api/finprep/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resource_url: url,
        title: resource.title,
        category: categoryId
      })
    });
    if (!res.ok) {
      setBookmarkMsg(t("finprep.bookmark.error"));
      return;
    }
    const json = await res.json().catch(() => ({}));
    if (json.data) setBookmarks((prev) => [...prev, json.data as BookmarkRow]);
    else void loadBookmarks();
  }

  async function onSuggestSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSuggestBusy(true);
    setSuggestMsg(null);
    const fd = new FormData(e.currentTarget);
    const payload = {
      resource_name: String(fd.get("resource_name") ?? ""),
      url: String(fd.get("url") ?? ""),
      reason: String(fd.get("reason") ?? "")
    };
    try {
      const res = await fetch("/api/finprep/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? t("finprep.suggest.error"));
      setSuggestMsg(t("finprep.suggest.thanks"));
      e.currentTarget.reset();
    } catch (err) {
      setSuggestMsg(err instanceof Error ? err.message : t("finprep.suggest.error"));
    } finally {
      setSuggestBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-hairline bg-surface-strong/50 px-5 py-4 text-[14px] leading-relaxed text-ink-body">
        {t("finprep.banner")}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-hairline/80 bg-surface-card/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[14px] leading-relaxed text-ink-body">{t("finprep.suggest.lead")}</p>
        <button type="button" onClick={() => setSuggestOpen(true)} className="ds-btn-outline shrink-0 px-5">
          {t("finprep.suggest.cta")}
        </button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("finprep.searchPh")}
          className="ds-input w-full pl-11"
          aria-label={t("finprep.searchPh")}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {TYPE_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setTypeFilter(f.id)}
            className={`rounded-full px-4 py-2 text-[13px] font-medium transition ${
              typeFilter === f.id
                ? "bg-ink-primary text-on-primary"
                : "text-ink-muted hover:bg-surface-strong hover:text-ink"
            }`}
          >
            {t(f.key)}
          </button>
        ))}
      </div>

      {bookmarkMsg ? (
        <p className="text-sm text-semantic-error">
          {bookmarkMsg}{" "}
          {!authed ? (
            <a href="/auth/sign-in" className="underline">
              {t("nav.login")}
            </a>
          ) : null}
        </p>
      ) : null}

      {filteredCategories.length === 0 ? (
        <p className="py-12 text-center text-ink-muted">{t("finprep.noResults")}</p>
      ) : (
        <div className="space-y-4">
          {filteredCategories.map((cat) => {
            const open = expanded[cat.id] !== false;
            return (
              <section key={cat.id} className="overflow-hidden rounded-2xl border border-hairline bg-surface-card/40">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => ({ ...prev, [cat.id]: !open }))}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-surface-strong/40"
                  aria-expanded={open}
                >
                  <div>
                    <h2 className="font-display text-lg text-ink">{t(`finprep.category.${cat.id}.title`)}</h2>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                      {t(`finprep.category.${cat.id}.subtitle`)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-[12px] font-medium text-ink-muted">
                      {t("finprep.resourceCount").replace("{count}", String(cat.resources.length))}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 text-ink-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                    />
                  </div>
                </button>
                <div
                  className="grid transition-[grid-template-rows] duration-300 ease-in-out"
                  style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="grid gap-4 border-t border-hairline p-5 md:grid-cols-2">
                      {cat.resources.map((resource) => (
                        <ResourceCard
                          key={resource.url}
                          resource={resource}
                          bookmarked={bookmarkedUrls.has(resource.url)}
                          onBookmark={() => void toggleBookmark(resource, cat.id)}
                          t={t}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {suggestOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 md:items-center">
          <div className="w-full max-w-lg rounded-2xl border border-hairline bg-surface-card p-6 shadow-lift">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-xl text-ink">{t("finprep.suggest.title")}</h2>
              <button
                type="button"
                className="text-sm text-ink-muted hover:text-ink-primary"
                onClick={() => {
                  setSuggestOpen(false);
                  setSuggestMsg(null);
                }}
              >
                {t("finprep.suggest.close")}
              </button>
            </div>
            <form className="mt-6 space-y-3" onSubmit={onSuggestSubmit}>
              <input
                name="resource_name"
                required
                placeholder={t("finprep.suggest.namePh")}
                className="ds-input"
              />
              <input name="url" type="url" required placeholder={t("finprep.suggest.urlPh")} className="ds-input" />
              <textarea
                name="reason"
                required
                rows={4}
                placeholder={t("finprep.suggest.reasonPh")}
                className="ds-input min-h-[100px]"
              />
              <button type="submit" className="ds-btn-primary w-full" disabled={suggestBusy}>
                {suggestBusy ? t("finprep.suggest.sending") : t("finprep.suggest.submit")}
              </button>
            </form>
            {suggestMsg ? <p className="mt-3 text-sm text-ink-muted">{suggestMsg}</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ResourceCard({
  resource,
  bookmarked,
  onBookmark,
  t
}: {
  resource: FinprepResource;
  bookmarked: boolean;
  onBookmark: () => void;
  t: (key: string) => string;
}) {
  const typeKey = `finprep.type.${resource.type.toLowerCase()}`;
  const diffKey = `finprep.difficulty.${resource.difficulty.toLowerCase()}`;

  return (
    <article className="flex flex-col rounded-xl border border-hairline bg-[#0a0a0c] p-4 shadow-card transition hover:border-hairline-strong hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold leading-snug text-ink">{resource.title}</h3>
        <button
          type="button"
          onClick={onBookmark}
          className={`shrink-0 rounded-lg p-1.5 transition ${
            bookmarked ? "text-amber-400" : "text-ink-muted hover:bg-surface-strong hover:text-ink"
          }`}
          aria-label={bookmarked ? t("finprep.bookmark.remove") : t("finprep.bookmark.add")}
          title={bookmarked ? t("finprep.bookmark.remove") : t("finprep.bookmark.add")}
        >
          <Bookmark className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`} />
        </button>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-strong text-[11px] font-bold text-ink-muted"
          aria-hidden
        >
          {sourceInitials(resource.source)}
        </span>
        <span className="text-[13px] text-ink-muted">{resource.source}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ${TYPE_BADGE[resource.type]}`}>
          {t(typeKey)}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ${DIFFICULTY_BADGE[resource.difficulty]}`}
        >
          {t(diffKey)}
        </span>
        <span className="text-[12px] text-ink-muted">{resource.time}</span>
      </div>
      <p className="mt-3 flex-1 text-[13px] leading-relaxed text-ink-body line-clamp-3">{resource.description}</p>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="marketing-link mt-4 inline-flex text-[13px] font-medium text-ink-primary"
      >
        {t("finprep.openResource")}
      </a>
      <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">{t("finprep.cardDisclaimer")}</p>
    </article>
  );
}
