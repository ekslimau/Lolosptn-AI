"use client";

import Link from "next/link";
import { useState } from "react";
import { copy } from "@/config/copy";
import { cn, focusRing, tactileCardButton } from "@/components/ui";
import { BentoBenefits } from "./BentoBenefits";
import { FaqSection } from "./FaqSection";
import { Footer } from "./Footer";
import { HeroSection, type HeroSectionProps } from "./HeroSection";
import { MetodologiModal } from "./MetodologiModal";
import { Navbar } from "./Navbar";
import { PageFx } from "./PageFx";

export function LandingPage({ samples, sampleScore }: HeroSectionProps) {
  const [metodologiOpen, setMetodologiOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar activeRoute="home" />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <HeroSection samples={samples} sampleScore={sampleScore} />
        <BentoBenefits />
        <FaqSection onOpenMetodologi={() => setMetodologiOpen(true)} />

        <section
          aria-labelledby="closing-cta-heading"
          className="mx-auto w-full max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:px-8"
        >
          <div
            data-fx="stamp"
            className="flex flex-col items-start justify-between gap-5 rounded-card border-2 border-line bg-surface p-6 sm:p-10 lg:flex-row lg:items-center"
          >
            <div className="min-w-0">
              <h2 id="closing-cta-heading" className="text-4xl sm:text-5xl">
                {copy.closingCta.title}
              </h2>
              <p className="mt-2 text-base">{copy.closingCta.subtitle}</p>
            </div>
            <Link
              href="/kalkulator"
              className={cn(
                "inline-flex min-h-13 w-full shrink-0 items-center justify-center rounded-control bg-brand px-8 text-lg font-bold text-brand-fg shadow-cta hover:bg-brand-hover sm:w-auto",
                tactileCardButton,
                focusRing
              )}
            >
              {copy.closingCta.button}
            </Link>
          </div>
        </section>
      </main>

      <Footer />
      <PageFx />

      <MetodologiModal
        open={metodologiOpen}
        onClose={() => setMetodologiOpen(false)}
      />
    </div>
  );
}
