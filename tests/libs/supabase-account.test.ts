import { describe, expect, it } from "vitest";

import {
  friendlyErrorMessage,
  listingToRow,
  rowToTrip,
  translateAuthError,
  translateDbError,
} from "@/lib/supabase-account";
import type { PetListing } from "@/app/components/pet/data";

describe("translateAuthError", () => {
  it("traduz os erros comuns do Auth", () => {
    expect(translateAuthError("User already registered")).toContain("já tem conta");
    expect(translateAuthError("Invalid login credentials")).toContain("incorretos");
    expect(translateAuthError("Email not confirmed")).toContain("Confirme o e-mail");
  });

  it("nunca devolve erro técnico em inglês", () => {
    expect(translateAuthError("Unable to validate email address: invalid format")).toContain("Confira o e-mail");
    expect(translateAuthError("some weird internal failure")).not.toContain("weird");
  });
});

describe("translateDbError", () => {
  it("traduz erros do banco para pt-BR", () => {
    expect(translateDbError("JWT expired", 401)).toContain("sessão expirou");
    expect(translateDbError("new row violates row-level security policy", 403)).toContain("permissão");
    expect(translateDbError("duplicate key value violates unique constraint")).toContain("já estava salvo");
    expect(translateDbError("Failed to fetch")).toContain("Sem conexão");
    expect(translateDbError("pagamento_nao_encontrado")).toContain("não foi cancelada");
    expect(translateDbError("reserva_nao_encontrada")).toContain("não foi encontrada");
    expect(translateDbError("pagamento_real_sem_provedor")).toContain("provedor");
    expect(translateDbError("boom internal")).not.toContain("boom");
  });
});

describe("rowToTrip", () => {
  it("mapeia a reserva do banco para StoredTrip", () => {
    const trip = rowToTrip({
      id: "trip-1",
      listingId: "l1",
      startDate: "2026-12-20T00:00:00.000Z",
      endDate: "2026-12-22T00:00:00.000Z",
      totalPrice: 300,
      pets: 2,
      nights: 2,
      createdAt: "2026-12-19T00:00:00.000Z",
      service: "hospedagem",
      payment: "pix",
      petIds: '["pet-1"]',
      backupListingId: "l2",
      checkins: '[{"id":"c1","date":"2026-12-20","water":true,"food":true,"mood":"calmo"}]',
    });
    expect(trip.payment).toBe("pix");
    expect(trip.petIds).toEqual(["pet-1"]);
    expect(trip.backupListingId).toBe("l2");
    expect(trip.checkins?.[0].mood).toBe("calmo");
  });
});

describe("listingToRow", () => {
  it("serializa arrays como JSON e liga o dono", () => {
    const listing = {
      id: "meu-espaco-1",
      title: "Quintal",
      description: "Desc",
      city: "Itajaí",
      state: "SC",
      neighborhood: "Centro",
      latitude: -26.925,
      longitude: -48.678,
      service: "hospedagem",
      services: ["hospedagem"],
      price: 90,
      priceUnit: "noite",
      rating: 5,
      reviewCount: 0,
      images: ["/x.jpg"],
      capacity: 2,
      species: ["caes"],
      petSizes: ["pequeno"],
      onlyCats: false,
      yard: true,
      amenities: ["quintal"],
      host: { name: "Eu" },
      reviews: [],
    } as unknown as PetListing;
    const row = listingToRow("user-1", listing);
    expect(row.userId).toBe("user-1");
    expect(row.services).toBe('["hospedagem"]');
    expect(row.specialties).toBe("[]");
    expect(row.latitude).toBe(-26.925);
    expect(row.longitude).toBe(-48.678);
  });
});

describe("friendlyErrorMessage", () => {
  it("nunca vaza Failed to fetch cru", () => {
    expect(friendlyErrorMessage(new TypeError("Failed to fetch"), "x")).toContain("Sem conexão");
    expect(friendlyErrorMessage(new Error("NetworkError when attempting to fetch resource."), "x")).toContain("Sem conexão");
    expect(friendlyErrorMessage(new Error("Load failed"), "x")).toContain("Sem conexão");
  });
  it("mantém mensagem pt-BR já tratada e usa fallback sem erro", () => {
    expect(friendlyErrorMessage(new Error("Sua sessão expirou."), "x")).toContain("sessão expirou");
    expect(friendlyErrorMessage(null, "Não foi possível.")).toBe("Não foi possível.");
  });
});
