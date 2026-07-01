import { describe, expect, it } from "vitest";
import { publicRoutes } from "./middleware";

describe("publicRoutes", () => {
  it("keeps sign-in, sign-up and health routes public", () => {
    expect(publicRoutes).toContain("/sign-in(.*)");
    expect(publicRoutes).toContain("/sign-up(.*)");
    expect(publicRoutes).toContain("/api/health(.*)");
  });

  it("does not mark app routes as public", () => {
    expect(publicRoutes).not.toContain("/dashboard(.*)");
    expect(publicRoutes).not.toContain("/cv(.*)");
  });
});
