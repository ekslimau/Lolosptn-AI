"use client";

import { motion } from "motion/react";
import { useTween } from "@/lib/useTween";
import { APP_CONFIG, type Jalur } from "@/config/app.config";
import { copy } from "@/config/copy";
import type { ProdiDetail, ProdiIndexItem } from "@/lib/dataset";
import {
  calculateRequiredScore,
  type PredictionResult,
} from "@/lib/prediction";
import { Badge, Card, Skeleton, cn } from "@/components/ui";
import { Tower } from "./Tower";
import { formatPercent, formatRoundedPercent, formatScore } from "@/lib/format";

const EASE_SNAPPY = [0.22, 1, 0.36, 1] as const;

export interface HasilPilihanItem {
  slot: 1 | 2;
  prodi: ProdiIndexItem;
  detail: ProdiDetail | null;
  detailLoading: boolean;
  prediction: PredictionResult;
}

export interface HasilKartuProps {
  jalur: Jalur;
  items: readonly HasilPilihanItem[];
  /** Berubah tiap kali pengguna menekan Hitung agar animasi count-up & bar mengulang. */
  animationKey?: number;
}

function formatSignedDelta(value: number): string {
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${formatScore(value)}`;
}

/** Angka naik dari 0 saat pertama tampil. */
function AnimatedPercent({ value }: { value: number }) {
  const shown = useTween(value, 0);
  return <>{copy.hasil.peluang(formatPercent(Math.round(shown * 100) / 100))}</>;
}

export function HasilKartu({
  jalur,
  items,
  animationKey = 0,
}: HasilKartuProps) {
  const userScoreLabel =
    jalur === "snbt" ? copy.hasil.skorKamu : copy.hasil.raporKamu;
  const refScoreLabel =
    jalur === "snbt" ? copy.hasil.skorAcuan : copy.hasil.raporAcuan;

  return (
    <motion.div
      key={`hasil-wrap-${animationKey}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: EASE_SNAPPY }}
    >
      <Card
        as="section"
        aria-label={copy.hasil.title}
      >
        <div className="space-y-4">
          <div
            className={cn(
              "grid grid-cols-1 gap-4",
              items.length > 1 && "sm:grid-cols-2"
            )}
          >
            {items.map(
              ({ slot, prodi, detail, detailLoading, prediction }) => {
                const jalurDetail = detail ? detail[jalur] : null;
                const kuotaTerbaru =
                  jalurDetail && jalurDetail.tersedia
                    ? jalurDetail.kuota_terbaru
                    : null;
                const acuanDibatasi =
                  jalur === "snbt" && prodi.snbt.tersedia
                    ? prodi.snbt.acuan_dibatasi ?? null
                    : jalur === "snbp" && prodi.snbp.tersedia
                      ? prodi.snbp.acuan_dibatasi ?? null
                      : null;
                const safeTarget =
                  jalur === "snbt"
                    ? calculateRequiredScore({
                        jalur: "snbt",
                        referenceScore: prediction.referenceScore,
                        userScore: prediction.userScore,
                        targetProbability: APP_CONFIG.statusThresholds.safe,
                        acuanDibatasi,
                      })
                    : null;

                return (
                  <article
                    key={`${animationKey}-${slot}-${prodi.kode_prodi}`}
                    className="flex min-w-0 flex-col justify-between gap-3.5 rounded-card border-2 border-line p-4"
                  >
                    <div className="space-y-2.5">
                      {/* Top Bar: Slot & Status Badge */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-xs font-bold tracking-wider text-fg-muted">
                          {copy.hasil.pilihanBadge(slot)}
                        </span>
                        <Badge status={prediction.status} size="sm" />
                      </div>

                      {/* Nama Prodi & PTN */}
                      <div className="min-w-0">
                        <h3 className="break-words text-base leading-snug font-bold text-fg">
                          {prodi.nama} ({prodi.jenjang})
                        </h3>
                        <p className="mt-0.5 break-words text-xs font-medium text-fg-muted">
                          {prodi.nama_ptn}
                        </p>
                      </div>

                      {/* Menara dan angka peluang. Rentang digambar sebagai kurung di menara */}
                      <div className="space-y-2 pt-1">
                        <div className="flex items-end gap-3">
                          <Tower
                            value={prediction.probability}
                            low={prediction.pLow}
                            high={prediction.pHigh}
                            status={prediction.status}
                            from={0}
                            className="w-20 shrink-0 sm:w-24"
                          />
                          <div className="@container min-w-0 flex-1 space-y-1">
                            <p className="font-led text-[length:min(3rem,26cqi)] leading-none font-black text-fg tabular-nums">
                              <span className="sr-only">{copy.hasil.peluangLabel}: </span>
                              <AnimatedPercent value={prediction.probability} />
                            </p>
                            <p className="text-sm font-bold text-fg tabular-nums">
                              {copy.hasil.rentangSensitivitas(
                                formatRoundedPercent(prediction.pLow),
                                formatRoundedPercent(prediction.pHigh)
                              )}
                            </p>
                          </div>
                        </div>
                        {prediction.isUncertain && (
                          <p className="rounded-lg bg-callout-bg px-2.5 py-1.5 text-xs leading-relaxed font-semibold text-callout-fg">
                            {copy.hasil.uncertainNote}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Meta Grid + Target 75% SNBT */}
                    <div className="space-y-3 border-t-2 border-line-soft pt-3">
                      <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
                        <div className="min-w-0">
                          <dt className="text-[11px] font-medium text-fg-muted">
                            {userScoreLabel}
                          </dt>
                          <dd className="font-display text-sm font-bold text-fg tabular-nums">
                            {formatScore(prediction.userScore)}
                          </dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-[11px] font-medium text-fg-muted">
                            {refScoreLabel}
                          </dt>
                          <dd className="font-display text-sm font-bold text-fg tabular-nums">
                            {formatScore(prediction.referenceScore)}{" "}
                            <span className="font-sans text-xs font-semibold text-fg-muted">
                              ({formatSignedDelta(prediction.delta)})
                            </span>
                          </dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-[11px] font-medium text-fg-muted">
                            {copy.hasil.kuotaTerbaru}
                          </dt>
                          <dd className="font-bold text-fg tabular-nums">
                            {detailLoading ? (
                              <Skeleton className="mt-1 h-3.5 w-14" />
                            ) : kuotaTerbaru !== null ? (
                              kuotaTerbaru.toLocaleString("id-ID")
                            ) : (
                              copy.hasil.kuotaUnavailable
                            )}
                          </dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-[11px] font-medium text-fg-muted">
                            {copy.hasil.portofolio}
                          </dt>
                          <dd className="break-words leading-snug font-bold text-fg">
                            {detailLoading ? (
                              <Skeleton className="mt-1 h-3.5 w-20" />
                            ) : (
                              detail?.nama_portofolio ??
                              copy.hasil.kuotaUnavailable
                            )}
                          </dd>
                        </div>
                      </dl>

                      {safeTarget && (
                        <div className="space-y-1 rounded-lg border-2 border-line bg-surface p-2.5 text-xs">
                          <p className="text-[11px] font-bold tracking-wide text-fg-muted uppercase">
                            {copy.hasil.targetSafeLabel}
                          </p>
                          <p
                            className={cn(
                              "font-display text-sm font-bold tabular-nums",
                              safeTarget.isOutOfScale
                                ? "text-status-reach-fg"
                                : safeTarget.gap === 0
                                  ? "text-status-safe-fg"
                                  : "text-fg"
                            )}
                          >
                            {safeTarget.isOutOfScale
                              ? copy.hasil.targetSafeOutOfScale
                              : safeTarget.gap === 0
                                ? copy.hasil.targetSafeAlready(
                                    formatScore(safeTarget.requiredScore, 1)
                                  )
                                : copy.hasil.targetSafeGap(
                                    formatScore(safeTarget.requiredScore, 1),
                                    formatScore(safeTarget.gap, 1)
                                  )}
                          </p>
                          {safeTarget.acuanDibatasi === "atas" && (
                            <p className="text-xs leading-relaxed text-fg-muted">
                              {copy.hasil.acuanClampedHigh(
                                APP_CONFIG.acuanClamp.snbt.max
                              )}
                            </p>
                          )}
                          {safeTarget.acuanDibatasi === "bawah" && (
                            <p className="text-xs leading-relaxed text-fg-muted">
                              {copy.hasil.acuanClampedLow(
                                APP_CONFIG.acuanClamp.snbt.min
                              )}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              }
            )}
          </div>

          {/* Legenda 3 Status Warna & Sumber Data */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t-2 border-line-soft pt-3">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="rounded-full border-2 border-line bg-status-safe-soft px-2.5 py-0.5 text-xs font-bold text-status-safe-fg">
                {copy.hasil.legend.safe}
              </span>
              <span className="rounded-full border-2 border-line bg-status-target-soft px-2.5 py-0.5 text-xs font-bold text-status-target-fg">
                {copy.hasil.legend.target}
              </span>
              <span className="rounded-full border-2 border-line bg-status-reach-soft px-2.5 py-0.5 text-xs font-bold text-status-reach-fg">
                {copy.hasil.legend.reach}
              </span>
            </div>
            <p className="text-xs font-medium text-fg-muted">
              {(() => {
                const years = items
                  .flatMap((it) => {
                    const jd = it.detail?.[jalur];
                    return jd && jd.tersedia
                      ? jd.historis.map((h) => h.tahun)
                      : [];
                  })
                  .sort((a, b) => a - b);
                if (years.length === 0) return copy.hasil.dataSource;
                const first = years[0];
                const last = years[years.length - 1];
                return copy.hasil.dataSourceWithYears(
                  first === last ? String(first) : `${first}–${last}`
                );
              })()}
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
