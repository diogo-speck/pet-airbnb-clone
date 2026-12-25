import { describe, expect, it } from "vitest";

import {
  filterListings,
  PET_LISTINGS,
  resolveCityInput,
} from "@/app/components/pet/data";

describe("resolveCityInput (cidade livre ao publicar)", () => {
  it("cidade conhecida volta canônica com a UF dela, sem acento/caixa", () => {
    expect(resolveCityInput("itajai")).toEqual({ city: "Itajaí", uf: "SC" });
    expect(resolveCityInput("  SÃO   PAULO ")).toEqual({
      city: "São Paulo",
      uf: "SP",
    });
  });

  it("cidade nova vale com a UF informada", () => {
    expect(resolveCityInput("Balneário Camboriú", "sc")).toEqual({
      city: "Balneário Camboriú",
      uf: "SC",
    });
    expect(resolveCityInput("  Navegantes  ", " SC ")).toEqual({
      city: "Navegantes",
      uf: "SC",
    });
  });

  it("sem cidade ou UF inválida devolve null para a tela avisar", () => {
    expect(resolveCityInput("")).toBeNull();
    expect(resolveCityInput("X", "SC")).toBeNull();
    expect(resolveCityInput("Navegantes")).toBeNull();
    expect(resolveCityInput("Navegantes", "S")).toBeNull();
    expect(resolveCityInput("Navegantes", "SC1")).toBeNull();
  });

  it("espaço em cidade nova é achado pela busca digitada", () => {
    const novo = {
      ...PET_LISTINGS[0],
      id: "meu-espaco-cidade-nova",
      city: "Balneário Camboriú",
      state: "SC",
      neighborhood: "Centro",
      paused: false,
    };
    const found = filterListings([...PET_LISTINGS, novo], { q: "balneario" }, []);
    expect(found.map((item) => item.id)).toContain("meu-espaco-cidade-nova");
    const byUf = filterListings([novo], { q: "balneario camboriu sc" }, []);
    expect(byUf).toHaveLength(1);
  });
});
