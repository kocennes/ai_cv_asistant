export const experienceLevels = ["new-graduate", "junior", "mid-level"] as const;

export type ExperienceLevel = (typeof experienceLevels)[number];

export const supportedLanguages = ["tr", "en"] as const;

export type SupportedLanguage = (typeof supportedLanguages)[number];
export {
  createPrivateCvStorageKey,
  CvExtractionLimitError,
  CvExtractionTimeoutError,
  CvUploadValidationError,
  allowedCvExtensions,
  allowedCvMimeTypes,
  maxCvExtractionPages,
  maxCvExtractionMs,
  maxCvUploadBytes,
  maxCvTextCharacters,
  minCvTextCharacters,
  normalizeCvText,
  validateExtractedCvText,
  validateCvText,
  validateCvUpload,
  withCvExtractionTimeout,
} from "./cv-upload";
export type {
  CvUploadKind,
  CvExtractedTextValidationInput,
  CvUploadValidationInput,
  CvUploadValidationResult,
  PrivateCvStorageKeyInput,
} from "./cv-upload";
export { isSensitiveLogKey, redactLogValue } from "./log-redaction";
export type { RedactedLogValue } from "./log-redaction";
export {
  jobPostingInputSchema,
  maxJobPostingCompanyCharacters,
  maxJobPostingTextCharacters,
  maxJobPostingTitleCharacters,
  minJobPostingTextCharacters,
  parseJobPostingInput,
} from "./job-posting";
export type { JobPostingInput } from "./job-posting";
