import { runMockJobMatch } from "@kariyer-ai/ai";
import {
  createJobMatchSnapshot,
  getCvVersionWithTextForUser,
  getJobPostingForMatchForUser,
  prisma,
} from "@kariyer-ai/db";
import { z } from "zod";
import { getOrCreateCurrentUser } from "@/server/auth/session";
import { toErrorResponse } from "@/server/http/errors";
import { enforceRateLimit } from "@/server/http/rate-limit";
import { getRequestIdentifier } from "@/server/http/request-identity";

const matchRequestSchema = z.object({
  cvVersionId: z.string().min(1),
  jobPostingId: z.string().min(1),
  language: z.enum(["tr", "en"]).default("tr"),
});

export async function POST(request: Request) {
  try {
    const user = await getOrCreateCurrentUser();
    await enforceRateLimit("ai-generation", getRequestIdentifier(request, user.id));

    const payload = matchRequestSchema.parse(await request.json());
    const [cvVersion, jobPosting] = await Promise.all([
      getCvVersionWithTextForUser(prisma, { userId: user.id }, payload.cvVersionId),
      getJobPostingForMatchForUser(prisma, { userId: user.id }, payload.jobPostingId),
    ]);

    const analysis = await runMockJobMatch({
      cvText: cvVersion.normalizedText,
      jobPostingText: jobPosting.rawText,
      jobRequirements: jobPosting.extractedRequirements,
      language: payload.language,
    });

    const snapshot = await createJobMatchSnapshot(prisma, { userId: user.id }, {
      cvVersionId: cvVersion.id,
      jobPostingId: jobPosting.id,
      provider: "mock",
      model: analysis.metadata.model,
      latencyMs: analysis.metadata.latencyMs,
      matchScore: analysis.output.matchScore,
      result: analysis.output,
    });

    return Response.json({
      status: "created",
      analysis: {
        id: snapshot.id,
        matchScore: snapshot.matchScore,
        result: analysis.output,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "bad_request" }, { status: 400 });
    }

    return toErrorResponse(error);
  }
}
