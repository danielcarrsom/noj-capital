"use client";

import Link from "next/link";

export function UpgradePrompt({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface-card p-8 shadow-card">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Upgrade</p>
      <h3 className="font-display mt-3 text-xl font-light tracking-tight text-ink">{title}</h3>
      <p className="mt-2 text-sm tracking-[0.01em] text-ink-body">{body}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/pricing" className="ds-btn-primary px-5">
          View plans
        </Link>
      </div>
    </div>
  );
}
