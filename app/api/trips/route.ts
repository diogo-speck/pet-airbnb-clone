import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { toTrip } from "@/lib/serializers";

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
      pets: Math.max(1, Math.trunc(Number(body.pets) || 1)),
      nights: Math.max(1, Math.trunc(Number(body.nights) || 1)),
      payment: body.payment === "cartao" ? "cartao" : "pix",
      petIds: Array.isArray(body.petIds)
        ? JSON.stringify(body.petIds)
        : null,
      careNotes:
        typeof body.careNotes === "string" && body.careNotes.trim()
          ? body.careNotes.trim().slice(0, 1000)
          : null,
    },
  });

  return NextResponse.json({ trip: toTrip(trip) });
}
