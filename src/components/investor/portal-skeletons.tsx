"use client";

export function DealCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-[rgba(244,244,246,0.08)] bg-[#0f0f11] p-5">
      <div className="flex gap-4">
        <div className="flex-1 space-y-3">
          <div className="h-5 w-48 rounded bg-[rgba(244,244,246,0.08)]" />
          <div className="h-4 w-full max-w-md rounded bg-[rgba(244,244,246,0.06)]" />
          <div className="h-4 w-32 rounded bg-[rgba(244,244,246,0.06)]" />
        </div>
        <div className="h-28 w-28 shrink-0 rounded-full bg-[rgba(244,244,246,0.08)]" />
      </div>
      <div className="mt-5 flex gap-2">
        <div className="h-9 w-20 rounded-full bg-[rgba(244,244,246,0.08)]" />
        <div className="h-9 w-16 rounded-full bg-[rgba(244,244,246,0.06)]" />
        <div className="h-9 w-16 rounded-full bg-[rgba(244,244,246,0.06)]" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-14 animate-pulse rounded-lg bg-[rgba(244,244,246,0.06)]" />
      ))}
    </div>
  );
}
