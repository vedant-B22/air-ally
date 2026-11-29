/**
 * Centralized structured logger for AirAlly.
 * Supports log levels (debug, info, warn, error) and safe formatting.
 * Suppresses debug logs in non-development environments.
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogPayload {
  message: string;
  context?: Record<string, unknown>;
  error?: unknown;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLevel: LogLevel =
  process.env.NODE_ENV === "production" ? "info" : "debug";

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
}

function formatOutput(level: LogLevel, payload: LogPayload): void {
  const timestamp = new Date().toISOString();
  const prefix = `[AirAlly][${level.toUpperCase()}][${timestamp}]`;

  if (level === "error") {
    // eslint-disable-next-line no-console
    console.error(prefix, payload.message, payload.context ?? "", payload.error ?? "");
  } else if (level === "warn") {
    // eslint-disable-next-line no-console
    console.warn(prefix, payload.message, payload.context ?? "", payload.error ?? "");
  } else if (level === "info") {
    // eslint-disable-next-line no-console
    console.info(prefix, payload.message, payload.context ?? "");
  } else {
    // eslint-disable-next-line no-console
    console.debug(prefix, payload.message, payload.context ?? "");
  }
}

export const logger = {
  debug(message: string, context?: Record<string, unknown>): void {
    if (shouldLog("debug")) {
      formatOutput("debug", { message, context });
    }
  },

  info(message: string, context?: Record<string, unknown>): void {
    if (shouldLog("info")) {
      formatOutput("info", { message, context });
    }
  },

  warn(message: string, error?: unknown, context?: Record<string, unknown>): void {
    if (shouldLog("warn")) {
      formatOutput("warn", { message, error, context });
    }
  },

  error(message: string, error?: unknown, context?: Record<string, unknown>): void {
    if (shouldLog("error")) {
      formatOutput("error", { message, error, context });
    }
  },
};
