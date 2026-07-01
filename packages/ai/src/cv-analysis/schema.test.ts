import { describe, expect, it } from "vitest";
import { parseCvAnalysisResult } from "./schema";

const validResult = {
  overallScore: 74,
  summary: "CV teknik projeleri gosteriyor ancak etki ve olculebilir sonuc anlatimi guclendirilmeli.",
  strengths: [
    {
      title: "Modern frontend stack",
      evidence: "React, TypeScript ve Next.js projeleri listelenmis.",
    },
  ],
  issues: [
    {
      severity: "medium",
      title: "Etki eksik",
      evidence: "Projelerde sonuc veya metrik belirtilmemis.",
      fix: "Her proje icin kullanici, teknik karar ve sonuc etkisini tek bullet'ta anlat.",
    },
  ],
  suggestedBullets: [
    {
      after: "React ve TypeScript ile responsive dashboard gelistirdim; form validasyonu ve API entegrasyonunu tamamladim.",
      reason: "Teknik katkiyi daha somut anlatir.",
    },
  ],
  nextActions: [
    "Projelere olculebilir sonuc ekle.",
    "Hedef role gore en ilgili teknolojileri uste tasi.",
    "Ingilizce basvuru icin teknik bullet'lari sade dille yeniden yaz.",
  ],
  assumptions: ["Deneyim seviyesi CV metninden junior olarak yorumlandi."],
};

describe("parseCvAnalysisResult", () => {
  it("accepts a valid CV analysis result", () => {
    expect(parseCvAnalysisResult(validResult)).toEqual(validResult);
  });

  it("rejects scores outside 0-100", () => {
    expect(() => parseCvAnalysisResult({ ...validResult, overallScore: 101 })).toThrow();
  });

  it("requires at least 3 next actions", () => {
    expect(() => parseCvAnalysisResult({ ...validResult, nextActions: ["Tek aksiyon"] })).toThrow();
  });
});
