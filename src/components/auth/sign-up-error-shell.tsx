"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/lib/language-context";

export function SignUpErrorShell() {
  const { t } = useLanguage();
  return (
    <main>
      <section className="mx-auto max-w-xl px-6 py-16 md:py-20">
        <Card title={t("auth.signUp.title")}>
          <p className="text-sm text-ink-body">{t("auth.signUp.loadError")}</p>
          <p className="mt-6">
            <Link href="/auth/sign-up" className="font-medium text-ink-primary underline-offset-2 hover:underline">
              {t("auth.signUp.reload")}
            </Link>
          </p>
        </Card>
      </section>
    </main>
  );
}
