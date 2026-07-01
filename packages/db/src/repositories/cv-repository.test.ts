import { describe, expect, it, vi } from "vitest";
import { ForbiddenResourceError } from "../errors";
import {
  createCvAnalysisSnapshot,
  createPendingCvDocumentUpload,
  createCvVersionFromText,
  getCvVersionForUser,
  getCvVersionWithTextForUser,
  type CvAnalysisSnapshotWriter,
  type CvDocumentUploadWriter,
  type CvVersionReader,
  type CvVersionWriter,
} from "./cv-repository";

describe("getCvVersionForUser", () => {
  it("queries cv versions with the current user id", async () => {
    const cvVersion = { id: "cvv_1", userId: "user_1" };
    const findFirst = vi.fn().mockResolvedValue(cvVersion);
    const prisma: CvVersionReader = {
      cvVersion: {
        findFirst,
      },
    };

    await expect(
      getCvVersionForUser(prisma, { userId: "user_1" }, "cvv_1"),
    ).resolves.toEqual(cvVersion);

    expect(findFirst).toHaveBeenCalledWith({
      where: {
        id: "cvv_1",
        userId: "user_1",
      },
    });
  });

  it("throws forbidden when the cv version is missing or owned by another user", async () => {
    const prisma: CvVersionReader = {
      cvVersion: {
        findFirst: vi.fn().mockResolvedValue(null),
      },
    };

    await expect(getCvVersionForUser(prisma, { userId: "user_1" }, "cvv_2")).rejects.toThrow(
      ForbiddenResourceError,
    );
  });

  it("returns cv version text for the owner", async () => {
    const cvVersion = { id: "cvv_1", userId: "user_1", normalizedText: "Synthetic CV text" };
    const prisma: CvVersionReader = {
      cvVersion: {
        findFirst: vi.fn().mockResolvedValue(cvVersion),
      },
    };

    await expect(getCvVersionWithTextForUser(prisma, { userId: "user_1" }, "cvv_1")).resolves.toEqual(
      cvVersion,
    );
  });
});

describe("createCvVersionFromText", () => {
  it("creates a cv document and first version in a transaction", async () => {
    const createDocument = vi.fn().mockResolvedValue({ id: "cvd_1" });
    const createVersion = vi.fn().mockResolvedValue({
      id: "cvv_1",
      cvDocumentId: "cvd_1",
      versionNumber: 1,
    });

    const prisma: CvVersionWriter = {
      $transaction: async (callback) =>
        callback({
          cvDocument: {
            create: createDocument,
          },
          cvVersion: {
            create: createVersion,
          },
        }),
    };

    await expect(
      createCvVersionFromText(prisma, { userId: "user_1" }, {
        source: "text-paste",
        normalizedText: "A useful synthetic CV text.",
      }),
    ).resolves.toEqual({
      id: "cvv_1",
      cvDocumentId: "cvd_1",
      versionNumber: 1,
    });

    expect(createDocument).toHaveBeenCalledWith({
      data: {
        userId: "user_1",
        source: "TEXT_PASTE",
        originalName: undefined,
        mimeType: undefined,
        sizeBytes: undefined,
        storageKey: undefined,
      },
      select: {
        id: true,
      },
    });

    expect(createVersion).toHaveBeenCalledWith({
      data: {
        userId: "user_1",
        cvDocumentId: "cvd_1",
        versionNumber: 1,
        normalizedText: "A useful synthetic CV text.",
      },
      select: {
        id: true,
        cvDocumentId: true,
        versionNumber: true,
      },
    });
  });
});

describe("createPendingCvDocumentUpload", () => {
  it("stores private file metadata without creating a text version", async () => {
    const createDocument = vi.fn().mockResolvedValue({
      id: "cvd_1",
      storageKey: "private/cv-uploads/user_1/upload_1.pdf",
    });
    const prisma: CvDocumentUploadWriter = {
      cvDocument: {
        create: createDocument,
      },
    };

    await expect(
      createPendingCvDocumentUpload(prisma, { userId: "user_1" }, {
        originalName: "cv.pdf",
        storageKey: "private/cv-uploads/user_1/upload_1.pdf",
        mimeType: "application/pdf",
        sizeBytes: 1024,
      }),
    ).resolves.toEqual({
      id: "cvd_1",
      storageKey: "private/cv-uploads/user_1/upload_1.pdf",
    });

    expect(createDocument).toHaveBeenCalledWith({
      data: {
        userId: "user_1",
        source: "FILE_UPLOAD",
        originalName: "cv.pdf",
        storageKey: "private/cv-uploads/user_1/upload_1.pdf",
        mimeType: "application/pdf",
        sizeBytes: 1024,
      },
      select: {
        id: true,
        storageKey: true,
      },
    });
  });
});

describe("createCvAnalysisSnapshot", () => {
  it("creates ai run and cv analysis snapshot in a transaction", async () => {
    const createAiRun = vi.fn().mockResolvedValue({ id: "airun_1" });
    const createAnalysis = vi.fn().mockResolvedValue({ id: "analysis_1", score: 82 });

    const prisma: CvAnalysisSnapshotWriter = {
      $transaction: async (callback) =>
        callback({
          aiRun: {
            create: createAiRun,
          },
          cvAnalysis: {
            create: createAnalysis,
          },
        }),
    };

    await expect(
      createCvAnalysisSnapshot(prisma as never, { userId: "user_1" }, {
        cvVersionId: "cvv_1",
        provider: "mock",
        model: "mock-cv-analysis-v1",
        latencyMs: 12,
        score: 82,
        result: { overallScore: 82 },
      }),
    ).resolves.toEqual({ id: "analysis_1", score: 82 });

    expect(createAiRun).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: "user_1",
          provider: "GROQ",
          purpose: "CV_ANALYSIS",
          status: "SUCCESS",
        }),
      }),
    );
    expect(createAnalysis).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: "user_1",
          cvVersionId: "cvv_1",
          aiRunId: "airun_1",
          status: "SUCCESS",
          score: 82,
        }),
      }),
    );
  });
});
