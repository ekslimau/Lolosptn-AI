import type { AnalyzeMode, AnalyzeResponseBody } from "@/app/api/analyze/route";
import type { PredictionFormPayload } from "@/components/features/PredictionForm";
import { APP_CONFIG } from "@/config/app.config";
import { copy } from "@/config/copy";

export type SubmitCodeOutcome =
  | {
      kind: "unlocked";
      activeCode: string;
      result: AnalyzeResponseBody;
    }
  | {
      kind: "error";
      errorCode?: string;
      message: string;
    };

export function buildAnalyzeRequestBody(
  payload: PredictionFormPayload,
  accessCode: string,
  mode: AnalyzeMode
) {
  if (payload.jalur === "snbt") {
    return {
      mode,
      jalur: "snbt" as const,
      accessCode,
      pilihan1Kode: payload.pilihan1.kode_prodi,
      pilihan2Kode: payload.pilihan2?.kode_prodi ?? null,
      snbtInput: payload.snbtInput,
    };
  }

  return {
    mode,
    jalur: "snbp" as const,
    accessCode,
    pilihan1Kode: payload.pilihan1.kode_prodi,
    pilihan2Kode: payload.pilihan2?.kode_prodi ?? null,
    snbpProfile: payload.snbpProfile,
    pilihan1HasAlumni: payload.pilihan1HasAlumni,
    pilihan2HasAlumni: payload.pilihan2HasAlumni,
  };
}

export function buildWhatsAppOrderUrl(params: {
  packageName?: string;
  priceLabel?: string;
}): string {
  const baseNumber = APP_CONFIG.seller.whatsappNumber;
  const parts = ["Halo Admin LolosPTN.AI, saya ingin konfirmasi kode akses"];
  if (params.packageName && params.priceLabel) {
    parts.push(`untuk ${params.packageName} (${params.priceLabel})`);
  }
  const message = `${parts.join(" ")}.`;
  return `https://wa.me/${baseNumber}?text=${encodeURIComponent(message)}`;
}

async function callAnalyzeEndpoint(
  payload: PredictionFormPayload,
  accessCode: string,
  mode: AnalyzeMode
): Promise<
  | { ok: true; data: AnalyzeResponseBody }
  | { ok: false; errorCode?: string; message: string }
> {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(buildAnalyzeRequestBody(payload, accessCode, mode)),
  });

  if (response.status === 401) {
    return {
      ok: false,
      errorCode: "invalid_code",
      message: copy.error.invalidCode,
    };
  }

  if (response.status === 403) {
    const errJson = (await response.json().catch(() => ({}))) as {
      errorCode?: string;
    };
    if (errJson.errorCode === "expired") {
      return {
        ok: false,
        errorCode: "expired",
        message: copy.error.codeExpired,
      };
    }
    if (errJson.errorCode === "arrangement_locked") {
      return {
        ok: false,
        errorCode: "arrangement_locked",
        message: copy.error.arrangementLocked,
      };
    }
    return {
      ok: false,
      errorCode: "quota_exhausted",
      message: copy.error.codeExhausted,
    };
  }

  if (response.status === 429) {
    return {
      ok: false,
      errorCode: "rate_limited",
      message: copy.error.rateLimited,
    };
  }

  if (response.status === 400) {
    return {
      ok: false,
      errorCode: "bad_request",
      message: copy.error.badRequest,
    };
  }

  if (!response.ok) {
    return { ok: false, errorCode: "generic", message: copy.error.generic };
  }

  const data = (await response.json()) as AnalyzeResponseBody;
  return { ok: true, data };
}

/** Mengirim kode akses ke server. */
export async function submitAccessCode(params: {
  payload: PredictionFormPayload;
  rawCode: string;
  mode: AnalyzeMode;
}): Promise<SubmitCodeOutcome> {
  const trimmed = params.rawCode.trim();
  if (!trimmed) {
    return { kind: "error", message: copy.paywall.codeRequired };
  }

  try {
    const analyze = await callAnalyzeEndpoint(params.payload, trimmed, params.mode);
    if (!analyze.ok) {
      return { kind: "error", errorCode: analyze.errorCode, message: analyze.message };
    }
    return { kind: "unlocked", activeCode: trimmed, result: analyze.data };
  } catch {
    return { kind: "error", message: copy.error.network };
  }
}
