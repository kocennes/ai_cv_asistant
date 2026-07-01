import type { RateLimitKind } from "@kariyer-ai/cache";

export class RateLimitExceededError extends Error {
  constructor(kind: RateLimitKind) {
    super(`Rate limit exceeded: ${kind}`);
    this.name = "RateLimitExceededError";
  }
}
