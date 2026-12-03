"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence } from "motion/react";
import type { AnalyzeResponseBody } from "@/app/api/analyze/route";
import type { RecommendResponseBody } from "@/app/api/recommend/route";
import { APP_CONFIG, type Jalur } from "@/config/app.config";
import { copy } from "@/config/copy";
import {
  fetchPtnDetail,
  type ProdiDetail,
  type ProdiIndexItem,
} from "@/lib/dataset";
import { formatScore } from "@/lib/format";
import { trackMetric } from "@/lib/metrics";
import {
  predictSnbp,
  predictSnbt,
  toSnbpTarget,
  toSnbtTarget,
  type PredictionResult,
} from "@/lib/prediction";
import { shortPtn } from "@/lib/prodiSearch";
import {
  INITIAL_FORM,
  applyEntry,
  buildPayload,
  clampStep,
  payloadKey,
  restoreForm,
  stepsFor,
  validateStep,
  withJalur,
  type FormErrors,
  type FormState,
  type Step,
} from "@/lib/steps";
import { submitAccessCode } from "@/lib/unlockClient";
import {
  Button,
  Callout,
  Card,
  Skeleton,
  Tabs,
  cn,
  focusRing,
  tactileControlButton,
  type TabOption,
} from "@/components/ui";
import { ChoiceSimulator } from "./ChoiceSimulator";
import { Footer } from "./Footer";
import { FreeInsightsCard } from "./FreeInsightsCard";
import { HasilKartu, type HasilPilihanItem } from "./HasilKartu";
import { MetodologiModal } from "./MetodologiModal";
import { Navbar } from "./Navbar";
import { PaywallModal } from "./PaywallModal";
import { PaywallPreview } from "./PaywallPreview";
import { PredictionForm, type PredictionFormPayload } from "./PredictionForm";
import { PremiumTable } from "./PremiumTable";
import { TrenChart, type TrenTargetItem } from "./TrenChart";
import { UnlockedAnalysis } from "./UnlockedAnalysis";

interface ComputedEntry {
  slot: 1 | 2;
  prodi: ProdiIndexItem;
  prediction: PredictionResult;
}

interface CalculationState {
  calcSeq: number;
  jalur: Jalur;
  payload: PredictionFormPayload;
  entries: ComputedEntry[];
}

const STORAGE_KEY = "lolosptn:isian";
const PATH = "/kalkulator";

const JALUR_TABS: readonly TabOption<Jalur>[] = [
  { value: "snbt", label: copy.form.jalur.snbt },
  { value: "snbp", label: copy.form.jalur.snbp },
];

const stepUrl = (step: Step) => `${PATH}?langkah=${step}`;
const isStep = (value: string | null): value is Step =>
  stepsFor("snbp").includes(value as Step);

// Penyimpanan bisa diblokir browser; isian tetap jalan dari memori
function readStorage(): FormState | null {
  try {
    return restoreForm(window.sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function writeStorage(form: FormState) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(form));
  } catch {}
}

function computeEntries(payload: PredictionFormPayload): ComputedEntry[] {
  const choices = [payload.pilihan1, payload.pilihan2] as const;
  return choices.flatMap((prodi, i) => {
    if (!prodi) return [];
    const slot = (i + 1) as 1 | 2;
    if (payload.jalur === "snbt") {
      const target = toSnbtTarget(prodi);
      return target ? [{ slot, prodi, prediction: predictSnbt(payload.snbtInput, target) }] : [];
    }
    const target = toSnbpTarget(prodi);
    const hasAlumni = slot === 1 ? payload.pilihan1HasAlumni : payload.pilihan2HasAlumni;
    return target
      ? [{ slot, prodi, prediction: predictSnbp({ ...payload.snbpProfile, hasAlumni }, target) }]
      : [];
  });
}

/** Kerangka yang diprerender; isi langkah butuh alamat dan sessionStorage di browser. */
export function CalculatorFallback() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar activeRoute="kalkulator" />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-xl flex-1 space-y-4 px-4 py-8">
        <h1 className="text-4xl">{copy.calcSection.title}</h1>
        <Skeleton className="h-48 w-full" />
      </main>
      <Footer />
    </div>
  );
}

export function HomeCalculator() {
  const searchParams = useSearchParams();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [ready, setReady] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const formRef = useRef<FormState>(INITIAL_FORM);
  const restoredRef = useRef(false);

  const [result, setResult] = useState<CalculationState | null>(null);
  const resultRef = useRef<CalculationState | null>(null);
  const [detailsByKode, setDetailsByKode] = useState<
    Record<string, ProdiDetail | null>
  >({});
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [metodologiOpen, setMetodologiOpen] = useState(false);

  // State hasil gratis (/api/recommend: 3 alternatif + ringkasan otomatis)
  const [freeInsights, setFreeInsights] =
    useState<RecommendResponseBody | null>(null);
  const [freeInsightsLoading, setFreeInsightsLoading] = useState(false);
  const [freeInsightsError, setFreeInsightsError] = useState(false);
  const [insightsRetrySeq, setInsightsRetrySeq] = useState(0);
  const fetchedInsightsRef = useRef("");

  // State paywall, kode akses aktif, & hasil premium HANYA hidup di memori halaman (React state)
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [activeAccessCode, setActiveAccessCode] = useState<string | null>(null);
  const [unlockedData, setUnlockedData] = useState<AnalyzeResponseBody | null>(
    null
  );
  const [arrangementNotice, setArrangementNotice] = useState<
    string | undefined
  >(undefined);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | undefined>(undefined);

  const mainRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStepRef = useRef<Step | null>(null);
  const premiumRef = useRef<HTMLDivElement>(null);
  // Naik setiap hitung ulang/reset; jawaban server dengan nomor lama diabaikan.
  const calcSeqRef = useRef(0);

  function commit(next: FormState) {
    formRef.current = next;
    setForm(next);
    writeStorage(next);
  }

  // ---- Langkah yang tampil ----
  const param = searchParams.get("langkah");
  const requested: Step = isStep(param) ? param : "jalur";
  const payload = buildPayload(form);
  const resultIsCurrent =
    result !== null && payload !== null && payloadKey(payload) === payloadKey(result.payload);
  let step = clampStep(requested, form);
  if (step === "hasil" && !resultIsCurrent) step = "prodi";
  const show = ready && isStep(param);

  function goTo(next: Step) {
    if (next !== step) window.history.pushState(null, "", stepUrl(next));
  }

  useEffect(() => {
    resultRef.current = result;
  }, [result]);

  // Masuk halaman: alamat (?jalur, ?skor) menang atas sessionStorage, lalu kosong
  useEffect(() => {
    // Ditunda satu giliran: saat halaman dimuat penuh, Next baru menambal History API
    // di efek AppRouter yang jalan sesudah efek ini. Tanpa jeda, router tidak tahu alamat berubah.
    const timer = window.setTimeout(() => {
      if (window.location.pathname !== PATH) return;
      let base = formRef.current;
      if (!restoredRef.current) {
        restoredRef.current = true;
        base = readStorage() ?? base;
      }
      const entry = applyEntry(base, searchParams.get("jalur"), searchParams.get("skor"));
      const next = entry?.form ?? base;
      if (next !== formRef.current) commit(next);

      // Alamat dibersihkan agar muat ulang tidak menimpa skor yang sudah diubah
      if (entry) {
        window.history.replaceState(null, "", stepUrl(entry.step));
      } else if (!isStep(searchParams.get("langkah"))) {
        const fallback = resultRef.current
          ? "hasil"
          : JSON.stringify(next) === JSON.stringify(INITIAL_FORM)
            ? "jalur"
            : clampStep("prodi", next);
        window.history.replaceState(null, "", stepUrl(fallback));
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  // Alamat diluruskan bila langkah yang diminta belum boleh dibuka
  useEffect(() => {
    if (!show || step === requested) return;
    // Render lama saat alamat sudah berganti: biarkan
    if (new URLSearchParams(window.location.search).get("langkah") !== requested) return;
    window.history.replaceState(null, "", stepUrl(step));
  }, [show, step, requested]);

  // Setiap ganti langkah, fokus pindah ke judulnya
  useEffect(() => {
    if (!show) return;
    if (shownStepRef.current && shownStepRef.current !== step) {
      window.scrollTo({ top: 0, behavior: "instant" });
      headingRef.current?.focus({ preventScroll: true });
    }
    shownStepRef.current = step;
  }, [show, step]);

  useEffect(() => {
    if (!result) return;
    // Halaman yang ditampilkan lagi menjalankan efek ulang; jawaban lama masih berlaku
    const requestId = `${result.calcSeq}-${insightsRetrySeq}`;
    if (fetchedInsightsRef.current === requestId) return;

    const controller = new AbortController();
    const current = result.payload;
    const body =
      current.jalur === "snbt"
        ? {
            jalur: "snbt" as const,
            pilihan1Kode: current.pilihan1.kode_prodi,
            pilihan2Kode: current.pilihan2?.kode_prodi ?? null,
            snbtInput: current.snbtInput,
          }
        : {
            jalur: "snbp" as const,
            pilihan1Kode: current.pilihan1.kode_prodi,
            pilihan2Kode: current.pilihan2?.kode_prodi ?? null,
            snbpProfile: current.snbpProfile,
            pilihan1HasAlumni: current.pilihan1HasAlumni,
            pilihan2HasAlumni: current.pilihan2HasAlumni,
          };

    fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as RecommendResponseBody;
      })
      .then((data) => {
        fetchedInsightsRef.current = requestId;
        setFreeInsights(data);
        setFreeInsightsError(false);
        setFreeInsightsLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setFreeInsightsError(true);
        setFreeInsightsLoading(false);
      });

    return () => controller.abort();
  }, [result, insightsRetrySeq]);

  useEffect(() => {
    if (!result) return;

    let active = true;
    const uniquePtnIds = Array.from(
      new Set(result.entries.map((entry) => entry.prodi.id_ptn))
    );

    Promise.all(
      uniquePtnIds.map((idPtn) => fetchPtnDetail(idPtn).catch(() => null))
    ).then((ptnDetails) => {
      if (!active) return;

      const nextMap: Record<string, ProdiDetail | null> = {};
      for (const entry of result.entries) {
        const ptn = ptnDetails.find((p) => p?.id_ptn === entry.prodi.id_ptn);
        nextMap[entry.prodi.kode_prodi] =
          ptn?.prodi_list.find(
            (p) => p.kode_prodi === entry.prodi.kode_prodi
          ) ?? null;
      }

      setDetailsByKode(nextMap);
      setDetailsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [result]);

  async function refreshPremiumSimulation(
    nextPayload: PredictionFormPayload,
    code: string
  ) {
    const seq = calcSeqRef.current;
    const outcome = await submitAccessCode({
      payload: nextPayload,
      rawCode: code,
      mode: "simulate",
    });
    if (seq !== calcSeqRef.current) return;

    if (outcome.kind === "unlocked") {
      setUnlockedData(outcome.result);
      setArrangementNotice(undefined);
      return;
    }

    if (outcome.kind === "error") {
      setUnlockedData(null);
      setArrangementNotice(outcome.message);
      if (outcome.errorCode === "expired") {
        setActiveAccessCode(null);
      }
    }
  }

  function showResult(nextPayload: PredictionFormPayload) {
    // Tidak ada yang berubah: pakai hasil tersimpan, tanpa memanggil server lagi
    if (result && payloadKey(result.payload) === payloadKey(nextPayload)) {
      goTo("hasil");
      return;
    }

    const entries = computeEntries(nextPayload);
    if (entries.length === 0) return;

    calcSeqRef.current += 1;
    setAiLoading(false);
    setUnlockedData(null);
    setPaywallOpen(false);
    setArrangementNotice(undefined);
    setAiError(undefined);
    setFreeInsights(null);
    setFreeInsightsError(false);
    setFreeInsightsLoading(true);
    setDetailsLoading(true);
    setResult({
      calcSeq: calcSeqRef.current,
      jalur: nextPayload.jalur,
      payload: nextPayload,
      entries,
    });

    // Jika kode akses sudah aktif di memori, segarkan 10 alternatif & simulator (tanpa memotong jatah AI)
    if (activeAccessCode) {
      void refreshPremiumSimulation(nextPayload, activeAccessCode);
    }

    trackMetric("sesi_selesai");
    goTo("hasil");
  }

  function handleNext() {
    const found = validateStep(step, formRef.current);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      requestAnimationFrame(() => {
        mainRef.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] button')
          ?.focus();
      });
      return;
    }
    setErrors({});

    // Sesudah punya hasil, mengubah satu langkah langsung kembali ke hasil
    const nextPayload = buildPayload(formRef.current);
    if (nextPayload && (step === "prodi" || result)) {
      showResult(nextPayload);
      return;
    }
    const steps = stepsFor(formRef.current.jalur);
    goTo(steps[steps.indexOf(step) + 1]);
  }

  function handleChange(patch: Partial<FormState>) {
    commit({ ...formRef.current, ...patch });
    setErrors({});
  }

  function handleJalur(jalur: Jalur) {
    const next = withJalur(formRef.current, jalur);
    commit(next);
    setErrors({});
    const first = stepsFor(jalur)[1];
    goTo(clampStep(step === "jalur" || step === "hasil" ? first : step, next));
  }

  function handleReset() {
    calcSeqRef.current += 1;
    commit(INITIAL_FORM);
    setErrors({});
    setAiLoading(false);
    setResult(null);
    setDetailsByKode({});
    setDetailsLoading(false);
    setFreeInsights(null);
    setFreeInsightsLoading(false);
    setFreeInsightsError(false);
    setUnlockedData(null);
    setArrangementNotice(undefined);
    setAiError(undefined);
    setPaywallOpen(false);
    goTo("jalur");
  }

  function handleRetryInsights() {
    setFreeInsightsError(false);
    setFreeInsightsLoading(true);
    setInsightsRetrySeq((seq) => seq + 1);
  }

  function handleOpenPaywall() {
    trackMetric("klik_paywall");
    setPaywallOpen(true);
  }

  function handleUnlockSuccess(
    data: AnalyzeResponseBody,
    code: string
  ) {
    setPaywallOpen(false);
    setActiveAccessCode(code);
    setArrangementNotice(undefined);
    setAiError(undefined);
    setUnlockedData(data);
    requestAnimationFrame(() => premiumRef.current?.scrollIntoView({ block: "start" }));
  }

  async function handleRequestAi() {
    if (!result || !activeAccessCode) return;
    setAiLoading(true);
    setAiError(undefined);
    const seq = calcSeqRef.current;

    const outcome = await submitAccessCode({
      payload: result.payload,
      rawCode: activeAccessCode,
      mode: "ai",
    });

    if (seq !== calcSeqRef.current) return;
    setAiLoading(false);

    if (outcome.kind === "unlocked") {
      setUnlockedData(outcome.result);
      return;
    }

    if (outcome.kind === "error") {
      setAiError(outcome.message);
    }
  }

  const hasilItems: HasilPilihanItem[] = result
    ? result.entries.map((entry) => ({
        slot: entry.slot,
        prodi: entry.prodi,
        detail: detailsByKode[entry.prodi.kode_prodi] ?? null,
        detailLoading: detailsLoading,
        prediction: entry.prediction,
      }))
    : [];

  const trenItems: TrenTargetItem[] = result
    ? result.entries.map((entry) => ({ slot: entry.slot, prodi: entry.prodi }))
    : [];

  const steps = stepsFor(form.jalur);
  const position = steps.indexOf(step);
  const title =
    step === "nilai" ? copy.wizard.nilaiTitle[form.jalur] : copy.wizard.titles[step];
  const showingResult = show && step === "hasil" && result !== null;

  const chip = cn(
    "inline-flex min-h-11 max-w-full cursor-pointer items-center rounded-full border-2 border-line-strong bg-surface px-4 text-left text-sm font-bold hover:bg-accent-soft",
    focusRing
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar activeRoute="kalkulator" />

      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        className={cn(
          "mx-auto w-full flex-1 px-4 py-5 focus:outline-none sm:px-6 sm:py-8 lg:px-8",
          showingResult ? "max-w-6xl" : "max-w-xl"
        )}
      >
        {!show ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <div className="space-y-5">
            {step !== "jalur" && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Tabs
                  options={JALUR_TABS}
                  value={form.jalur}
                  onChange={handleJalur}
                  ariaLabel={copy.form.jalurLabel}
                  className="w-48"
                />
                <button
                  type="button"
                  onClick={handleReset}
                  className={cn("min-h-11 cursor-pointer px-2 text-sm font-bold text-brand underline underline-offset-4", focusRing)}
                >
                  {copy.form.reset}
                </button>
              </div>
            )}

            {step !== "jalur" && step !== "hasil" && (
              <ol aria-label={copy.wizard.progressLabel} className="flex gap-1.5">
                {steps.slice(1).map((s) => {
                  const index = steps.indexOf(s);
                  const done = index < position;
                  return (
                    <li key={s} className="min-w-0 flex-1">
                      <button
                        type="button"
                        disabled={!done}
                        aria-current={s === step ? "step" : undefined}
                        onClick={() => goTo(s)}
                        className={cn(
                          "min-h-11 w-full border-t-[6px] pt-1 text-left text-xs font-bold enabled:cursor-pointer",
                          done || s === step ? "border-brand" : "border-line",
                          s === step ? "text-fg" : done ? "text-brand" : "text-fg-muted",
                          focusRing
                        )}
                      >
                        {copy.wizard.stepNames[s]}
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}

            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-4xl leading-none focus:outline-none sm:text-5xl"
            >
              {title}
            </h1>

            {step !== "hasil" ? (
              <PredictionForm
                form={form}
                step={step}
                errors={errors}
                submitLabel={
                  step === "prodi" || (result && payload)
                    ? copy.wizard.seeResult
                    : copy.wizard.next
                }
                onChange={handleChange}
                onJalur={handleJalur}
                onNext={handleNext}
              />
            ) : result ? (
              <>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={chip} onClick={() => goTo("nilai")}>
                    {copy.wizard.scoreChip[result.jalur](
                      formatScore(result.entries[0].prediction.userScore)
                    )}
                  </button>
                  {result.entries.map((entry) => (
                    <button key={entry.slot} type="button" className={chip} onClick={() => goTo("prodi")}>
                      {entry.prodi.nama} · {shortPtn(entry.prodi)}
                    </button>
                  ))}
                </div>

                {/* HP: satu kolom berurutan. Desktop: hasil dan panel premium berdampingan */}
                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
                  <div className="min-w-0 space-y-5 lg:col-span-7">
                    <HasilKartu
                      jalur={result.jalur}
                      items={hasilItems}
                      animationKey={result.calcSeq}
                    />
                    <FreeInsightsCard
                      jalur={result.jalur}
                      data={freeInsights}
                      loading={freeInsightsLoading}
                      error={freeInsightsError}
                      onRetry={handleRetryInsights}
                    />
                    <TrenChart jalur={result.jalur} items={trenItems} />
                  </div>

                  <div ref={premiumRef} className="min-w-0 scroll-mt-24 lg:sticky lg:top-20 lg:col-span-5">
                    <AnimatePresence mode="wait">
                      {unlockedData ? (
                        <UnlockedAnalysis
                          key={`unlocked-${result.calcSeq}`}
                          jalur={result.jalur}
                          data={unlockedData}
                          aiLoading={aiLoading}
                          aiError={aiError}
                          onRequestAi={handleRequestAi}
                          hideAlternatives
                        />
                      ) : (
                        <PaywallPreview
                          key={`locked-${result.calcSeq}`}
                          arrangementNotice={arrangementNotice}
                          onUnlockClick={handleOpenPaywall}
                        />
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {unlockedData && (
                  <>
                    <Card as="section">
                      <PremiumTable jalur={result.jalur} items={unlockedData.premiumAlternatives} />
                    </Card>
                    <Card as="section">
                      <ChoiceSimulator
                        hasPilihan2={Boolean(result.payload.pilihan2)}
                        simulator={unlockedData.simulatorOptions}
                      />
                    </Card>
                  </>
                )}

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <div className="min-w-0 lg:col-span-7">
                    <Callout tone="warning" title={copy.disclaimer.title}>
                      <p>{copy.disclaimer.body}</p>
                      <p className="mt-2">
                        <strong>{copy.disclaimer.privacyTitle}:</strong>{" "}
                        {copy.disclaimer.privacy}
                      </p>
                      <div className="mt-3">
                        <Button variant="secondary" onClick={() => setMetodologiOpen(true)}>
                          {copy.hasil.lihatMetodologi}
                        </Button>
                      </div>
                    </Callout>
                  </div>

                  <div className="min-w-0 lg:col-span-5">
                    <Card
                      as="div"
                      variant="flat"
                      titleAs="h2"
                      title={copy.feedback.title}
                      description={copy.feedback.body}
                      className="h-full"
                    >
                      <a
                        href={APP_CONFIG.externalLinks.feedbackFormUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "inline-flex min-h-11 w-full items-center justify-center rounded-control border-2 border-line-strong bg-surface px-4 text-center text-sm font-bold text-fg hover:bg-surface-muted sm:w-auto",
                          tactileControlButton,
                          focusRing
                        )}
                      >
                        {copy.feedback.cta}
                      </a>
                    </Card>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        )}
      </main>

      <Footer />

      <MetodologiModal
        open={metodologiOpen}
        onClose={() => setMetodologiOpen(false)}
      />

      {result && (
        <PaywallModal
          open={paywallOpen && step === "hasil"}
          onClose={() => setPaywallOpen(false)}
          payload={result.payload}
          onSuccess={handleUnlockSuccess}
        />
      )}
    </div>
  );
}
