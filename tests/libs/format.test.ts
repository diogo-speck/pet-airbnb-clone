// @vitest-environment node
import { describe, expect, it } from "vitest";

import { priceLabel } from "@/app/components/pet/format";

describe("priceLabel", () => {
  it("separa valor e unidade (nunca 'R$ 100passeio')", () => {
    expect(priceLabel(100, "passeio")).toMatch(/^R\$\s100 passeio$/);
    expect(priceLabel(100, "passeio")).not.toContain("100passeio");
  });

  it("normaliza unidade antiga com barra inicial", () => {
    expect(priceLabel(80, "/noite")).toMatch(/^R\$\s80 noite$/);
    expect(priceLabel(80, " / diária ")).toMatch(/^R\$\s80 diária$/);
  });

  it("sem unidade, mostra só o valor", () => {
    expect(priceLabel(50, "")).toMatch(/^R\$\s50$/);
    expect(priceLabel(50, "  ")).toMatch(/^R\$\s50$/);
  });
});
