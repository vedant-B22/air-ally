import { describe, it, expect, beforeEach } from "vitest";
import { InMemoryRateLimiter } from "./rateLimiter";

describe("InMemoryRateLimiter", () => {
  let limiter: InMemoryRateLimiter;

  beforeEach(() => {
    limiter = new InMemoryRateLimiter(1000, 3); // 3 requests per 1000ms
  });

  it("allows requests within threshold", () => {
    expect(limiter.isAllowed("192.168.1.1").allowed).toBe(true);
    expect(limiter.isAllowed("192.168.1.1").allowed).toBe(true);
    expect(limiter.isAllowed("192.168.1.1").allowed).toBe(true);
  });

  it("blocks requests exceeding threshold and returns retryAfterSeconds", () => {
    limiter.isAllowed("192.168.1.1");
    limiter.isAllowed("192.168.1.1");
    limiter.isAllowed("192.168.1.1");

    const blocked = limiter.isAllowed("192.168.1.1");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("tracks different IPs separately", () => {
    limiter.isAllowed("1.1.1.1");
    limiter.isAllowed("1.1.1.1");
    limiter.isAllowed("1.1.1.1");
    expect(limiter.isAllowed("1.1.1.1").allowed).toBe(false);

    expect(limiter.isAllowed("2.2.2.2").allowed).toBe(true);
  });

  it("prunes stale entries when maxEntries capacity is reached", () => {
    const tightLimiter = new InMemoryRateLimiter(10, 10, 2);
    tightLimiter.isAllowed("1.1.1.1");
    tightLimiter.isAllowed("2.2.2.2");
    tightLimiter.isAllowed("3.3.3.3");
    expect(tightLimiter.isAllowed("3.3.3.3").allowed).toBe(true);
    tightLimiter.reset();
  });
});
