/**
 * Standard Application Error codes for AirAlly.
 */
export type ErrorCode =
  | "VALIDATION_ERROR"
  | "NETWORK_ERROR"
  | "RATE_LIMIT_ERROR"
  | "AI_SERVICE_ERROR"
  | "NOT_FOUND"
  | "INTERNAL_ERROR";

/**
 * Standard typed application error with explicit codes and HTTP status mapping.
 */
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(message: string, code: ErrorCode, statusCode = 500, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, "VALIDATION_ERROR", 400, details);
    this.name = "ValidationError";
  }
}

export class RateLimitError extends AppError {
  public readonly retryAfterSeconds: number;

  constructor(message: string, retryAfterSeconds = 10) {
    super(message, "RATE_LIMIT_ERROR", 429);
    this.name = "RateLimitError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class NetworkError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, "NETWORK_ERROR", 502, details);
    this.name = "NetworkError";
  }
}

export class AiServiceError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, "AI_SERVICE_ERROR", 503, details);
    this.name = "AiServiceError";
  }
}
