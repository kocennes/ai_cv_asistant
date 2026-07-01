import { describe, expect, it } from "vitest";
import { runMockJobRequirements } from "./mock";

describe("runMockJobRequirements", () => {
  it("returns schema-valid requirements based on job posting text", async () => {
    const result = await runMockJobRequirements({
      title: "Junior Fullstack Developer",
      company: "KariyerAI",
      language: "tr",
      jobPostingText:
        "Junior Fullstack Developer ariyoruz. TypeScript, React, Next.js, Node.js ve PostgreSQL deneyimi gerekli. Testing deneyimi artidir.",
    });

    expect(result.output.roleTitle).toBe("Junior Fullstack Developer");
    expect(result.output.mustHaveSkills.map((skill) => skill.name)).toContain("TypeScript");
    expect(result.output.keywords).toContain("KariyerAI");
    expect(result.metadata.model).toBe("mock-job-requirements-v1");
  });
});
