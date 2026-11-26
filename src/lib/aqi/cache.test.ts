import { describe, it, expect, beforeEach } from "vitest";
import { MemoryCache, getCoordCacheKey } from "./cache";

describe("MemoryCache", () => {
  let cache: MemoryCache;

  beforeEach(() => {
    cache = new MemoryCache(3);
  });

  it("stores and retrieves items before expiration", () => {
    cache.set("foo", "bar", 1000);
    expect(cache.get("foo")).toBe("bar");
  });

  it("returns null for non-existent keys", () => {
    expect(cache.get("missing")).toBeNull();
  });

  it("returns null when an item has expired", async () => {
    cache.set("expiring", "value", 10);
    await new Promise((res) => setTimeout(res, 20));
    expect(cache.get("expiring")).toBeNull();
  });

  it("evicts oldest entry when max size is exceeded", () => {
    cache.set("k1", 1, 10000);
    cache.set("k2", 2, 10000);
    cache.set("k3", 3, 10000);
    expect(cache.size()).toBe(3);

    cache.set("k4", 4, 10000);
    expect(cache.size()).toBe(3);
    expect(cache.get("k1")).toBeNull();
    expect(cache.get("k4")).toBe(4);
  });
});

describe("getCoordCacheKey", () => {
  it("normalizes and rounds latitude and longitude to 2 decimals", () => {
    const key1 = getCoordCacheKey(28.613912, 77.209021);
    const key2 = getCoordCacheKey(28.6141, 77.2093);
    expect(key1).toBe("coord_28.61_77.21");
    expect(key2).toBe("coord_28.61_77.21");
    expect(key1).toBe(key2);
  });
});
