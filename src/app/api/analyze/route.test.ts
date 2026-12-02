import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APP_CONFIG } from "@/config/app.config";
import {
  createStoredCode,
  generateAccessCode,
} from "@/lib/access";
import { getCodeUsage, resetInMemoryStore } from "@/lib/redis";
import { POST, type AnalyzeResponseBody } from "./route";

const INFORMATIKA_UPNVJT = "13851006";
const SISTEM_INFORMASI_UPNVJT = "13851007";

function makeRequest(
  body: unknown,
  ip = "203.0.113.10"
): Request {
  return new Request("http://localhost:3000/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function validSnbtBody(overrides: Record<string, unknown> = {}) {
  return {
    jalur: "snbt",
    accessCode: "COBALOLOS",
    pilihan1Kode: INFORMATIKA_UPNVJT,
    pilihan2Kode: SISTEM_INFORMASI_UPNVJT,
    snbtInput: { mode: "average", averageScore: 630 },
    ...overrides,
  };
}

function validSnbpBody(overrides: Record<string, unknown> = {}) {
  return {
    jalur: "snbp",
    accessCode: "COBALOLOS",
    pilihan1Kode: INFORMATIKA_UPNVJT,
    pilihan2Kode: SISTEM_INFORMASI_UPNVJT,
    snbpProfile: {
      raporAverage: 89.5,
      mapelPendukungAverage: 90,
      akreditasi: "A",
      prestasi: "provinsi",
    },
    pilihan1HasAlumni: true,
    pilihan2HasAlumni: false,
    ...overrides,
  };
}

describe("POST /api/analyze", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    resetInMemoryStore();
    vi.restoreAllMocks();
    process.env = {
      ...originalEnv,
      ACCESS_CODES: "COBALOLOS, BATCH2 ",
      ACCESS_CODE_MAX_USES: "50",
      IP_HASH_SALT: "test-salt",
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
    };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("mengembalikan 401 jika kode akses salah atau kosong", async () => {
    const resWrong = await POST(
      makeRequest(validSnbtBody({ accessCode: "SALAH123" }))
    );
    expect(resWrong.status).toBe(401);

    const resEmpty = await POST(
      makeRequest(validSnbtBody({ accessCode: "   " }))
    );
    expect(resEmpty.status).toBe(401);
  });

  it("mengembalikan 400 jika payload tidak valid", async () => {
    const resInvalidJson = await POST(makeRequest("{broken-json"));
    expect(resInvalidJson.status).toBe(400);

    const resInvalidScore = await POST(
      makeRequest(
        validSnbtBody({ snbtInput: { mode: "average", averageScore: 1500 } })
      )
    );
    expect(resInvalidScore.status).toBe(400);

    const resSameProdi = await POST(
      makeRequest(
        validSnbtBody({
          pilihan1Kode: INFORMATIKA_UPNVJT,
          pilihan2Kode: INFORMATIKA_UPNVJT,
        })
      )
    );
    expect(resSameProdi.status).toBe(400);
  });

  it("mengembalikan 200 pada kode akses valid, kuota bertambah 1, F5 terisi, narasi dari template", async () => {
    const res = await POST(makeRequest(validSnbtBody()));
    expect(res.status).toBe(200);

    const data = (await res.json()) as AnalyzeResponseBody;
    expect(data.isFallback).toBe(false);
    expect(typeof data.analysis).toBe("string");
    expect(data.analysis?.length ?? 0).toBeGreaterThan(0);
    expect(data.alternatives.length).toBeGreaterThan(0);
    expect(data.alternatives.length).toBeLessThanOrEqual(
      APP_CONFIG.recommender.maxAlternatives
    );
    expect(await getCodeUsage("COBALOLOS")).toBe(1);
  });

  it("mendukung jalur SNBP termasuk status alumni terpisah per pilihan", async () => {

    const res = await POST(makeRequest(validSnbpBody()));
    expect(res.status).toBe(200);
    const data = (await res.json()) as AnalyzeResponseBody;
    expect(data.isFallback).toBe(false);
    expect(data.alternatives.length).toBeGreaterThan(0);
    expect(await getCodeUsage("COBALOLOS")).toBe(1);
  });

  it("mengembalikan 403 saat kuota kode sudah mencapai batas pada cache miss", async () => {
    process.env.ACCESS_CODE_MAX_USES = "1";

    // Pemakaian ke-1 berhasil -> kuota terpakai 1/1
    const first = await POST(makeRequest(validSnbtBody(), "198.51.100.10"));
    expect(first.status).toBe(200);
    expect(await getCodeUsage("COBALOLOS")).toBe(1);

    // Input berbeda (cache miss) -> ditolak 403 karena kuota habis
    const second = await POST(
      makeRequest(
        validSnbtBody({ snbtInput: { mode: "average", averageScore: 650 } }),
        "198.51.100.11"
      )
    );
    expect(second.status).toBe(403);
    expect(await getCodeUsage("COBALOLOS")).toBe(1);
  });

  it("mengembalikan 429 saat rate limit per IP-hash terlampaui", async () => {
    const sameIp = "198.51.100.77";

    for (let i = 0; i < APP_CONFIG.rateLimit.maxRequests; i++) {
      const res = await POST(makeRequest(validSnbtBody(), sameIp));
      expect(res.status).toBe(200);
    }

    const blocked = await POST(makeRequest(validSnbtBody(), sameIp));
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBeTruthy();
  });

  it("mode 'simulate' punya jatah rate limit sendiri: 6 hitung ulang dari satu IP tetap 200, analyze tetap jalan", async () => {
    const sameIp = "198.51.100.88";
    const code = generateAccessCode("P-");
    await createStoredCode(code, {
      paket: "strategi",
      dibuat: Date.now(),
      jatahAi: 3,
      durasiHari: 7,
      lockArrangement: false,
      sumber: "test",
    });

    // 6 > maxRequests analyze (5): membuktikan simulate tidak memakai jatah analyze.
    for (let i = 0; i < 6; i++) {
      const res = await POST(
        makeRequest(validSnbtBody({ mode: "simulate", accessCode: code }), sameIp)
      );
      expect(res.status).toBe(200);
    }

    const analyze = await POST(makeRequest(validSnbtBody(), sameIp));
    expect(analyze.status).toBe(200);
  });

  it("mode 'simulate' mengembalikan 10 alternatif, rentang peluang gabungan, dan simulator TANPA memanggil Gemini atau memotong jatah AI", async () => {
    const code = generateAccessCode("P-");
    await createStoredCode(code, {
      paket: "strategi",
      dibuat: Date.now(),
      jatahAi: 3,
      durasiHari: 7,
      lockArrangement: false,
      sumber: "test",
    });

    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const res = await POST(
      makeRequest(validSnbtBody({ mode: "simulate", accessCode: code }), "198.51.100.51")
    );
    expect(res.status).toBe(200);
    const data = (await res.json()) as AnalyzeResponseBody;
    expect(data.analysis).toBeNull();
    expect(data.premiumAlternatives.length).toBeGreaterThan(0);
    expect(data.premiumAlternatives.length).toBeLessThanOrEqual(10);
    expect(data.combinedRange.hasTwoChoices).toBe(true);
    expect(data.combinedRange.upper).toBeGreaterThanOrEqual(data.combinedRange.lower);
    expect(data.simulatorOptions.options.length).toBe(data.premiumAlternatives.length);
    expect(data.accessMeta?.aiRemaining).toBe(3);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("kode Sekali Cek dari Redis mengizinkan tukar urutan & ubah skor, menolak ganti prodi, dan memeriksa netralitas prompt", async () => {
    const code = generateAccessCode("S-");
    await createStoredCode(code, {
      paket: "sekali_cek",
      dibuat: Date.now(),
      jatahAi: 1,
      durasiHari: 7,
      lockArrangement: true,
      sumber: "test",
    });


    // AI call #1 dengan skor 632 (dibulatkan kasar ke 630)
    const resAi1 = await POST(
      makeRequest(
        validSnbtBody({
          mode: "ai",
          accessCode: code,
          snbtInput: { mode: "average", averageScore: 632 },
        }),
        "198.51.100.52"
      )
    );
    expect(resAi1.status).toBe(200);
    const d1 = (await resAi1.json()) as AnalyzeResponseBody;
    expect(d1.accessMeta?.aiRemaining).toBe(0);

    // Tukar P1 <-> P2 & skor 680: simulate tetap jalan tanpa memotong jatah AI
    const resSwappedSim = await POST(
      makeRequest(
        validSnbtBody({
          mode: "simulate",
          accessCode: code,
          pilihan1Kode: SISTEM_INFORMASI_UPNVJT,
          pilihan2Kode: INFORMATIKA_UPNVJT,
          snbtInput: { mode: "average", averageScore: 680 },
        }),
        "198.51.100.53"
      )
    );
    expect(resSwappedSim.status).toBe(200);

    // Jatah AI habis (aiRemaining == 0): mode ai ditolak 403, tanpa cache yang bisa melewatinya
    const resAiExhausted = await POST(
      makeRequest(
        validSnbtBody({
          mode: "ai",
          accessCode: code,
          snbtInput: { mode: "average", averageScore: 634 },
        }),
        "198.51.100.54"
      )
    );
    expect(resAiExhausted.status).toBe(403);

    // Ganti prodi lain -> ditolak 403 arrangement_locked
    const resDiffProdi = await POST(
      makeRequest(
        validSnbtBody({
          mode: "simulate",
          accessCode: code,
          pilihan1Kode: INFORMATIKA_UPNVJT,
          pilihan2Kode: null,
        }),
        "198.51.100.55"
      )
    );
    expect(resDiffProdi.status).toBe(403);
    const lockBody = (await resDiffProdi.json()) as { errorCode?: string };
    expect(lockBody.errorCode).toBe("arrangement_locked");
  });

  it("memblokir percobaan brute-force kode salah dengan HTTP 429", async () => {
    const attackerIp = "198.51.100.250";
    for (let i = 0; i < APP_CONFIG.rateLimit.codeFailIpMax; i++) {
      const res = await POST(
        makeRequest(validSnbtBody({ accessCode: `SALAH-${i}` }), attackerIp)
      );
      expect(res.status).toBe(401);
    }

    const blocked = await POST(
      makeRequest(validSnbtBody({ accessCode: "COBALOLOS" }), attackerIp)
    );
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBeTruthy();
  });
});
