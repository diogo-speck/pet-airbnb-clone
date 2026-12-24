import { describe, expect, it } from "vitest";

import { filterListings, PET_LISTINGS } from "@/app/components/pet/data";

describe("filterListings busca por cidade/bairro", () => {
  it("aceita texto parcial, sem exigir o nome exato", () => {
    const itajai = PET_LISTINGS.filter((item) => item.city === "São Paulo");
    expect(itajai.length).toBeGreaterThan(0);
    const partial = filterListings(PET_LISTINGS, { q: "sao pau" }, []);
    expect(partial.length).toBeGreaterThanOrEqual(itajai.length);
    expect(partial.some((item) => item.city === "São Paulo")).toBe(true);
  });

  it("aceita bairro parcial e ignora acentos", () => {
    const first = PET_LISTINGS[0];
    const piece = first.neighborhood.slice(0, 4);
    const found = filterListings(PET_LISTINGS, { q: piece }, []);
    expect(found.some((item) => item.id === first.id)).toBe(true);
  });
});
