// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import {
  fetchSupabaseCatalog,
  supabaseCatalogConfig,
  toPetListing,
  type SupabaseListingRow,
} from "@/lib/supabase-catalog";

const row: SupabaseListingRow = {
  id: "casa-vila-madalena",
  title: "Casa na Vila Madalena",
  description: "Quintal grande",
  city: "São Paulo",
  state: "SP",
  neighborhood: "Vila Madalena",
  latitude: -23.557,
  longitude: -46.685,
  service: "hospedagem",
  services: '["hospedagem","creche"]',
  price: 150,
  priceUnit: "noite",
  serviceRates: '{"creche":80}',
  rating: 4.9,
  reviewCount: 12,
  isNew: false,
  images: '["/images/a.jpg"]',
  capacity: 3,
  species: '["caes","gatos"]',
  petSizes: '["pequeno","medio"]',
  onlyCats: false,
  yard: true,
  amenities: '["quintal"]',
  typicalDay: null,
  experience: null,
  acceptsPuppies: true,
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
  host: {
    id: "host-1",
    name: "Marina Costa",
    image: "/images/avatars/marina.jpg",
    bio: "Cuido de gatos há 10 anos",
    since: 2021,
    superhost: true,
    responseTime: "Responde em até 1 hora",
    backgroundCheck: "avancado",
    repeatClientsPct: 80,
    responseRate: 100,
    createdAt: "2026-12-18T00:00:00.000Z",
  },
  reviews: [
    {
      id: "rev-1",
      author: "Ana",
      pet: "Luna",
      rating: 5,
      date: "novembro de 2026",
      text: "Ótimo",
      userId: null,
    },
    {
      id: "rev-2",
      author: "Conta real",
      pet: "Thor",
      rating: 4,
      date: "dezembro de 2026",
      text: "Não é do seed",
      userId: "user-9",
    },
  ],
};

describe("supabaseCatalogConfig", () => {
  it("returns null without public config", () => {
    expect(supabaseCatalogConfig({})).toBeNull();
    expect(
      supabaseCatalogConfig({ NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co" }),
    ).toBeNull();
  });

  it("trims the trailing slash", () => {
    expect(
      supabaseCatalogConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co/",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon",
      }),
    ).toEqual({ url: "https://x.supabase.co", anonKey: "anon" });
  });

  it("extracts api_key when the build embedded the helper JSON", () => {
    // Regressão 23/12/2026: NEXT_PUBLIC_SUPABASE_ANON_KEY recebeu a
    // saída JSON inteira do helper e o Supabase respondeu
    // "Invalid API key" no Space e no APK.
    expect(
      supabaseCatalogConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY:
          '{"name": "anon", "api_key": "chave-de-verdade"}',
      }),
    ).toEqual({ url: "https://x.supabase.co", anonKey: "chave-de-verdade" });
    expect(
      supabaseCatalogConfig({
        NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "  'chave-com-aspas'  ",
      }),
    ).toEqual({ url: "https://x.supabase.co", anonKey: "chave-com-aspas" });
  });
});

describe("toPetListing", () => {
  it("maps a REST row like the server serializer", () => {
    const listing = toPetListing(row);

    expect(listing.services).toEqual(["hospedagem", "creche"]);
    expect(listing.serviceRates).toEqual({ creche: 80 });
    expect(listing.host.name).toBe("Marina Costa");
    expect(listing.host.backgroundCheck).toBe("avancado");
    expect(listing.acceptsPuppies).toBe(true);
    expect(listing.acceptsSeniors).toBeUndefined();
    expect(listing.latitude).toBe(-23.557);
    expect(listing.longitude).toBe(-46.685);
    // Avaliações são públicas: seed e usuários aparecem no catálogo.
    expect(listing.reviews.map((review) => review.id)).toEqual(["rev-1", "rev-2"]);
  });
});

describe("fetchSupabaseCatalog", () => {
  const config = { url: "https://x.supabase.co", anonKey: "anon-key" };

  it("returns null when not configured", async () => {
    await expect(fetchSupabaseCatalog(null)).resolves.toBeNull();
  });

  it("queries Listing with the anon key and maps rows", async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json([row]),
    ) as unknown as typeof fetch;

    const catalog = await fetchSupabaseCatalog(config, fetchImpl);

    expect(catalog).toHaveLength(1);
    expect(catalog?.[0].id).toBe("casa-vila-madalena");
    const [url, init] = (fetchImpl as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(String(url)).toContain("/rest/v1/Listing?select=");
    expect(init.headers.apikey).toBe("anon-key");
  });

  it("falls back to null on API failure or empty catalog", async () => {
    const failing = vi.fn(async () =>
      Response.json({}, { status: 500 }),
    ) as unknown as typeof fetch;
    const empty = vi.fn(async () =>
      Response.json([]),
    ) as unknown as typeof fetch;

    await expect(fetchSupabaseCatalog(config, failing)).resolves.toBeNull();
    await expect(fetchSupabaseCatalog(config, empty)).resolves.toBeNull();
  });
});
