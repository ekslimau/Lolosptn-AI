"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { copy } from "@/config/copy";
import { Badge, cn, focusRing, tactileCardButton } from "@/components/ui";
import { formatPercent, formatRoundedPercent, formatScore } from "@/lib/format";
import type { PredictionResult, SnbtTarget } from "@/lib/prediction";

export interface HeroSample {
  kode: string;
  nama: string;
  ptn: string;
  target: SnbtTarget;
  initial: PredictionResult;
}

export interface HeroSectionProps {
  samples: readonly HeroSample[];
  sampleScore: number;
}

const ROWS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function HeroSection({ samples, sampleScore }: HeroSectionProps) {
  const [digits, setDigits] = useState(() =>
    String(sampleScore).split("").map(Number)
  );
  const [results, setResults] = useState<readonly PredictionResult[]>(() =>
    samples.map((s) => s.initial)
  );
  const [pending, setPending] = useState(false);
  const latest = useRef(sampleScore);
  const score = digits[0] * 100 + digits[1] * 10 + digits[2];

  // Mesin hitung (beserta dataset) baru diunduh saat siswa mengubah bulatan
  async function pick(column: number, value: number) {
    const next = digits.map((d, i) => (i === column ? value : d));
    const nextScore = next[0] * 100 + next[1] * 10 + next[2];
    latest.current = nextScore;
    setDigits(next);
    setPending(true);
    try {
      const { predictSnbt } = await import("@/lib/prediction");
      if (latest.current !== nextScore) return;
      setResults(
        samples.map((s) =>
          predictSnbt({ mode: "average", averageScore: nextScore }, s.target)
        )
      );
      setPending(false);
    } catch {
      // Gagal memuat: tetap "Menghitung…" agar angka lama tidak terbaca sebagai hasil baru
    }
  }

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-x-14 gap-y-5 px-4 pt-6 pb-12 sm:px-6 md:grid-cols-[1fr_22rem] md:grid-rows-[auto_1fr] md:gap-x-8 lg:grid-cols-[1fr_30rem] lg:gap-x-14 lg:px-8 lg:pt-16 lg:pb-20"
    >
      <div className="min-w-0 space-y-4 md:self-end">
        <h1
          id="hero-heading"
          // md, lg, dan xl diukur agar tiap kalimat muat satu baris di kolom kiri
          className="text-5xl leading-[0.92] text-fg sm:text-7xl md:text-[2.75rem] lg:text-[3.5rem] xl:text-[5.5rem]"
        >
          {copy.hero.titleTop}
          <span className="block text-brand">{copy.hero.titleBottom}</span>
        </h1>
        <p className="max-w-md text-base leading-snug text-fg sm:text-lg">
          {copy.hero.subtitle}
        </p>
      </div>

      <div className="min-w-0 reg-marks self-center border-2 border-line bg-surface md:col-start-2 md:row-span-2 md:row-start-1">
        <p className="bg-brand px-3 py-1.5 text-sm font-bold text-brand-fg">
          {copy.hero.sheetTitle}
        </p>

        <div className="flex gap-2 px-3 py-3 sm:gap-4 sm:px-4">
          {digits.map((digit, column) => (
            <fieldset key={column} className="flex flex-col items-center">
              <legend className="sr-only">{copy.hero.digits[column]}</legend>
              <span
                aria-hidden="true"
                className="mb-1 grid h-9 w-10 place-items-center border-2 border-line font-display text-2xl font-extrabold tabular-nums"
              >
                {digit}
              </span>
              {ROWS.map((value) =>
                // Ratusan 2-9 saja, sehingga skor selalu 200-999 (rentang sah UTBK)
                column === 0 && value < 2 ? (
                  <span key={value} aria-hidden="true" className="h-6" />
                ) : (
                  <label
                    key={value}
                    className="flex h-6 w-11 cursor-pointer items-center justify-center"
                  >
                    <input
                      type="radio"
                      name={`hero-digit-${column}`}
                      value={value}
                      checked={digit === value}
                      onChange={() => void pick(column, value)}
                      className="peer sr-only"
                    />
                    <span className="relative grid size-5 place-items-center rounded-full border-[1.5px] border-line text-xs leading-none font-semibold text-brand tabular-nums peer-focus-visible:ring-2 peer-focus-visible:ring-focus peer-focus-visible:ring-offset-2">
                      {value}
                      {digit === value && (
                        <span
                          aria-hidden="true"
                          style={{ animationDelay: `${column * 0.12}s` }}
                          className="pencil-fill absolute -inset-[1.5px] grid place-items-center rounded-full bg-fg text-brand-fg"
                        >
                          {value}
                        </span>
                      )}
                    </span>
                  </label>
                )
              )}
            </fieldset>
          ))}

          <div className="min-w-0 flex-1 self-center pl-1 text-sm leading-snug">
            <p className="font-semibold">{copy.hero.scoreLabel}</p>
            <p className="font-display text-5xl font-extrabold tabular-nums sm:text-6xl">
              {score}
            </p>
            <p className="mt-2 text-fg-muted">{copy.hero.sampleNote}</p>
          </div>
        </div>

        <ul aria-live="polite" aria-busy={pending}>
          {samples.map((sample, i) => {
            const r = results[i];
            return (
              <li
                key={sample.kode}
                className="flex items-center justify-between gap-3 border-t-2 border-line px-3 py-2.5 sm:px-4"
              >
                <div className="min-w-0 text-sm leading-snug">
                  <p className="font-bold">{sample.nama}</p>
                  <p className="text-xs text-fg-muted">{sample.ptn}</p>
                  <p className="text-xs text-fg-muted tabular-nums">
                    {copy.hero.refLine(
                      formatScore(r.referenceScore),
                      formatRoundedPercent(r.pLow),
                      formatRoundedPercent(r.pHigh)
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <p className="font-display text-3xl leading-none font-extrabold tabular-nums">
                    {pending ? (
                      <span className="text-base">{copy.hero.loading}</span>
                    ) : (
                      copy.hasil.peluang(formatPercent(r.probability))
                    )}
                  </p>
                  {!pending && <Badge status={r.status} size="sm" />}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="min-w-0 space-y-2.5 md:self-start">
        <Link
          href={`/kalkulator?skor=${score}`}
          className={cn(
            // Lebar disisakan di HP agar tombol chat mengambang tidak menutupi CTA
            "inline-flex min-h-13 w-[calc(100%-3.25rem)] items-center justify-center bg-fg px-8 text-lg font-bold text-brand-fg hover:bg-brand-hover sm:w-auto",
            tactileCardButton,
            focusRing
          )}
        >
          {copy.hero.cta}
        </Link>
        <p className="text-sm text-fg-muted">{copy.hero.trustNote}</p>
      </div>
    </section>
  );
}
