import "server-only";

import { createRateLimiter, isRedisConfigured, type RateLimitKind } from "@kariyer-ai/cache";
import { RateLimitExceededError } from "./rate-limit-errors";

export async function enforceRateLimit(
  kind: RateLimitKind,
  identifier: string,
): Promise<void> {
  if (!isRedisConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Redis is required for production rate limiting.");
    }

    return;
  }

  const result = await createRateLimiter(kind).limit(identifier);

  if (!result.success) {
    throw new RateLimitExceededError(kind);
  }
}
