import { describe, expect, it, vi } from "vitest";
import {
  createJobMatchSnapshot,
  type JobMatchSnapshotWriter,
} from "./job-match-repository";

describe("createJobMatchSnapshot", () => {
  it("creates ai run and job match analysis snapshot in a transaction", async () => {
    const createAiRun = vi.fn().mockResolvedValue({ id: "airun_1" });
    const createMatch = vi.fn().mockResolvedValue({ id: "match_1", matchScore: 74 });

    const prisma: JobMatchSnapshotWriter = {
      $transaction: async (callback) =>
        callback({
          aiRun: {
            create: createAiRun,
          },
          jobMatchAnalysis: {
            create: createMatch,
          },
        }),
    };

    await expect(
      createJobMatchSnapshot(prisma as never, { userId: "user_1" }, {
        cvVersionId: "cvv_1",
        jobPostingId: "job_1",
        provider: "mock",
        model: "mock-job-match-v1",
        latencyMs: 15,
        matchScore: 74,
        result: { matchScore: 74 },
      }),
    ).resolves.toEqual({ id: "match_1", matchScore: 74 });

    expect(createAiRun).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: "user_1",
          provider: "GROQ",
          purpose: "JOB_MATCH",
          status: "SUCCESS",
        }),
      }),
    );
    expect(createMatch).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: "user_1",
          cvVersionId: "cvv_1",
          jobPostingId: "job_1",
          aiRunId: "airun_1",
          status: "SUCCESS",
          matchScore: 74,
        }),
      }),
    );
  });
});
