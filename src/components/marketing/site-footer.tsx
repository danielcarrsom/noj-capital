"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/language-context";

export function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-hairline/60 px-6 py-8 text-center">
      <p className="text-xs text-ink-muted">
        {t("marketing.footer.copyright")} · {t("marketing.footer.beta")}{" "}
        <span className="text-ink-muted-soft" aria-hidden>
          |
        </span>{" "}
        <Link href="/terms" className="underline-offset-2 transition hover:text-ink-primary hover:underline">
          {t("marketing.footer.terms")}
        </Link>
      </p>
    </footer>
  );
}
