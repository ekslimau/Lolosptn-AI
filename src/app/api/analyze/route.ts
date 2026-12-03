/**
 * POST /api/analyze — Server-side Paywall, F5/F8 Recommender, F9 Simulator, & narasi AI (template fallback.ts).
 *
 * Mendukung dua mode:
 * - `mode: "simulate"` -> Verifikasi kode akses (Redis atomik / legacy), hitung F2, F5, F8 (10 prodi +
 *   target 60/75/90% + tren), dan F9 (simulator rentang), TANPA memotong jatah AI.
 * - `mode: "ai"` (default) -> Selain data deterministik di atas, pesan jatah AI secara atomik lalu
 *   isi narasi dari template fallback.ts.
 */

import { NextResponse } from "next/server";
import {
  APP_CONFIG,
} from "@/config/app.config";
import {
  generateFallbackAnalysis,
  type ChoicePredictionSummary,
} from "@/lib/fallback";
import {
  buildArrangementKey,
  checkFailedCodeRateLimit,
  recordFailedCodeAttempt,
  isArrangementPaid,
  reserveAiCredit,
  toAccessSummaryClient,
  verifyAndActivateAccessCode,
  type AccessSummaryClient,
} from "@/lib/access";
import {
  buildSimulatorOptions,
  calculateCombinedChanceRange,
  predictSnbp,
  predictSnbt,
  recommendAlternatives,
  recommendPremiumAlternatives,
  toSnbpTarget,
  toSnbtTarget,
  type AlternativeRecommendation,
  type CombinedChanceRange,
  type PremiumAlternativeRecommendation,
  type SimulatorSummary,
} from "@/lib/prediction";
import {
  checkRateLimit,
  extractClientIp,
  hashIp,
} from "@/lib/redis";
import {
  isRecord,
  validateChoicePayload,
  type ValidatedChoicePayload,
} from "@/lib/validation";

// ---------------------------------------------------------------------------
// Tipe Validated Request & Response
// ---------------------------------------------------------------------------

export type AnalyzeMode = "simulate" | "ai";

type ValidatedAnalyzePayload = ValidatedChoicePayload & { mode: AnalyzeMode };

export interface AnalyzeResponseBody {
  alternatives: AlternativeRecommendation[];
  premiumAlternatives: PremiumAlternativeRecommendation[];
  combinedRange: CombinedChanceRange;
  simulatorOptions: SimulatorSummary;
  analysis: string | null;
  accessMeta?: AccessSummaryClient;
}

// ---------------------------------------------------------------------------
// Helpers Validasi
// ---------------------------------------------------------------------------

function validatePayload(
  body: Record<string, unknown>
):
  | { ok: true; data: ValidatedAnalyzePayload }
  | { ok: false; error: string } {
  let mode: AnalyzeMode = "ai";
  if (body.mode !== undefined) {
    if (body.mode !== "simulate" && body.mode !== "ai") {
      return { ok: false, error: "Field 'mode' harus 'simulate' atau 'ai'." };
    }
    mode = body.mode;
  }

  const v = validateChoicePayload(body);
  return v.ok ? { ok: true, data: { mode, ...v.data } } : v;
}

// ---------------------------------------------------------------------------
// POST /api/analyze
// ---------------------------------------------------------------------------

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body request harus berupa JSON yang valid." },
      { status: 400 }
    );
  }

  if (!isRecord(rawBody)) {
    return NextResponse.json(
      { error: "Body request harus berupa objek JSON." },
      { status: 400 }
    );
  }

  const ipHash = hashIp(extractClientIp(request));

  // (a) Rate limit percobaan kode gagal (anti brute-force)
  const failLimit = await checkFailedCodeRateLimit(ipHash);
  if (!failLimit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan kode gagal. Coba lagi nanti." },
      {
        status: 429,
        headers: { "Retry-After": String(failLimit.resetInSeconds) },
      }
    );
  }

  if (
    typeof rawBody.accessCode !== "string" ||
    !rawBody.accessCode.trim()
  ) {
    await recordFailedCodeAttempt(ipHash);
    return NextResponse.json(
      { error: "Kode akses tidak valid.", errorCode: "invalid_code" },
      { status: 401 }
    );
  }

  // (b) Validasi payload input (400 jika tidak valid)
  const validated = validatePayload(rawBody);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }
  const payload = validated.data;

  // (c) Rate limit sebelum cek kode, agar tebakan serentak ikut dibatasi. Simulate punya scope dan batas sendiri karena tidak memotong jatah AI.
  const isSimulate = payload.mode === "simulate";
  const rateLimit = await checkRateLimit(ipHash, {
    scope: isSimulate ? "simulate" : "analyze",
    maxRequests: isSimulate
      ? APP_CONFIG.rateLimit.simulateMaxRequests
      : APP_CONFIG.rateLimit.maxRequests,
    windowSeconds: APP_CONFIG.rateLimit.windowSeconds,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Silakan coba lagi nanti." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.resetInSeconds) },
      }
    );
  }

  // (d) Verifikasi & aktivasi atomik kode akses (Redis / legacy env)
  const arrangementKey = buildArrangementKey(
    payload.jalur,
    payload.pilihan1.kode_prodi,
    payload.pilihan2?.kode_prodi ?? null
  );
  const verified = await verifyAndActivateAccessCode({
    rawCode: rawBody.accessCode,
    arrangementKey,
  });

  if (!verified.ok) {
    if (verified.reason === "invalid") {
      await recordFailedCodeAttempt(ipHash);
      return NextResponse.json(
        { error: "Kode akses tidak valid.", errorCode: "invalid_code" },
        { status: 401 }
      );
    }
    if (verified.reason === "expired") {
      return NextResponse.json(
        {
          error: "Masa berlaku kode akses sudah berakhir.",
          errorCode: "expired",
        },
        { status: 403 }
      );
    }
    return NextResponse.json(
      {
        error:
          "Kode Sekali Cek terkunci pada susunan pilihan pertamamu. Mengubah skor diperbolehkan, tetapi mengganti prodi atau jalur membutuhkan kode baru.",
        errorCode: "arrangement_locked",
      },
      { status: 403 }
    );
  }

  // (e) Hitung F2, F5 (3 gratis), F8 (10 premium + target + tren), & F9 (simulator rentang)
  let pilihan1Summary: ChoicePredictionSummary;
  let pilihan2Summary: ChoicePredictionSummary | null = null;
  let alternatives: AlternativeRecommendation[];
  let premiumAlternatives: PremiumAlternativeRecommendation[];

  if (payload.jalur === "snbt") {
    const target1 = toSnbtTarget(payload.pilihan1)!;
    pilihan1Summary = {
      prodi: payload.pilihan1,
      prediction: predictSnbt(payload.snbtInput, target1),
    };

    if (payload.pilihan2) {
      const target2 = toSnbtTarget(payload.pilihan2)!;
      pilihan2Summary = {
        prodi: payload.pilihan2,
        prediction: predictSnbt(payload.snbtInput, target2),
      };
    }

    alternatives = recommendAlternatives({
      jalur: "snbt",
      userInput: payload.snbtInput,
      pilihan1Kode: payload.pilihan1.kode_prodi,
      pilihan2Kode: payload.pilihan2?.kode_prodi ?? null,
    });

    premiumAlternatives = recommendPremiumAlternatives({
      jalur: "snbt",
      userInput: payload.snbtInput,
      pilihan1Kode: payload.pilihan1.kode_prodi,
      pilihan2Kode: payload.pilihan2?.kode_prodi ?? null,
    });
  } else {
    const target1 = toSnbpTarget(payload.pilihan1)!;
    pilihan1Summary = {
      prodi: payload.pilihan1,
      prediction: predictSnbp(
        { ...payload.snbpProfile, hasAlumni: payload.pilihan1HasAlumni },
        target1
      ),
    };

    if (payload.pilihan2) {
      const target2 = toSnbpTarget(payload.pilihan2)!;
      pilihan2Summary = {
        prodi: payload.pilihan2,
        prediction: predictSnbp(
          { ...payload.snbpProfile, hasAlumni: payload.pilihan2HasAlumni },
          target2
        ),
      };
    }

    alternatives = recommendAlternatives({
      jalur: "snbp",
      userInput: {
        ...payload.snbpProfile,
        hasAlumni: payload.pilihan1HasAlumni,
      },
      pilihan1Kode: payload.pilihan1.kode_prodi,
      pilihan2Kode: payload.pilihan2?.kode_prodi ?? null,
    });

    premiumAlternatives = recommendPremiumAlternatives({
      jalur: "snbp",
      userInput: payload.snbpProfile,
      pilihan1HasAlumni: payload.pilihan1HasAlumni,
      pilihan2HasAlumni: payload.pilihan2HasAlumni,
      pilihan1Kode: payload.pilihan1.kode_prodi,
      pilihan2Kode: payload.pilihan2?.kode_prodi ?? null,
    });
  }

  const combinedRange = calculateCombinedChanceRange(
    pilihan1Summary.prediction.probability,
    pilihan2Summary?.prediction.probability ?? null
  );
  const simulatorOptions = buildSimulatorOptions(
    pilihan1Summary.prediction,
    pilihan2Summary?.prediction ?? null,
    premiumAlternatives
  );

  // (f) Mode `simulate`: tanpa memotong jatah AI
  if (payload.mode === "simulate") {
    const responseBody: AnalyzeResponseBody = {
      alternatives,
      premiumAlternatives,
      combinedRange,
      simulatorOptions,
      analysis: null,
      accessMeta: {
        ...toAccessSummaryClient(verified),
        arrangementPaid: await isArrangementPaid(verified, arrangementKey),
      },
    };
    return NextResponse.json(responseBody, { status: 200 });
  }

  // (g) Mode `ai`: jatah AI dipesan atomik, narasi dari template fallback.ts (tanpa LLM eksternal)
  const reservation = await reserveAiCredit(verified, arrangementKey);
  if (!reservation.allowed) {
    return NextResponse.json(
      {
        error: "Kode akses sudah mencapai batas pemakaian.",
        errorCode: "quota_exhausted",
      },
      { status: 403 }
    );
  }

  const analysis = generateFallbackAnalysis({
    jalur: payload.jalur,
    pilihan1: pilihan1Summary,
    pilihan2: pilihan2Summary,
    alternatives,
  });

  const responseBody: AnalyzeResponseBody = {
    alternatives,
    premiumAlternatives,
    combinedRange,
    simulatorOptions,
    analysis,
    accessMeta: {
      ...toAccessSummaryClient(verified, reservation.aiUsed),
      arrangementPaid: true,
    },
  };
  return NextResponse.json(responseBody, { status: 200 });
}
