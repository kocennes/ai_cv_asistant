import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const publicRoutes = [
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/health(.*)",
] as const;

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/cv(.*)",
  "/jobs(.*)",
  "/roadmap(.*)",
  "/interview(.*)",
  "/settings(.*)",
  "/api/cv(.*)",
  "/api/protected(.*)",
]);

const hasClerkKeys = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

function localMiddleware() {
  return NextResponse.next();
}

const protectedMiddleware = clerkMiddleware(async (auth, request) => {
  if (isProtectedRoute(request)) {
    await auth.protect();
  }
});

export default hasClerkKeys ? protectedMiddleware : localMiddleware;

export const config = {
  matcher: ["/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|png|gif|svg|webp|ico|ttf|woff2?|csv|docx?|xlsx?|zip|webmanifest)).*)"],
};
