"use client";

import { clsx } from "clsx";
import { useLanguage } from "@/lib/language-context";

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className="flex items-center gap-1 rounded-full border border-hairline-strong bg-surface-strong px-1 py-0.5 text-[12px] font-semibold"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={clsx(
          "rounded-full px-2.5 py-1 transition",
          lang === "en" ? "font-bold text-white" : "text-ink-muted hover:text-ink-body"
        )}
      >
        EN
      </button>
      <span className="text-ink-muted/50" aria-hidden>
        |
      </span>
      <button
        type="button"
        onClick={() => setLang("es")}
        className={clsx(
          "rounded-full px-2.5 py-1 transition",
          lang === "es" ? "font-bold text-white" : "text-ink-muted hover:text-ink-body"
        )}
      >
        ES
      </button>
    </div>
  );
}
