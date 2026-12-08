"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import {
  APP_CONFIG,
  type Akreditasi,
  type Jalur,
  type PrestasiLevel,
} from "@/config/app.config";
import { copy } from "@/config/copy";
import { DATASET_ITEMS, getProdiByJalur, getPtnList } from "@/lib/dataset";
import { calculateSnbtUserScore } from "@/lib/prediction";
import { matchesWords, ptnSearchText } from "@/lib/prodiSearch";
import { parseNumberInRange, type FormErrors, type FormState, type Step } from "@/lib/steps";
import type { ValidatedChoicePayload } from "@/lib/validation";
import {
  Button,
  Callout,
  Input,
  Select,
  Tabs,
  cn,
  focusRing,
  type SelectOption,
  type TabOption,
} from "@/components/ui";
import { formatScore } from "@/lib/format";
import { Keypad } from "./Keypad";
import { ScoreScreen } from "./ScoreScreen";

export type PredictionFormPayload = ValidatedChoicePayload;

export interface PredictionFormProps {
  form: FormState;
  step: Exclude<Step, "hasil">;
  errors: FormErrors;
  submitLabel: string;
  onChange: (patch: Partial<FormState>) => void;
  onJalur: (jalur: Jalur) => void;
  onNext: () => void;
}

const SNBT_MODE_TABS: readonly TabOption<FormState["snbtMode"]>[] = [
  { value: "average", label: copy.form.snbt.modeAverage },
  { value: "subtests", label: copy.form.snbt.modeSubtests },
];

const AKREDITASI_OPTIONS: readonly TabOption<Akreditasi>[] = [
  { value: "A", label: copy.form.snbp.akreditasi.A },
  { value: "B", label: copy.form.snbp.akreditasi.B },
  { value: "C", label: copy.form.snbp.akreditasi.C },
];

const PRESTASI_OPTIONS: readonly SelectOption[] = [
  { value: "tidak_ada", label: copy.form.snbp.prestasi.tidak_ada },
  { value: "kabupaten", label: copy.form.snbp.prestasi.kabupaten },
  { value: "provinsi", label: copy.form.snbp.prestasi.provinsi },
  { value: "nasional", label: copy.form.snbp.prestasi.nasional },
];

const ALUMNI_OPTIONS: readonly TabOption<"ada" | "tidak">[] = [
  { value: "ada", label: copy.form.snbp.alumni.ada },
  { value: "tidak", label: copy.form.snbp.alumni.tidakAda },
];

const PTN_OF_PRODI = new Map(DATASET_ITEMS.map((p) => [p.kode_prodi, String(p.id_ptn)]));
const matchPtn = (option: SelectOption, query: string) =>
  matchesWords(ptnSearchText(Number(option.value), option.label), query);
const matchProdi = (option: SelectOption, query: string) => matchesWords(option.label, query);

function ProdiPicker({
  jalur,
  slot,
  value,
  error,
  onChange,
}: {
  jalur: Jalur;
  slot: 1 | 2;
  value: string;
  error?: string;
  onChange: (kodeProdi: string) => void;
}) {
  const [picked, setPicked] = useState("");
  // Prodi yang sudah terisi menentukan kampusnya, jadi muat ulang langkah tetap utuh
  const ptn = PTN_OF_PRODI.get(value) ?? picked;
  const ptnOptions = useMemo(
    () => getPtnList(jalur).map((p) => ({ value: String(p.id_ptn), label: p.nama_ptn })),
    [jalur]
  );
  const prodiOptions = useMemo(
    () =>
      ptn
        ? getProdiByJalur(jalur, Number(ptn)).map((p) => ({
            value: p.kode_prodi,
            label: `${p.nama} (${p.jenjang})`,
            description: p.rumpun,
          }))
        : [],
    [jalur, ptn]
  );
  const title = copy.form[`pilihan${slot}`];

  return (
    <>
      <Select
        label={`${copy.wizard.kampusLabel(title)} (${slot === 1 ? copy.common.required : copy.common.optional})`}
        options={ptnOptions}
        value={ptn}
        onChange={(next) => {
          setPicked(next);
          if (next !== ptn) onChange("");
        }}
        matches={matchPtn}
        placeholder={copy.wizard.kampusPlaceholder}
        searchPlaceholder={copy.wizard.kampusSearch}
        required={slot === 1}
        clearable={slot === 2}
      />
      <Select
        label={copy.wizard.prodiLabel(title)}
        options={prodiOptions}
        value={value}
        onChange={onChange}
        matches={matchProdi}
        placeholder={ptn ? copy.wizard.prodiPlaceholder : copy.wizard.prodiNeedKampus}
        searchPlaceholder={copy.wizard.prodiSearch}
        error={error}
        disabled={!ptn}
        required={slot === 1}
      />
    </>
  );
}

// Ruang di kanan agar tombol chat mengambang tidak menutupi tombol lanjut di HP
const NEXT_WIDTH = "w-[calc(100%-3.75rem)] sm:w-full";

const CHOICE =
  "min-h-11 cursor-pointer rounded-control border-2 px-3 py-2 text-left font-bold";

const SECTION = "space-y-4 rounded-card border-2 border-line bg-surface p-4 sm:p-5";

export function PredictionForm({
  form,
  step,
  errors,
  submitLabel,
  onChange,
  onJalur,
  onNext,
}: PredictionFormProps) {
  const eligibilityId = useId();

  const subtestAverage = useMemo(() => {
    const { min, max } = APP_CONFIG.inputBounds.snbt;
    const nums = form.snbtSubtests.map((raw) => parseNumberInRange(raw, min, max).value);
    if (nums.some((n) => n === null)) return null;
    return calculateSnbtUserScore({ mode: "subtests", subtests: nums as number[] });
  }, [form.snbtSubtests]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onNext();
  }

  if (step === "jalur") {
    return (
      <div className="grid gap-3">
        {(["snbt", "snbp"] as const).map((jalur) => (
          <button
            key={jalur}
            type="button"
            onClick={() => onJalur(jalur)}
            className={cn(
              "min-h-24 cursor-pointer rounded-card border-2 border-line-strong bg-surface p-5 text-left hover:bg-accent-soft",
              focusRing
            )}
          >
            <span className="block font-led text-4xl font-black text-link">
              {copy.form.jalur[jalur]}
            </span>
            <span className="block font-bold">{copy.wizard.jalurDescription[jalur]}</span>
          </button>
        ))}
      </div>
    );
  }

  const next = (
    <Button type="submit" size="lg" className={NEXT_WIDTH}>
      {submitLabel}
    </Button>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-4">
      {step === "syarat" && (
        <div
          data-invalid={errors.eligibility ? "true" : undefined}
          className={SECTION}
        >
          <p id={eligibilityId} className="text-lg leading-snug font-bold">
            {copy.form.snbp.eligibility.question}
          </p>
          <div role="group" aria-labelledby={eligibilityId} className="grid gap-2 sm:grid-cols-2">
            {(["yes", "no"] as const).map((answer) => (
              <button
                key={answer}
                type="button"
                aria-pressed={form.eligibility === answer}
                onClick={() => onChange({ eligibility: answer })}
                className={cn(
                  CHOICE,
                  focusRing,
                  form.eligibility === answer
                    ? "border-brand-hover bg-brand text-brand-fg"
                    : "border-line-strong bg-surface hover:bg-surface-muted"
                )}
              >
                {copy.form.snbp.eligibility[answer]}
              </button>
            ))}
          </div>
          {errors.eligibility && (
            <p role="alert" className="text-sm font-bold text-danger">
              {errors.eligibility}
            </p>
          )}
          {form.eligibility === "no" && (
            <Callout tone="warning" title={copy.form.snbp.eligibility.warningTitle}>
              <p>{copy.form.snbp.eligibility.warningBody}</p>
              <a
                href={copy.form.snbp.eligibility.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn("mt-2 inline-flex min-h-11 items-center font-bold underline", focusRing)}
              >
                {copy.form.snbp.eligibility.officialLinkLabel}
              </a>
            </Callout>
          )}

          <div className="space-y-2 border-t-2 border-line-soft pt-3">
            <p className="font-bold">{copy.form.snbp.eligibility.tkaReminderTitle}</p>
            <label className="flex min-h-11 cursor-pointer items-start gap-2.5 py-1 text-sm leading-relaxed">
              <input
                type="checkbox"
                checked={form.tkaConfirmed}
                onChange={(e) => onChange({ tkaConfirmed: e.target.checked })}
                className={cn("mt-0.5 size-5 shrink-0", focusRing)}
              />
              <span>{copy.form.snbp.eligibility.tkaCheckboxLabel}</span>
            </label>
            <p className="text-sm text-fg-muted">{copy.form.snbp.eligibility.juknis2027Note}</p>
          </div>
        </div>
      )}

      {step === "nilai" && form.jalur === "snbt" && (
        <>
          <Tabs
            options={SNBT_MODE_TABS}
            value={form.snbtMode}
            onChange={(snbtMode) => onChange({ snbtMode })}
            ariaLabel={copy.form.snbt.sectionTitle}
          />

          {form.snbtMode === "average" ? (
            <div className="space-y-3 rounded-[28px] bg-device p-4 shadow-cta">
              <ScoreScreen
                label={copy.wizard.averageLabel(
                  APP_CONFIG.inputBounds.snbt.min,
                  APP_CONFIG.inputBounds.snbt.max
                )}
                value={form.snbtAverage}
                onChange={(snbtAverage) => onChange({ snbtAverage })}
                error={errors.snbtAverage}
              />
              <Keypad value={form.snbtAverage} onChange={(snbtAverage) => onChange({ snbtAverage })} />
            </div>
          ) : (
            <div className={SECTION}>
              <div className="grid gap-3 sm:grid-cols-2">
                {copy.form.snbt.subtests.map((label, idx) => (
                  <Input
                    key={label}
                    label={label}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={form.snbtSubtests[idx]}
                    onChange={(e) =>
                      onChange({
                        snbtSubtests: form.snbtSubtests.map((v, i) =>
                          i === idx ? e.target.value.slice(0, 7) : v
                        ),
                      })
                    }
                    error={errors.snbtSubtests?.[idx]}
                    className="tabular-nums"
                    containerClassName="justify-between"
                    required
                  />
                ))}
              </div>
              {subtestAverage !== null && (
                <p role="status" className="rounded-control bg-accent-soft px-3.5 py-2.5 font-bold tabular-nums">
                  {copy.form.snbt.averagePreview(formatScore(subtestAverage))}
                </p>
              )}
            </div>
          )}
        </>
      )}

      {step === "nilai" && form.jalur === "snbp" && (
        <div className={SECTION}>
          {(["rapor", "mapel"] as const).map((field) => (
            <Input
              key={field}
              label={copy.form.snbp[`${field}Label`]}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={form[field]}
              onChange={(e) => onChange({ [field]: e.target.value.slice(0, 7) })}
              helperText={copy.form.snbp[`${field}Helper`]}
              error={errors[field]}
              className="tabular-nums"
              required
            />
          ))}
        </div>
      )}

      {step === "prestasi" && (
        <div className={SECTION}>
          <div className="space-y-1.5">
            <p className="font-bold">{copy.form.snbp.akreditasiLabel}</p>
            <Tabs
              options={AKREDITASI_OPTIONS}
              value={form.akreditasi}
              onChange={(akreditasi) => onChange({ akreditasi })}
              ariaLabel={copy.form.snbp.akreditasiLabel}
            />
          </div>
          <Select
            label={copy.form.snbp.prestasiLabel}
            options={PRESTASI_OPTIONS}
            value={form.prestasi}
            onChange={(val) => onChange({ prestasi: val as PrestasiLevel })}
          />
        </div>
      )}

      {step === "prodi" &&
        ([1, 2] as const).map((slot) => {
          const prodiKey = `prodi${slot}` as const;
          const alumniKey = `alumni${slot}` as const;
          const title = copy.form[`pilihan${slot}`];
          return (
            <div key={slot} className={SECTION} data-invalid={errors[prodiKey] ? "true" : undefined}>
              <ProdiPicker
                key={form.jalur}
                jalur={form.jalur}
                slot={slot}
                value={form[prodiKey]}
                error={errors[prodiKey]}
                onChange={(val) => onChange({ [prodiKey]: val })}
              />
              {form.jalur === "snbp" && (slot === 1 || form.prodi2) && (
                <div className="space-y-1.5">
                  <p className="font-bold">{copy.form.snbp.alumniLabel(title)}</p>
                  <p className="text-sm text-fg-muted">{copy.form.snbp.alumniHelper}</p>
                  <Tabs
                    options={ALUMNI_OPTIONS}
                    value={form[alumniKey]}
                    onChange={(val) => onChange({ [alumniKey]: val })}
                    ariaLabel={copy.form.snbp.alumniLabel(title)}
                  />
                </div>
              )}
            </div>
          );
        })}

      {next}
    </form>
  );
}
