import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { writePrivateUploadObject } from "./private-upload-storage";

let privateUploadDir: string | undefined;

afterEach(async () => {
  if (privateUploadDir) {
    await rm(privateUploadDir, { force: true, recursive: true });
    privateUploadDir = undefined;
    delete process.env.CV_PRIVATE_UPLOAD_DIR;
  }
});

describe("writePrivateUploadObject", () => {
  it("writes upload bytes under the configured private root", async () => {
    privateUploadDir = await mkdtemp(path.join(os.tmpdir(), "kariyer-ai-upload-"));
    process.env.CV_PRIVATE_UPLOAD_DIR = privateUploadDir;

    const bytes = new TextEncoder().encode("synthetic pdf bytes").buffer;

    await expect(
      writePrivateUploadObject({
        storageKey: "private/cv-uploads/user_1/upload_1.pdf",
        contentType: "application/pdf",
        bytes,
      }),
    ).resolves.toEqual({
      storageKey: "private/cv-uploads/user_1/upload_1.pdf",
      contentType: "application/pdf",
      sizeBytes: bytes.byteLength,
    });

    await expect(
      readFile(path.join(privateUploadDir, "private", "cv-uploads", "user_1", "upload_1.pdf"), "utf8"),
    ).resolves.toBe("synthetic pdf bytes");
  });

  it("rejects storage keys outside the private CV upload prefix", async () => {
    privateUploadDir = await mkdtemp(path.join(os.tmpdir(), "kariyer-ai-upload-"));
    process.env.CV_PRIVATE_UPLOAD_DIR = privateUploadDir;

    await expect(
      writePrivateUploadObject({
        storageKey: "../public/cv.pdf",
        contentType: "application/pdf",
        bytes: new ArrayBuffer(0),
      }),
    ).rejects.toThrow("Unsupported private upload storage key.");
  });
});
