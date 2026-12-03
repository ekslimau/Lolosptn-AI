"use client";

import { APP_CONFIG } from "@/config/app.config";
import { copy } from "@/config/copy";
import { Accordion, cn, focusRing } from "@/components/ui";
import { PencilLine } from "./PencilLine";

export interface FaqSectionProps {
  onOpenMetodologi: () => void;
}

const TEXT_LINK =
  "inline-flex min-h-11 cursor-pointer items-center text-sm font-bold text-brand underline underline-offset-4";

export function FaqSection({ onOpenMetodologi }: FaqSectionProps) {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="mx-auto grid w-full max-w-6xl scroll-mt-20 grid-cols-1 items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[20rem_1fr] lg:gap-14 lg:px-8 lg:py-20"
    >
      <div>
        <h2 id="faq-heading" data-fx="rise" className="soal text-4xl sm:text-5xl">
          {copy.faq.title}
        </h2>
        <PencilLine />

        <h3 className="mt-6 text-base font-bold">{copy.disclaimer.title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-fg-muted">
          {copy.disclaimer.body}
        </p>
        <button
          type="button"
          onClick={onOpenMetodologi}
          className={cn(TEXT_LINK, focusRing)}
        >
          {copy.hasil.lihatMetodologi}
        </button>

        <h3 className="mt-4 text-base font-bold">{copy.feedback.title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-fg-muted">
          {copy.feedback.body}
        </p>
        <a
          href={APP_CONFIG.externalLinks.feedbackFormUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(TEXT_LINK, focusRing)}
        >
          {copy.feedback.cta}
        </a>
      </div>

      <div className="reg-marks min-w-0 border-2 border-line bg-surface px-4 sm:px-5">
        <Accordion
          items={copy.faq.items}
          defaultOpenIds={["cara-hitung"]}
          className="border-t-0! [&>div:last-child]:border-b-0"
        />
      </div>
    </section>
  );
}
