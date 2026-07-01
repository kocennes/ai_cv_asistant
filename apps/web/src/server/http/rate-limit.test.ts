import { describe, expect, it } from "vitest";
import { getRequestIdentifier } from "./request-identity";

describe("getRequestIdentifier", () => {
  it("prefers user id when available", () => {
    const request = new Request("https://kariyer.ai/api/protected/me", {
      headers: {
        "x-forwarded-for": "203.0.113.10",
      },
    });

    expect(getRequestIdentifier(request, "user_123")).toBe("user:user_123");
  });

  it("uses the first forwarded ip when user id is missing", () => {
    const request = new Request("https://kariyer.ai/api/protected/me", {
      headers: {
        "x-forwarded-for": "203.0.113.10, 198.51.100.4",
      },
    });

    expect(getRequestIdentifier(request)).toBe("ip:203.0.113.10");
  });
});
