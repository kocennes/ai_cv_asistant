import { Ratelimit } from "@upstash/ratelimit";
import type { Redis } from "@upstash/redis";
import { getRedis } from "./redis";

export type RateLimitKind = "ai-generation" | "file-upload" | "auth-sensitive";

const rateLimitConfigs = {
  "ai-generation": {
    limit: 10,
    window: "1 h",
  },
  "file-upload": {
    limit: 20,
    window: "1 h",
  },
  "auth-sensitive": {
    limit: 30,
    window: "10 m",
  },
} as const;

export function createRateLimiter(kind: RateLimitKind, redis: Redis = getRedis()): Ratelimit {
  const config = rateLimitConfigs[kind];

  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(config.limit, config.window),
    analytics: true,
    prefix: `kariyer-ai:${kind}`,
  });
}

export async function limitOrThrow(kind: RateLimitKind, identifier: string): Promise<void> {
  const result = await createRateLimiter(kind).limit(identifier);

  if (!result.success) {
    throw new Error(`Rate limit exceeded for ${kind}.`);
  }
}
