import { describe, expect, it } from "vitest";
import { runMockJobMatch } from "./mock";

describe("runMockJobMatch", () => {
  it("returns schema-valid match analysis grounded in CV and job text", async () => {
    const result = await runMockJobMatch({
      language: "tr",
      cvText: "React ve TypeScript ile form akislari gelistirdim. Vitest ile test yazdim.",
      jobPostingText: "TypeScript, React, Node.js ve PostgreSQL deneyimi araniyor.",
    });

    expect(result.output.matchScore).toBeGreaterThan(0);
    expect(result.output.matchedSkills.map((skill) => skill.skill)).toContain("TypeScript");
    expect(result.output.missingSkills.map((skill) => skill.skill)).toContain("Node.js");
    expect(result.output.missingSkills.find((skill) => skill.skill === "Node.js")?.recommendation).toContain(
      "sahte deneyim",
    );
    expect(result.metadata.model).toBe("mock-job-match-v1");
  });

  it("does not turn missing job requirements into fake CV experience", async () => {
    const result = await runMockJobMatch({
      language: "en",
      cvText:
        "Built React and TypeScript form flows, integrated REST APIs, wrote Vitest tests, and improved accessibility states.",
      jobPostingText:
        "We need React, TypeScript, AWS, Docker, PostgreSQL, and GraphQL experience for a production platform.",
    });

    const missingSkills = result.output.missingSkills.map((item) => item.skill);
    expect(missingSkills).toEqual(expect.arrayContaining(["AWS", "Docker", "PostgreSQL", "GraphQL"]));

    const suggestedText = result.output.suggestedCvBullets.map((item) => item.after).join("\n");
    expect(suggestedText).not.toMatch(/\b(AWS|Docker|PostgreSQL|GraphQL)\b/);

    for (const bullet of result.output.suggestedCvBullets) {
      expect(bullet.basedOnCvEvidence).toMatch(/\b(React|TypeScript|REST|Vitest|accessibility)\b/i);
    }

    expect(result.output.nextActions.join(" ")).toContain("without inventing experience");
  });
});
