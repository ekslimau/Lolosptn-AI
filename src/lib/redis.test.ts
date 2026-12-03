import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit, extractClientIp, resetInMemoryStore } from "@/lib/redis";

describe("redis: wajib Upstash di produksi", () => {
  beforeEach(() => {
    resetInMemoryStore();
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("melempar error di produksi jika Upstash belum diisi", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await expect(
      checkRateLimit("hash-x", { scope: "t", maxRequests: 5, windowSeconds: 60 })
    ).rejects.toThrow(/UPSTASH_REDIS_REST_URL/);
  });

  it("tetap memakai memori di luar produksi", async () => {
    vi.stubEnv("NODE_ENV", "test");
    const res = await checkRateLimit("hash-x", { scope: "t", maxRequests: 5, windowSeconds: 60 });
    expect(res.allowed).toBe(true);
  });
});

describe("extractClientIp", () => {
  it("memakai IP terakhir di x-forwarded-for, bukan IP yang dikirim klien", () => {
    const req = new Request("http://x", {
      headers: { "x-forwarded-for": "1.1.1.1, 203.0.113.9" },
    });
    expect(extractClientIp(req)).toBe("203.0.113.9");
  });

  it("jatuh ke x-real-ip lalu 127.0.0.1 jika header kosong", () => {
    expect(extractClientIp(new Request("http://x", { headers: { "x-real-ip": "9.9.9.9" } }))).toBe("9.9.9.9");
    expect(extractClientIp(new Request("http://x"))).toBe("127.0.0.1");
  });
});
