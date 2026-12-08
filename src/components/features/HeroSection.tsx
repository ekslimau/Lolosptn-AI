"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { APP_CONFIG } from "@/config/app.config";
import { copy } from "@/config/copy";
import { Badge, cn, focusRing, tactileCardButton } from "@/components/ui";
import { formatPercent, formatRoundedPercent, formatScore } from "@/lib/format";
import type { PredictionResult, SnbtTarget } from "@/lib/prediction";
import { PTN_SHORT } from "@/lib/prodiSearch";
import { parseNumberInRange } from "@/lib/steps";
import { Keypad } from "./Keypad";
import { ScoreScreen } from "./ScoreScreen";
import { SpaceField } from "./SpaceField";
import { Tower } from "./Tower";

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

// Toga dot-matrix: '#' titik toga, 'o' titik tali
const TOGA = [
  "..........#..........",
  ".......#######.......",
  "....#############....",
  ".###################.",
  "....#############.o..",
  ".......#######....o..",
  ".....#....#....#..o..",
  ".....###########..o..",
  ".....###########..o..",
  ".......#######...ooo.",
  ".................ooo.",
];

function Toga({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 294 154" className={className}>
      {TOGA.flatMap((row, y) =>
        [...row].map((dot, x) =>
          dot === "." ? null : (
            <circle
              key={`${x}-${y}`}
              cx={x * 14 + 7}
              cy={y * 14 + 7}
              r={5.4}
              style={{
                fill: `var(--color-${dot === "o" ? "cube-coral" : y < 6 ? "fg" : "brand"})`,
              }}
            />
          )
        )
      )}
    </svg>
  );
}

function Cube({ className, color }: { className: string; color: "brand" | "cube-coral" }) {
  const face = (shade: number) => ({
    fill: `color-mix(in srgb, var(--color-${color}) ${shade}%, var(--color-surface))`,
  });
  return (
    <svg aria-hidden="true" viewBox="0 0 40 44" className={cn("bob absolute w-8", className)}>
      <polygon points="20,0 40,10 20,20 0,10" style={face(55)} />
      <polygon points="0,10 20,20 20,44 0,34" style={face(100)} />
      <polygon points="40,10 20,20 20,44 40,34" style={face(78)} />
    </svg>
  );
}

/** 20 segmen peluang: Spekulatif, Moderat, Aman. */
function ZoneScale() {
  const { safe, target } = APP_CONFIG.statusThresholds;
  return (
    <div>
      <div aria-hidden="true" className="flex gap-[3px]">
        {Array.from({ length: 20 }, (_, i) => {
          const percent = i * 5;
          return (
            <span
              key={i}
              className={cn(
                "h-3 flex-1 rounded-[2px]",
                percent >= safe ? "bg-status-safe" : percent >= target ? "bg-status-target" : "bg-status-reach"
              )}
            />
          );
        })}
      </div>
      <p className="mt-1 flex justify-between gap-2 text-xs font-bold text-fg-muted">
        <span>{copy.hasil.legend.reach}</span>
        <span>{copy.hasil.legend.target}</span>
        <span>{copy.hasil.legend.safe}</span>
      </p>
    </div>
  );
}

export function HeroSection({ samples, sampleScore }: HeroSectionProps) {
  const [raw, setRaw] = useState(String(sampleScore));
  const [touched, setTouched] = useState(false);
  const [results, setResults] = useState<readonly PredictionResult[]>(() =>
    samples.map((s) => s.initial)
  );
  const [pending, setPending] = useState(false);
  const latest = useRef(String(sampleScore));

  const { min, max } = APP_CONFIG.inputBounds.snbt;
  const { value: score, error } = parseNumberInRange(raw, min, max);
  const href = `/kalkulator?jalur=snbt${touched && score !== null ? `&skor=${score}` : ""}`;

  // Mesin hitung (beserta dataset) baru diunduh saat siswa mengubah skor
  async function change(next: string) {
    latest.current = next;
    setRaw(next);
    setTouched(true);
    const parsed = parseNumberInRange(next, min, max).value;
    if (parsed === null) return;
    setPending(true);
    try {
      const { predictSnbt } = await import("@/lib/prediction");
      if (latest.current !== next) return;
      setResults(
        samples.map((s) => predictSnbt({ mode: "average", averageScore: parsed }, s.target))
      );
      setPending(false);
    } catch {
      // Gagal memuat: tetap "Menghitung…" agar angka lama tidak terbaca sebagai hasil baru
    }
  }

  const stale = score === null;

  return (
    <section id="top" aria-labelledby="hero-heading">
      <div className="relative isolate">
      <SpaceField />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-x-12 gap-y-8 px-4 pt-6 pb-10 sm:px-6 lg:grid-cols-[24rem_1fr] lg:px-8 lg:pt-12">
        <div className="min-w-0 space-y-4">
          <h1 id="hero-heading" className="text-6xl leading-[0.9] text-fg sm:text-8xl">
            {copy.hero.titleTop}
            <span className="block text-link">{copy.hero.titleBottom}</span>
          </h1>
          <p className="max-w-md text-lg leading-snug">{copy.hero.subtitle}</p>

          <div className="space-y-3 rounded-[28px] bg-device p-4 shadow-cta">
            <ScoreScreen
              label={touched ? copy.hero.scoreLabel : copy.hero.sampleScoreLabel}
              value={raw}
              onChange={(next) => void change(next)}
              error={error}
            />
            <Keypad value={raw} onChange={(next) => void change(next)} />
            <Link
              href={href}
              className={cn(
                "flex min-h-13 items-center justify-center rounded-control bg-ink px-6 text-lg font-bold text-ink-fg",
                tactileCardButton,
                focusRing
              )}
            >
              {copy.hero.cta}
            </Link>
          </div>

          <Link
            href="/kalkulator?jalur=snbp"
            // Lebar disisakan di HP agar tombol chat mengambang tidak menutupinya
            className={cn(
              "inline-flex min-h-11 max-w-[calc(100%-4rem)] items-center font-bold text-link underline underline-offset-4",
              focusRing
            )}
          >
            {copy.hero.snbpLink}
          </Link>
        </div>

        <div className="relative min-w-0 space-y-4">
          <Toga className="mx-auto hidden w-56 sm:block" />
          <Cube color="brand" className="top-2 left-2 hidden sm:block" />
          <Cube color="cube-coral" className="top-24 right-3 hidden sm:block" />

          <h2 className="text-xl">{copy.hero.examplesTitle}</h2>
          <ZoneScale />
          <ul aria-live="polite" aria-busy={pending} className="grid grid-cols-2 gap-3 sm:gap-5">
            {samples.map((sample, i) => {
              const r = results[i];
              return (
                <li key={sample.kode} className="flex min-w-0 flex-col-reverse justify-end gap-2 sm:flex-col sm:justify-between xl:flex-row xl:items-end xl:justify-start">
                  <Tower
                    value={stale ? 0 : r.probability}
                    low={stale ? 0 : r.pLow}
                    high={stale ? 0 : r.pHigh}
                    status={r.status}
                    className="mx-auto w-3/4 max-w-56 sm:w-full xl:mx-0 xl:w-32 xl:shrink-0"
                  />
                  <div className="@container min-w-0 space-y-1 rounded-card border-2 border-line bg-surface p-3 xl:flex-1">
                    <p className="text-sm leading-snug font-bold break-words">{sample.nama}</p>
                    <p className="text-sm text-fg-muted">{sample.ptn}</p>
                    <p className="font-led text-[length:min(3rem,26cqi)] leading-none font-black tabular-nums">
                      {stale ? "–" : pending ? (
                        <span className="font-sans text-base">{copy.hero.loading}</span>
                      ) : (
                        copy.hasil.peluang(formatPercent(r.probability))
                      )}
                    </p>
                    {!stale && !pending && (
                      <>
                        <Badge status={r.status} size="sm" />
                        <p className="text-xs text-fg-muted tabular-nums">
                          {copy.hero.refLine(
                            formatScore(r.referenceScore),
                            formatRoundedPercent(r.pLow),
                            formatRoundedPercent(r.pHigh)
                          )}
                        </p>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      </div>

      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 bg-ink px-4 py-3 text-sm font-bold text-ink-fg">
        {Object.values(PTN_SHORT).map((ptn) => (
          <li key={ptn.short}>{ptn.short}</li>
        ))}
      </ul>
    </section>
  );
}
