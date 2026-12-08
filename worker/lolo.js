// Perantara chat Lolo untuk demo GitHub Pages (Cloudflare Worker).
// Key Gemini hanya ada sebagai secret Worker, tidak pernah dikirim ke browser.
// Isi pertanyaan dan alamat IP tidak disimpan atau dicatat.
import { APP_CONFIG } from "../src/config/app.config.ts";

const { chat } = APP_CONFIG;

const TEMPLATE_REPLY =
  "Maaf, Lolo belum bisa menjawab itu sekarang. Coba pilih topik dari daftar di atas, atau chat admin kami ya 😊";

// Sama dengan src/app/api/chat/route.ts
const SYSTEM_PROMPT = [
  "Kamu adalah Lolo, asisten ramah dari LolosPTN.AI.",
  "LolosPTN.AI mengestimasi peluang diterima SNBP dan SNBT untuk PTN di Jawa Timur, berdasarkan data historis daya tampung dan peminat.",
  "Jawab dalam Bahasa Indonesia yang santai dan singkat (maksimal 3 kalimat).",
  "Jangan memberi jaminan kelulusan atau passing grade resmi. Semua angka adalah estimasi.",
  "Jangan meminta atau menyimpan data pribadi seperti nama, NISN, atau email.",
  "Jika pertanyaan di luar topik atau kamu tidak yakin, katakan dengan jujur dan sarankan chat admin.",
].join("\n");

/** Jatah AI: per IP per jam dan total per hari. */
export class Kuota {
  constructor(ctx) {
    this.ctx = ctx;
    // shortcut: hitungan per IP hanya di memori, hilang saat objek tidur; batas harian yang menahan biaya.
    this.perIp = new Map();
  }

  async fetch(request) {
    const ip = await request.text();
    const hour = Math.floor(Date.now() / 3_600_000);
    if (hour !== this.hour) {
      this.hour = hour;
      this.perIp.clear();
    }
    const used = this.perIp.get(ip) ?? 0;
    if (used >= chat.aiPerIpMax) return new Response("kuota-ip");
    this.perIp.set(ip, used + 1);

    const day = new Date().toISOString().slice(0, 10);
    const saved = await this.ctx.storage.get("daily");
    const count = saved?.day === day ? saved.count : 0;
    if (count >= chat.dailyGlobalMax) return new Response("kuota-harian");
    await this.ctx.storage.put("daily", { day, count: count + 1 });
    return new Response("ok");
  }
}

/** { text } bila berhasil, { reason } bila gagal. */
async function askGemini(apiKey, question) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chat.model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        signal: AbortSignal.timeout(chat.timeoutMs),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: question }] }],
          generationConfig: {
            maxOutputTokens: chat.maxOutputTokens,
            temperature: 0.3,
            thinkingConfig: { thinkingLevel: "minimal" },
          },
        }),
      }
    );
    if (!res.ok) return { reason: `gemini-${res.status}` };
    const data = await res.json();
    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text)
      .join("")
      .trim();
    return text ? { text } : { reason: `kosong-${data.candidates?.[0]?.finishReason}` };
  } catch (error) {
    return { reason: error.name };
  }
}

const worker = {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    const json = (body, status = 200) => Response.json(body, { status, headers: cors });

    // Origin bisa dipalsukan di luar browser; pembatas biaya tetap Kuota
    if (request.headers.get("Origin") !== env.ALLOWED_ORIGIN) return json({ error: "Ditolak." }, 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: "Metode tidak didukung." }, 405);

    const payload = await request.json().catch(() => null);
    const message = typeof payload?.message === "string" ? payload.message.trim() : "";
    if (!message || message.length > chat.maxInputChars) {
      return json({ error: "Pertanyaan kosong atau terlalu panjang." }, 400);
    }

    // Alasan gagal saja; pertanyaan dan IP tidak ikut dicatat
    const fail = (reason) => {
      console.log("lolo template:", reason);
      return json({ reply: TEMPLATE_REPLY, source: "template", reason });
    };
    const apiKey = env.GEMINI_API_KEY?.trim();
    if (!apiKey) return fail("tanpa-key");

    const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
    const quota = env.KUOTA.get(env.KUOTA.idFromName("global"));
    // IP lewat body: URL ikut tampil di log
    const allowed = await quota.fetch("https://kuota/", { method: "POST", body: ip });
    const verdict = await allowed.text();
    if (verdict !== "ok") return fail(verdict);

    const { text, reason } = await askGemini(apiKey, message);
    return text ? json({ reply: text, source: "ai" }) : fail(reason);
  },
};

export default worker;
