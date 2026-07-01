import { describe, expect, it } from "vitest";
import { parseJobMatchResult } from "./schema";

describe("parseJobMatchResult", () => {
  it("accepts a valid match analysis result", () => {
    expect(
      parseJobMatchResult({
        matchScore: 72,
        summary: "The CV covers several role requirements, but backend evidence should be clearer.",
        matchedSkills: [
          {
            skill: "TypeScript",
            cvEvidence: "Built a TypeScript project.",
            jobEvidence: "TypeScript is required.",
          },
        ],
        missingSkills: [
          {
            skill: "PostgreSQL",
            severity: "medium",
            jobEvidence: "PostgreSQL experience is required.",
            recommendation: "Add PostgreSQL evidence only if it exists in a real project.",
          },
        ],
        suggestedCvBullets: [
          {
            after: "Built a TypeScript feature with clear API integration and validation.",
            reason: "Maps existing project evidence to the role.",
            basedOnCvEvidence: "Built a TypeScript project.",
          },
        ],
        nextActions: ["Prioritize relevant projects.", "Clarify backend evidence.", "Plan missing skills."],
        assumptions: ["This is based on the provided CV text."],
      }),
    ).toEqual(expect.objectContaining({ matchScore: 72 }));
  });

  it("rejects invalid scores", () => {
    expect(() =>
      parseJobMatchResult({
        matchScore: 120,
        summary: "Invalid score should fail validation.",
        matchedSkills: [],
        missingSkills: [],
        suggestedCvBullets: [],
        nextActions: ["One", "Two", "Three"],
        assumptions: [],
      }),
    ).toThrow();
  });
});
