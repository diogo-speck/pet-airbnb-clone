import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { toTrip } from "@/lib/serializers";

function parseList(value: string | null | undefined): string[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  await ensureSeeded();

  const user = await getOrCreateUser();
  const body = await request.json().catch(() => null);

  if (!body || typeof body.listingId !== "string") {
    return NextResponse.json(
      { error: "Dados da reserva inválidos." },
      { status: 400 },
    );
  }

  const listing = await prisma.listing.findUnique({
    where: { id: body.listingId },
  });

  if (!listing) {
    return NextResponse.json(
      { error: "Espaço não encontrado." },
      { status: 404 },
    );
  }

  const startDate = new Date(body.startDate);
  const endDate = new Date(body.endDate);

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime()) ||
    endDate < startDate
  ) {
    return NextResponse.json({ error: "Datas inválidas." }, { status: 400 });
  }

  const petsCount = Math.max(1, Math.trunc(Number(body.pets) || 1));
  const listingSpecies = parseList(listing.species);
  const candidates = await prisma.listing.findMany({
    where: { id: { not: listing.id }, city: listing.city },
    orderBy: { rating: "desc" },
  });
  const compatible = candidates.filter((candidate) => {
    if (candidate.capacity < petsCount) {
      return false;
    }
    if (listing.exclusiveOnly && !candidate.exclusiveOnly) {
      return false;
    }
    const candidateSpecies = parseList(candidate.species);
    return candidateSpecies.some((species) => listingSpecies.includes(species));
  });
  const backup =
    compatible.find((candidate) => candidate.service === listing.service) ??
    compatible[0];

  const trip = await prisma.reservation.create({
    data: {
      id: typeof body.id === "string" && body.id ? body.id : undefined,
      userId: user.id,
      listingId: listing.id,
      service:
        typeof body.service === "string" ? body.service : listing.service,
      startDate,
      endDate,
      totalPrice: Math.max(0, Math.round(Number(body.totalPrice) || 0)),
      pets: petsCount,
      nights: Math.max(1, Math.trunc(Number(body.nights) || 1)),
      payment: body.payment === "cartao" ? "cartao" : "pix",
      petIds: Array.isArray(body.petIds)
        ? JSON.stringify(body.petIds)
        : null,
      careNotes:
        typeof body.careNotes === "string" && body.careNotes.trim()
          ? body.careNotes.trim().slice(0, 1000)
          : null,
      backupListingId: backup?.id ?? null,
      shareToken: crypto.randomUUID().replace(/-/g, "").slice(0, 12),
    },
  });

  return NextResponse.json({ trip: toTrip(trip) });
}
