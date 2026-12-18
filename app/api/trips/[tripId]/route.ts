import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toTrip } from "@/lib/serializers";
import type { TripCheckin, TripMood } from "@/lib/pet-types";

const MOODS: TripMood[] = ["calmo", "agitado", "apatico"];

function parseCheckins(value: string | null): TripCheckin[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as TripCheckin[]) : [];
  } catch {
    return [];
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ tripId: string }> },
) {
  const { tripId } = await params;
  const user = await getOrCreateUser();
  const body = await request.json().catch(() => null);

  if (!body || typeof body.action !== "string") {
    return NextResponse.json(
      { error: "Ação inválida." },
      { status: 400 },
    );
  }

  const trip = await prisma.reservation.findFirst({
    where: { id: tripId, userId: user.id },
  });

  if (!trip) {
    return NextResponse.json(
      { error: "Reserva não encontrada." },
      { status: 404 },
    );
  }

  if (body.action === "failover") {
    if (!trip.backupListingId) {
      return NextResponse.json(
        { error: "Esta reserva não tem anfitrião reserva." },
        { status: 400 },
      );
    }

    const backup = await prisma.listing.findUnique({
      where: { id: trip.backupListingId },
    });

    if (!backup) {
      return NextResponse.json(
        { error: "Anfitrião reserva não está mais disponível." },
        { status: 400 },
      );
    }

    const updated = await prisma.reservation.update({
      where: { id: trip.id },
      data: {
        listingId: backup.id,
        backupListingId: null,
        failoverAt: new Date(),
      },
    });

    return NextResponse.json({ trip: toTrip(updated) });
  }

  if (body.action === "report") {
    const reportNotes =
      typeof body.reportNotes === "string"
        ? body.reportNotes.trim().slice(0, 1500)
        : "";

    const updated = await prisma.reservation.update({
      where: { id: trip.id },
      data: { reportNotes: reportNotes || null },
    });

    return NextResponse.json({ trip: toTrip(updated) });
  }

  if (body.action === "checkin") {
    const checkins = parseCheckins(trip.checkins);
    const mood: TripMood = MOODS.includes(body.mood) ? body.mood : "calmo";
    const entry: TripCheckin = {
      id: crypto.randomUUID().slice(0, 8),
      date: new Date().toISOString(),
      water: Boolean(body.water),
      food: Boolean(body.food),
      mood,
      note:
        typeof body.note === "string" && body.note.trim()
          ? body.note.trim().slice(0, 300)
          : undefined,
    };
    const next = [...checkins, entry].slice(-30);

    const updated = await prisma.reservation.update({
      where: { id: trip.id },
      data: { checkins: JSON.stringify(next) },
    });

    return NextResponse.json({ trip: toTrip(updated) });
  }

  return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ tripId: string }> },
) {
  const { tripId } = await params;
  const user = await getOrCreateUser();

  await prisma.reservation.deleteMany({
    where: { id: tripId, userId: user.id },
  });

  return NextResponse.json({ ok: true });
}
