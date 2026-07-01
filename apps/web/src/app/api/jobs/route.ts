import { createJobPostingForUser, listJobPostingsForUser, prisma } from "@kariyer-ai/db";
import { parseJobPostingInput } from "@kariyer-ai/domain";
import { z } from "zod";
import { getOrCreateCurrentUser } from "@/server/auth/session";
import { toErrorResponse } from "@/server/http/errors";
import { enforceRateLimit } from "@/server/http/rate-limit";
import { getRequestIdentifier } from "@/server/http/request-identity";

function serializeJobPosting(jobPosting: {
  id: string;
  title: string | null;
  company: string | null;
  sourceUrl: string | null;
  rawText: string;
  extractedRequirements: unknown;
  createdAt: Date;
}) {
  return {
    ...jobPosting,
    createdAt: jobPosting.createdAt.toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    const user = await getOrCreateCurrentUser();
    await enforceRateLimit("auth-sensitive", getRequestIdentifier(request, user.id));

    const jobPostings = await listJobPostingsForUser(prisma, { userId: user.id });

    return Response.json({
      jobPostings: jobPostings.map(serializeJobPosting),
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getOrCreateCurrentUser();
    await enforceRateLimit("auth-sensitive", getRequestIdentifier(request, user.id));

    const input = parseJobPostingInput(await request.json());
    const jobPosting = await createJobPostingForUser(prisma, { userId: user.id }, input);

    return Response.json(
      {
        status: "created",
        jobPosting: serializeJobPosting(jobPosting),
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json(
        {
          error: "bad_request",
          message: "Ilan metni, baslik, sirket veya kaynak URL formatini kontrol et.",
        },
        { status: 400 },
      );
    }

    return toErrorResponse(error);
  }
}
