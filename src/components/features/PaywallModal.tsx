"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { AnalyzeResponseBody } from "@/app/api/analyze/route";
import { APP_CONFIG } from "@/config/app.config";
import { copy } from "@/config/copy";
import { trackMetric } from "@/lib/metrics";
import {
  buildWhatsAppOrderUrl,
  submitAccessCode,
} from "@/lib/unlockClient";
import {
  Button,
  Input,
  Modal,
  cn,
  focusRing,
  tactileControlButton,
} from "@/components/ui";
import { shortPtn } from "@/lib/prodiSearch";
import type { PredictionFormPayload } from "./PredictionForm";

export interface PaywallModalProps {
  open: boolean;
  onClose: () => void;
  payload: PredictionFormPayload;
  onSuccess: (
    result: AnalyzeResponseBody,
    activeCode: string
  ) => void;
}

type SelectedPackageKey = "sekali_cek" | "strategi" | "barengan";

export function QrisPlaceholder() {
  return (
    // Sengaja kosong (tanpa pola mirip QR) agar tidak ada yang mencoba memindainya
    <div className="mx-auto flex w-full flex-col items-center gap-1 rounded-control border-2 border-dashed border-line-strong p-4 text-center">
      <p className="font-display text-xl font-extrabold uppercase">
        {copy.paywall.qrisPlaceholderTitle}
      </p>
      <p className="text-sm text-fg-muted">
        {copy.paywall.qrisPlaceholderNote}
      </p>
    </div>
  );
}

export function PaywallModal({
  open,
  onClose,
  payload,
  onSuccess,
}: PaywallModalProps) {
  // Kode akses disimpan HANYA di React state (memori halaman), dilarang ke localStorage/sessionStorage
  const [selectedPkg, setSelectedPkg] =
    useState<SelectedPackageKey>("strategi");
  const [accessCode, setAccessCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | undefined>(
    undefined
  );

  function handleClose() {
    if (submitting) return;
    setErrorMessage(undefined);
    onClose();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = accessCode.trim();
    if (!trimmed) {
      setErrorMessage(copy.paywall.codeRequired);
      return;
    }

    setSubmitting(true);
    setErrorMessage(undefined);

    const outcome = await submitAccessCode({
      payload,
      rawCode: trimmed,
      mode: "simulate",
    });

    setSubmitting(false);

    if (outcome.kind === "error") {
      setErrorMessage(outcome.message);
      return;
    }

    setAccessCode("");
    setErrorMessage(undefined);
    onSuccess(outcome.result, outcome.activeCode);
  }

  const activePkgItem =
    copy.packages.items.find((p) => p.key === selectedPkg) ??
    copy.packages.items[1];

  return (
    <Modal open={open} onClose={handleClose} title={copy.paywall.modalTitle}>
      <div className="space-y-4">
          <>
            <div className="space-y-2">
              <p className="text-sm font-bold text-fg">
                {copy.paywall.step1} <span className="font-normal text-fg-muted">{copy.packages.subtitle}</span>
              </p>
              <div className="border-2 border-line">
                {copy.packages.items.map((pkg) => {
                  const isSelected = pkg.key === selectedPkg;
                  return (
                    <button
                      key={pkg.key}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedPkg(pkg.key)}
                      className={cn(
                        "flex w-full cursor-pointer items-start gap-3 border-b-2 border-line p-3 text-left last:border-b-0 focus-visible:ring-inset",
                        focusRing,
                        isSelected ? "bg-accent-soft" : "bg-surface hover:bg-surface-muted"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 size-5 shrink-0 rounded-full border-2",
                          isSelected ? "border-fg bg-fg" : "border-line"
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <span className="font-bold text-fg">{pkg.name}</span>
                          <span className="font-display text-2xl font-extrabold text-fg tabular-nums">
                            {pkg.priceLabel}
                          </span>
                        </span>
                        <span className="block text-xs leading-relaxed text-fg-muted">
                          {pkg.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-bold text-fg">{copy.paywall.step2}</p>
              <QrisPlaceholder />
              <a
                href={buildWhatsAppOrderUrl({
                  packageName: activePkgItem.name,
                  priceLabel: activePkgItem.priceLabel,
                })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackMetric("klik_wa")}
                className={cn(
                  "inline-flex min-h-11 w-full items-center justify-center rounded-control border-2 border-line bg-surface px-4 py-2 text-center text-sm font-bold text-fg hover:bg-surface-muted",
                  tactileControlButton,
                  focusRing
                )}
              >
                {copy.paywall.whatsappButton} ({activePkgItem.name})
              </a>
              <p className="text-xs leading-relaxed text-fg-muted">
                {copy.packages.deliveryNotice} {copy.packages.deliveryEstimateLabel}{" "}
                {APP_CONFIG.seller.deliveryEstimate}. {copy.packages.serviceHoursLabel}{" "}
                {APP_CONFIG.seller.serviceHours}.
              </p>
              <Link
                href="/syarat"
                onClick={() => trackMetric("klik_syarat")}
                className={cn("inline-flex min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4", focusRing)}
              >
                {copy.packages.syaratLinkLabel}
              </Link>
            </div>
          </>

        {/* Form Kode Akses */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-3 border-t-2 border-line-soft pt-4"
        >
          <p className="text-sm font-bold text-fg">{copy.paywall.step3}</p>

          {/* Susunan yang akan dikirim, sebelum Sekali Cek menguncinya */}
          <div className="rounded-control bg-accent-soft p-3 text-sm">
            <p className="font-bold">
              {copy.paywall.arrangementTitle} · {copy.form.jalur[payload.jalur]}
            </p>
            <ul>
              {[payload.pilihan1, payload.pilihan2].map(
                (prodi, i) =>
                  prodi && (
                    <li key={prodi.kode_prodi}>
                      {i === 0 ? copy.form.pilihan1 : copy.form.pilihan2}: {prodi.nama} ({shortPtn(prodi)})
                    </li>
                  )
              )}
            </ul>
            <p className="mt-1">{copy.paywall.arrangementLock}</p>
          </div>
          <Input
            label={copy.paywall.codeLabel}
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder={copy.paywall.codePlaceholder}
            helperText={copy.paywall.codeHelper}
            value={accessCode}
            onChange={(e) => {
              setAccessCode(e.target.value);
              if (errorMessage) setErrorMessage(undefined);
            }}
            error={errorMessage}
            disabled={submitting}
            required
          />

          <Button
            type="submit"
            size="lg"
            fullWidth
            isLoading={submitting}
          >
            {submitting ? copy.paywall.submitting : copy.paywall.codeSubmit}
          </Button>
        </form>
      </div>
    </Modal>
  );
}
