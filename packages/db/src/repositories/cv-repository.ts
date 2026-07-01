import { ForbiddenResourceError } from "../errors";
import { AiProvider, AnalysisStatus, CvSource, UsageEventType, UsageStatus } from "../generated/prisma/enums";
import type { PrismaClient } from "../generated/prisma/client";
import type { Prisma } from "../generated/prisma/client";

export type RepositoryContext = {
  userId: string;
};

export type CvVersionReader = {
  cvVersion: {
    findFirst(args: {
      where: {
        id: string;
        userId: string;
      };
    }): Promise<unknown>;
  };
};

export type CvTextCreateInput = {
  source: "file-upload" | "text-paste" | "txt-upload";
  normalizedText: string;
  originalName?: string;
  mimeType?: string;
  sizeBytes?: number;
  storageKey?: string;
};

export type PendingCvDocumentUploadInput = {
  mimeType: string;
  originalName: string;
  sizeBytes: number;
  storageKey: string;
};

export type CvDocumentUploadWriter = {
  cvDocument: {
    create(args: {
      data: {
        userId: string;
        source: typeof CvSource.FILE_UPLOAD;
        originalName: string;
        storageKey: string;
        mimeType: string;
        sizeBytes: number;
      };
      select: {
        id: true;
        storageKey: true;
      };
    }): Promise<{ id: string; storageKey: string | null }>;
  };
};

export type CvVersionWriter = {
  $transaction<T>(callback: (tx: CvVersionCreateTransaction) => Promise<T>): Promise<T>;
};

export type CvVersionCreateTransaction = {
  cvDocument: {
    create(args: {
      data: {
        userId: string;
        source: typeof CvSource.FILE_UPLOAD | typeof CvSource.TEXT_PASTE;
        originalName?: string;
        mimeType?: string;
        sizeBytes?: number;
        storageKey?: string;
      };
      select: {
        id: true;
      };
    }): Promise<{ id: string }>;
  };
  cvVersion: {
    create(args: {
      data: {
        userId: string;
        cvDocumentId: string;
        versionNumber: number;
        normalizedText: string;
      };
      select: {
        id: true;
        cvDocumentId: true;
        versionNumber: true;
      };
    }): Promise<{ id: string; cvDocumentId: string; versionNumber: number }>;
  };
};

export type CvVersionWithText = {
  id: string;
  userId: string;
  normalizedText: string;
};

export type CvAnalysisSnapshotInput = {
  cvVersionId: string;
  provider: "mock" | "groq" | "claude" | "openai";
  model: string;
  latencyMs: number;
  result: Prisma.InputJsonValue;
  score: number;
};

export type CvAnalysisSnapshotWriter = {
  $transaction<T>(callback: (tx: CvAnalysisSnapshotTransaction) => Promise<T>): Promise<T>;
};

export type CvAnalysisSnapshotTransaction = {
  aiRun: {
    create(args: {
      data: {
        userId: string;
        provider: typeof AiProvider.GROQ | typeof AiProvider.CLAUDE | typeof AiProvider.OPENAI;
        model: string;
        status: typeof UsageStatus.SUCCESS;
        purpose: typeof UsageEventType.CV_ANALYSIS;
        latencyMs: number;
        metadata: unknown;
        completedAt: Date;
      };
      select: {
        id: true;
      };
    }): Promise<{ id: string }>;
  };
  cvAnalysis: {
    create(args: {
      data: {
        userId: string;
        cvVersionId: string;
        aiRunId: string;
        status: typeof AnalysisStatus.SUCCESS;
        score: number;
        result: unknown;
        completedAt: Date;
      };
      select: {
        id: true;
        score: true;
      };
    }): Promise<{ id: string; score: number | null }>;
  };
};

export async function getCvVersionForUser(
  prisma: CvVersionReader,
  context: RepositoryContext,
  cvVersionId: string,
): Promise<unknown> {
  const cvVersion = await prisma.cvVersion.findFirst({
    where: {
      id: cvVersionId,
      userId: context.userId,
    },
  });

  if (!cvVersion) {
    throw new ForbiddenResourceError("CvVersion");
  }

  return cvVersion;
}

export async function getCvVersionWithTextForUser(
  prisma: CvVersionReader,
  context: RepositoryContext,
  cvVersionId: string,
): Promise<CvVersionWithText> {
  const cvVersion = await prisma.cvVersion.findFirst({
    where: {
      id: cvVersionId,
      userId: context.userId,
    },
  });

  if (!cvVersion) {
    throw new ForbiddenResourceError("CvVersion");
  }

  return cvVersion as CvVersionWithText;
}

export async function createCvVersionFromText(
  prisma: CvVersionWriter,
  context: RepositoryContext,
  input: CvTextCreateInput,
) {
  return prisma.$transaction(async (tx) => {
    const document = await tx.cvDocument.create({
      data: {
        userId: context.userId,
        source: input.source === "text-paste" ? CvSource.TEXT_PASTE : CvSource.FILE_UPLOAD,
        originalName: input.originalName,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        storageKey: input.storageKey,
      },
      select: {
        id: true,
      },
    });

    return tx.cvVersion.create({
      data: {
        userId: context.userId,
        cvDocumentId: document.id,
        versionNumber: 1,
        normalizedText: input.normalizedText,
      },
      select: {
        id: true,
        cvDocumentId: true,
        versionNumber: true,
      },
    });
  });
}

export async function createPendingCvDocumentUpload(
  prisma: CvDocumentUploadWriter,
  context: RepositoryContext,
  input: PendingCvDocumentUploadInput,
) {
  return prisma.cvDocument.create({
    data: {
      userId: context.userId,
      source: CvSource.FILE_UPLOAD,
      originalName: input.originalName,
      storageKey: input.storageKey,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
    },
    select: {
      id: true,
      storageKey: true,
    },
  });
}

function toStoredProvider(provider: CvAnalysisSnapshotInput["provider"]) {
  if (provider === "claude") {
    return AiProvider.CLAUDE;
  }

  if (provider === "openai") {
    return AiProvider.OPENAI;
  }

  return AiProvider.GROQ;
}

export async function createCvAnalysisSnapshot(
  prisma: Pick<PrismaClient, "$transaction">,
  context: RepositoryContext,
  input: CvAnalysisSnapshotInput,
) {
  return prisma.$transaction(async (tx) => {
    const completedAt = new Date();
    const aiRun = await tx.aiRun.create({
      data: {
        userId: context.userId,
        provider: toStoredProvider(input.provider),
        model: input.model,
        status: UsageStatus.SUCCESS,
        purpose: UsageEventType.CV_ANALYSIS,
        latencyMs: input.latencyMs,
        metadata: {
          source: input.provider === "mock" ? "mock-provider" : "provider",
        },
        completedAt,
      },
      select: {
        id: true,
      },
    });

    return tx.cvAnalysis.create({
      data: {
        userId: context.userId,
        cvVersionId: input.cvVersionId,
        aiRunId: aiRun.id,
        status: AnalysisStatus.SUCCESS,
        score: input.score,
        result: input.result,
        completedAt,
      },
      select: {
        id: true,
        score: true,
      },
    });
  });
}
