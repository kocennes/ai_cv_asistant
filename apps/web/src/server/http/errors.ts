import { ForbiddenResourceError } from "@kariyer-ai/db";
import { ForbiddenError, UnauthorizedError } from "../auth/errors";
import { RateLimitExceededError } from "./rate-limit-errors";

export function toErrorResponse(error: unknown): Response {
  if (error instanceof UnauthorizedError) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  if (error instanceof ForbiddenError || error instanceof ForbiddenResourceError) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  if (error instanceof RateLimitExceededError) {
    return Response.json({ error: "rate_limit_exceeded" }, { status: 429 });
  }

  return Response.json({ error: "internal_server_error" }, { status: 500 });
}
