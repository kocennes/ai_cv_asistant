import type { PrismaClient } from "../generated/prisma/client";
import type { Prisma } from "../generated/prisma/client";
import { ForbiddenResourceError } from "../errors";
import type { RepositoryContext } from "./cv-repository";

export type JobPostingCreateInput = {
  title?: string;
  company?: string;
  sourceUrl?: string;
  rawText: string;
};

export type JobPostingSummary = {
  id: string;
  title: string | null;
  company: string | null;
  sourceUrl: string | null;
  rawText: string;
  extractedRequirements: Prisma.JsonValue | null;
  createdAt: Date;
};

export type JobPostingWriter = {
  jobPosting: {
    create(args: {
      data: {
        userId: string;
        title?: string;
        company?: string;
        sourceUrl?: string;
        rawText: string;
      };
      select: {
        id: true;
        title: true;
        company: true;
        sourceUrl: true;
        rawText: true;
        extractedRequirements: true;
        createdAt: true;
      };
    }): Promise<JobPostingSummary>;
  };
};

export type JobPostingReader = {
  jobPosting: {
    findMany(args: {
      where: {
        userId: string;
      };
      orderBy: {
        createdAt: "desc";
      };
      take: number;
      select: {
        id: true;
        title: true;
        company: true;
        sourceUrl: true;
        rawText: true;
        extractedRequirements: true;
        createdAt: true;
      };
    }): Promise<JobPostingSummary[]>;
  };
};

export type JobPostingRequirementsReader = {
  jobPosting: {
    findFirst(args: {
      where: {
        id: string;
        userId: string;
      };
      select: {
        id: true;
        title: true;
        company: true;
        rawText: true;
      };
    }): Promise<{
      id: string;
      title: string | null;
      company: string | null;
      rawText: string;
    } | null>;
    update(args: {
      where: {
        id: string;
      };
      data: {
        extractedRequirements: Prisma.InputJsonValue;
      };
      select: {
        id: true;
        title: true;
        company: true;
        sourceUrl: true;
        rawText: true;
        extractedRequirements: true;
        createdAt: true;
      };
    }): Promise<JobPostingSummary>;
  };
};

export type JobPostingForMatch = {
  id: string;
  title: string | null;
  company: string | null;
  rawText: string;
  extractedRequirements: Prisma.JsonValue | null;
};

const defaultJobPostingLimit = 20;

export async function createJobPostingForUser(
  prisma: Pick<PrismaClient, "jobPosting">,
  context: RepositoryContext,
  input: JobPostingCreateInput,
): Promise<JobPostingSummary> {
  return prisma.jobPosting.create({
    data: {
      userId: context.userId,
      title: input.title,
      company: input.company,
      sourceUrl: input.sourceUrl,
      rawText: input.rawText,
    },
    select: {
      id: true,
      title: true,
      company: true,
      sourceUrl: true,
      rawText: true,
      extractedRequirements: true,
      createdAt: true,
    },
  });
}

export async function listJobPostingsForUser(
  prisma: Pick<PrismaClient, "jobPosting">,
  context: RepositoryContext,
  limit = defaultJobPostingLimit,
): Promise<JobPostingSummary[]> {
  return prisma.jobPosting.findMany({
    where: {
      userId: context.userId,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
    select: {
      id: true,
      title: true,
      company: true,
      sourceUrl: true,
      rawText: true,
      extractedRequirements: true,
      createdAt: true,
    },
  });
}

export async function getJobPostingForRequirementsForUser(
  prisma: Pick<PrismaClient, "jobPosting">,
  context: RepositoryContext,
  jobPostingId: string,
): Promise<{
  id: string;
  title: string | null;
  company: string | null;
  rawText: string;
}> {
  const jobPosting = await prisma.jobPosting.findFirst({
    where: {
      id: jobPostingId,
      userId: context.userId,
    },
    select: {
      id: true,
      title: true,
      company: true,
      rawText: true,
    },
  });

  if (!jobPosting) {
    throw new ForbiddenResourceError("JobPosting");
  }

  return jobPosting;
}

export async function updateJobPostingRequirementsForUser(
  prisma: Pick<PrismaClient, "jobPosting">,
  context: RepositoryContext,
  jobPostingId: string,
  extractedRequirements: unknown,
): Promise<JobPostingSummary> {
  await getJobPostingForRequirementsForUser(prisma, context, jobPostingId);

  return prisma.jobPosting.update({
    where: {
      id: jobPostingId,
    },
    data: {
      extractedRequirements: extractedRequirements as Prisma.InputJsonValue,
    },
    select: {
      id: true,
      title: true,
      company: true,
      sourceUrl: true,
      rawText: true,
      extractedRequirements: true,
      createdAt: true,
    },
  });
}

export async function getJobPostingForMatchForUser(
  prisma: Pick<PrismaClient, "jobPosting">,
  context: RepositoryContext,
  jobPostingId: string,
): Promise<JobPostingForMatch> {
  const jobPosting = await prisma.jobPosting.findFirst({
    where: {
      id: jobPostingId,
      userId: context.userId,
    },
    select: {
      id: true,
      title: true,
      company: true,
      rawText: true,
      extractedRequirements: true,
    },
  });

  if (!jobPosting) {
    throw new ForbiddenResourceError("JobPosting");
  }

  return jobPosting;
}
