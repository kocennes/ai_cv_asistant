import { describe, expect, it } from "vitest";
import { parseJobRequirementsResult } from "./schema";

describe("parseJobRequirementsResult", () => {
  it("accepts valid structured job requirements", () => {
    expect(
      parseJobRequirementsResult({
        roleTitle: "Junior Frontend Developer",
        seniority: "Junior",
        mustHaveSkills: [
          {
            name: "TypeScript",
            evidence: "TypeScript experience is required.",
            importance: "required",
          },
        ],
        niceToHaveSkills: [
          {
            name: "Testing",
            evidence: "Testing experience is a plus.",
            importance: "preferred",
          },
        ],
        responsibilities: [
          {
            title: "Build user interfaces",
            evidence: "Build user-facing React features.",
          },
        ],
        keywords: ["TypeScript", "React", "Junior"],
        assumptions: ["Seniority is inferred from the title."],
      }),
    ).toEqual(
      expect.objectContaining({
        roleTitle: "Junior Frontend Developer",
      }),
    );
  });

  it("rejects requirements without evidence", () => {
    expect(() =>
      parseJobRequirementsResult({
        roleTitle: "Backend Developer",
        seniority: "Junior",
        mustHaveSkills: [{ name: "Node.js", evidence: "", importance: "required" }],
        niceToHaveSkills: [],
        responsibilities: [{ title: "Build APIs", evidence: "Build REST APIs." }],
        keywords: ["Node.js", "REST", "Backend"],
        assumptions: [],
      }),
    ).toThrow();
  });
});
