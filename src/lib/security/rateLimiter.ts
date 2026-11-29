/**
 * In-memory sliding-window rate limiter for server routes.
 * Tracks requests per IP within a window, rejecting abusive spikes.
 */

interface RateLimitRecord {
  timestamps: number[];
}

export class InMemoryRateLimiter {
  private records = new Map<string, RateLimitRecord>();
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly maxEntries: number;

  constructor(windowMs = 60 * 1000, maxRequests = 30, maxEntries = 5000) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.maxEntries = maxEntries;
  }

  isAllowed(ip: string): { allowed: boolean; remaining: number; retryAfterSeconds?: number } {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    // Evict expired entries first, then oldest-inserted entries if capacity is still full
    if (!this.records.has(ip) && this.records.size >= this.maxEntries) {
      this.records.forEach((rec, key) => {
        const lastTs = rec.timestamps[rec.timestamps.length - 1];
        if (lastTs === undefined || lastTs < windowStart) {
          this.records.delete(key);
        }
      });

      while (this.records.size >= this.maxEntries) {
        const oldestKey = this.records.keys().next().value;
        if (oldestKey === undefined) break;
        this.records.delete(oldestKey);
      }
    }

    let record = this.records.get(ip);
    if (!record) {
      record = { timestamps: [] };
      this.records.set(ip, record);
    }

    // Filter out timestamps outside window
    record.timestamps = record.timestamps.filter((ts) => ts > windowStart);

    if (record.timestamps.length >= this.maxRequests) {
      const oldestInWindow = record.timestamps[0] ?? now;
      const retryAfterMs = oldestInWindow + this.windowMs - now;
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil(Math.max(1000, retryAfterMs) / 1000),
      };
    }

    record.timestamps.push(now);
    return {
      allowed: true,
      remaining: this.maxRequests - record.timestamps.length,
    };
  }

  reset(): void {
    this.records.clear();
  }
}

// 60 requests per minute for public endpoints like aqi/geocoding
export const publicApiRateLimiter = new InMemoryRateLimiter(60 * 1000, 60);

// 20 requests per minute for advice/chat AI endpoints
export const aiRateLimiter = new InMemoryRateLimiter(60 * 1000, 20);
