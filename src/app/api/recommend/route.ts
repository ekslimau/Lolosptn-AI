/**
 * POST /api/recommend — Rekomendasi 3 Alternatif Gratis & Ringkasan Otomatis.
 *
 * Tanpa kode akses dan TANPA panggilan AI eksternal (biaya operasional Rp0).
 * Tetap dihitung di server dan dibatasi maksimal `APP_CONFIG.recommender.maxAlternatives` (3)
 * agar data alternatif premium tidak pernah dikirim ke klien.
 * Dilindungi rate limit per IP-hash (TTL <= 1 jam).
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
  predictSnbp,
  predictSnbt,
  recommendAlternatives,
  toSnbpTarget,
  toSnbtTarget,
  type AlternativeRecommendation,
} from "@/lib/prediction";
import { checkRateLimit, extractClientIp, hashIp } from "@/lib/redis";
import { isRecord, validateChoicePayload } from "@/lib/validation";

export interface RecommendResponseBody {
  alternatives: AlternativeRecommendation[];
  summary: string;
}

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

  const validated = validateChoicePayload(rawBody);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }
  const payload = validated.data;

  const ipHash = hashIp(extractClientIp(request));
  const rateLimit = await checkRateLimit(ipHash, {
    scope: "recommend",
    maxRequests: APP_CONFIG.rateLimit.recommendMaxRequests,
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

  let pilihan1Summary: ChoicePredictionSummary;
  let pilihan2Summary: ChoicePredictionSummary | null = null;
  let alternatives: AlternativeRecommendation[];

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
    }).slice(0, APP_CONFIG.recommender.maxAlternatives);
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
    }).slice(0, APP_CONFIG.recommender.maxAlternatives);
  }

  const summary = generateFallbackAnalysis({
    jalur: payload.jalur,
    pilihan1: pilihan1Summary,
    pilihan2: pilihan2Summary,
    alternatives,
  });

  const responseBody: RecommendResponseBody = {
    alternatives,
    summary,
  };

  return NextResponse.json(responseBody, { status: 200 });
}
