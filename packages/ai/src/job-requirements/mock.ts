import type { AiProviderResponse } from "../provider";
import { buildJobRequirementsPrompt } from "./prompt";
import { parseJobRequirementsResult, type JobRequirementsResult } from "./schema";

export type MockJobRequirementsInput = {
  jobPostingText: string;
  title?: string;
  company?: string;
  language: "tr" | "en";
};

const knownSkills = [
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "PostgreSQL",
  "Prisma",
  "REST",
  "GraphQL",
  "Docker",
  "AWS",
  "React Native",
  "Expo",
  "Testing",
];

function sentenceWith(text: string, term: string): string {
  const sentence = text
    .split(/[.!?\n]/)
    .map((item) => item.trim())
    .find((item) => item.toLowerCase().includes(term.toLowerCase()));

  return sentence?.slice(0, 500) ?? `${term} requirement appears in the job posting.`;
}

function findSkills(text: string): string[] {
  const matched = knownSkills.filter((skill) => {
    const escaped = skill.replace(".", "\\.");
    return new RegExp(`\\b${escaped}\\b`, "i").test(text);
  });

  return matched.length > 0 ? matched.slice(0, 8) : ["Software development", "Problem solving", "Team collaboration"];
}

function buildMockResult(input: MockJobRequirementsInput): JobRequirementsResult {
  const text = input.jobPostingText;
  const skills = findSkills(text);
  const optionalPattern = /preferred|nice to have|bonus|artı|tercih|plus/i;
  const hasOptionalSignals = optionalPattern.test(text);
  const seniority = /mid|middle|orta/i.test(text)
    ? "Mid-level"
    : /junior|new graduate|yeni mezun/i.test(text)
      ? "Junior"
      : "Not clearly specified";

  const mustHaveSkills = skills.slice(0, Math.max(1, Math.min(5, skills.length))).map((skill) => ({
    name: skill,
    evidence: sentenceWith(text, skill),
    importance: "required" as const,
  }));

  return {
    roleTitle: input.title ?? (input.language === "tr" ? "Yazilim gelistirici rolu" : "Software developer role"),
    seniority,
    mustHaveSkills,
    niceToHaveSkills: hasOptionalSignals
      ? skills.slice(5, 8).map((skill) => ({
          name: skill,
          evidence: sentenceWith(text, skill),
          importance: "preferred" as const,
        }))
      : [],
    responsibilities: [
      {
        title:
          input.language === "tr"
            ? "Urun ve teknik gereksinimlere uygun gelistirme yapmak"
            : "Build software aligned with product and technical requirements",
        evidence: text.slice(0, 500),
      },
    ],
    keywords: Array.from(new Set([...skills, seniority, input.company ?? "software"])).slice(0, 12),
    assumptions: [
      input.language === "tr"
        ? "Bu sonuc mock extraction'dir; gercek provider entegrasyonu sonraki adimda eklenecek."
        : "This is a mock extraction; real provider integration will be added later.",
    ],
  };
}

export async function runMockJobRequirements(
  input: MockJobRequirementsInput,
): Promise<AiProviderResponse<JobRequirementsResult>> {
  const startedAt = Date.now();
  buildJobRequirementsPrompt(input);
  const output = parseJobRequirementsResult(buildMockResult(input));

  return {
    output,
    metadata: {
      provider: "groq",
      model: "mock-job-requirements-v1",
      latencyMs: Math.max(Date.now() - startedAt, 1),
      inputTokens: Math.ceil(input.jobPostingText.length / 4),
      outputTokens: 350,
    },
  };
}
