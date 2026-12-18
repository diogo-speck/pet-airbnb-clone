// @vitest-environment node
import { describe, expect, it } from "vitest";

describe("proxy", () => {
  it("lets requests pass through (guest session, no NextAuth gate)", async () => {
    const { proxy } = await import("@/proxy");

    const response = proxy();

    expect(response.headers.get("x-middleware-next")).toBe("1");
  });

  it("only matches the legacy signed-in routes", async () => {
    const { config } = await import("@/proxy");

    expect(config.matcher).toEqual([
      "/trips",
      "/reservations",
      "/properties",
      "/favorites",
    ]);
  });
});
