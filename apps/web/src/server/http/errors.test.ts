import { describe, expect, it } from "vitest";
import { ForbiddenError, UnauthorizedError } from "../auth/errors";
import { toErrorResponse } from "./errors";
import { RateLimitExceededError } from "./rate-limit-errors";

describe("toErrorResponse", () => {
  it("maps unauthorized errors to 401", () => {
    const response = toErrorResponse(new UnauthorizedError());

    expect(response.status).toBe(401);
  });

  it("maps forbidden errors to 403", () => {
    const response = toErrorResponse(new ForbiddenError());

    expect(response.status).toBe(403);
  });

  it("hides unknown error details", () => {
    const response = toErrorResponse(new Error("database secret leaked"));

    expect(response.status).toBe(500);
  });

  it("maps rate limit errors to 429", () => {
    const response = toErrorResponse(new RateLimitExceededError("auth-sensitive"));

    expect(response.status).toBe(429);
  });
});
