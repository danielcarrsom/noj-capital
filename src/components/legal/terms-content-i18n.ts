import type { Lang } from "@/lib/translations";
import { TERMS_META, TERMS_SECTIONS, type TermsMeta, type TermsSection } from "./terms-content";
import { TERMS_META_ES, TERMS_SECTIONS_ES } from "./terms-content-es";

export function getTermsMeta(lang: Lang): TermsMeta {
  return lang === "es" ? TERMS_META_ES : TERMS_META;
}

export function getTermsSections(lang: Lang): TermsSection[] {
  return lang === "es" ? TERMS_SECTIONS_ES : TERMS_SECTIONS;
}
