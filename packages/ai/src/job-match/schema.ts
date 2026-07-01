import { z } from "zod";

export const jobMatchSeveritySchema = z.enum(["low", "medium", "high"]);

export const jobMatchResultSchema = z.object({
  matchScore: z.number().int().min(0).max(100),
  summary: z.string().min(20).max(1200),
  matchedSkills: z
    .array(
      z.object({
        skill: z.string().min(1).max(80),
        cvEvidence: z.string().min(2).max(600),
        jobEvidence: z.string().min(2).max(600),
      }),
    )
    .max(12),
  missingSkills: z
    .array(
      z.object({
        skill: z.string().min(1).max(80),
        severity: jobMatchSeveritySchema,
        jobEvidence: z.string().min(2).max(600),
        recommendation: z.string().min(2).max(800),
      }),
    )
    .max(12),
  suggestedCvBullets: z
    .array(
      z.object({
        after: z.string().min(2).max(800),
        reason: z.string().min(2).max(500),
        basedOnCvEvidence: z.string().min(2).max(600),
      }),
    )
    .max(6),
  nextActions: z.array(z.string().min(2).max(240)).min(3).max(6),
  assumptions: z.array(z.string().min(2).max(240)).max(5),
});

export type JobMatchResult = z.infer<typeof jobMatchResultSchema>;

export function parseJobMatchResult(output: unknown): JobMatchResult {
  return jobMatchResultSchema.parse(output);
}
