import { describe, expect, it, vi } from "vitest";
import type { CvAnalysisProvider } from "./run";
import {
  CvAnalysisInputError,
  CvAnalysisProviderTimeoutError,
  maxCvAnalysisInputCharacters,
  runCvAnalysisWithProvider,
} from "./run";

const validCvAnalysisResult = {
  overallScore: 76,
  summary: "CV teknik deneyimi gosteriyor; etki, kapsam ve kanit anlatimi daha net hale getirilmeli.",
  strengths: [
    {
      title: "Frontend deneyimi",
      evidence: "React, TypeScript ve API entegrasyonu projelerde belirtilmis.",
    },
  ],
  issues: [
    {
      severity: "medium",
      title: "Olculebilir etki eksik",
      evidence: "Proje sonuclarinda metrik veya kullanici etkisi belirtilmemis.",
      fix: "Her proje icin problem, teknik katki ve sonucu tek bullet'ta anlat.",
    },
  ],
  suggestedBullets: [
    {
      after: "React ve TypeScript ile form akisi, API entegrasyonu ve hata durumlarini kapsayan dashboard gelistirdim.",
      reason: "Teknik katkiyi daha somut anlatir.",
    },
  ],
  nextActions: [
    "En guclu iki projeyi CV'nin ust bolumune tasi.",
    "Her projeye sonuc veya kullanici etkisi ekle.",
    "Hedef role en uygun teknolojileri ilk beceriler arasina al.",
  ],
  assumptions: ["Deneyim seviyesi CV metninden junior olarak yorumlandi."],
};

function usefulCvText(): string {
  return [
    "Junior frontend developer with React, TypeScript, Next.js, API integration, accessibility improvements,",
    "unit testing, internship delivery, debugging experience, dashboard projects, and strong communication skills.",
  ].join(" ");
}

function createProvider(output: unknown = validCvAnalysisResult): CvAnalysisProvider {
  return {
    name: "groq",
    generate: vi.fn().mockResolvedValue({
      output,
      metadata: {
        provider: "groq",
        model: "test-model",
        latencyMs: 12,
      },
    }),
  };
}

describe("runCvAnalysisWithProvider", () => {
  it("returns schema-valid provider output", async () => {
    const provider = createProvider();

    await expect(
      runCvAnalysisWithProvider({
        provider,
        model: "test-model",
        cvText: usefulCvText(),
        language: "tr",
        targetRole: "Frontend Developer",
      }),
    ).resolves.toEqual({
      output: validCvAnalysisResult,
      metadata: {
        provider: "groq",
        model: "test-model",
        latencyMs: 12,
      },
    });
  });

  it("rejects empty CV text before provider call", async () => {
    const provider = createProvider();

    await expect(
      runCvAnalysisWithProvider({
        provider,
        model: "test-model",
        cvText: "   ",
        language: "tr",
      }),
    ).rejects.toThrow(CvAnalysisInputError);
    expect(provider.generate).not.toHaveBeenCalled();
  });

  it("rejects too long CV text before provider call", async () => {
    const provider = createProvider();

    await expect(
      runCvAnalysisWithProvider({
        provider,
        model: "test-model",
        cvText: "a".repeat(maxCvAnalysisInputCharacters + 1),
        language: "en",
      }),
    ).rejects.toThrow(CvAnalysisInputError);
    expect(provider.generate).not.toHaveBeenCalled();
  });

  it("rejects provider timeout", async () => {
    const provider: CvAnalysisProvider = {
      name: "groq",
      generate: vi.fn(() => new Promise<never>(() => undefined)),
    };

    await expect(
      runCvAnalysisWithProvider({
        provider,
        model: "test-model",
        cvText: usefulCvText(),
        language: "tr",
        timeoutMs: 1,
      }),
    ).rejects.toThrow(CvAnalysisProviderTimeoutError);
  });

  it("rejects schema-invalid provider output", async () => {
    const provider = createProvider({
      ...validCvAnalysisResult,
      overallScore: 120,
    });

    await expect(
      runCvAnalysisWithProvider({
        provider,
        model: "test-model",
        cvText: usefulCvText(),
        language: "tr",
      }),
    ).rejects.toThrow();
  });
});
