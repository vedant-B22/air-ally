import { NextRequest, NextResponse } from "next/server";
import { InMemoryRateLimiter } from "./rateLimiter";

/**
 * Extracts a trusted client IP for rate limiting.
 * Prefers platform-managed headers on Vercel (`x-real-ip`, `x-vercel-forwarded-for`, `req.ip`)
 * over client-spoofable `x-forwarded-for` first-hop values.
 */
export function getClientIp(req: NextRequest): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const vercelIp = req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;

  const reqWithIp = req as NextRequest & { ip?: string };
  if (reqWithIp.ip) return reqWithIp.ip;

  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((p) => p.trim()).filter(Boolean);
    const lastHop = parts[parts.length - 1];
    if (lastHop) return lastHop;
  }

  return "127.0.0.1";
}

/**
 * Enforces sliding-window rate limiting and returns a 429 NextResponse with Retry-After when exceeded.
 */
export function checkRateLimit(
  req: NextRequest,
  limiter: InMemoryRateLimiter,
  errorMessage = "Rate limit exceeded. Please wait a moment."
): NextResponse | null {
  const ip = getClientIp(req);
  const rateLimit = limiter.isAllowed(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: errorMessage },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds ?? 10) },
      }
    );
  }
  return null;
}

export type JsonBodyResult =
  | { ok: true; data: unknown }
  | { ok: false; response: NextResponse };

/**
 * Validates Content-Type and reads a JSON request body while enforcing actual streamed byte size.
 * Protects against spoofed or missing Content-Length headers.
 */
export async function readJsonBodyWithLimit(
  req: NextRequest,
  maxBytes: number
): Promise<JsonBodyResult> {
  const contentType = req.headers.get("content-type");
  if (contentType && !contentType.includes("application/json")) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Content-Type must be application/json" }, { status: 415 }),
    };
  }

  const maxKb = Math.round(maxBytes / 1024);
  const payloadTooLarge = () =>
    NextResponse.json(
      { error: `Payload too large. Maximum size is ${maxKb}KB.` },
      { status: 413 }
    );

  const contentLength = parseInt(req.headers.get("content-length") || "0", 10);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { ok: false, response: payloadTooLarge() };
  }

  let rawText = "";
  if (req.body) {
    const reader = req.body.getReader();
    const decoder = new TextDecoder();
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          return { ok: false, response: payloadTooLarge() };
        }
        rawText += decoder.decode(value, { stream: true });
      }
    }
    rawText += decoder.decode();
  } else {
    rawText = await req.text();
    if (new TextEncoder().encode(rawText).byteLength > maxBytes) {
      return { ok: false, response: payloadTooLarge() };
    }
  }

  try {
    return { ok: true, data: JSON.parse(rawText) };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Invalid JSON in request body" }, { status: 400 }),
    };
  }
}
