import { describe, expect, it } from "vitest";
import { validateExtractedCvText, maxCvExtractionPages } from "@kariyer-ai/domain";
import { extractCvText } from "./extract-cv-text";

describe("CV extraction limits", () => {
  const syntheticCvText =
    "Junior frontend developer with React, TypeScript, accessibility testing, API integration, internship delivery, debugging experience, and clear written communication.";

  it("keeps extracted text inside the shared CV text constraints", () => {
    expect(
      validateExtractedCvText({
        text: syntheticCvText,
        pageCount: maxCvExtractionPages,
      }),
    ).toBe(syntheticCvText);
  });

  it("loads the server extractor module", () => {
    expect(typeof extractCvText).toBe("function");
  });

  it("rejects parser output when the PDF page count is too high", () => {
    expect(() =>
      validateExtractedCvText({
        text: syntheticCvText,
        pageCount: maxCvExtractionPages + 1,
      }),
    ).toThrow("too many pages");
  });
});
