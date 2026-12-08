import { afterEach, describe, expect, it, vi } from "vitest";
import { APP_CONFIG } from "@/config/app.config";
import worker, { Kuota } from "../../worker/lolo.js";

const ORIGIN = "https://ekslimau.github.io";

function makeEnv(apiKey = "kunci-uji") {
  const store = new Map<string, unknown>();
  const quota = new Kuota({
    storage: {
      get: async (k: string) => store.get(k),
      put: async (k: string, v: unknown) => void store.set(k, v),
    },
  });
  return {
    ALLOWED_ORIGIN: ORIGIN,
    GEMINI_API_KEY: apiKey,
    KUOTA: {
      idFromName: () => "id",
      get: () => ({ fetch: (url: string, init: RequestInit) => quota.fetch(new Request(url, init)) }),
    },
  };
}

function ask(env: ReturnType<typeof makeEnv>, message: string, origin = ORIGIN) {
  return worker.fetch(
    new Request("https://lolo.example/", {
      method: "POST",
      headers: { Origin: origin, "CF-Connecting-IP": "1.2.3.4" },
      body: JSON.stringify({ message }),
    }),
    env
  );
}

function mockGemini() {
  const gemini = vi.fn(async () =>
    Response.json({ candidates: [{ content: { parts: [{ text: "Halo" }] } }] })
  );
  vi.stubGlobal("fetch", gemini);
  return gemini;
}

afterEach(() => vi.unstubAllGlobals());

describe("worker Lolo", () => {
  it("menolak asal lain dan pertanyaan terlalu panjang tanpa memanggil AI", async () => {
    const gemini = mockGemini();
    expect((await ask(makeEnv(), "halo", "https://lain.example")).status).toBe(403);
    const long = "a".repeat(APP_CONFIG.chat.maxInputChars + 1);
    expect((await ask(makeEnv(), long)).status).toBe(400);
    expect(gemini).not.toHaveBeenCalled();
  });

  it("menjawab dengan AI lalu berhenti di batas per IP", async () => {
    const gemini = mockGemini();
    const env = makeEnv();
    for (let i = 0; i < APP_CONFIG.chat.aiPerIpMax; i++) {
      expect(await (await ask(env, "halo")).json()).toEqual({ reply: "Halo", source: "ai" });
    }
    expect((await (await ask(env, "halo")).json()).reason).toBe("kuota-ip");
    expect(gemini).toHaveBeenCalledTimes(APP_CONFIG.chat.aiPerIpMax);
  });

  it("menyebut alasan saat Gemini gagal", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 429 })));
    expect((await (await ask(makeEnv(), "halo")).json()).reason).toBe("gemini-429");
  });

  it("tanpa key membalas template", async () => {
    const gemini = mockGemini();
    expect((await (await ask(makeEnv(""), "halo")).json()).source).toBe("template");
    expect(gemini).not.toHaveBeenCalled();
  });
});
