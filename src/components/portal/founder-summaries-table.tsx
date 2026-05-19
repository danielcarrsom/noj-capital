"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  Download,
  History,
  MoreHorizontal,
  Pencil,
  Send,
  Trash2
} from "lucide-react";
import { fetchAndDownloadPackagePdf } from "@/lib/founder-package-pdf";
import { useLanguage } from "@/lib/language-context";

export type FounderSummaryRow = {
  id: string;
  status: string;
  readiness_score: number;
  version: number;
  updated_at: string;
  summary?: Record<string, unknown> | null;
};

function packageDisplayName(row: FounderSummaryRow, t: (key: string, vars?: Record<string, string>) => string) {
  const raw = row.summary?.display_name;
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  return t("founderSummaries.defaultName", { version: String(row.version) });
}

type Props = {
  packages: FounderSummaryRow[];
};

export function FounderSummariesTable({ packages: initialPackages }: Props) {
  const { t } = useLanguage();
  const router = useRouter();
  const [rows, setRows] = useState(initialPackages);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuBusy, setMenuBusy] = useState<string | null>(null);
  const [sendPackageId, setSendPackageId] = useState<string | null>(null);
  const [deletePackageId, setDeletePackageId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameBusy, setRenameBusy] = useState(false);
  const [sendBusy, setSendBusy] = useState(false);
  const [sendMsg, setSendMsg] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRows(initialPackages);
  }, [initialPackages]);

  useEffect(() => {
    if (!openMenuId) return;
    function onPointerDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [openMenuId]);

  const closeMenu = useCallback(() => setOpenMenuId(null), []);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  }

  async function handleDownload(packageId: string) {
    closeMenu();
    setMenuBusy(packageId);
    try {
      await fetchAndDownloadPackagePdf(packageId);
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("founderSummaries.msg.downloadFail"));
    } finally {
      setMenuBusy(null);
    }
  }

  function startRename(row: FounderSummaryRow) {
    closeMenu();
    setRenamingId(row.id);
    setRenameValue(packageDisplayName(row, t));
  }

  async function saveRename(packageId: string) {
    const name = renameValue.trim();
    if (!name) return;
    setRenameBusy(true);
    try {
      const res = await fetch(`/api/founder/packages/${packageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? t("founderSummaries.msg.renameFail"));
      setRows((prev) =>
        prev.map((r) =>
          r.id === packageId
            ? { ...r, summary: { ...(r.summary ?? {}), display_name: name } }
            : r
        )
      );
      setRenamingId(null);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("founderSummaries.msg.renameFail"));
    } finally {
      setRenameBusy(false);
    }
  }

  async function handleDelete(packageId: string) {
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/founder/packages/${packageId}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? t("founderSummaries.msg.deleteFail"));
      setRows((prev) => prev.filter((r) => r.id !== packageId));
      setDeletePackageId(null);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("founderSummaries.msg.deleteFail"));
    } finally {
      setDeleteBusy(false);
    }
  }

  async function onSendSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!sendPackageId) return;
    setSendBusy(true);
    setSendMsg(null);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    try {
      const shareRes = await fetch("/api/founder/shares", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ package_id: sendPackageId, recipient_email: email, permission: "summary_only" })
      });
      const shareJson = await shareRes.json();
      if (shareRes.ok) {
        setSendPackageId(null);
        showToast(t("founderSummaries.msg.sendOk"));
        e.currentTarget.reset();
        return;
      }

      const reportRes = await fetch(`/api/founder/packages/${sendPackageId}/official-report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel: "email_stub", recipient_email: email })
      });
      const reportJson = await reportRes.json();
      if (reportRes.ok) {
        setSendPackageId(null);
        showToast(t("founderSummaries.msg.sendOk"));
        e.currentTarget.reset();
        return;
      }

      throw new Error(shareJson.error ?? reportJson.error ?? t("founderSummaries.msg.sendFail"));
    } catch (err) {
      setSendMsg(err instanceof Error ? err.message : t("founderSummaries.msg.sendFail"));
    } finally {
      setSendBusy(false);
    }
  }

  return (
    <>
      {toast ? (
        <p className="mb-4 rounded-lg border border-noj-line bg-noj-white/5 px-3 py-2 text-sm text-noj-white/90">{toast}</p>
      ) : null}

      <div className="overflow-x-auto rounded-2xl border border-noj-line">
        <table className="w-full min-w-[720px] text-left font-[family-name:var(--font-dm-mono)] text-sm">
          <thead className="border-b border-noj-line text-xs uppercase tracking-widest text-noj-dim">
            <tr>
              <th className="px-4 py-3">{t("founderSummaries.col.updated")}</th>
              <th className="px-4 py-3">{t("founderSummaries.col.name")}</th>
              <th className="px-4 py-3">{t("founderSummaries.col.score")}</th>
              <th className="px-4 py-3">{t("founderSummaries.col.status")}</th>
              <th className="px-4 py-3">{t("founderSummaries.col.version")}</th>
              <th className="px-4 py-3 w-12" />
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((p) => (
                <tr key={p.id} className="border-b border-noj-line/60 last:border-0">
                  <td className="px-4 py-3 text-noj-white/90">{new Date(p.updated_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-noj-white/90">
                    {renamingId === p.id ? (
                      <form
                        className="flex flex-wrap items-center gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          void saveRename(p.id);
                        }}
                      >
                        <input
                          value={renameValue}
                          onChange={(ev) => setRenameValue(ev.target.value)}
                          className="ds-input min-w-[140px] py-1 text-sm"
                          autoFocus
                          disabled={renameBusy}
                        />
                        <button type="submit" className="text-xs text-noj-white hover:underline" disabled={renameBusy}>
                          {t("founderSummaries.rename.save")}
                        </button>
                        <button
                          type="button"
                          className="text-xs text-noj-dim hover:text-noj-white"
                          onClick={() => setRenamingId(null)}
                          disabled={renameBusy}
                        >
                          {t("founderSummaries.rename.cancel")}
                        </button>
                      </form>
                    ) : (
                      packageDisplayName(p, t)
                    )}
                  </td>
                  <td className="px-4 py-3">{p.readiness_score}</td>
                  <td className="px-4 py-3 capitalize">{String(p.status).replaceAll("_", " ")}</td>
                  <td className="px-4 py-3">v{p.version}</td>
                  <td className="relative px-4 py-3 text-right">
                    <div ref={openMenuId === p.id ? menuRef : undefined} className="relative inline-block text-left">
                      <button
                        type="button"
                        aria-label={t("founderSummaries.menu.open")}
                        aria-expanded={openMenuId === p.id}
                        disabled={menuBusy === p.id}
                        onClick={() => setOpenMenuId((id) => (id === p.id ? null : p.id))}
                        className="rounded-lg p-1.5 text-noj-dim transition-colors hover:bg-noj-white/8 hover:text-noj-white disabled:opacity-50"
                      >
                        <MoreHorizontal className="h-4 w-4" aria-hidden />
                      </button>
                      {openMenuId === p.id ? (
                        <div
                          role="menu"
                          className="absolute right-0 z-20 mt-1 min-w-[200px] overflow-hidden rounded-xl border border-noj-line bg-[#0c0c0e] py-1 shadow-lg"
                        >
                          <Link
                            href={`/portal/founder/summaries/${p.id}`}
                            role="menuitem"
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-noj-white/90 transition-colors hover:bg-noj-white/8"
                            onClick={closeMenu}
                          >
                            <History className="h-4 w-4 shrink-0 text-noj-dim" aria-hidden />
                            {t("founderSummaries.menu.versionHistory")}
                          </Link>
                          <button
                            type="button"
                            role="menuitem"
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-noj-white/90 transition-colors hover:bg-noj-white/8"
                            onClick={() => void handleDownload(p.id)}
                          >
                            <Download className="h-4 w-4 shrink-0 text-noj-dim" aria-hidden />
                            {t("founderSummaries.menu.download")}
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-noj-white/90 transition-colors hover:bg-noj-white/8"
                            onClick={() => {
                              closeMenu();
                              setSendPackageId(p.id);
                              setSendMsg(null);
                            }}
                          >
                            <Send className="h-4 w-4 shrink-0 text-noj-dim" aria-hidden />
                            {t("founderSummaries.menu.sendInvestor")}
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-noj-white/90 transition-colors hover:bg-noj-white/8"
                            onClick={() => startRename(p)}
                          >
                            <Pencil className="h-4 w-4 shrink-0 text-noj-dim" aria-hidden />
                            {t("founderSummaries.menu.rename")}
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-semantic-error transition-colors hover:bg-red-950/30"
                            onClick={() => {
                              closeMenu();
                              setDeletePackageId(p.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4 shrink-0" aria-hidden />
                            {t("founderSummaries.menu.delete")}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-noj-dim">
                  {t("founderSummaries.empty")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {sendPackageId ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 md:items-center">
          <div className="w-full max-w-md rounded-2xl border border-noj-line bg-[#0c0c0e] p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-xl text-ink">{t("founderSummaries.sendModal.title")}</h2>
              <button
                type="button"
                className="text-sm text-noj-dim hover:text-noj-white"
                onClick={() => setSendPackageId(null)}
              >
                {t("founderSummaries.sendModal.close")}
              </button>
            </div>
            <p className="mt-2 text-sm text-noj-dim">{t("founderSummaries.sendModal.body")}</p>
            <form className="mt-6 space-y-3" onSubmit={onSendSubmit}>
              <input
                name="email"
                type="email"
                required
                placeholder={t("founderSummaries.sendModal.emailPh")}
                className="ds-input w-full"
              />
              <button type="submit" className="ds-btn-primary w-full" disabled={sendBusy}>
                {sendBusy ? t("founderSummaries.sendModal.sending") : t("founderSummaries.sendModal.submit")}
              </button>
            </form>
            {sendMsg ? <p className="mt-3 text-sm text-semantic-error">{sendMsg}</p> : null}
          </div>
        </div>
      ) : null}

      {deletePackageId ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 md:items-center">
          <div className="w-full max-w-md rounded-2xl border border-noj-line bg-[#0c0c0e] p-6 shadow-lg">
            <h2 className="font-display text-xl text-ink">{t("founderSummaries.deleteConfirm.title")}</h2>
            <p className="mt-3 text-sm text-noj-dim">{t("founderSummaries.deleteConfirm.body")}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="ds-btn-outline"
                disabled={deleteBusy}
                onClick={() => setDeletePackageId(null)}
              >
                {t("founderSummaries.deleteConfirm.cancel")}
              </button>
              <button
                type="button"
                className="rounded-lg bg-semantic-error/15 px-4 py-2 text-sm font-medium text-semantic-error hover:bg-semantic-error/25 disabled:opacity-50"
                disabled={deleteBusy}
                onClick={() => void handleDelete(deletePackageId)}
              >
                {deleteBusy ? t("founderSummaries.deleteConfirm.deleting") : t("founderSummaries.deleteConfirm.confirm")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
