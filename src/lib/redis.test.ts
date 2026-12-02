import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit, isUpstashConfigured, resetInMemoryStore } from "@/lib/redis";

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
    expect(isUpstashConfigured()).toBe(false);
  });

  it("tetap memakai memori di luar produksi", async () => {
    vi.stubEnv("NODE_ENV", "test");
    const res = await checkRateLimit("hash-x", { scope: "t", maxRequests: 5, windowSeconds: 60 });
    expect(res.allowed).toBe(true);
  });
});
