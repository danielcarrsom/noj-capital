"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import { useLanguage } from "@/lib/language-context";
import type { Lang } from "@/lib/translations";
import type { PlanTier } from "@/lib/types";
import { canFounderAccessMarketplace } from "@/lib/plans";

type SubTab = "matched" | "email" | "platform";

type MatchRow = {
  investor_id: string;
  match_score: number;
  matched_criteria: string[];
  criteria: { industry: boolean; stage: boolean; ticket: boolean; region: boolean };
  investor: Record<string, unknown> | null;
  preferences: Record<string, unknown> | null;
};

type Pkg = { id: string; status: string; readiness_score: number };
type InvestorSearch = {
  user_id: string;
  full_name: string | null;
  investor_type: string | null;
  city: string | null;
  country: string | null;
  region: string | null;
  avatar_url: string | null;
};

type EmailHistory = { id: string; email: string | null; name: string | null; sent_at: string; status: string };
type PlatformHistory = {
  id: string;
  investor_id: string;
  investor_name: string;
  sent_at: string;
  viewed: boolean;
};

const LABELS: Record<
  Lang,
  Record<string, string>
> = {
  en: {
    title: "Marketplace",
    subtitle: "Connect with investors matched to your thesis, share by email, or reach out on the platform.",
    tabMatched: "Matched Investors",
    tabEmail: "Send by Email",
    tabPlatform: "Find on Platform",
    recompute: "Recompute matches",
    recomputing: "Recomputing…",
    matchPct: "match",
    whyMatched: "Why matched",
    industry: "Industry",
    stage: "Stage",
    ticket: "Ticket",
    region: "Region",
    sendPackage: "Send package",
    message: "Message",
    sending: "Sending…",
    emptyMatches: "No investor matches yet.",
    emptyAdvice:
      "Complete industry, stage, capital seeking, and operation region on your profile, then recompute matches.",
    profileLink: "Edit profile",
    emailLabel: "Email",
    nameOptional: "Name (optional)",
    messageOptional: "Personal message (max 500)",
    sendByEmail: "Send package",
    emailSuccess: "Package sent by email.",
    emailHistory: "Email history",
    statusSent: "Sent",
    statusOpened: "Opened",
    searchPlaceholder: "Search investors by name or firm…",
    selected: "Selected",
    maxSelected: "Max 10 investors",
    sendToSelected: "Send to selected investors",
    platformSuccess: "Package sent to selected investors.",
    platformHistory: "Platform send history",
    viewed: "Viewed",
    notViewed: "Not viewed yet",
    selectPackage: "Package to send",
    cancel: "Cancel",
    confirmSend: "Send",
    close: "Close",
    loadError: "Could not load marketplace data.",
    noPackage: "No package ready to share.",
    investor: "Investor"
  },
  es: {
    title: "Marketplace",
    subtitle:
      "Conecta con inversionistas alineados a tu tesis, comparte por email o contáctalos en la plataforma.",
    tabMatched: "Inversionistas compatibles",
    tabEmail: "Enviar por email",
    tabPlatform: "Buscar en plataforma",
    recompute: "Recalcular matches",
    recomputing: "Recalculando…",
    matchPct: "compatibilidad",
    whyMatched: "Por qué coincide",
    industry: "Industria",
    stage: "Etapa",
    ticket: "Ticket",
    region: "Región",
    sendPackage: "Enviar paquete",
    message: "Mensaje",
    sending: "Enviando…",
    emptyMatches: "Aún no hay inversionistas compatibles.",
    emptyAdvice:
      "Completa industria, etapa, capital buscado y región operativa en tu perfil y recalcula matches.",
    profileLink: "Editar perfil",
    emailLabel: "Email",
    nameOptional: "Nombre (opcional)",
    messageOptional: "Mensaje personal (máx. 500)",
    sendByEmail: "Enviar paquete",
    emailSuccess: "Paquete enviado por email.",
    emailHistory: "Historial de emails",
    statusSent: "Enviado",
    statusOpened: "Abierto",
    searchPlaceholder: "Buscar inversionistas por nombre o firma…",
    selected: "Seleccionados",
    maxSelected: "Máximo 10 inversionistas",
    sendToSelected: "Enviar a seleccionados",
    platformSuccess: "Paquete enviado a los inversionistas seleccionados.",
    platformHistory: "Historial en plataforma",
    viewed: "Visto",
    notViewed: "Sin ver aún",
    selectPackage: "Paquete a enviar",
    cancel: "Cancelar",
    confirmSend: "Enviar",
    close: "Cerrar",
    loadError: "No se pudo cargar el marketplace.",
    noPackage: "No hay paquete listo para compartir.",
    investor: "Inversionista"
  }
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-[#1a1a1e] bg-[#0f0f11] p-6">
      <div className="h-4 w-24 rounded bg-white/10" />
      <div className="mt-4 h-6 w-48 rounded bg-white/10" />
      <div className="mt-3 h-3 w-full rounded bg-white/5" />
      <div className="mt-2 h-3 w-2/3 rounded bg-white/5" />
    </div>
  );
}

function CheckRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className={`flex items-center gap-2 text-sm ${ok ? "text-emerald-400" : "text-noj-dim/60"}`}>
      <span aria-hidden>{ok ? "✓" : "○"}</span>
      {label}
    </li>
  );
}

export function FounderMarketplace({ planTier }: { planTier: PlanTier }) {
  const paid = canFounderAccessMarketplace(planTier);
  const { lang } = useLanguage();
  const L = LABELS[lang];

  const [subTab, setSubTab] = useState<SubTab>("matched");
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [packages, setPackages] = useState<Pkg[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const [sendModal, setSendModal] = useState<{ investorId: string; name: string } | null>(null);
  const [modalPackageId, setModalPackageId] = useState("");

  const [email, setEmail] = useState("");
  const [emailName, setEmailName] = useState("");
  const [emailMsg, setEmailMsg] = useState("");
  const [emailHistory, setEmailHistory] = useState<EmailHistory[]>([]);

  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<InvestorSearch[]>([]);
  const [selected, setSelected] = useState<InvestorSearch[]>([]);
  const [platformMsg, setPlatformMsg] = useState("");
  const [platformHistory, setPlatformHistory] = useState<PlatformHistory[]>([]);

  const pkgOptions = useMemo(
    () => packages.filter((p) => ["ready", "shared", "under_review"].includes(p.status)),
    [packages]
  );

  const defaultPkgId = pkgOptions[0]?.id ?? "";

  const loadMatches = useCallback(async () => {
    const res = await fetch("/api/founder/marketplace/matches");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error ?? L.loadError);
    setMatches(json.data ?? []);
  }, [L.loadError]);

  const loadPackages = useCallback(async () => {
    const res = await fetch("/api/founder/packages");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error ?? L.loadError);
    setPackages(json.data ?? []);
  }, [L.loadError]);

  const loadEmailHistory = useCallback(async () => {
    const res = await fetch("/api/founder/packages/send-by-email");
    const json = await res.json().catch(() => ({}));
    if (res.ok) setEmailHistory(json.data ?? []);
  }, []);

  const loadPlatformHistory = useCallback(async () => {
    const res = await fetch("/api/founder/marketplace/send-platform");
    const json = await res.json().catch(() => ({}));
    if (res.ok) setPlatformHistory(json.data ?? []);
  }, []);

  const loadAll = useCallback(async () => {
    if (!paid) return;
    setLoading(true);
    setErr(null);
    try {
      await Promise.all([loadMatches(), loadPackages(), loadEmailHistory(), loadPlatformHistory()]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : L.loadError);
    } finally {
      setLoading(false);
    }
  }, [paid, loadMatches, loadPackages, loadEmailHistory, loadPlatformHistory, L.loadError]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!modalPackageId && defaultPkgId) setModalPackageId(defaultPkgId);
  }, [defaultPkgId, modalPackageId]);

  useEffect(() => {
    if (!searchQ.trim() || searchQ.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const t = setTimeout(() => {
      void fetch(`/api/founder/marketplace/investors/search?q=${encodeURIComponent(searchQ.trim())}`)
        .then((r) => r.json())
        .then((j) => setSearchResults(j.data ?? []));
    }, 300);
    return () => clearTimeout(t);
  }, [searchQ]);

  async function recompute() {
    setBusy("recompute");
    setErr(null);
    const res = await fetch("/api/marketplace/recompute", { method: "POST" });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) {
      setErr(json.error ?? L.loadError);
      return;
    }
    await loadMatches();
    setToast(lang === "es" ? "Matches actualizados." : "Matches updated.");
  }

  async function sendToInvestor(investorId: string, packageId: string) {
    setBusy(investorId);
    setErr(null);
    const res = await fetch("/api/founder/shares", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        package_id: packageId,
        investor_id: investorId,
        share_type: "platform"
      })
    });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) {
      setErr(json.error ?? L.loadError);
      return;
    }
    setSendModal(null);
    setToast(lang === "es" ? "Paquete enviado." : "Package sent.");
    await loadPlatformHistory();
  }

  async function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    setBusy("email");
    setErr(null);
    const res = await fetch("/api/founder/packages/send-by-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        name: emailName || undefined,
        message: emailMsg || undefined,
        package_id: defaultPkgId || undefined
      })
    });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) {
      setErr(json.error ?? L.loadError);
      return;
    }
    setEmail("");
    setEmailName("");
    setEmailMsg("");
    setToast(L.emailSuccess);
    await loadEmailHistory();
  }

  async function sendPlatform() {
    if (!selected.length) return;
    setBusy("platform");
    setErr(null);
    const res = await fetch("/api/founder/marketplace/send-platform", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        investor_ids: selected.map((s) => s.user_id),
        message: platformMsg || undefined,
        package_id: defaultPkgId || undefined
      })
    });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) {
      setErr(json.error ?? L.loadError);
      return;
    }
    setSelected([]);
    setPlatformMsg("");
    setToast(L.platformSuccess);
    await loadPlatformHistory();
  }

  function toggleSelected(inv: InvestorSearch) {
    setSelected((prev) => {
      if (prev.some((p) => p.user_id === inv.user_id)) {
        return prev.filter((p) => p.user_id !== inv.user_id);
      }
      if (prev.length >= 10) return prev;
      return [...prev, inv];
    });
  }

  if (!paid) {
    return (
      <div className="bg-[#060608]">
        <h1 className="text-2xl font-semibold text-noj-white">{L.title}</h1>
        <div className="mt-8">
          <UpgradePrompt
            title="Marketplace is a paid feature"
            body="Upgrade to Verified Founder ($39/mo) to browse matched investors, send your package, and track responses."
          />
        </div>
      </div>
    );
  }

  const tabs: { id: SubTab; label: string }[] = [
    { id: "matched", label: L.tabMatched },
    { id: "email", label: L.tabEmail },
    { id: "platform", label: L.tabPlatform }
  ];

  return (
    <div className="space-y-6 bg-[#060608] pb-12 text-noj-white">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{L.title}</h1>
          <p className="mt-2 max-w-xl text-sm text-noj-dim">{L.subtitle}</p>
        </div>
        {subTab === "matched" ? (
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => void recompute()}
            className="shrink-0 rounded-full border border-noj-line px-5 py-2 font-[family-name:var(--font-dm-mono)] text-sm hover:bg-white/5 disabled:opacity-50"
          >
            {busy === "recompute" ? L.recomputing : L.recompute}
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-full px-4 py-2 font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-wider transition ${
              subTab === t.id
                ? "bg-noj-white text-[#060608]"
                : "border border-noj-line text-noj-dim hover:text-noj-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {toast ? (
        <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
          {toast}
          <button type="button" className="ml-3 text-xs underline" onClick={() => setToast(null)}>
            {L.close}
          </button>
        </p>
      ) : null}
      {err ? <p className="text-sm text-red-400">{err}</p> : null}

      {subTab === "matched" ? (
        <section className="space-y-4">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : matches.length === 0 ? (
            <div className="rounded-2xl border border-[#1a1a1e] bg-[#0f0f11] p-8 text-center">
              <p className="text-noj-dim">{L.emptyMatches}</p>
              <p className="mt-2 text-sm text-noj-dim">{L.emptyAdvice}</p>
              <Link
                href="/portal/founder/profile"
                className="mt-4 inline-block font-[family-name:var(--font-dm-mono)] text-sm text-emerald-400 underline"
              >
                {L.profileLink}
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {matches.map((m) => {
                const inv = m.investor;
                const name = String(inv?.full_name ?? L.investor);
                const industries = ((m.preferences?.industries as string[]) ?? []).slice(0, 4);
                const loc = [inv?.city, inv?.country ?? inv?.region].filter(Boolean).join(", ");
                const typeLabel = String(inv?.investor_type ?? "investor").replaceAll("_", " ");
                return (
                  <article
                    key={m.investor_id}
                    className="flex flex-col rounded-2xl border border-[#1a1a1e] bg-[#0f0f11] p-6"
                  >
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 font-[family-name:var(--font-dm-mono)] text-sm">
                        {inv?.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={String(inv.avatar_url)}
                            alt=""
                            className="h-12 w-12 rounded-full object-cover"
                          />
                        ) : (
                          initials(name)
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-[family-name:var(--font-dm-mono)] text-[10px] uppercase tracking-widest text-noj-dim">
                          {typeLabel}
                        </span>
                        <h2 className="truncate text-lg font-semibold">{name}</h2>
                        {loc ? <p className="text-xs text-noj-dim">{loc}</p> : null}
                      </div>
                      <p className="text-2xl font-semibold text-emerald-400">
                        {m.match_score}%
                        <span className="block text-[10px] font-normal uppercase tracking-wider text-noj-dim">
                          {L.matchPct}
                        </span>
                      </p>
                    </div>

                    <div className="mt-4">
                      <p className="font-[family-name:var(--font-dm-mono)] text-[10px] uppercase tracking-widest text-noj-dim">
                        {L.whyMatched}
                      </p>
                      <ul className="mt-2 space-y-1">
                        <CheckRow ok={m.criteria.industry} label={L.industry} />
                        <CheckRow ok={m.criteria.stage} label={L.stage} />
                        <CheckRow ok={m.criteria.ticket} label={L.ticket} />
                        <CheckRow ok={m.criteria.region} label={L.region} />
                      </ul>
                    </div>

                    {industries.length ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {industries.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-noj-line px-2 py-0.5 font-[family-name:var(--font-dm-mono)] text-[10px] text-noj-dim"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-6 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={!pkgOptions.length || busy !== null}
                        onClick={() => setSendModal({ investorId: m.investor_id, name })}
                        className="rounded-full bg-noj-white px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm font-medium text-[#060608] disabled:opacity-40"
                      >
                        {L.sendPackage}
                      </button>
                      <Link
                        href={`/portal/founder/messages?peer=${encodeURIComponent(m.investor_id)}`}
                        className="rounded-full border border-noj-line px-4 py-2 font-[family-name:var(--font-dm-mono)] text-sm hover:bg-white/5"
                      >
                        {L.message}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : null}

      {subTab === "email" ? (
        <section className="grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={(e) => void submitEmail(e)}
            className="space-y-4 rounded-2xl border border-[#1a1a1e] bg-[#0f0f11] p-6"
          >
            <label className="block text-sm">
              <span className="text-noj-dim">{L.emailLabel}</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-noj-line bg-[#060608] px-3 py-2 text-noj-white"
              />
            </label>
            <label className="block text-sm">
              <span className="text-noj-dim">{L.nameOptional}</span>
              <input
                value={emailName}
                onChange={(e) => setEmailName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-noj-line bg-[#060608] px-3 py-2 text-noj-white"
              />
            </label>
            <label className="block text-sm">
              <span className="text-noj-dim">{L.messageOptional}</span>
              <textarea
                maxLength={500}
                value={emailMsg}
                onChange={(e) => setEmailMsg(e.target.value)}
                rows={4}
                className="mt-1 w-full rounded-lg border border-noj-line bg-[#060608] px-3 py-2 text-noj-white"
              />
            </label>
            <button
              type="submit"
              disabled={busy === "email" || !defaultPkgId}
              className="rounded-full bg-noj-white px-5 py-2 font-[family-name:var(--font-dm-mono)] text-sm font-medium text-[#060608] disabled:opacity-40"
            >
              {busy === "email" ? L.sending : L.sendByEmail}
            </button>
            {!defaultPkgId ? <p className="text-xs text-amber-400">{L.noPackage}</p> : null}
          </form>

          <div className="rounded-2xl border border-[#1a1a1e] bg-[#0f0f11] p-6">
            <h3 className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">
              {L.emailHistory}
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-noj-line text-noj-dim">
                    <th className="pb-2 pr-4">Email</th>
                    <th className="pb-2 pr-4">Date</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {emailHistory.map((row) => (
                    <tr key={row.id} className="border-b border-noj-line/50">
                      <td className="py-2 pr-4">{row.email}</td>
                      <td className="py-2 pr-4 text-noj-dim">
                        {new Date(row.sent_at).toLocaleDateString(lang === "es" ? "es" : "en")}
                      </td>
                      <td className="py-2">
                        <span
                          className={
                            row.status === "Opened"
                              ? "text-emerald-400"
                              : "text-noj-dim"
                          }
                        >
                          {row.status === "Opened" ? L.statusOpened : L.statusSent}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!emailHistory.length ? (
                    <tr>
                      <td colSpan={3} className="py-4 text-noj-dim">
                        —
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      {subTab === "platform" ? (
        <section className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-[#1a1a1e] bg-[#0f0f11] p-6">
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder={L.searchPlaceholder}
              className="w-full rounded-lg border border-noj-line bg-[#060608] px-3 py-2 text-noj-white"
            />
            {searchResults.length ? (
              <ul className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-noj-line bg-[#060608] p-2">
                {searchResults.map((inv) => (
                  <li key={inv.user_id}>
                    <button
                      type="button"
                      onClick={() => toggleSelected(inv)}
                      className="flex w-full items-center justify-between rounded px-2 py-2 text-left text-sm hover:bg-white/5"
                    >
                      <span>
                        {inv.full_name ?? L.investor}
                        <span className="ml-2 text-xs text-noj-dim">
                          {String(inv.investor_type ?? "").replaceAll("_", " ")}
                        </span>
                      </span>
                      <span className="text-xs text-emerald-400">
                        {selected.some((s) => s.user_id === inv.user_id) ? "✓" : "+"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            <div>
              <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">
                {L.selected} ({selected.length}/10) · {L.maxSelected}
              </p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {selected.map((s) => (
                  <li
                    key={s.user_id}
                    className="flex items-center gap-2 rounded-full border border-noj-line px-3 py-1 text-xs"
                  >
                    {s.full_name ?? s.user_id.slice(0, 8)}
                    <button type="button" onClick={() => toggleSelected(s)} aria-label={L.cancel}>
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <textarea
              maxLength={500}
              value={platformMsg}
              onChange={(e) => setPlatformMsg(e.target.value)}
              placeholder={L.messageOptional}
              rows={3}
              className="w-full rounded-lg border border-noj-line bg-[#060608] px-3 py-2 text-sm text-noj-white"
            />

            <button
              type="button"
              disabled={!selected.length || busy === "platform" || !defaultPkgId}
              onClick={() => void sendPlatform()}
              className="rounded-full bg-noj-white px-5 py-2 font-[family-name:var(--font-dm-mono)] text-sm font-medium text-[#060608] disabled:opacity-40"
            >
              {busy === "platform" ? L.sending : L.sendToSelected}
            </button>
          </div>

          <div className="rounded-2xl border border-[#1a1a1e] bg-[#0f0f11] p-6">
            <h3 className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">
              {L.platformHistory}
            </h3>
            <table className="mt-4 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-noj-line text-noj-dim">
                  <th className="pb-2 pr-4">Investor</th>
                  <th className="pb-2 pr-4">Date</th>
                  <th className="pb-2">Viewed</th>
                </tr>
              </thead>
              <tbody>
                {platformHistory.map((row) => (
                  <tr key={row.id} className="border-b border-noj-line/50">
                    <td className="py-2 pr-4">{row.investor_name}</td>
                    <td className="py-2 pr-4 text-noj-dim">
                      {new Date(row.sent_at).toLocaleDateString(lang === "es" ? "es" : "en")}
                    </td>
                    <td className="py-2">{row.viewed ? L.viewed : L.notViewed}</td>
                  </tr>
                ))}
                {!platformHistory.length ? (
                  <tr>
                    <td colSpan={3} className="py-4 text-noj-dim">
                      —
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {sendModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#1a1a1e] bg-[#0f0f11] p-6 shadow-xl">
            <h3 className="text-lg font-semibold">
              {L.sendPackage} — {sendModal.name}
            </h3>
            <label className="mt-4 block font-[family-name:var(--font-dm-mono)] text-xs uppercase text-noj-dim">
              {L.selectPackage}
              <select
                value={modalPackageId || defaultPkgId}
                onChange={(e) => setModalPackageId(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-noj-line bg-[#060608] px-3 py-2 text-sm text-noj-white"
              >
                {pkgOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id.slice(0, 8)}… · {p.status}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSendModal(null)}
                className="rounded-full border border-noj-line px-4 py-2 text-sm"
              >
                {L.cancel}
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() =>
                  void sendToInvestor(sendModal.investorId, modalPackageId || defaultPkgId)
                }
                className="rounded-full bg-noj-white px-4 py-2 text-sm font-medium text-[#060608] disabled:opacity-40"
              >
                {busy ? L.sending : L.confirmSend}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
