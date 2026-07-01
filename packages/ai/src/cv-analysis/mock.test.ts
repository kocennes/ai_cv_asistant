import { describe, expect, it } from "vitest";
import { runMockCvAnalysis } from "./mock";
import { parseCvAnalysisResult } from "./schema";

describe("runMockCvAnalysis", () => {
  it("returns schema-valid CV analysis without external provider calls", async () => {
    const response = await runMockCvAnalysis({
      language: "tr",
      targetRole: "Frontend Developer",
      cvText:
        "React TypeScript Next.js projeleri, staj deneyimi, responsive dashboard, API entegrasyonu, test bilgisi ve takim calismasi deneyimi.",
    });

    expect(response.metadata.provider).toBe("groq");
    expect(parseCvAnalysisResult(response.output).nextActions.length).toBeGreaterThanOrEqual(3);
  });
});
