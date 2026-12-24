// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  PET_LISTINGS,
  sortListings,
  type PetListing,
} from "@/app/components/pet/data";
import {
  SEED_LISTING_COORDINATES,
  approximateCoordinates,
  cityCoordinates,
  distanceKm,
  formatDistance,
  isValidCoordinates,
} from "@/lib/geo";

describe("geo", () => {
  it("arredonda o pino para ~100 m (nunca o endereço exato)", () => {
    expect(
      approximateCoordinates({ latitude: -26.924899, longitude: -48.677631 }),
    ).toEqual({ latitude: -26.925, longitude: -48.678 });
  });

  it("valida coordenadas e rejeita lixo", () => {
    expect(isValidCoordinates({ latitude: -26.9, longitude: -48.6 })).toBe(true);
    expect(isValidCoordinates({ latitude: 200, longitude: 0 })).toBe(false);
    expect(isValidCoordinates({ latitude: Number.NaN, longitude: 0 })).toBe(false);
    expect(isValidCoordinates(null)).toBe(false);
    expect(isValidCoordinates({})).toBe(false);
  });

  it("centro padrão é Itajaí e cidade conhecida resolve", () => {
    expect(cityCoordinates(undefined).latitude).toBeCloseTo(-26.908);
    expect(cityCoordinates("São Paulo").longitude).toBeCloseTo(-46.633);
    expect(cityCoordinates("Cidade Inventada").latitude).toBeCloseTo(-26.908);
  });

  it("distância Itajaí → Florianópolis fica perto de 80 km", () => {
    const km = distanceKm(cityCoordinates("Itajaí"), cityCoordinates("Florianópolis"));
    expect(km).toBeGreaterThan(65);
    expect(km).toBeLessThan(95);
    expect(distanceKm(cityCoordinates("Itajaí"), cityCoordinates("Itajaí"))).toBe(0);
  });

  it("formata distância em pt-BR", () => {
    expect(formatDistance(0.42)).toBe("a 400 m");
    expect(formatDistance(3.24)).toBe("a 3,2 km");
    expect(formatDistance(41.6)).toBe("a 42 km");
  });

  it("os 17 lugares do catálogo têm coordenadas aproximadas", () => {
    expect(PET_LISTINGS).toHaveLength(17);
    for (const listing of PET_LISTINGS) {
      expect(isValidCoordinates(listing), listing.id).toBe(true);
      expect(SEED_LISTING_COORDINATES[listing.id]).toEqual({
        latitude: listing.latitude,
        longitude: listing.longitude,
      });
    }
  });

  it("ordena por distância, sem coordenadas por último", () => {
    const base = PET_LISTINGS[0];
    const near = { ...base, id: "perto" } as PetListing;
    const far = { ...base, id: "longe" } as PetListing;
    const none = { ...base, id: "sem-pino" } as PetListing;
    const distances = new Map([
      ["perto", 1.2],
      ["longe", 30],
    ]);
    expect(
      sortListings([far, none, near], "distance", distances).map((l) => l.id),
    ).toEqual(["perto", "longe", "sem-pino"]);
  });
});
