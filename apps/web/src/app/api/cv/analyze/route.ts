import { runMockCvAnalysis } from "@kariyer-ai/ai";
import {
  createCvAnalysisSnapshot,
  getCvVersionWithTextForUser,
  prisma,
} from "@kariyer-ai/db";
import { z } from "zod";
import { getOrCreateCurrentUser } from "@/server/auth/session";
import { toErrorResponse } from "@/server/http/errors";
import { enforceRateLimit } from "@/server/http/rate-limit";
import { getRequestIdentifier } from "@/server/http/request-identity";

const analyzeRequestSchema = z.object({
  cvVersionId: z.string().min(1),
  targetRole: z.string().max(120).optional(),
  language: z.enum(["tr", "en"]).default("tr"),
});

export async function POST(request: Request) {
  try {
    const user = await getOrCreateCurrentUser();
    await enforceRateLimit("ai-generation", getRequestIdentifier(request, user.id));

    const payload = analyzeRequestSchema.parse(await request.json());
    const cvVersion = await getCvVersionWithTextForUser(prisma, { userId: user.id }, payload.cvVersionId);
    const analysis = await runMockCvAnalysis({
      cvText: cvVersion.normalizedText,
      targetRole: payload.targetRole,
      language: payload.language,
    });

    const snapshot = await createCvAnalysisSnapshot(prisma, { userId: user.id }, {
      cvVersionId: cvVersion.id,
      provider: "mock",
      model: analysis.metadata.model,
      latencyMs: analysis.metadata.latencyMs,
      score: analysis.output.overallScore,
      result: analysis.output,
    });

    return Response.json({
      status: "created",
      analysis: {
        id: snapshot.id,
        score: snapshot.score,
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
