import { z } from "zod";

export const jobRequirementImportanceSchema = z.enum(["required", "preferred"]);

const evidenceSchema = z.string().min(2).max(500);

export const jobRequirementsResultSchema = z.object({
  roleTitle: z.string().min(2).max(160),
  seniority: z.string().min(2).max(120),
  mustHaveSkills: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        evidence: evidenceSchema,
        importance: z.literal("required"),
      }),
    )
    .min(1)
    .max(12),
  niceToHaveSkills: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        evidence: evidenceSchema,
        importance: z.literal("preferred"),
      }),
    )
    .max(12),
  responsibilities: z.array(z.object({ title: z.string().min(2).max(160), evidence: evidenceSchema })).min(1).max(10),
  keywords: z.array(z.string().min(1).max(80)).min(3).max(24),
  assumptions: z.array(z.string().min(2).max(240)).max(5),
});

export type JobRequirementsResult = z.infer<typeof jobRequirementsResultSchema>;

export function parseJobRequirementsResult(output: unknown): JobRequirementsResult {
  return jobRequirementsResultSchema.parse(output);
}
