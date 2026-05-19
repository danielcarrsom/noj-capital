"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown } from "lucide-react";
import { CITY_OTHER, getCitiesForCountry, isListedCity } from "@/lib/cities-by-country";
import { useLanguage } from "@/lib/language-context";

type CityComboboxProps = {
  country: string;
  value: string;
  onChange: (city: string) => void;
  required?: boolean;
};

type ListEntry = { key: string; label: string; isOther: boolean };

export function CityCombobox({ country, value, onChange, required }: CityComboboxProps) {
  const { t } = useLanguage();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const prevCountryRef = useRef(country);

  const cities = useMemo(() => getCitiesForCountry(country), [country]);
  const manualOnly = cities.length === 1 && cities[0] === CITY_OTHER;
  const otherLabel = t("investorOnboarding.cityOther");

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const [manualMode, setManualMode] = useState(manualOnly);

  const entries = useMemo((): ListEntry[] => {
    const q = query.trim().toLowerCase();
    const mapped = cities.map((city) => ({
      key: city,
      label: city === CITY_OTHER ? otherLabel : city,
      isOther: city === CITY_OTHER
    }));
    if (!q) return mapped;
    return mapped.filter((e) => e.label.toLowerCase().includes(q));
  }, [cities, query, otherLabel]);

  useEffect(() => {
    if (prevCountryRef.current === country) return;
    prevCountryRef.current = country;
    setOpen(false);
    setQuery("");
    setHighlight(0);
    setManualMode(manualOnly);
    onChange("");
  }, [country, manualOnly, onChange]);

  useEffect(() => {
    if (!value) {
      setManualMode(manualOnly);
      setQuery("");
      return;
    }
    if (isListedCity(country, value)) {
      setManualMode(false);
      setQuery(value);
    } else {
      setManualMode(true);
      setQuery(manualOnly ? value : otherLabel);
    }
  }, [value, country, manualOnly, otherLabel]);

  useEffect(() => {
    setHighlight(0);
  }, [query, open]);

  function select(entry: ListEntry) {
    if (entry.isOther) {
      setManualMode(true);
      const preserved = value && !isListedCity(country, value) ? value : "";
      setQuery(manualOnly ? preserved : otherLabel);
      setOpen(false);
      onChange(preserved);
      return;
    }
    setManualMode(false);
    onChange(entry.key);
    setQuery(entry.label);
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (manualOnly && manualMode) return;
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      setOpen(true);
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
      setQuery(manualMode ? (manualOnly ? value : otherLabel) : value);
      return;
    }
    if (!open || entries.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((i) => Math.min(i + 1, entries.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      select(entries[highlight]!);
    }
  }

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.children[highlight] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [highlight, open]);

  const showManualInput = manualOnly || manualMode;

  return (
    <div className="space-y-3">
      {!showManualInput ? (
        <label className="block space-y-1">
          <span className="text-noj-dim">{t("investorOnboarding.city")}</span>
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={open && entries[highlight] ? `${listId}-opt-${highlight}` : undefined}
              value={query}
              required={required}
              autoComplete="address-level2"
              disabled={!country}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
                if (!e.target.value.trim()) onChange("");
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => {
                window.setTimeout(() => {
                  setOpen(false);
                  if (isListedCity(country, query)) {
                    onChange(query);
                  } else {
                    setQuery(value);
                  }
                }, 150);
              }}
              onKeyDown={onKeyDown}
              placeholder={t("investorOnboarding.cityPlaceholder")}
              className="w-full rounded-lg border border-noj-line bg-transparent py-2 pl-3 pr-9 text-noj-white disabled:cursor-not-allowed disabled:text-noj-dim"
            />
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-noj-dim"
            />
            {open && entries.length > 0 ? (
              <ul
                id={listId}
                ref={listRef}
                role="listbox"
                className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-hairline bg-surface-card py-1 shadow-lift"
              >
                {entries.map((entry, i) => (
                  <li
                    key={entry.key}
                    id={`${listId}-opt-${i}`}
                    role="option"
                    aria-selected={entry.key === value}
                    className={`cursor-pointer px-3 py-2 text-sm text-noj-white ${
                      i === highlight ? "bg-surface-strong" : "hover:bg-surface-strong"
                    }`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      select(entry);
                    }}
                    onMouseEnter={() => setHighlight(i)}
                  >
                    {entry.label}
                  </li>
                ))}
              </ul>
            ) : null}
            {open && query.trim() && entries.length === 0 ? (
              <p className="absolute z-50 mt-1 w-full rounded-lg border border-hairline bg-surface-card px-3 py-2 text-sm text-noj-dim shadow-lift">
                {t("investorOnboarding.cityNoMatch")}
              </p>
            ) : null}
          </div>
        </label>
      ) : null}

      {showManualInput ? (
        <label className="block space-y-1">
          <span className="text-noj-dim">{t("investorOnboarding.city")}</span>
          <input
            type="text"
            value={value}
            required={required}
            autoComplete="address-level2"
            disabled={!country}
            placeholder={t("investorOnboarding.cityManualPlaceholder")}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-noj-line bg-transparent px-3 py-2 text-noj-white disabled:cursor-not-allowed disabled:text-noj-dim"
          />
        </label>
      ) : null}
    </div>
  );
}
