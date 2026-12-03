import { describe, expect, it } from "vitest";
import { generateFallbackAnalysis } from "@/lib/fallback";
import type { ProdiIndexItem } from "@/lib/dataset";
import type { PredictionResult } from "@/lib/prediction";

const prodi = {
  nama: "Teknik Informatika",
  jenjang: "S1",
  nama_ptn: "Universitas X",
  rumpun: "Teknik",
  snbt: { tersedia: true, acuan_dibatasi: null },
} as unknown as ProdiIndexItem;

function pred(probability: number, status: PredictionResult["status"]): PredictionResult {
  return {
    userScore: 600,
    referenceScore: 620,
    probability,
    pLow: probability - 5,
    pHigh: probability + 5,
    status,
  } as unknown as PredictionResult;
}

describe("generateFallbackAnalysis: saran urutan pilihan", () => {
  it("jika Pilihan 2 lebih kecil peluangnya, jangan bilang Pilihan 2 lebih kompetitif", () => {
    const text = generateFallbackAnalysis({
      jalur: "snbt",
      pilihan1: { prodi, prediction: pred(60, "target") },
      pilihan2: { prodi, prediction: pred(30, "reach") },
      alternatives: [],
    });
    expect(text).not.toContain("lebih kompetitif");
    expect(text).toContain("punya peluang lebih kecil dibanding Pilihan 1");
  });

  it("jika Pilihan 2 lebih besar peluangnya, sebut susunan berjenjang", () => {
    const text = generateFallbackAnalysis({
      jalur: "snbt",
      pilihan1: { prodi, prediction: pred(30, "reach") },
      pilihan2: { prodi, prediction: pred(60, "target") },
      alternatives: [],
    });
    expect(text).toContain("berjenjang");
  });
});
