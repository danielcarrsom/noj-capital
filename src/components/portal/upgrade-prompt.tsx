"use client";

import Link from "next/link";

export function UpgradePrompt({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-noj-line bg-noj-black p-8">
      <p className="font-[family-name:var(--font-dm-mono)] text-xs uppercase tracking-widest text-noj-dim">Upgrade</p>
      <h3 className="mt-3 text-xl font-semibold text-noj-white">{title}</h3>
      <p className="mt-2 text-sm text-noj-dim">{body}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/pricing"
          className="inline-flex rounded-full bg-noj-white px-5 py-2 font-[family-name:var(--font-dm-mono)] text-sm font-medium text-noj-black transition hover:bg-white/90"
        >
          View plans
        </Link>
      </div>
    </div>
  );
}
