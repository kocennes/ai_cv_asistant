import { runMockJobRequirements } from "@kariyer-ai/ai";
import {
  getJobPostingForRequirementsForUser,
  prisma,
  updateJobPostingRequirementsForUser,
} from "@kariyer-ai/db";
import { z } from "zod";
import { getOrCreateCurrentUser } from "@/server/auth/session";
import { toErrorResponse } from "@/server/http/errors";
import { enforceRateLimit } from "@/server/http/rate-limit";
import { getRequestIdentifier } from "@/server/http/request-identity";

const requirementsRequestSchema = z.object({
  jobPostingId: z.string().min(1),
  language: z.enum(["tr", "en"]).default("tr"),
});

export async function POST(request: Request) {
  try {
    const user = await getOrCreateCurrentUser();
    await enforceRateLimit("ai-generation", getRequestIdentifier(request, user.id));

    const payload = requirementsRequestSchema.parse(await request.json());
    const jobPosting = await getJobPostingForRequirementsForUser(
      prisma,
      { userId: user.id },
      payload.jobPostingId,
    );
    const analysis = await runMockJobRequirements({
      jobPostingText: jobPosting.rawText,
      title: jobPosting.title ?? undefined,
      company: jobPosting.company ?? undefined,
      language: payload.language,
    });

    const updatedJobPosting = await updateJobPostingRequirementsForUser(
      prisma,
      { userId: user.id },
      jobPosting.id,
      analysis.output,
    );

    return Response.json({
      status: "created",
      jobPosting: {
        ...updatedJobPosting,
        createdAt: updatedJobPosting.createdAt.toISOString(),
      },
      requirements: analysis.output,
      metadata: analysis.metadata,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "bad_request" }, { status: 400 });
    }

    return toErrorResponse(error);
  }
}
