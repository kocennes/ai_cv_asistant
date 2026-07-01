import { AiProvider, AnalysisStatus, UsageEventType, UsageStatus } from "../generated/prisma/enums";
import type { PrismaClient } from "../generated/prisma/client";
import type { Prisma } from "../generated/prisma/client";

import type { RepositoryContext } from "./cv-repository";

export type JobMatchSnapshotInput = {
  cvVersionId: string;
  jobPostingId: string;
  provider: "mock" | "groq" | "claude" | "openai";
  model: string;
  latencyMs: number;
  result: unknown;
  matchScore: number;
};

export type JobMatchSnapshotWriter = {
  $transaction<T>(callback: (tx: JobMatchSnapshotTransaction) => Promise<T>): Promise<T>;
};

export type JobMatchSnapshotTransaction = {
  aiRun: {
    create(args: {
      data: {
        userId: string;
        provider: typeof AiProvider.GROQ | typeof AiProvider.CLAUDE | typeof AiProvider.OPENAI;
        model: string;
        status: typeof UsageStatus.SUCCESS;
        purpose: typeof UsageEventType.JOB_MATCH;
        latencyMs: number;
        metadata: unknown;
        completedAt: Date;
      };
      select: {
        id: true;
      };
    }): Promise<{ id: string }>;
  };
  jobMatchAnalysis: {
    create(args: {
      data: {
        userId: string;
        cvVersionId: string;
        jobPostingId: string;
        aiRunId: string;
        status: typeof AnalysisStatus.SUCCESS;
        matchScore: number;
        result: unknown;
        completedAt: Date;
      };
      select: {
        id: true;
        matchScore: true;
      };
    }): Promise<{ id: string; matchScore: number | null }>;
  };
};

function toStoredProvider(provider: JobMatchSnapshotInput["provider"]) {
  if (provider === "claude") {
    return AiProvider.CLAUDE;
  }

  if (provider === "openai") {
    return AiProvider.OPENAI;
  }

  return AiProvider.GROQ;
}

export async function createJobMatchSnapshot(
  prisma: Pick<PrismaClient, "$transaction">,
  context: RepositoryContext,
  input: JobMatchSnapshotInput,
) {
  return prisma.$transaction(async (tx) => {
    const completedAt = new Date();
    const aiRun = await tx.aiRun.create({
      data: {
        userId: context.userId,
        provider: toStoredProvider(input.provider),
        model: input.model,
        status: UsageStatus.SUCCESS,
        purpose: UsageEventType.JOB_MATCH,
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

    return tx.jobMatchAnalysis.create({
      data: {
        userId: context.userId,
        cvVersionId: input.cvVersionId,
        jobPostingId: input.jobPostingId,
        aiRunId: aiRun.id,
        status: AnalysisStatus.SUCCESS,
        matchScore: input.matchScore,
        result: input.result as Prisma.InputJsonValue,
        completedAt,
      },
      select: {
        id: true,
        matchScore: true,
      },
    });
  });
}
