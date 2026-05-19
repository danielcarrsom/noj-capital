"use client";

import { FormEvent, useState } from "react";
import { useLanguage } from "@/lib/language-context";

export function InstitutionalContactDialog() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const fd = new FormData(e.currentTarget);
    const payload = {
      email: String(fd.get("email") ?? ""),
      name: String(fd.get("name") ?? ""),
      company: String(fd.get("company") ?? ""),
      message: String(fd.get("message") ?? "")
    };
    try {
      const res = await fetch("/api/contact/institutional", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? t("pricing.instDialog.error"));
      setMsg(t("pricing.instDialog.thanks"));
      e.currentTarget.reset();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : t("pricing.instDialog.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="ds-btn-outline px-6">
        {t("pricing.instDialog.cta")}
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 md:items-center">
          <div className="w-full max-w-lg rounded-2xl border border-hairline bg-surface-card p-6 shadow-lift">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-xl text-ink">{t("pricing.instDialog.title")}</h2>
              <button
                type="button"
                className="text-sm text-ink-muted hover:text-ink-primary"
                onClick={() => setOpen(false)}
              >
                {t("pricing.instDialog.close")}
              </button>
            </div>
            <p className="mt-2 text-sm text-ink-body">{t("pricing.instDialog.body")}</p>
            <form className="mt-6 space-y-3" onSubmit={onSubmit}>
              <input name="email" type="email" required placeholder={t("pricing.instDialog.emailPh")} className="ds-input" />
              <input name="name" placeholder={t("pricing.instDialog.namePh")} className="ds-input" />
              <input name="company" placeholder={t("pricing.instDialog.companyPh")} className="ds-input" />
              <textarea
                name="message"
                required
                rows={4}
                placeholder={t("pricing.instDialog.messagePh")}
                className="ds-input min-h-[120px]"
              />
              <button type="submit" className="ds-btn-primary w-full" disabled={busy}>
                {busy ? t("pricing.instDialog.sending") : t("pricing.instDialog.submit")}
              </button>
            </form>
            {msg ? <p className="mt-3 text-sm text-ink-muted">{msg}</p> : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
