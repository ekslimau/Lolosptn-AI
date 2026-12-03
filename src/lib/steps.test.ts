import { describe, expect, it } from "vitest";
import {
  INITIAL_FORM,
  applyEntry,
  buildPayload,
  bumpScore,
  clampStep,
  payloadKey,
  pressKey,
  restoreForm,
  validateStep,
  type FormState,
} from "./steps";

const SNBT: FormState = { ...INITIAL_FORM, snbtAverage: "618", prodi1: "13851006" };

describe("validasi per langkah", () => {
  it("skor di luar rentang ditolak, tidak diubah diam-diam", () => {
    for (const bad of ["", "abc", "199", "1001"]) {
      expect(validateStep("nilai", { ...SNBT, snbtAverage: bad }).snbtAverage).toBeTruthy();
    }
    expect(validateStep("nilai", { ...SNBT, snbtAverage: "618,5" })).toEqual({});
  });

  it("pilihan 2 tidak boleh sama dengan pilihan 1", () => {
    expect(validateStep("prodi", { ...SNBT, prodi2: "13851006" }).prodi2).toBeTruthy();
    expect(validateStep("prodi", { ...SNBT, prodi2: "13821020" })).toEqual({});
  });

  it("tidak bisa meloncati langkah yang belum lengkap", () => {
    expect(clampStep("hasil", INITIAL_FORM)).toBe("nilai");
    expect(clampStep("prodi", SNBT)).toBe("prodi");
    expect(clampStep("hasil", { ...SNBT, jalur: "snbp" })).toBe("syarat");
    expect(clampStep("syarat", SNBT)).toBe("nilai");
  });
});

describe("payload", () => {
  it("lengkap menjadi payload, belum lengkap menjadi null", () => {
    expect(buildPayload(INITIAL_FORM)).toBeNull();
    const payload = buildPayload(SNBT);
    expect(payload?.pilihan1.kode_prodi).toBe("13851006");
    expect(payload).toMatchObject({ snbtInput: { mode: "average", averageScore: 618 } });
  });

  it("kunci hanya berubah bila isian yang dipakai berubah", () => {
    const key = (form: FormState) => payloadKey(buildPayload(form)!);
    expect(key({ ...SNBT, rapor: "90" })).toBe(key(SNBT));
    expect(key({ ...SNBT, snbtAverage: "619" })).not.toBe(key(SNBT));
    expect(key({ ...SNBT, prodi2: "13821020" })).not.toBe(key(SNBT));
  });
});

describe("masuk dari beranda", () => {
  it("skor yang disentuh mengisi kolom skor saja dan langsung ke prodi", () => {
    const entry = applyEntry(SNBT, "snbt", "718");
    expect(entry?.step).toBe("prodi");
    expect(entry?.form).toEqual({ ...SNBT, snbtAverage: "718" });
  });

  it("tanpa skor ke langkah nilai; SNBP ke syarat; alamat kosong diabaikan", () => {
    expect(applyEntry(SNBT, "snbt", null)).toMatchObject({ step: "nilai", form: SNBT });
    expect(applyEntry(SNBT, "snbt", "5000")).toMatchObject({ step: "nilai", form: SNBT });
    expect(applyEntry(SNBT, "snbp", null)?.step).toBe("syarat");
    expect(applyEntry(SNBT, null, null)).toBeNull();
  });
});

describe("keypad", () => {
  it("mengetik, menghapus, dan memulai baru bila lewat 1000", () => {
    expect(pressKey("61", "8")).toBe("618");
    expect(pressKey("618", "7")).toBe("7");
    expect(pressKey("618", "hapus")).toBe("61");
    expect(pressKey("618", "bersih")).toBe("");
  });

  it("+5 dan -5 berhenti di batas skala", () => {
    expect(bumpScore("618", 5)).toBe("623");
    expect(bumpScore("998", 5)).toBe("1000");
    expect(bumpScore("202", -5)).toBe("200");
    expect(bumpScore("abc", 5)).toBe("abc");
  });
});

describe("sessionStorage", () => {
  it("mengembalikan isian dan membuang nilai asing", () => {
    expect(restoreForm(JSON.stringify(SNBT))).toEqual(SNBT);
    expect(restoreForm("{rusak")).toBeNull();
    const dirty = restoreForm(
      JSON.stringify({ ...SNBT, jalur: "x", prodi1: "tidak-ada", kodeAkses: "RAHASIA" })
    );
    expect(dirty?.jalur).toBe("snbt");
    expect(dirty?.prodi1).toBe("");
    expect(JSON.stringify(dirty)).not.toContain("RAHASIA");
  });
});
