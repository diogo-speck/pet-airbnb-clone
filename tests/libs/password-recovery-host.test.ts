import { describe, expect, it } from "vitest";

import { filterListings, PET_LISTINGS } from "@/app/components/pet/data";
import {
  parsePastedRecoveryLink,
  parseRecoveryUrl,
  passwordRecoveryRedirect,
  translateDbError,
} from "@/lib/supabase-account";
import { toPetListing, type SupabaseListingRow } from "@/lib/supabase-catalog";

describe("parseRecoveryUrl", () => {
  it("extrai tokens do fragmento do retorno web", () => {
    const { tokens, error } = parseRecoveryUrl(
      "https://exemplo.com/redefinir-senha#access_token=aaa&refresh_token=bbb&type=recovery",
    );
    expect(error).toBeNull();
    expect(tokens).toEqual({ accessToken: "aaa", refreshToken: "bbb" });
  });

  it("extrai tokens do deep link do APK", () => {
    const { tokens } = parseRecoveryUrl(
      `app.hospedapet.demo://redefinir-senha#access_token=aaa&refresh_token=bbb&expires_in=3600&type=recovery`,
    );
    expect(tokens?.accessToken).toBe("aaa");
  });

  it("link expirado vira erro pt-BR, sem token", () => {
    const { tokens, error } = parseRecoveryUrl(
      "https://exemplo.com/redefinir-senha#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid",
    );
    expect(tokens).toBeNull();
    expect(error).toContain("expirou");
  });

  it("URL sem tokens não inventa sessão", () => {
    expect(parseRecoveryUrl("https://exemplo.com/redefinir-senha")).toEqual({
      tokens: null,
      error: null,
    });
    expect(parseRecoveryUrl("não é url")).toEqual({
      tokens: null,
      error: null,
    });
  });

  it("token de outro tipo (ex.: signup) não é aceito como recuperação", () => {
    const { tokens } = parseRecoveryUrl(
      "https://exemplo.com/redefinir-senha#access_token=aaa&refresh_token=bbb&type=signup",
    );
    expect(tokens).toBeNull();
  });
});

describe("parsePastedRecoveryLink (colar link no app, sem deep link)", () => {
  it("aceita a URL completa copiada da página que abriu (localhost)", () => {
    const { tokens, error } = parsePastedRecoveryLink(
      "https://localhost/redefinir-senha#access_token=aaa&refresh_token=bbb&type=recovery",
    );
    expect(error).toBeNull();
    expect(tokens).toEqual({ accessToken: "aaa", refreshToken: "bbb" });
  });

  it("aceita só o fragmento e só os parâmetros", () => {
    expect(
      parsePastedRecoveryLink("#access_token=aaa&refresh_token=bbb&type=recovery")
        .tokens,
    ).toEqual({ accessToken: "aaa", refreshToken: "bbb" });
    expect(
      parsePastedRecoveryLink("access_token=aaa&refresh_token=bbb").tokens,
    ).toEqual({ accessToken: "aaa", refreshToken: "bbb" });
  });

  it("aceita tokens na query e espaços/quebras ao redor e no meio", () => {
    const { tokens } = parsePastedRecoveryLink(
      "  \nhttps://localhost/redefinir-senha?access_token=aaa&\nrefresh_token=bbb&type=recovery  ",
    );
    expect(tokens).toEqual({ accessToken: "aaa", refreshToken: "bbb" });
  });

  it("link expirado vira erro pt-BR, sem token", () => {
    const { tokens, error } = parsePastedRecoveryLink(
      "https://localhost/redefinir-senha#error=access_denied&error_code=otp_expired",
    );
    expect(tokens).toBeNull();
    expect(error).toContain("expirou");
  });

  it("lixo e vazio viram erro pt-BR claro, sem inventar sessão", () => {
    expect(parsePastedRecoveryLink("").tokens).toBeNull();
    expect(parsePastedRecoveryLink("").error).toContain("Cole o link");
    expect(parsePastedRecoveryLink("   \n ").error).toContain("Cole o link");
    const lixo = parsePastedRecoveryLink("não é um link de recuperação");
    expect(lixo.tokens).toBeNull();
    expect(lixo.error).toContain("Não achei");
    expect(
      parsePastedRecoveryLink("https://localhost/redefinir-senha").error,
    ).toContain("Não achei");
  });

  it("token de outro tipo colado não é aceito como recuperação", () => {
    const { tokens, error } = parsePastedRecoveryLink(
      "#access_token=aaa&refresh_token=bbb&type=signup",
    );
    expect(tokens).toBeNull();
    expect(error).toContain("Não achei");
  });
});

describe("redirect da recuperação (terceira fatia, deep link)", () => {
  it("na web volta para /redefinir-senha da própria origem", () => {
    const original = window.location;
    Object.defineProperty(window, "location", {
      value: new URL("https://hospedapet.exemplo.com/"),
      configurable: true,
    });
    try {
      expect(passwordRecoveryRedirect()).toBe(
        "https://hospedapet.exemplo.com/redefinir-senha",
      );
    } finally {
      Object.defineProperty(window, "location", {
        value: original,
        configurable: true,
      });
    }
  });

  it("sem deep link nativo, volta para a origem (localhost do Capacitor)", () => {
    const original = window.location;
    Object.defineProperty(window, "location", {
      value: new URL("https://localhost/"),
      configurable: true,
    });
    try {
      expect(passwordRecoveryRedirect()).toBe(
        "https://localhost/redefinir-senha",
      );
    } finally {
      Object.defineProperty(window, "location", {
        value: original,
        configurable: true,
      });
    }
  });
});

describe("espaço pausado", () => {
  it("sai da vitrine/busca (filterListings)", () => {
    const [first, ...rest] = PET_LISTINGS;
    const listings = [{ ...first, paused: true }, ...rest];
    const visible = filterListings(listings, {}, []);
    expect(visible.some((listing) => listing.id === first.id)).toBe(false);
    expect(visible.length).toBe(rest.length);
  });

  it("toPetListing carrega o paused da linha do banco", () => {
    const row = {
      id: "l1",
      title: "Cantinho",
      description: "",
      city: "Itajaí",
      state: "SC",
      neighborhood: "Centro",
      latitude: null,
      longitude: null,
      service: "hospedagem",
      services: '["hospedagem"]',
      price: 100,
      priceUnit: "/noite",
      serviceRates: null,
      rating: 5,
      reviewCount: 0,
      isNew: false,
      paused: true,
      images: "[]",
      capacity: 2,
      species: '["caes"]',
      petSizes: '["medio"]',
      onlyCats: false,
      yard: false,
      amenities: "[]",
      typicalDay: null,
      experience: null,
      acceptsPuppies: false,
      acceptsSeniors: false,
      offersMedication: false,
      specialties: "[]",
      exoticSpecies: "[]",
      accessible: false,
      nonSlip: false,
      ramps: false,
      nightLight: false,
      insulinSupport: false,
      catification: false,
      highWalls: false,
      quietSpace: false,
      offPeakWalks: false,
      terrariumPower: false,
      humidityControl: false,
      liveFood: false,
      vetStudent: false,
      exclusiveOnly: false,
      host: null,
      reviews: [],
    } satisfies SupabaseListingRow;
    expect(toPetListing(row).paused).toBe(true);
    expect(toPetListing({ ...row, paused: false }).paused).toBeUndefined();
  });

  it("erro de exclusão com reserva futura é explicado em pt-BR", () => {
    expect(translateDbError("reserva_futura")).toContain("reserva futura");
    expect(translateDbError("espaco_nao_encontrado")).toContain(
      "não encontrado",
    );
  });
});
