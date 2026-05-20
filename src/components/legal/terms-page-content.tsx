"use client";

import Link from "next/link";
import { getTermsMeta, getTermsSections } from "@/components/legal/terms-content-i18n";
import { useLanguage } from "@/lib/language-context";

function SectionBody({ paragraphs, allCaps }: { paragraphs: string[]; allCaps?: boolean }) {
  const bodyClass = allCaps ? "text-[13px] leading-relaxed text-ink-body" : "text-[15px] leading-relaxed text-ink-body";
  return (
    <>
      {paragraphs.map((p, i) => (
        <p key={`${i}-${p.slice(0, 48)}`} className={`mt-3 ${bodyClass}`}>
          {p}
        </p>
      ))}
    </>
  );
}

export function TermsPageContent() {
  const { lang } = useLanguage();
  const meta = getTermsMeta(lang);
  const sections = getTermsSections(lang);

  return (
    <main className="mx-auto max-w-3xl px-6 py-10 md:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-[13px] font-medium text-ink-muted transition hover:text-ink-primary"
      >
        {meta.backLink}
      </Link>

      <header className="mt-8 border-b border-hairline pb-8">
        <p className="text-[12px] tracking-[0.02em] text-ink-muted">
          {meta.lastUpdatedLabel} {meta.lastUpdated}
        </p>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink-primary md:text-3xl">
          {meta.pageTitle}
        </h1>
        <p className="mt-3 text-[13px] text-ink-muted">
          {meta.effectiveDateLabel} {meta.effectiveDate} · {meta.versionLabel} {meta.version}
        </p>
      </header>

      <article className="pb-20 pt-10">
        {sections.map((section) => (
          <section key={section.number} id={`section-${section.number}`} className="mb-10 scroll-mt-24">
            <h2 className="text-[17px] font-bold text-ink-primary">
              {section.number}. {section.title}
            </h2>

            {section.paragraphs ? (
              <SectionBody paragraphs={section.paragraphs} allCaps={section.allCaps} />
            ) : null}

            {section.subsections?.map((sub) => (
              <div key={sub.id} className="mt-4">
                <h3
                  className={
                    section.allCaps
                      ? "text-[13px] font-bold text-ink-primary"
                      : "text-[15px] font-bold text-ink-primary"
                  }
                >
                  {sub.id} {sub.title}
                </h3>
                <SectionBody paragraphs={sub.paragraphs} allCaps={section.allCaps} />
              </div>
            ))}
          </section>
        ))}
      </article>
    </main>
  );
}
