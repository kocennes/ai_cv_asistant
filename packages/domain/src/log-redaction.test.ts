import { describe, expect, it } from "vitest";
import { isSensitiveLogKey, redactLogValue } from "./log-redaction";

describe("log redaction", () => {
  it("redacts sensitive fields by key", () => {
    expect(
      redactLogValue({
        cvText: "Full CV content should never appear.",
        prompt: "System prompt",
        authorization: "Bearer token",
        nested: {
          providerKey: "secret-key",
        },
      }),
    ).toEqual({
      cvText: "[REDACTED]",
      prompt: "[REDACTED]",
      authorization: "[REDACTED]",
      nested: {
        providerKey: "[REDACTED]",
      },
    });
  });

  it("masks common PII patterns in safe string fields", () => {
    expect(
      redactLogValue({
        route: "/api/cv/upload",
        message: "Upload rejected for ada@example.com at +90 555 111 22 33",
      }),
    ).toEqual({
      route: "/api/cv/upload",
      message: "Upload rejected for [REDACTED_EMAIL] at [REDACTED_PHONE]",
    });
  });

  it("redacts long free text even when the key is unknown", () => {
    const redacted = redactLogValue({ message: "a".repeat(260) });

    expect(redacted).toEqual({ message: "[REDACTED_LONG_TEXT]:260" });
  });

  it("keeps operational metadata usable", () => {
    expect(
      redactLogValue({
        requestId: "req_123",
        userId: "usr_123",
        provider: "mock",
        model: "mock-cv-analysis-v1",
        latencyMs: 42,
        status: "failure",
      }),
    ).toEqual({
      requestId: "req_123",
      userId: "usr_123",
      provider: "mock",
      model: "mock-cv-analysis-v1",
      latencyMs: 42,
      status: "failure",
    });
  });

  it("treats configured key variants as sensitive", () => {
    expect(isSensitiveLogKey("normalized_text")).toBe(true);
    expect(isSensitiveLogKey("rawProviderResponse")).toBe(true);
    expect(isSensitiveLogKey("status")).toBe(false);
  });
});
