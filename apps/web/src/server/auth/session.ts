import "server-only";

import { auth } from "@clerk/nextjs/server";
import { prisma } from "@kariyer-ai/db";
import { UnauthorizedError } from "./errors";

export type AuthSession = {
  clerkUserId: string;
};

export type AppUser = {
  id: string;
  clerkUserId: string;
  email: string | null;
};

function hasClerkServerEnv(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);
}

export async function getOptionalAuthSession(): Promise<AuthSession | null> {
  if (!hasClerkServerEnv()) {
    return null;
  }

  const session = await auth();

  if (!session.userId) {
    return null;
  }

  return {
    clerkUserId: session.userId,
  };
}

export async function requireAuthSession(): Promise<AuthSession> {
  const session = await getOptionalAuthSession();

  if (!session) {
    throw new UnauthorizedError();
  }

  return session;
}

export async function getOrCreateCurrentUser(): Promise<AppUser> {
  const session = await requireAuthSession();

  const user = await prisma.user.upsert({
    where: {
      clerkUserId: session.clerkUserId,
    },
    create: {
      clerkUserId: session.clerkUserId,
    },
    update: {},
    select: {
      id: true,
      clerkUserId: true,
      email: true,
    },
  });

  return user;
}
