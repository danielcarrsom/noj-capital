"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown } from "lucide-react";
import { COUNTRIES } from "@/lib/countries";
import { useLanguage } from "@/lib/language-context";

type CountryComboboxProps = {
  value: string;
  onChange: (country: string) => void;
  required?: boolean;
};

export function CountryCombobox({ value, onChange, required }: CountryComboboxProps) {
  const { t } = useLanguage();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [highlight, setHighlight] = useState(0);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [...COUNTRIES];
    return COUNTRIES.filter((c) => c.toLowerCase().includes(q));
  }, [query]);

  useEffect(() => {
    setHighlight(0);
  }, [query, open]);

  function select(country: string) {
    onChange(country);
    setQuery(country);
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      setOpen(true);
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
      setQuery(value);
      return;
    }
    if (!open || filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      select(filtered[highlight]!);
    }
  }

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.children[highlight] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [highlight, open]);

  return (
    <label className="block space-y-1">
      <span className="text-noj-dim">{t("investorOnboarding.country")}</span>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && filtered[highlight] ? `${listId}-opt-${highlight}` : undefined}
          value={query}
          required={required}
          autoComplete="country-name"
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            if (!e.target.value.trim()) onChange("");
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            window.setTimeout(() => {
              setOpen(false);
              if ((COUNTRIES as readonly string[]).includes(query)) {
                onChange(query);
              } else {
                setQuery(value);
              }
            }, 150);
          }}
          onKeyDown={onKeyDown}
          placeholder={t("investorOnboarding.countryPlaceholder")}
          className="w-full rounded-lg border border-noj-line bg-transparent py-2 pl-3 pr-9 text-noj-white"
        />
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-noj-dim"
        />
        {open && filtered.length > 0 ? (
          <ul
            id={listId}
            ref={listRef}
            role="listbox"
            className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-hairline bg-surface-card py-1 shadow-lift"
          >
            {filtered.map((country, i) => (
              <li
                key={country}
                id={`${listId}-opt-${i}`}
                role="option"
                aria-selected={country === value}
                className={`cursor-pointer px-3 py-2 text-sm text-noj-white ${
                  i === highlight ? "bg-surface-strong" : "hover:bg-surface-strong"
                }`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  select(country);
                }}
                onMouseEnter={() => setHighlight(i)}
              >
                {country}
              </li>
            ))}
          </ul>
        ) : null}
        {open && query.trim() && filtered.length === 0 ? (
          <p className="absolute z-50 mt-1 w-full rounded-lg border border-hairline bg-surface-card px-3 py-2 text-sm text-noj-dim shadow-lift">
            {t("investorOnboarding.countryNoMatch")}
          </p>
        ) : null}
      </div>
    </label>
  );
}
