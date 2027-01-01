"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { UI_COPY } from "@/lib/i18n/ui";

type StubKey = "recommend" | "dashboard" | "storage" | "profit";

export function AlmanacStub({ moduleKey }: { moduleKey: StubKey }) {
  const { t } = useLanguage();
  const content = UI_COPY.stubs[moduleKey];

  return (
    <section className="max-w-2xl">
      <p className="text-[0.75rem] font-medium uppercase tracking-[0.12em] text-ochre">
        {t(content.part)}
      </p>
      <h1 className="mt-3 font-serif text-[2rem] font-normal tracking-tight text-ink sm:text-[2.5rem]">
        {t(content.title)}
      </h1>
      <p className="mt-4 text-[1.02rem] leading-relaxed text-muted">
        {t(content.desc)}
      </p>

      <div className="mt-8 border-t border-rule pt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 border-b border-rule-strong pb-1 text-[0.9rem] font-medium text-ink transition-colors hover:border-forest hover:text-forest"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          {t(UI_COPY.stubs.backHome)}
        </Link>
      </div>
    </section>
  );
}
