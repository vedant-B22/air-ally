import { describe, it, expect, vi } from "vitest";
import { logger } from "@/lib/logger";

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
