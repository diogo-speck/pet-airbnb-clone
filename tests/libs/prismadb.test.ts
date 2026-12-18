// @vitest-environment node
import { describe, expect, it } from "vitest";

import prisma from "@/app/libs/prismadb";

describe("legacy prismadb stub", () => {
  it("throws a clear error on any access", () => {
    expect(() => (prisma as Record<string, unknown>).user).toThrow(
      "Banco de dados indisponível na versão estática do HospedaPet.",
    );
  });
});
