import { NextRequest, NextResponse } from "next/server";
import { ChatRequestSchema } from "@/lib/validation/schemas";
import { answerAirQualityQuery } from "@/lib/gemini/service";
import { aiRateLimiter } from "@/lib/security/rateLimiter";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rateLimit = aiRateLimiter.isAllowed(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a moment before sending another message." },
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

  const parsed = ChatRequestSchema.safeParse(body);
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
