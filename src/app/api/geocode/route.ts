import { NextRequest, NextResponse } from "next/server";
import { GeocodeQuerySchema } from "@/lib/validation/schemas";
import { searchLocations } from "@/lib/aqi/geocoding";
import { publicApiRateLimiter } from "@/lib/security/rateLimiter";

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rateLimit = publicApiRateLimiter.isAllowed(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds ?? 10) },
      }
    );
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";

  const validation = GeocodeQuerySchema.safeParse({ q });
  if (!validation.success) {
    return NextResponse.json(
      { error: "Query must be between 2 and 80 characters" },
      { status: 400 }
    );
  }

  try {
    const locations = await searchLocations(validation.data.q);
    return NextResponse.json({ locations });
  } catch {
    return NextResponse.json(
      { error: "Failed to search locations" },
      { status: 500 }
    );
  }
}
