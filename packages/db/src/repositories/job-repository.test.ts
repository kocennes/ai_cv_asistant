import { describe, expect, it, vi } from "vitest";
import {
  createJobPostingForUser,
  getJobPostingForRequirementsForUser,
  getJobPostingForMatchForUser,
  listJobPostingsForUser,
  updateJobPostingRequirementsForUser,
  type JobPostingRequirementsReader,
  type JobPostingReader,
  type JobPostingWriter,
} from "./job-repository";
import { ForbiddenResourceError } from "../errors";

describe("createJobPostingForUser", () => {
  it("creates a job posting owned by the current user", async () => {
    const createdAt = new Date("2026-07-01T00:00:00.000Z");
    const create = vi.fn().mockResolvedValue({
      id: "job_1",
      title: "Junior Backend Developer",
      company: "KariyerAI",
      sourceUrl: "https://example.com/jobs/backend",
      rawText: "Backend developer role ".repeat(8),
      extractedRequirements: null,
      createdAt,
    });

    const prisma: JobPostingWriter = {
      jobPosting: {
        create,
      },
    };

    await expect(
      createJobPostingForUser(prisma as never, { userId: "user_1" }, {
        title: "Junior Backend Developer",
        company: "KariyerAI",
        sourceUrl: "https://example.com/jobs/backend",
        rawText: "Backend developer role ".repeat(8),
      }),
    ).resolves.toEqual(
      expect.objectContaining({
        id: "job_1",
        title: "Junior Backend Developer",
      }),
    );

    expect(create).toHaveBeenCalledWith({
      data: {
        userId: "user_1",
        title: "Junior Backend Developer",
        company: "KariyerAI",
        sourceUrl: "https://example.com/jobs/backend",
        rawText: "Backend developer role ".repeat(8),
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
  });
});

describe("listJobPostingsForUser", () => {
  it("lists only job postings for the current user", async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const prisma: JobPostingReader = {
      jobPosting: {
        findMany,
      },
    };

    await expect(listJobPostingsForUser(prisma as never, { userId: "user_1" }, 10)).resolves.toEqual([]);

    expect(findMany).toHaveBeenCalledWith({
      where: {
        userId: "user_1",
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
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
  });
});

describe("getJobPostingForRequirementsForUser", () => {
  it("queries job posting text with the current user id", async () => {
    const findFirst = vi.fn().mockResolvedValue({
      id: "job_1",
      title: "Backend Developer",
      company: "KariyerAI",
      rawText: "Backend role ".repeat(12),
    });
    const update = vi.fn();
    const prisma: JobPostingRequirementsReader = {
      jobPosting: {
        findFirst,
        update,
      },
    };

    await expect(
      getJobPostingForRequirementsForUser(prisma as never, { userId: "user_1" }, "job_1"),
    ).resolves.toEqual(
      expect.objectContaining({
        id: "job_1",
      }),
    );

    expect(findFirst).toHaveBeenCalledWith({
      where: {
        id: "job_1",
        userId: "user_1",
      },
      select: {
        id: true,
        title: true,
        company: true,
        rawText: true,
      },
    });
  });

  it("throws forbidden when the job posting is missing or owned by another user", async () => {
    const prisma: JobPostingRequirementsReader = {
      jobPosting: {
        findFirst: vi.fn().mockResolvedValue(null),
        update: vi.fn(),
      },
    };

    await expect(
      getJobPostingForRequirementsForUser(prisma as never, { userId: "user_1" }, "job_2"),
    ).rejects.toThrow(ForbiddenResourceError);
  });
});

describe("updateJobPostingRequirementsForUser", () => {
  it("checks ownership before updating extracted requirements", async () => {
    const findFirst = vi.fn().mockResolvedValue({
      id: "job_1",
      title: "Backend Developer",
      company: "KariyerAI",
      rawText: "Backend role ".repeat(12),
    });
    const update = vi.fn().mockResolvedValue({
      id: "job_1",
      title: "Backend Developer",
      company: "KariyerAI",
      sourceUrl: null,
      rawText: "Backend role ".repeat(12),
      extractedRequirements: { roleTitle: "Backend Developer" },
      createdAt: new Date("2026-07-01T00:00:00.000Z"),
    });
    const prisma: JobPostingRequirementsReader = {
      jobPosting: {
        findFirst,
        update,
      },
    };

    await expect(
      updateJobPostingRequirementsForUser(prisma as never, { userId: "user_1" }, "job_1", {
        roleTitle: "Backend Developer",
      }),
    ).resolves.toEqual(
      expect.objectContaining({
        extractedRequirements: { roleTitle: "Backend Developer" },
      }),
    );

    expect(update).toHaveBeenCalledWith({
      where: {
        id: "job_1",
      },
      data: {
        extractedRequirements: { roleTitle: "Backend Developer" },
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
  });
});

describe("getJobPostingForMatchForUser", () => {
  it("queries job posting match data with the current user id", async () => {
    const findFirst = vi.fn().mockResolvedValue({
      id: "job_1",
      title: "Backend Developer",
      company: "KariyerAI",
      rawText: "Backend role ".repeat(12),
      extractedRequirements: { roleTitle: "Backend Developer" },
    });
    const update = vi.fn();
    const prisma: JobPostingRequirementsReader = {
      jobPosting: {
        findFirst,
        update,
      },
    };

    await expect(getJobPostingForMatchForUser(prisma as never, { userId: "user_1" }, "job_1")).resolves.toEqual(
      expect.objectContaining({
        extractedRequirements: { roleTitle: "Backend Developer" },
      }),
    );

    expect(findFirst).toHaveBeenCalledWith({
      where: {
        id: "job_1",
        userId: "user_1",
      },
      select: {
        id: true,
        title: true,
        company: true,
        rawText: true,
        extractedRequirements: true,
      },
    });
  });
});
