"use client";

import { INVESTOR_INDUSTRIES } from "@/lib/investor-industries";

export function IndustryToggleChip({
  active,
  label,
  onClick
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      className={`relative z-10 shrink-0 cursor-pointer rounded-full border px-3 py-1 font-[family-name:var(--font-dm-mono)] text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-noj-white/50 ${
        active
          ? "border-noj-white bg-noj-white text-noj-black"
          : "border-noj-line bg-noj-black text-noj-white hover:border-noj-white/40"
      }`}
    >
      {label}
    </button>
  );
}

export function IndustryToggleGrid({
  selected,
  onChange
}: {
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  function toggle(industry: (typeof INVESTOR_INDUSTRIES)[number]) {
    onChange(
      selected.includes(industry)
        ? selected.filter((i) => i !== industry)
        : [...selected, industry]
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {INVESTOR_INDUSTRIES.map((industry) => (
        <IndustryToggleChip
          key={industry}
          label={industry}
          active={selected.includes(industry)}
          onClick={() => toggle(industry)}
        />
      ))}
    </div>
  );
}
