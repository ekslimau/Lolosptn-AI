// Isian kalkulator bertahap: bentuk data, validasi per langkah, dan penyimpanan.
// Semua fungsi murni. Kode akses TIDAK pernah menjadi bagian dari data ini.
import {
  APP_CONFIG,
  type Akreditasi,
  type Jalur,
  type PrestasiLevel,
} from "@/config/app.config";
import { copy } from "@/config/copy";
import { findProdiByKode, type ProdiIndexItem } from "@/lib/dataset";
import type { ValidatedChoicePayload } from "@/lib/validation";

export type Step = "jalur" | "syarat" | "nilai" | "prestasi" | "prodi" | "hasil";

export interface FormState {
  jalur: Jalur;
  eligibility: "" | "yes" | "no";
  tkaConfirmed: boolean;
  snbtMode: "average" | "subtests";
  snbtAverage: string;
  snbtSubtests: string[];
  rapor: string;
  mapel: string;
  akreditasi: Akreditasi;
  prestasi: PrestasiLevel;
  prodi1: string;
  prodi2: string;
  alumni1: "ada" | "tidak";
  alumni2: "ada" | "tidak";
}

export interface FormErrors {
  prodi1?: string;
  prodi2?: string;
  snbtAverage?: string;
  snbtSubtests?: Record<number, string>;
  eligibility?: string;
  rapor?: string;
  mapel?: string;
}

export const INITIAL_FORM: FormState = {
  jalur: "snbt",
  eligibility: "",
  tkaConfirmed: false,
  snbtMode: "average",
  snbtAverage: "",
  snbtSubtests: Array.from({ length: APP_CONFIG.inputBounds.snbt.subtestCount }, () => ""),
  rapor: "",
  mapel: "",
  akreditasi: "A",
  prestasi: "tidak_ada",
  prodi1: "",
  prodi2: "",
  alumni1: "tidak",
  alumni2: "tidak",
};

export function stepsFor(jalur: Jalur): readonly Step[] {
  return jalur === "snbt"
    ? ["jalur", "nilai", "prodi", "hasil"]
    : ["jalur", "syarat", "nilai", "prestasi", "prodi", "hasil"];
}

export function parseNumberInRange(
  raw: string,
  min: number,
  max: number
): { value: number | null; error?: string } {
  const trimmed = raw.trim().replace(",", ".");
  if (!trimmed) {
    return { value: null, error: copy.form.validation.required };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { value: null, error: copy.form.validation.notNumber };
  }
  if (parsed < min || parsed > max) {
    return { value: null, error: copy.form.validation.range(min, max) };
  }
  return { value: parsed };
}

export type KeypadKey = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "hapus" | "bersih";

/** Ketikan keypad: angka yang melewati skala memulai skor baru. */
export function pressKey(value: string, key: KeypadKey): string {
  if (key === "bersih") return "";
  if (key === "hapus") return value.slice(0, -1);
  const next = value + key;
  return Number(next.replace(",", ".")) > APP_CONFIG.inputBounds.snbt.max ? key : next;
}

/** Tombol -5 / +5, tetap di dalam skala. Isian yang bukan skor sah dibiarkan. */
export function bumpScore(value: string, delta: number): string {
  const { min, max } = APP_CONFIG.inputBounds.snbt;
  const current = parseNumberInRange(value, min, max).value;
  if (current === null) return value;
  return String(Math.round(Math.max(min, Math.min(max, current + delta)) * 100) / 100);
}

function availableProdi(kode: string, jalur: Jalur): ProdiIndexItem | null {
  const item = kode ? findProdiByKode(kode) : undefined;
  return item && item[jalur].tersedia ? item : null;
}

/** Objek kosong berarti langkah ini boleh dilewati. */
export function validateStep(step: Step, form: FormState): FormErrors {
  const errors: FormErrors = {};

  if (step === "syarat" && !form.eligibility) {
    errors.eligibility = copy.form.validation.eligibilityRequired;
  }

  if (step === "nilai" && form.jalur === "snbp") {
    const { min, max } = APP_CONFIG.inputBounds.snbp;
    const rapor = parseNumberInRange(form.rapor, min, max).error;
    const mapel = parseNumberInRange(form.mapel, min, max).error;
    if (rapor) errors.rapor = rapor;
    if (mapel) errors.mapel = mapel;
  }

  if (step === "nilai" && form.jalur === "snbt") {
    const { min, max } = APP_CONFIG.inputBounds.snbt;
    if (form.snbtMode === "average") {
      const error = parseNumberInRange(form.snbtAverage, min, max).error;
      if (error) errors.snbtAverage = error;
    } else {
      const bad: Record<number, string> = {};
      form.snbtSubtests.forEach((raw, i) => {
        const error = parseNumberInRange(raw, min, max).error;
        if (error) bad[i] = error;
      });
      if (Object.keys(bad).length > 0) errors.snbtSubtests = bad;
    }
  }

  if (step === "prodi") {
    if (!availableProdi(form.prodi1, form.jalur)) {
      errors.prodi1 = copy.form.validation.selectProdi;
    }
    if (form.prodi2) {
      if (!availableProdi(form.prodi2, form.jalur)) {
        errors.prodi2 = copy.form.validation.selectProdi;
      } else if (form.prodi2 === form.prodi1) {
        errors.prodi2 = copy.form.validation.sameProdi;
      }
    }
  }

  return errors;
}

const isValid = (step: Step, form: FormState) =>
  Object.keys(validateStep(step, form)).length === 0;

/** Langkah yang diminta, atau langkah belum lengkap pertama sebelum itu. */
export function clampStep(requested: Step, form: FormState): Step {
  const steps = stepsFor(form.jalur);
  for (const step of steps) {
    if (step === requested) return step;
    if (!isValid(step, form)) return step;
  }
  // Langkah dari jalur lain (mis. "syarat" saat SNBT): ke langkah pertama setelah jalur
  return steps[1];
}

export function buildPayload(form: FormState): ValidatedChoicePayload | null {
  if (stepsFor(form.jalur).some((step) => step !== "hasil" && !isValid(step, form))) {
    return null;
  }
  const pilihan1 = availableProdi(form.prodi1, form.jalur);
  if (!pilihan1) return null;
  const pilihan2 = availableProdi(form.prodi2, form.jalur);
  const num = (raw: string) => Number(raw.trim().replace(",", "."));

  if (form.jalur === "snbt") {
    return {
      jalur: "snbt",
      pilihan1,
      pilihan2,
      snbtInput:
        form.snbtMode === "average"
          ? { mode: "average", averageScore: num(form.snbtAverage) }
          : { mode: "subtests", subtests: form.snbtSubtests.map(num) },
    };
  }

  return {
    jalur: "snbp",
    pilihan1,
    pilihan2,
    snbpProfile: {
      raporAverage: num(form.rapor),
      mapelPendukungAverage: num(form.mapel),
      akreditasi: form.akreditasi,
      prestasi: form.prestasi,
    },
    pilihan1HasAlumni: form.alumni1 === "ada",
    pilihan2HasAlumni: pilihan2 !== null && form.alumni2 === "ada",
  };
}

/** Sama persis berarti hasil tersimpan masih berlaku dan server tidak perlu dipanggil lagi. */
export function payloadKey(payload: ValidatedChoicePayload): string {
  return JSON.stringify({
    ...payload,
    pilihan1: payload.pilihan1.kode_prodi,
    pilihan2: payload.pilihan2?.kode_prodi ?? null,
  });
}

/** Ganti jalur; prodi yang tidak dibuka di jalur baru dilepas. */
export function withJalur(form: FormState, jalur: Jalur): FormState {
  return {
    ...form,
    jalur,
    prodi1: availableProdi(form.prodi1, jalur) ? form.prodi1 : "",
    prodi2: availableProdi(form.prodi2, jalur) ? form.prodi2 : "",
  };
}

/**
 * Parameter masuk dari beranda (`?jalur=` dan `?skor=`). Hanya kolom terkait yang berubah.
 * null berarti alamat tidak membawa apa-apa.
 */
export function applyEntry(
  form: FormState,
  jalurParam: string | null,
  skorParam: string | null
): { form: FormState; step: Step } | null {
  const jalur =
    jalurParam === "snbt" || jalurParam === "snbp"
      ? jalurParam
      : skorParam !== null
        ? "snbt"
        : null;
  if (!jalur) return null;

  const next = withJalur(form, jalur);
  if (jalur === "snbp") return { form: next, step: "syarat" };

  const { min, max } = APP_CONFIG.inputBounds.snbt;
  const skor = parseNumberInRange(skorParam ?? "", min, max).value;
  if (skor === null) return { form: next, step: "nilai" };
  return {
    form: { ...next, snbtMode: "average", snbtAverage: String(skor) },
    step: "prodi",
  };
}

/** Isian dari sessionStorage. Nilai yang tidak dikenal diganti nilai awal. */
export function restoreForm(raw: string | null): FormState | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const d = data as Record<string, unknown>;

  const text = (key: keyof FormState) => {
    const v = d[key];
    return typeof v === "string" && v.length <= 20 ? v : "";
  };
  const oneOf = <T extends string>(key: keyof FormState, allowed: readonly T[], fallback: T) =>
    allowed.find((a) => a === d[key]) ?? fallback;
  const subtests = d.snbtSubtests;

  const form: FormState = {
    jalur: oneOf("jalur", ["snbt", "snbp"], "snbt"),
    eligibility: oneOf("eligibility", ["", "yes", "no"], ""),
    tkaConfirmed: d.tkaConfirmed === true,
    snbtMode: oneOf("snbtMode", ["average", "subtests"], "average"),
    snbtAverage: text("snbtAverage"),
    snbtSubtests: INITIAL_FORM.snbtSubtests.map((_, i) => {
      const v: unknown = Array.isArray(subtests) ? subtests[i] : "";
      return typeof v === "string" && v.length <= 20 ? v : "";
    }),
    rapor: text("rapor"),
    mapel: text("mapel"),
    akreditasi: oneOf("akreditasi", ["A", "B", "C"], "A"),
    prestasi: oneOf("prestasi", ["nasional", "provinsi", "kabupaten", "tidak_ada"], "tidak_ada"),
    prodi1: text("prodi1"),
    prodi2: text("prodi2"),
    alumni1: oneOf("alumni1", ["ada", "tidak"], "tidak"),
    alumni2: oneOf("alumni2", ["ada", "tidak"], "tidak"),
  };
  return withJalur(form, form.jalur);
}
