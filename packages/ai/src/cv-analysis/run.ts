import type { AiProvider, AiProviderResponse } from "../provider";
import type { MockCvAnalysisInput } from "./mock";
import { parseCvAnalysisResult, type CvAnalysisResult } from "./schema";

export const minCvAnalysisInputCharacters = 120;
export const maxCvAnalysisInputCharacters = 80_000;
export const defaultCvAnalysisTimeoutMs = 15_000;

export class CvAnalysisInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CvAnalysisInputError";
  }
}

export class CvAnalysisProviderTimeoutError extends Error {
  constructor(timeoutMs: number) {
    super(`CV analysis provider exceeded ${timeoutMs}ms.`);
    this.name = "CvAnalysisProviderTimeoutError";
  }
}

export type CvAnalysisProvider = AiProvider<MockCvAnalysisInput, unknown>;

export type RunCvAnalysisInput = MockCvAnalysisInput & {
  model: string;
  provider: CvAnalysisProvider;
  timeoutMs?: number;
};

function normalizeCvAnalysisText(cvText: string): string {
  return cvText.replace(/\r\n/g, "\n").replace(/\u0000/g, "").trim();
}

function validateCvAnalysisText(cvText: string): string {
  const normalizedText = normalizeCvAnalysisText(cvText);

  if (normalizedText.length < minCvAnalysisInputCharacters) {
    throw new CvAnalysisInputError("CV text is too short for analysis.");
  }

  if (normalizedText.length > maxCvAnalysisInputCharacters) {
    throw new CvAnalysisInputError("CV text is too long for analysis.");
  }

  return normalizedText;
}

async function withProviderTimeout<T>(operation: Promise<T>, timeoutMs: number): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => {
      reject(new CvAnalysisProviderTimeoutError(timeoutMs));
    }, timeoutMs);
  });

  try {
    return await Promise.race([operation, timeoutPromise]);
  } finally {
    if (timeout) {
      clearTimeout(timeout);
    }
  }
}

export async function runCvAnalysisWithProvider(
  input: RunCvAnalysisInput,
): Promise<AiProviderResponse<CvAnalysisResult>> {
  const timeoutMs = input.timeoutMs ?? defaultCvAnalysisTimeoutMs;
  const normalizedText = validateCvAnalysisText(input.cvText);

  const response = await withProviderTimeout(
    input.provider.generate({
      input: {
        cvText: normalizedText,
        targetRole: input.targetRole,
        language: input.language,
      },
      model: input.model,
      timeoutMs,
    }),
    timeoutMs,
  );

  return {
    output: parseCvAnalysisResult(response.output),
    metadata: response.metadata,
  };
}
