import { getOrCreateCurrentUser } from "@/server/auth/session";
import { toErrorResponse } from "@/server/http/errors";
import { enforceRateLimit } from "@/server/http/rate-limit";
import { getRequestIdentifier } from "@/server/http/request-identity";

export async function GET(request: Request) {
  try {
    await enforceRateLimit("auth-sensitive", getRequestIdentifier(request));

    const user = await getOrCreateCurrentUser();

    return Response.json({
      user: {
        id: user.id,
        clerkUserId: user.clerkUserId,
      },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
