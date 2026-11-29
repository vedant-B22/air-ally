import { describe, it, expect, vi } from "vitest";
import { ok, err, isOk, isErr } from "@/lib/result";
import {
  AppError,
  ValidationError,
  RateLimitError,
  NetworkError,
  AiServiceError,
} from "@/lib/errors";
import { logger } from "@/lib/logger";

describe("Result Pattern Utility", () => {
  it("creates a successful result with ok()", () => {
    const res = ok({ data: 42 });
    expect(res.success).toBe(true);
    if (isOk(res)) {
      expect(res.data.data).toBe(42);
    }
  });

  it("creates an error result with err()", () => {
    const customErr = new Error("Something went wrong");
    const res = err(customErr);
    expect(res.success).toBe(false);
    if (isErr(res)) {
      expect(res.error.message).toBe("Something went wrong");
    }
  });
});

describe("Typed AppError Hierarchy", () => {
  it("constructs base AppError with code and status", () => {
    const error = new AppError("Generic failure", "INTERNAL_ERROR", 500, { detail: "db" });
    expect(error.name).toBe("AppError");
    expect(error.code).toBe("INTERNAL_ERROR");
    expect(error.statusCode).toBe(500);
    expect(error.details).toEqual({ detail: "db" });
    expect(error.message).toBe("Generic failure");
  });

  it("constructs ValidationError with 400 status", () => {
    const error = new ValidationError("Invalid field", { field: "aqi" });
    expect(error.name).toBe("ValidationError");
    expect(error.statusCode).toBe(400);
    expect(error.code).toBe("VALIDATION_ERROR");
  });

  it("constructs RateLimitError with retryAfterSeconds", () => {
    const error = new RateLimitError("Too many calls", 15);
    expect(error.name).toBe("RateLimitError");
    expect(error.statusCode).toBe(429);
    expect(error.retryAfterSeconds).toBe(15);
  });

  it("constructs NetworkError with 502 status", () => {
    const error = new NetworkError("DNS timeout");
    expect(error.name).toBe("NetworkError");
    expect(error.statusCode).toBe(502);
  });

  it("constructs AiServiceError with 503 status", () => {
    const error = new AiServiceError("Model quota exceeded");
    expect(error.name).toBe("AiServiceError");
    expect(error.statusCode).toBe(503);
  });
});

describe("Structured Logger", () => {
  it("logs info without throwing", () => {
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    logger.info("Test info message", { user: "anonymous" });
    expect(infoSpy).toHaveBeenCalled();
    infoSpy.mockRestore();
  });

  it("logs warn with error payload", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    logger.warn("Test warning", new Error("disk full"), { metric: "storage" });
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it("logs error with stack context", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    logger.error("Test critical error", new Error("crash"));
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("logs debug when enabled", () => {
    const debugSpy = vi.spyOn(console, "debug").mockImplementation(() => {});
    logger.debug("Test debug message");
    // in test env, debug is active
    expect(debugSpy).toHaveBeenCalled();
    debugSpy.mockRestore();
  });
});
