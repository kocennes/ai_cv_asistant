import { z } from "zod";

export const minJobPostingTextCharacters = 120;
export const maxJobPostingTextCharacters = 20000;
export const maxJobPostingTitleCharacters = 120;
export const maxJobPostingCompanyCharacters = 120;

const optionalTrimmedText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined));

export const jobPostingInputSchema = z.object({
  title: optionalTrimmedText(maxJobPostingTitleCharacters),
  company: optionalTrimmedText(maxJobPostingCompanyCharacters),
  sourceUrl: z
    .string()
    .trim()
    .url()
    .refine((value) => new URL(value).protocol === "https:", {
      message: "Only HTTPS job posting URLs are supported.",
    })
    .optional()
    .or(z.literal("").transform(() => undefined)),
  rawText: z
    .string()
    .trim()
    .min(minJobPostingTextCharacters)
    .max(maxJobPostingTextCharacters),
});

export type JobPostingInput = z.infer<typeof jobPostingInputSchema>;

export function parseJobPostingInput(input: unknown): JobPostingInput {
  return jobPostingInputSchema.parse(input);
}
