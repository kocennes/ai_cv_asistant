import { describe, expect, it } from "vitest";
import {
  maxJobPostingTextCharacters,
  minJobPostingTextCharacters,
  parseJobPostingInput,
} from "./job-posting";

describe("parseJobPostingInput", () => {
  it("trims and accepts a valid job posting", () => {
    const rawText = " ".repeat(2) + "Backend developer role ".repeat(8);

    expect(
      parseJobPostingInput({
        title: " Junior Backend Developer ",
        company: " KariyerAI ",
        sourceUrl: "https://example.com/jobs/backend",
        rawText,
      }),
    ).toEqual({
      title: "Junior Backend Developer",
      company: "KariyerAI",
      sourceUrl: "https://example.com/jobs/backend",
      rawText: rawText.trim(),
    });
  });

  it("rejects short job posting text", () => {
    expect(() =>
      parseJobPostingInput({
        rawText: "Too short",
      }),
    ).toThrow();
  });

  it("rejects non-https source URLs", () => {
    expect(() =>
      parseJobPostingInput({
        sourceUrl: "http://example.com/jobs/backend",
        rawText: "Backend developer role ".repeat(8),
      }),
    ).toThrow();
  });

  it("rejects overly long job posting text", () => {
    expect(() =>
      parseJobPostingInput({
        rawText: "a".repeat(maxJobPostingTextCharacters + 1),
      }),
    ).toThrow();
  });

  it("documents the current minimum text length", () => {
    expect(minJobPostingTextCharacters).toBe(120);
  });
});
