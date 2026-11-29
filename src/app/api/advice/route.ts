import { NextRequest, NextResponse } from "next/server";
import { AdviceRequestSchema } from "@/lib/validation/schemas";
import { runDecisionEngine } from "@/lib/engine/decisionEngine";
import { generateCleanAirPlan } from "@/lib/gemini/service";
import { aiRateLimiter } from "@/lib/security/rateLimiter";
import { CurrentEnvironmentData } from "@/types";

export async function POST(req: NextRequest) {
  // Check payload size
  const contentLength = parseInt(req.headers.get("content-length") || "0", 10);
  if (contentLength > 64 * 1024) {
    return NextResponse.json({ error: "Payload too large. Maximum size is 64KB." }, { status: 413 });
  }

  // Check content type if present
  const contentType = req.headers.get("content-type");
  if (contentType && !contentType.includes("application/json")) {
    return NextResponse.json({ error: "Content-Type must be application/json" }, { status: 415 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rateLimit = aiRateLimiter.isAllowed(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded for plan generation. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds ?? 10) },
      }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON in request body" }, { status: 400 });
  }

  const parsed = AdviceRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid profile or environmental data", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const {
    profile,
    city,
    aqi,
    pm2_5,
    pm10,
    dominantPollutant,
    temperature,
    windSpeed,
    humidity,
    isStagnant,
  } = parsed.data;

  // Run deterministic engine
  const pollutants = {
    us_aqi: aqi,
    pm2_5,
    pm10,
    no2: 40,
    o3: 20,
    dominantPollutant: dominantPollutant as "pm2_5" | "pm10" | "no2" | "o3",
  };

  const weather = {
    temperature,
    humidity,
    windSpeed,
    weatherCode: 0,
    isStagnant,
  };

  const engineResult = runDecisionEngine({
    pollutants,
    weather,
    profile,
  });

  const envData: CurrentEnvironmentData = {
    city,
    country: "",
    latitude: 0,
    longitude: 0,
    timezone: "auto",
    timestamp: new Date().toISOString(),
    pollutants,
    weather,
    hourly: [],
    bestOutdoorHours: [],
    worstOutdoorHours: [],
  };

  try {
    const plan = await generateCleanAirPlan(envData, profile, engineResult);
    return NextResponse.json({
      plan,
      engineResult,
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while generating your plan." },
      { status: 500 }
    );
  }
}
