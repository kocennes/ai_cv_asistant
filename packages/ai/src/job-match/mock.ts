import type { AiProviderResponse } from "../provider";
import { buildJobMatchPrompt } from "./prompt";
import { parseJobMatchResult, type JobMatchResult } from "./schema";

export type MockJobMatchInput = {
  cvText: string;
  jobPostingText: string;
  jobRequirements?: unknown;
  language: "tr" | "en";
};

const trackedSkills = [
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

function hasSkill(text: string, skill: string): boolean {
  const escaped = skill.replace(".", "\\.");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

function evidenceFor(text: string, skill: string): string {
  const sentence = text
    .split(/[.!?\n]/)
    .map((item) => item.trim())
    .find((item) => hasSkill(item, skill));

  return sentence?.slice(0, 600) ?? `${skill} signal is present in the provided text.`;
}

function buildMockResult(input: MockJobMatchInput): JobMatchResult {
  const jobSkills = trackedSkills.filter((skill) => hasSkill(input.jobPostingText, skill));
  const fallbackJobSkills = jobSkills.length > 0 ? jobSkills : ["Software development", "Problem solving"];
  const matched = fallbackJobSkills.filter((skill) => hasSkill(input.cvText, skill));
  const missing = fallbackJobSkills.filter((skill) => !hasSkill(input.cvText, skill));
  const firstMatchedSkill = matched[0];
  const score = Math.round((matched.length / fallbackJobSkills.length) * 70 + 20);

  return {
    matchScore: Math.min(score, 95),
    summary:
      input.language === "tr"
        ? `CV ilandaki ${fallbackJobSkills.length} ana sinyalin ${matched.length} tanesini destekliyor; eksik beceriler basvuru oncesi netlestirilmeli.`
        : `The CV supports ${matched.length} of ${fallbackJobSkills.length} key job signals; gaps should be addressed before applying.`,
    matchedSkills: matched.map((skill) => ({
      skill,
      cvEvidence: evidenceFor(input.cvText, skill),
      jobEvidence: evidenceFor(input.jobPostingText, skill),
    })),
    missingSkills: missing.map((skill) => ({
      skill,
      severity: "medium" as const,
      jobEvidence: evidenceFor(input.jobPostingText, skill),
      recommendation:
        input.language === "tr"
          ? `${skill} deneyimin varsa CV'deki ilgili proje kanitina ekle; yoksa sahte deneyim yazmadan ogrenme hedefi olarak isaretle.`
          : `If you have ${skill} experience, add evidence from a relevant project; otherwise mark it as a learning target without inventing experience.`,
    })),
    suggestedCvBullets:
      firstMatchedSkill
        ? [
            {
              after:
                input.language === "tr"
                  ? `${firstMatchedSkill} kullandigim projede teknik katkilarimi problem, cozum ve sonuc baglamiyla netlestirdim.`
                  : `Clarified my ${firstMatchedSkill} project contribution with problem, solution, and result context.`,
              reason:
                input.language === "tr"
                  ? "Ilandaki beceriyle CV'deki mevcut kaniti daha okunur hale getirir."
                  : "It makes existing CV evidence easier to map to the job requirement.",
              basedOnCvEvidence: evidenceFor(input.cvText, firstMatchedSkill),
            },
          ]
        : [],
    nextActions:
      input.language === "tr"
        ? [
            "CV'de ilandaki zorunlu becerilerle eslesen kanitlari ust siraya tasi.",
            "Eksik becerileri sahte deneyim eklemeden ogrenme veya proje hedefi olarak planla.",
            "Basvuru oncesi en guclu proje bullet'larini ilan diliyle yeniden yaz.",
          ]
        : [
            "Move evidence for required job skills higher in the CV.",
            "Plan missing skills as learning or project targets without inventing experience.",
            "Rewrite the strongest project bullets in the language of the posting.",
          ],
    assumptions: [
      input.language === "tr"
        ? "Bu sonuc mock match analysis'tir; gercek provider entegrasyonu sonraki adimda eklenecek."
        : "This is a mock match analysis; real provider integration will be added later.",
    ],
  };
}

export async function runMockJobMatch(input: MockJobMatchInput): Promise<AiProviderResponse<JobMatchResult>> {
  const startedAt = Date.now();
  buildJobMatchPrompt(input);
  const output = parseJobMatchResult(buildMockResult(input));

  return {
    output,
    metadata: {
      provider: "groq",
      model: "mock-job-match-v1",
      latencyMs: Math.max(Date.now() - startedAt, 1),
      inputTokens: Math.ceil((input.cvText.length + input.jobPostingText.length) / 4),
      outputTokens: 500,
    },
  };
}
