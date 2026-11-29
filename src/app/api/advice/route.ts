import { NextRequest, NextResponse } from "next/server";
import { AdviceRequestSchema } from "@/lib/validation/schemas";
import { runDecisionEngine } from "@/lib/engine/decisionEngine";
import { generateCleanAirPlan } from "@/lib/gemini/service";
import { aiRateLimiter } from "@/lib/security/rateLimiter";
import { checkRateLimit, readJsonBodyWithLimit } from "@/lib/security/http";
import { CurrentEnvironmentData } from "@/types";

export async function POST(req: NextRequest) {
  const rateLimitRes = checkRateLimit(
    req,
    aiRateLimiter,
    "Rate limit exceeded for plan generation. Please wait a moment."
  );
  if (rateLimitRes) return rateLimitRes;

  const bodyResult = await readJsonBodyWithLimit(req, 64 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = AdviceRequestSchema.safeParse(bodyResult.data);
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
    no2,
    o3,
    dominantPollutant,
    temperature,
    windSpeed,
    humidity,
    isStagnant,
    hourly,
    bestOutdoorHours,
    worstOutdoorHours,
  } = parsed.data;

  // Run deterministic engine
  const pollutants = {
    us_aqi: aqi,
    pm2_5,
    pm10,
    no2: no2 ?? 40,
    o3: o3 ?? 20,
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
    hourly: hourly ?? [],
    bestOutdoorHours: bestOutdoorHours ?? [],
    worstOutdoorHours: worstOutdoorHours ?? [],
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
