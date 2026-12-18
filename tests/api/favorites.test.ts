// @vitest-environment node
import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/favorites/[listingId]/route";

describe("legacy API stub (@/app/api/favorites/[listingId]/route)", () => {
  it("answers 410 Gone with a clear message", async () => {
    const response = GET();

    expect(response.status).toBe(410);
    await expect(response.json()).resolves.toEqual({
      error: "API legada indisponível na versão estática do HospedaPet.",
    });
  });
});
