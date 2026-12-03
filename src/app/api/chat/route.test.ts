import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APP_CONFIG } from "@/config/app.config";
import { resetInMemoryStore } from "@/lib/redis";
import { POST, type ChatResponseBody } from "./route";

function makeRequest(body: unknown, ip = "203.0.113.40"): Request {
  return new Request("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function geminiOk(text: string): Response {
  return new Response(
    JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

describe("POST /api/chat", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    resetInMemoryStore();
    vi.restoreAllMocks();
    process.env = {
      ...originalEnv,
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
      GEMINI_API_KEY: "test-gemini-key",
    };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("menolak pertanyaan kosong atau terlalu panjang dengan 400", async () => {
    expect((await POST(makeRequest({ message: "   " }))).status).toBe(400);
    const long = "a".repeat(APP_CONFIG.chat.maxInputChars + 1);
    expect((await POST(makeRequest({ message: long }))).status).toBe(400);
    expect((await POST(makeRequest("{broken"))).status).toBe(400);
  });

  it("tanpa GEMINI_API_KEY mengembalikan balasan template tanpa memanggil fetch", async () => {
    process.env.GEMINI_API_KEY = "";
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const res = await POST(makeRequest({ message: "Apa itu UTBK?" }));
    expect(res.status).toBe(200);
    const data = (await res.json()) as ChatResponseBody;
    expect(data.source).toBe("template");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("memanggil Gemini untuk pertanyaan baru, lalu menyimpan jawaban di cache", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async () => geminiOk("Halo, UTBK itu tes masuk PTN."));

    const first = (await (await POST(makeRequest({ message: "Apa itu UTBK?" }))).json()) as ChatResponseBody;
    expect(first.source).toBe("ai");
    expect(first.reply).toBe("Halo, UTBK itu tes masuk PTN.");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0]?.[0])).toContain(APP_CONFIG.chat.model);
  });

  it("pertanyaan yang sama setelah dinormalisasi dijawab dari cache tanpa fetch kedua", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async () => geminiOk("Jawaban satu."));

    await POST(makeRequest({ message: "Apa itu UTBK?" }, "203.0.113.41"));
    const second = (await (
      await POST(makeRequest({ message: "  apa itu utbk!! " }, "203.0.113.42"))
    ).json()) as ChatResponseBody;

    expect(second.source).toBe("cache");
    expect(second.reply).toBe("Jawaban satu.");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("jika Gemini gagal (HTTP error), balasan template dikirim dengan status 200", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response("err", { status: 500 }));
    const res = await POST(makeRequest({ message: "Pertanyaan lain" }, "203.0.113.43"));
    expect(res.status).toBe(200);
    expect(((await res.json()) as ChatResponseBody).source).toBe("template");
  });

  it("batas harian global terlampaui: balasan template tanpa memanggil Gemini", async () => {
    process.env.GEMINI_API_KEY = "test-gemini-key";
    const original = APP_CONFIG.chat.dailyGlobalMax;
    (APP_CONFIG.chat as { dailyGlobalMax: number }).dailyGlobalMax = 0;
    try {
      const fetchSpy = vi.spyOn(globalThis, "fetch");
      const res = await POST(makeRequest({ message: "Pertanyaan harian" }, "203.0.113.44"));
      expect(((await res.json()) as ChatResponseBody).source).toBe("template");
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      (APP_CONFIG.chat as { dailyGlobalMax: number }).dailyGlobalMax = original;
    }
  });

  it("satu IP hanya mendapat aiPerIpMax jawaban AI baru, sisanya template", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => geminiOk("ok"));
    const sources: string[] = [];
    for (let i = 0; i <= APP_CONFIG.chat.aiPerIpMax; i++) {
      const res = await POST(makeRequest({ message: `tanya ${i}` }, "203.0.113.46"));
      sources.push(((await res.json()) as ChatResponseBody).source);
    }
    expect(sources.at(-1)).toBe("template");
    expect(fetchSpy).toHaveBeenCalledTimes(APP_CONFIG.chat.aiPerIpMax);
  });

  it("melebihi batas per IP mengembalikan 429 dengan Retry-After", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => geminiOk("ok"));
    const ip = "203.0.113.45";
    for (let i = 0; i < APP_CONFIG.chat.maxRequests; i++) {
      const res = await POST(makeRequest({ message: `pertanyaan ${i}` }, ip));
      expect(res.status).toBe(200);
    }
    const blocked = await POST(makeRequest({ message: "pertanyaan terakhir" }, ip));
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBeTruthy();
  });
});
