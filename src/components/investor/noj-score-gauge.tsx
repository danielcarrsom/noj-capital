"use client";

import { clsx } from "clsx";
import { useEffect, useState } from "react";

function scoreColor(score: number): string {
  if (score <= 40) return "#ef4444";
  if (score <= 70) return "#f59e0b";
  if (score <= 85) return "#4ade80";
  return "#4ade80";
}

function scoreLabel(score: number): string {
  if (score <= 40) return "Early";
  if (score <= 70) return "Developing";
  return "Investor ready";
}

type Size = "sm" | "md" | "lg" | "hero" | "founderHero";

const dims: Record<Size, { r: number; stroke: number; font: string; label: string; suffix?: string }> = {
  sm: { r: 28, stroke: 5, font: "text-lg", label: "text-[9px]" },
  md: { r: 40, stroke: 7, font: "text-2xl", label: "text-[10px]" },
  lg: { r: 56, stroke: 9, font: "text-4xl", label: "text-[11px]" },
  hero: { r: 88, stroke: 10, font: "text-5xl", label: "text-xs", suffix: "text-sm" },
  founderHero: { r: 98, stroke: 11, font: "text-[72px] leading-none", label: "text-xs", suffix: "text-sm" }
};

export function NojScoreGauge({
  score,
  size = "md",
  className,
  showLabel = true,
  animated = false,
  suffix
}: {
  score: number | null | undefined;
  size?: Size;
  className?: string;
  showLabel?: boolean;
  animated?: boolean;
  suffix?: string;
}) {
  const target = score == null ? 0 : Math.max(0, Math.min(100, Math.round(score)));
  const [display, setDisplay] = useState(animated ? 0 : target);

  useEffect(() => {
    if (!animated) {
      setDisplay(target);
      return;
    }
    setDisplay(0);
    const start = performance.now();
    const duration = 900;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setDisplay(Math.round(target * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animated, target]);

  const s = display;
  const { r, stroke, font, label, suffix: suffixCls } = dims[size];
  const cx = r + stroke;
  const sizePx = (r + stroke) * 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - s / 100);
  const color = scoreColor(target);

  return (
    <div className={clsx("relative inline-flex flex-col items-center", className)} style={{ width: sizePx }}>
      <GaugeVisual
        s={s}
        r={r}
        stroke={stroke}
        cx={cx}
        sizePx={sizePx}
        circ={circ}
        offset={offset}
        color={color}
        font={font}
        label={label}
        suffixCls={suffixCls}
        suffix={suffix}
        showLabel={showLabel}
        size={size}
        animated={animated}
        target={target}
      />
    </div>
  );
}

function GaugeVisual({
  s,
  r,
  stroke,
  cx,
  sizePx,
  circ,
  offset,
  color,
  font,
  label,
  suffixCls,
  suffix,
  showLabel,
  size,
  animated,
  target
}: {
  s: number;
  r: number;
  stroke: number;
  cx: number;
  sizePx: number;
  circ: number;
  offset: number;
  color: string;
  font: string;
  label: string;
  suffixCls?: string;
  suffix?: string;
  showLabel: boolean;
  size: Size;
  animated: boolean;
  target: number;
}) {
  return (
    <>
      <div className="relative" style={{ width: sizePx, height: sizePx }}>
        <svg width={sizePx} height={sizePx} className="-rotate-90" aria-hidden>
          <circle cx={cx} cy={cx} r={r} fill="none" stroke="rgba(244,244,246,0.08)" strokeWidth={stroke} />
          <circle
            cx={cx}
            cy={cx}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: animated ? "stroke-dashoffset 0.1s ease-out" : undefined }}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className={clsx("font-display font-light leading-none text-[#f4f4f6]", font)}>{s}</span>
          {suffix ? <span className={clsx("mt-0.5 text-zinc-500", suffixCls)}>{suffix}</span> : null}
          {showLabel && !suffix ? (
            <span className={clsx("mt-0.5 font-semibold uppercase tracking-[0.12em] text-zinc-500", label)}>NOJ</span>
          ) : null}
        </div>
      </div>
      {showLabel && size !== "sm" ? (
        <span className="mt-1 text-[10px] text-zinc-500">{scoreLabel(target)}</span>
      ) : null}
    </>
  );
}
