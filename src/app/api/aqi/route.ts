import { NextRequest, NextResponse } from "next/server";
import { CoordinatesSchema } from "@/lib/validation/schemas";
import { getEnvironmentData } from "@/lib/aqi/client";
import { publicApiRateLimiter } from "@/lib/security/rateLimiter";

export async function GET(req: NextRequest) {
  // Rate limiting check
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
  const latStr = searchParams.get("lat");
  const lonStr = searchParams.get("lon");
  const city = searchParams.get("city") || "Delhi";
  const country = searchParams.get("country") || "India";

  const lat = parseFloat(latStr ?? "28.6139");
  const lon = parseFloat(lonStr ?? "77.2090");

  const validation = CoordinatesSchema.safeParse({ latitude: lat, longitude: lon });
  if (!validation.success) {
    return NextResponse.json(
      { error: "Invalid coordinates provided" },
      { status: 400 }
    );
  }

  try {
    const data = await getEnvironmentData(lat, lon, city, country);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to retrieve air quality data" },
      { status: 500 }
    );
  }
}
