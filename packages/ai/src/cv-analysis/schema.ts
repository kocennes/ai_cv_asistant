import { z } from "zod";

export const cvAnalysisSeveritySchema = z.enum(["low", "medium", "high"]);

export const cvAnalysisResultSchema = z.object({
  overallScore: z.number().int().min(0).max(100),
  summary: z.string().min(20).max(1200),
  strengths: z
    .array(
      z.object({
        title: z.string().min(2).max(120),
        evidence: z.string().min(2).max(600),
      }),
    )
    .min(1)
    .max(6),
  issues: z
    .array(
      z.object({
        severity: cvAnalysisSeveritySchema,
        title: z.string().min(2).max(120),
        evidence: z.string().min(2).max(600),
        fix: z.string().min(2).max(800),
      }),
    )
    .min(1)
    .max(8),
  suggestedBullets: z
    .array(
      z.object({
        before: z.string().max(800).optional(),
        after: z.string().min(2).max(800),
        reason: z.string().min(2).max(500),
      }),
    )
    .max(8),
  nextActions: z.array(z.string().min(2).max(240)).min(3).max(6),
  assumptions: z.array(z.string().min(2).max(240)).max(5),
});

export type CvAnalysisResult = z.infer<typeof cvAnalysisResultSchema>;

export function parseCvAnalysisResult(output: unknown): CvAnalysisResult {
  return cvAnalysisResultSchema.parse(output);
}
