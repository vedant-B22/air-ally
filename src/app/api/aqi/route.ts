import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CoordinatesSchema, sanitizeInputText } from "@/lib/validation/schemas";
import { getEnvironmentData } from "@/lib/aqi/client";
import { publicApiRateLimiter } from "@/lib/security/rateLimiter";
import { checkRateLimit } from "@/lib/security/http";

const AqiLocationQuerySchema = z.object({
  city: z.string().min(1).max(80).transform(sanitizeInputText),
  country: z.string().min(1).max(80).transform(sanitizeInputText),
});

function parseStrictCoord(raw: string | null, fallback: string): number {
  const value = raw ?? fallback;
  const trimmed = value.trim();
  if (!trimmed) return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export async function GET(req: NextRequest) {
  const rateLimitRes = checkRateLimit(req, publicApiRateLimiter);
  if (rateLimitRes) return rateLimitRes;

  const { searchParams } = new URL(req.url);
  const lat = parseStrictCoord(searchParams.get("lat"), "28.6139");
  const lon = parseStrictCoord(searchParams.get("lon"), "77.2090");

  const validation = CoordinatesSchema.safeParse({ latitude: lat, longitude: lon });
  if (!validation.success) {
    return NextResponse.json(
      { error: "Invalid coordinates provided" },
      { status: 400 }
    );
  }

  const locationValidation = AqiLocationQuerySchema.safeParse({
    city: searchParams.get("city") || "Delhi",
    country: searchParams.get("country") || "India",
  });
  if (!locationValidation.success) {
    return NextResponse.json(
      { error: "Invalid city or country parameter" },
      { status: 400 }
    );
  }

  const { city, country } = locationValidation.data;

  try {
    const data = await getEnvironmentData(validation.data.latitude, validation.data.longitude, city, country);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Failed to retrieve air quality data" },
      { status: 500 }
    );
  }
}
