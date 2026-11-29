import { NextRequest, NextResponse } from "next/server";
import { GeocodeQuerySchema } from "@/lib/validation/schemas";
import { searchLocations } from "@/lib/aqi/geocoding";
import { publicApiRateLimiter } from "@/lib/security/rateLimiter";
import { checkRateLimit } from "@/lib/security/http";

export async function GET(req: NextRequest) {
  const rateLimitRes = checkRateLimit(req, publicApiRateLimiter);
  if (rateLimitRes) return rateLimitRes;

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
