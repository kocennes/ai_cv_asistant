import type { AiProviderResponse } from "../provider";
import { buildCvAnalysisPrompt } from "./prompt";
import { parseCvAnalysisResult, type CvAnalysisResult } from "./schema";

export type MockCvAnalysisInput = {
  cvText: string;
  targetRole?: string;
  language: "tr" | "en";
};

function buildMockResult(input: MockCvAnalysisInput): CvAnalysisResult {
  const mentionsTesting = /test|jest|vitest|playwright|testing/i.test(input.cvText);
  const mentionsMetrics = /\d+%|\d+x|\d+ users|metric|performans|latency/i.test(input.cvText);
  const role = input.targetRole ?? "hedef rol";

  return {
    overallScore: mentionsTesting && mentionsMetrics ? 78 : 68,
    summary:
      input.language === "tr"
        ? `CV ${role} icin temel teknik sinyalleri veriyor; etki, kapsam ve kanit anlatimi guclendirilmeli.`
        : `The CV shows baseline technical signals for ${role}; impact, scope, and evidence should be clearer.`,
    strengths: [
      {
        title: input.language === "tr" ? "Teknik odak gorunuyor" : "Technical focus is visible",
        evidence: input.cvText.slice(0, 220),
      },
      {
        title: input.language === "tr" ? "Proje anlatimi var" : "Project work is present",
        evidence:
          input.language === "tr"
            ? "CV metni proje veya teknoloji deneyimi iceriyor."
            : "The CV text includes project or technology experience.",
      },
    ],
    issues: [
      {
        severity: mentionsMetrics ? "low" : "medium",
        title: input.language === "tr" ? "Olculebilir etki eksik" : "Measurable impact is missing",
        evidence: mentionsMetrics
          ? "CV en az bir metrik sinyali iceriyor, ancak daha tutarli kullanilabilir."
          : "CV metninde net metrik veya sonuc etkisi bulunmuyor.",
        fix:
          input.language === "tr"
            ? "Her proje icin problem, teknik katki ve sonucu tek bullet icinde anlat."
            : "For each project, describe the problem, technical contribution, and result in one bullet.",
      },
      {
        severity: mentionsTesting ? "low" : "medium",
        title: input.language === "tr" ? "Test guvencesi daha net olabilir" : "Testing signal can be clearer",
        evidence: mentionsTesting
          ? "CV test deneyimi sinyali iceriyor."
          : "CV metni test, kalite veya dogrulama yaklasimini net anlatmiyor.",
        fix:
          input.language === "tr"
            ? "Unit, integration veya e2e test deneyimini ilgili proje bullet'ina ekle."
            : "Add unit, integration, or e2e testing experience to the relevant project bullet.",
      },
    ],
    suggestedBullets: [
      {
        after:
          input.language === "tr"
            ? "React ve TypeScript ile kullanici odakli bir arayuz gelistirdim; form akisi, API entegrasyonu ve hata durumlarini tamamladim."
            : "Built a user-focused interface with React and TypeScript, covering form flow, API integration, and error states.",
        reason:
          input.language === "tr"
            ? "Teknik katkiyi daha somut ve is odakli anlatir."
            : "It describes the technical contribution in a clearer, outcome-oriented way.",
      },
    ],
    nextActions:
      input.language === "tr"
        ? [
            "En guclu 2 projeyi CV'nin ust bolumune tasi.",
            "Her proje icin sonuc veya kullanici etkisi ekle.",
            "Hedef role gore en ilgili teknolojileri ilk 5 beceri arasina al.",
          ]
        : [
            "Move the strongest 2 projects near the top of the CV.",
            "Add result or user impact to each project.",
            "Prioritize the most relevant technologies for the target role.",
          ],
    assumptions: [
      input.language === "tr"
        ? "Bu sonuc mock analizdir; gercek provider entegrasyonu sonraki adimda eklenecek."
        : "This is a mock analysis; real provider integration will be added later.",
    ],
  };
}

export async function runMockCvAnalysis(
  input: MockCvAnalysisInput,
): Promise<AiProviderResponse<CvAnalysisResult>> {
  const startedAt = Date.now();
  buildCvAnalysisPrompt({
    cvText: input.cvText,
    targetRole: input.targetRole,
    language: input.language,
  });

  const output = parseCvAnalysisResult(buildMockResult(input));

  return {
    output,
    metadata: {
      provider: "groq",
      model: "mock-cv-analysis-v1",
      latencyMs: Math.max(Date.now() - startedAt, 1),
      inputTokens: Math.ceil(input.cvText.length / 4),
      outputTokens: 400,
    },
  };
}
