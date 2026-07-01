import { describe, expect, it } from "vitest";
import {
  CvExtractionLimitError,
  createPrivateCvStorageKey,
  CvExtractionTimeoutError,
  CvUploadValidationError,
  maxCvExtractionPages,
  maxCvExtractionMs,
  maxCvUploadBytes,
  validateExtractedCvText,
  validateCvText,
  validateCvUpload,
  withCvExtractionTimeout,
} from "./cv-upload";

describe("validateCvUpload", () => {
  it("accepts a valid PDF file", () => {
    expect(
      validateCvUpload({
        fileName: "enes-cv.pdf",
        mimeType: "application/pdf",
        sizeBytes: 1024,
        signatureBytes: new Uint8Array([0x25, 0x50, 0x44, 0x46]),
      }),
    ).toEqual({ kind: "pdf", normalizedExtension: ".pdf" });
  });

  it("accepts a valid DOCX file", () => {
    expect(
      validateCvUpload({
        fileName: "cv.docx",
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        sizeBytes: 2048,
        signatureBytes: new Uint8Array([0x50, 0x4b, 0x03, 0x04]),
      }),
    ).toEqual({ kind: "docx", normalizedExtension: ".docx" });
  });

  it("rejects unsupported extensions", () => {
    expect(() =>
      validateCvUpload({
        fileName: "cv.exe",
        mimeType: "application/octet-stream",
        sizeBytes: 1024,
        signatureBytes: new Uint8Array([0x4d, 0x5a]),
      }),
    ).toThrow(CvUploadValidationError);
  });

  it("rejects files over the size limit", () => {
    expect(() =>
      validateCvUpload({
        fileName: "cv.pdf",
        mimeType: "application/pdf",
        sizeBytes: maxCvUploadBytes + 1,
        signatureBytes: new Uint8Array([0x25, 0x50, 0x44, 0x46]),
      }),
    ).toThrow(CvUploadValidationError);
  });

  it("rejects spoofed PDF files", () => {
    expect(() =>
      validateCvUpload({
        fileName: "cv.pdf",
        mimeType: "application/pdf",
        sizeBytes: 1024,
        signatureBytes: new Uint8Array([0x4d, 0x5a, 0x90, 0x00]),
      }),
    ).toThrow(CvUploadValidationError);
  });

  it("normalizes and accepts useful CV text", () => {
    const text = validateCvText(
      "  Junior frontend developer with React, TypeScript, Next.js, internship experience, project ownership, testing knowledge, and strong communication skills.\r\n  ",
    );

    expect(text).toContain("Junior frontend developer");
    expect(text).not.toContain("\r\n");
  });

  it("rejects too short CV text", () => {
    expect(() => validateCvText("too short")).toThrow(CvUploadValidationError);
  });
});

describe("validateExtractedCvText", () => {
  const usefulText =
    "Junior backend developer with TypeScript, Node.js, PostgreSQL, API testing, internship delivery, production debugging, and strong written communication experience.";

  it("accepts extracted text within page and character limits", () => {
    expect(validateExtractedCvText({ text: usefulText, pageCount: maxCvExtractionPages })).toBe(usefulText);
  });

  it("rejects extracted PDF text over the page limit", () => {
    expect(() =>
      validateExtractedCvText({
        text: usefulText,
        pageCount: maxCvExtractionPages + 1,
      }),
    ).toThrow(CvExtractionLimitError);
  });
});

describe("withCvExtractionTimeout", () => {
  it("returns extraction result before the timeout", async () => {
    await expect(withCvExtractionTimeout(Promise.resolve("extracted text"), maxCvExtractionMs)).resolves.toBe(
      "extracted text",
    );
  });

  it("rejects when text extraction exceeds the timeout", async () => {
    await expect(withCvExtractionTimeout(new Promise(() => undefined), 1)).rejects.toThrow(
      CvExtractionTimeoutError,
    );
  });
});

describe("createPrivateCvStorageKey", () => {
  it("creates a private storage key without using the original file name", () => {
    expect(
      createPrivateCvStorageKey({
        userId: "user_123",
        randomId: "upload_456",
        kind: "pdf",
      }),
    ).toBe("private/cv-uploads/user_123/upload_456.pdf");
  });

  it("rejects unsafe storage key segments", () => {
    expect(() =>
      createPrivateCvStorageKey({
        userId: "../user",
        randomId: "upload_456",
        kind: "docx",
      }),
    ).toThrow(CvUploadValidationError);
  });
});
