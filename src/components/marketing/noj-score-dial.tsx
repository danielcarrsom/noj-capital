"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";

const TARGET_FRAC = 0.87;
const R = 70;
const CX = 100;
const CY = 100;
const CIRC = 2 * Math.PI * R;

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function NojScoreDial({ className }: { className?: string }) {
  const [anim, setAnim] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setAnim(1);
      return;
    }

    const duration = 1850;
    const t0 = performance.now();

    function frame(now: number) {
      const t = Math.min(1, (now - t0) / duration);
      setAnim(easeOutCubic(t));
      if (t < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }, []);

  const score = Math.min(87, Math.round(anim * 87));
  const offset = CIRC * (1 - anim * TARGET_FRAC);

  return (
    <div className={clsx("flex flex-col items-center", className)}>
      <div className="relative aspect-square w-[min(18rem,85vw)] max-w-[288px]">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden>
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            className="text-hairline"
            strokeLinecap="round"
          />
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke="currentColor"
            className="text-semantic-success"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={offset}
            style={{ filter: "drop-shadow(0 0 14px rgba(74, 222, 128, 0.28))" }}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[clamp(2.5rem,11vw,3.75rem)] leading-none tracking-tight text-ink">
            {score}
          </span>
          <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">NOJ Score</span>
        </div>
      </div>
    </div>
  );
}
