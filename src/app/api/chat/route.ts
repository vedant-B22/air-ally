import { NextRequest, NextResponse } from "next/server";
import { ChatRequestSchema } from "@/lib/validation/schemas";
import { answerAirQualityQuery } from "@/lib/gemini/service";
import { aiRateLimiter } from "@/lib/security/rateLimiter";
import { checkRateLimit, readJsonBodyWithLimit } from "@/lib/security/http";

export async function POST(req: NextRequest) {
  const rateLimitRes = checkRateLimit(
    req,
    aiRateLimiter,
    "Rate limit exceeded. Please wait a moment before sending another message."
  );
  if (rateLimitRes) return rateLimitRes;

  const bodyResult = await readJsonBodyWithLimit(req, 32 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = ChatRequestSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid chat message format", details: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const { message, context } = parsed.data;
    const response = await answerAirQualityQuery(message, context);
    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Failed to answer query" },
      { status: 500 }
    );
  }
}
