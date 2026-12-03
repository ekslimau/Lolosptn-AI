/**
 * POST /api/chat — Chatbox Lolo: jawaban AI (Gemini) untuk pertanyaan di luar FAQ.
 *
 * Hemat biaya:
 * - FAQ dijawab di klien, tidak memanggil route ini.
 * - Jawaban di-cache per pertanyaan yang sudah dinormalisasi (TTL 1 jam). Jawaban bersifat umum,
 *   bukan skor pribadi, jadi aman dibagi antar pengguna.
 * - Batas per IP-hash dan batas harian global. Di atas batas, balasan template (tanpa AI).
 *
 * Tidak pernah error ke klien: jika AI gagal, kunci tidak ada, atau timeout, balasan template dikirim.
 * Isi pertanyaan tidak pernah disimpan atau dicatat; cache memakai hash pertanyaan.
 */

import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/config/app.config";
import {
  checkRateLimit,
  extractClientIp,
  getString,
  hashIp,
  incrCounter,
  setString,
} from "@/lib/redis";

export type ChatSource = "ai" | "cache" | "template";

export interface ChatResponseBody {
  reply: string;
  source: ChatSource;
}

const TEMPLATE_REPLY =
  "Maaf, Lolo belum bisa menjawab itu sekarang. Coba pilih topik dari daftar di atas, atau chat admin kami ya 😊";

const SYSTEM_PROMPT = [
  "Kamu adalah Lolo, asisten ramah dari LolosPTN.AI.",
  "LolosPTN.AI mengestimasi peluang diterima SNBP dan SNBT untuk PTN di Jawa Timur, berdasarkan data historis daya tampung dan peminat.",
  "Jawab dalam Bahasa Indonesia yang santai dan singkat (maksimal 3 kalimat).",
  "Jangan memberi jaminan kelulusan atau passing grade resmi. Semua angka adalah estimasi.",
  "Jangan meminta atau menyimpan data pribadi seperti nama, NISN, atau email.",
  "Jika pertanyaan di luar topik atau kamu tidak yakin, katakan dengan jujur dan sarankan chat admin.",
].join("\n");

function normalizeQuestion(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function cacheKeyFor(question: string): string {
  const digest = createHash("sha256").update(normalizeQuestion(question)).digest("hex");
  return `lolosptn:chat:cache:${digest}`;
}

function utcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

async function askGemini(apiKey: string, question: string): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), APP_CONFIG.chat.timeoutMs);
  try {
    const model = encodeURIComponent(APP_CONFIG.chat.model);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: question }] }],
          generationConfig: {
            maxOutputTokens: APP_CONFIG.chat.maxOutputTokens,
            temperature: 0.3,
            thinkingConfig: { thinkingLevel: "low" },
          },
        }),
      }
    );
    if (!res.ok) return null;

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    };
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const text = parts
      .filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text)
      .join("")
      .trim();
    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function json(body: ChatResponseBody | { error: string }, status = 200, headers?: HeadersInit) {
  return NextResponse.json(body, { status, headers });
}

export async function POST(request: Request) {
  let payload: { message?: unknown };
  try {
    payload = (await request.json()) as { message?: unknown };
  } catch {
    return json({ error: "Payload tidak valid." }, 400);
  }

  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  if (!message || message.length > APP_CONFIG.chat.maxInputChars) {
    return json({ error: "Pertanyaan kosong atau terlalu panjang." }, 400);
  }

  const ipHash = hashIp(extractClientIp(request));
  const limit = await checkRateLimit(ipHash, {
    scope: "chat",
    maxRequests: APP_CONFIG.chat.maxRequests,
    windowSeconds: APP_CONFIG.chat.windowSeconds,
  });
  if (!limit.allowed) {
    return json(
      { error: "Terlalu banyak pertanyaan. Coba lagi nanti." },
      429,
      { "Retry-After": String(limit.resetInSeconds) }
    );
  }

  const key = cacheKeyFor(message);
  const cached = await getString(key);
  if (cached) return json({ reply: cached, source: "cache" });

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return json({ reply: TEMPLATE_REPLY, source: "template" });

  // Setelah cache: jawaban cache tidak dihitung, dan IP yang habis tidak memakan jatah global.
  const aiLimit = await checkRateLimit(ipHash, {
    scope: "chat_ai",
    maxRequests: APP_CONFIG.chat.aiPerIpMax,
    windowSeconds: 3600,
  });
  if (!aiLimit.allowed) return json({ reply: TEMPLATE_REPLY, source: "template" });

  const { count } = await incrCounter(`lolosptn:chat:daily:${utcDay()}`, 86400);
  if (count > APP_CONFIG.chat.dailyGlobalMax) {
    return json({ reply: TEMPLATE_REPLY, source: "template" });
  }

  const reply = await askGemini(apiKey, message);
  if (!reply) return json({ reply: TEMPLATE_REPLY, source: "template" });

  await setString(key, reply, APP_CONFIG.chat.cacheTtlSeconds);
  return json({ reply, source: "ai" });
}
