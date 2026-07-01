export const maxCvUploadBytes = 10 * 1024 * 1024;
export const minCvTextCharacters = 120;
export const maxCvTextCharacters = 80_000;
export const maxCvExtractionMs = 10_000;
export const maxCvExtractionPages = 20;

export const allowedCvExtensions = [".pdf", ".docx", ".txt"] as const;

export const allowedCvMimeTypes = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "application/octet-stream",
] as const;

export type CvUploadValidationInput = {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  signatureBytes: Uint8Array;
};

export type CvUploadKind = "pdf" | "docx" | "txt";

export type CvUploadValidationResult = {
  kind: CvUploadKind;
  normalizedExtension: (typeof allowedCvExtensions)[number];
};

export type CvExtractedTextValidationInput = {
  pageCount?: number;
  text: string;
};

export class CvUploadValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CvUploadValidationError";
  }
}

export class CvExtractionTimeoutError extends CvUploadValidationError {
  constructor(timeoutMs: number) {
    super(`CV text extraction exceeded ${timeoutMs}ms.`);
    this.name = "CvExtractionTimeoutError";
  }
}

export class CvExtractionLimitError extends CvUploadValidationError {
  constructor(message: string) {
    super(message);
    this.name = "CvExtractionLimitError";
  }
}

export function normalizeCvText(input: string): string {
  return input.replace(/\r\n/g, "\n").replace(/\u0000/g, "").trim();
}

export function validateCvText(input: string): string {
  const normalizedText = normalizeCvText(input);

  if (normalizedText.length < minCvTextCharacters) {
    throw new CvUploadValidationError("CV text is too short.");
  }

  if (normalizedText.length > maxCvTextCharacters) {
    throw new CvUploadValidationError("CV text is too long.");
  }

  return normalizedText;
}

export function validateExtractedCvText(input: CvExtractedTextValidationInput): string {
  if (input.pageCount !== undefined && input.pageCount > maxCvExtractionPages) {
    throw new CvExtractionLimitError("CV file has too many pages to extract safely.");
  }

  return validateCvText(input.text);
}

function getExtension(fileName: string): string {
  const trimmed = fileName.trim().toLowerCase();
  const dotIndex = trimmed.lastIndexOf(".");

  if (dotIndex === -1) {
    return "";
  }

  return trimmed.slice(dotIndex);
}

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  return signature.every((value, index) => bytes[index] === value);
}

function isZipSignature(bytes: Uint8Array): boolean {
  return (
    startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
    startsWith(bytes, [0x50, 0x4b, 0x05, 0x06]) ||
    startsWith(bytes, [0x50, 0x4b, 0x07, 0x08])
  );
}

export function validateCvUpload(input: CvUploadValidationInput): CvUploadValidationResult {
  const extension = getExtension(input.fileName);

  if (!allowedCvExtensions.includes(extension as (typeof allowedCvExtensions)[number])) {
    throw new CvUploadValidationError("Unsupported CV file extension.");
  }

  if (!allowedCvMimeTypes.includes(input.mimeType as (typeof allowedCvMimeTypes)[number])) {
    throw new CvUploadValidationError("Unsupported CV file MIME type.");
  }

  if (input.sizeBytes <= 0) {
    throw new CvUploadValidationError("CV file is empty.");
  }

  if (input.sizeBytes > maxCvUploadBytes) {
    throw new CvUploadValidationError("CV file is too large.");
  }

  if (extension === ".pdf") {
    if (!startsWith(input.signatureBytes, [0x25, 0x50, 0x44, 0x46])) {
      throw new CvUploadValidationError("PDF signature check failed.");
    }

    return { kind: "pdf", normalizedExtension: ".pdf" };
  }

  if (extension === ".docx") {
    if (!isZipSignature(input.signatureBytes)) {
      throw new CvUploadValidationError("DOCX signature check failed.");
    }

    return { kind: "docx", normalizedExtension: ".docx" };
  }

  return { kind: "txt", normalizedExtension: ".txt" };
}

export async function withCvExtractionTimeout<T>(
  operation: Promise<T>,
  timeoutMs = maxCvExtractionMs,
): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => {
      reject(new CvExtractionTimeoutError(timeoutMs));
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

export type PrivateCvStorageKeyInput = {
  kind: CvUploadKind;
  randomId: string;
  userId: string;
};

const safeStorageSegmentPattern = /^[a-zA-Z0-9_-]+$/;

export function createPrivateCvStorageKey(input: PrivateCvStorageKeyInput): string {
  if (!safeStorageSegmentPattern.test(input.userId)) {
    throw new CvUploadValidationError("Invalid storage owner identifier.");
  }

  if (!safeStorageSegmentPattern.test(input.randomId)) {
    throw new CvUploadValidationError("Invalid storage object identifier.");
  }

  return `private/cv-uploads/${input.userId}/${input.randomId}.${input.kind}`;
}
