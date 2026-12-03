import {
  APP_CONFIG,
  type Akreditasi,
  type PrestasiLevel,
} from "@/config/app.config";
import { findProdiByKode, type ProdiIndexItem } from "@/lib/dataset";
import type { SnbpProfileInput, SnbtScoreInput } from "@/lib/prediction";

const VALID_AKREDITASI = new Set<string>(["A", "B", "C"]);
const VALID_PRESTASI = new Set<string>([
  "nasional",
  "provinsi",
  "kabupaten",
  "tidak_ada",
]);

export type ValidatedChoicePayload =
  | {
      jalur: "snbt";
      pilihan1: ProdiIndexItem;
      pilihan2: ProdiIndexItem | null;
      snbtInput: SnbtScoreInput;
    }
  | {
      jalur: "snbp";
      pilihan1: ProdiIndexItem;
      pilihan2: ProdiIndexItem | null;
      snbpProfile: Omit<SnbpProfileInput, "hasAlumni">;
      pilihan1HasAlumni: boolean;
      pilihan2HasAlumni: boolean;
    };

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isFiniteInRange(
  value: unknown,
  min: number,
  max: number
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  );
}

export function validateChoicePayload(
  body: Record<string, unknown>
):
  | { ok: true; data: ValidatedChoicePayload }
  | { ok: false; error: string } {
  const jalur = body.jalur;
  if (jalur !== "snbt" && jalur !== "snbp") {
    return { ok: false, error: "Field 'jalur' harus 'snbt' atau 'snbp'." };
  }

  const pilihan1Kode =
    typeof body.pilihan1Kode === "string" ? body.pilihan1Kode.trim() : "";
  if (!pilihan1Kode) {
    return { ok: false, error: "Field 'pilihan1Kode' wajib diisi." };
  }

  const pilihan1 = findProdiByKode(pilihan1Kode);
  if (!pilihan1 || !pilihan1[jalur].tersedia) {
    return {
      ok: false,
      error: "Pilihan 1 tidak ditemukan atau tidak tersedia pada jalur terpilih.",
    };
  }

  let pilihan2: ProdiIndexItem | null = null;
  if (
    body.pilihan2Kode !== undefined &&
    body.pilihan2Kode !== null &&
    body.pilihan2Kode !== ""
  ) {
    if (typeof body.pilihan2Kode !== "string") {
      return { ok: false, error: "Field 'pilihan2Kode' harus berupa string." };
    }
    const kode2 = body.pilihan2Kode.trim();
    if (kode2 === pilihan1Kode) {
      return {
        ok: false,
        error: "Pilihan 1 dan Pilihan 2 tidak boleh sama.",
      };
    }
    const found2 = findProdiByKode(kode2);
    if (!found2 || !found2[jalur].tersedia) {
      return {
        ok: false,
        error:
          "Pilihan 2 tidak ditemukan atau tidak tersedia pada jalur terpilih.",
      };
    }
    pilihan2 = found2;
  }

  if (jalur === "snbt") {
    const { min, max, subtestCount } = APP_CONFIG.inputBounds.snbt;
    const rawSnbt = body.snbtInput;
    if (!isRecord(rawSnbt)) {
      return {
        ok: false,
        error: "Field 'snbtInput' wajib diisi untuk jalur SNBT.",
      };
    }

    if (rawSnbt.mode === "average") {
      if (!isFiniteInRange(rawSnbt.averageScore, min, max)) {
        return {
          ok: false,
          error: `Field 'averageScore' harus angka antara ${min} dan ${max}.`,
        };
      }
      return {
        ok: true,
        data: {
          jalur: "snbt",
          pilihan1,
          pilihan2,
          snbtInput: { mode: "average", averageScore: rawSnbt.averageScore },
        },
      };
    }

    if (rawSnbt.mode === "subtests") {
      if (
        !Array.isArray(rawSnbt.subtests) ||
        rawSnbt.subtests.length !== subtestCount ||
        !rawSnbt.subtests.every((n) => isFiniteInRange(n, min, max))
      ) {
        return {
          ok: false,
          error: `Field 'subtests' harus array berisi ${subtestCount} angka antara ${min} dan ${max}.`,
        };
      }
      return {
        ok: true,
        data: {
          jalur: "snbt",
          pilihan1,
          pilihan2,
          snbtInput: {
            mode: "subtests",
            subtests: rawSnbt.subtests as number[],
          },
        },
      };
    }

    return {
      ok: false,
      error: "Field 'snbtInput.mode' harus 'average' atau 'subtests'.",
    };
  }

  // Validasi SNBP
  const { min, max } = APP_CONFIG.inputBounds.snbp;
  const rawProfile = body.snbpProfile;
  if (!isRecord(rawProfile)) {
    return {
      ok: false,
      error: "Field 'snbpProfile' wajib diisi untuk jalur SNBP.",
    };
  }

  if (!isFiniteInRange(rawProfile.raporAverage, min, max)) {
    return {
      ok: false,
      error: `Field 'raporAverage' harus angka antara ${min} dan ${max}.`,
    };
  }

  if (!isFiniteInRange(rawProfile.mapelPendukungAverage, min, max)) {
    return {
      ok: false,
      error: `Field 'mapelPendukungAverage' harus angka antara ${min} dan ${max}.`,
    };
  }

  if (
    typeof rawProfile.akreditasi !== "string" ||
    !VALID_AKREDITASI.has(rawProfile.akreditasi)
  ) {
    return { ok: false, error: "Field 'akreditasi' harus 'A', 'B', atau 'C'." };
  }

  if (
    typeof rawProfile.prestasi !== "string" ||
    !VALID_PRESTASI.has(rawProfile.prestasi)
  ) {
    return {
      ok: false,
      error:
        "Field 'prestasi' harus 'nasional', 'provinsi', 'kabupaten', atau 'tidak_ada'.",
    };
  }

  if (typeof body.pilihan1HasAlumni !== "boolean") {
    return {
      ok: false,
      error: "Field 'pilihan1HasAlumni' wajib berupa boolean.",
    };
  }

  if (
    pilihan2 !== null &&
    body.pilihan2HasAlumni !== undefined &&
    typeof body.pilihan2HasAlumni !== "boolean"
  ) {
    return {
      ok: false,
      error: "Field 'pilihan2HasAlumni' harus berupa boolean.",
    };
  }

  return {
    ok: true,
    data: {
      jalur: "snbp",
      pilihan1,
      pilihan2,
      snbpProfile: {
        raporAverage: rawProfile.raporAverage,
        mapelPendukungAverage: rawProfile.mapelPendukungAverage,
        akreditasi: rawProfile.akreditasi as Akreditasi,
        prestasi: rawProfile.prestasi as PrestasiLevel,
      },
      pilihan1HasAlumni: body.pilihan1HasAlumni,
      pilihan2HasAlumni:
        typeof body.pilihan2HasAlumni === "boolean"
          ? body.pilihan2HasAlumni
          : false,
    },
  };
}
