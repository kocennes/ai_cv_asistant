import { describe, expect, it } from "vitest";
import { createAiProvider } from "./factory";

describe("createAiProvider", () => {
  it("creates provider adapters without calling external services", () => {
    expect(createAiProvider("groq", { GROQ_API_KEY: "test" }).name).toBe("groq");
    expect(createAiProvider("claude", { ANTHROPIC_API_KEY: "test" }).name).toBe("claude");
    expect(createAiProvider("openai", { OPENAI_API_KEY: "test" }).name).toBe("openai");
  });
});
