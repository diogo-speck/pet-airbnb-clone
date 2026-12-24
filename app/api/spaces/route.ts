import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { approximateCoordinates, isValidCoordinates } from "@/lib/geo";
import { ensureSeeded } from "@/lib/seed";
import { toListing } from "@/lib/serializers";

export async function POST(request: Request) {
  await ensureSeeded();

  const user = await getOrCreateUser();
  const body = await request.json().catch(() => null);

  if (
    !body ||
    typeof body.title !== "string" ||
    typeof body.description !== "string"
  ) {
    return NextResponse.json(
      { error: "Dados do espaço inválidos." },
      { status: 400 },
    );
  }

  const specialties: string[] = Array.isArray(body.specialties)
    ? body.specialties
    : [];
  const exclusiveOnly =
    Boolean(body.exclusiveOnly) || specialties.includes("exclusivo");
  const capacity = exclusiveOnly
    ? 1
    : Math.min(10, Math.max(1, Math.trunc(Number(body.capacity) || 1)));

  const listing = await prisma.listing.create({
    data: {
      id:
        typeof body.id === "string" && body.id
          ? body.id
          : `space-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      title: body.title.slice(0, 120),
      description: body.description.slice(0, 2000),
      city: String(body.city ?? "São Paulo"),
      state: String(body.state ?? "SP"),
      neighborhood: String(body.neighborhood ?? "Centro"),
      ...(isValidCoordinates(body)
        ? approximateCoordinates(body)
        : { latitude: null, longitude: null }),
      service: String(body.service ?? "hospedagem"),
      services: JSON.stringify(
        Array.isArray(body.services) ? body.services : [body.service ?? "hospedagem"],
      ),
      price: Math.max(10, Math.round(Number(body.price) || 10)),
      priceUnit: String(body.priceUnit ?? "noite"),
      serviceRates: body.serviceRates
        ? JSON.stringify(body.serviceRates)
        : null,
      rating: 5,
      reviewCount: 0,
      isNew: true,
      images: JSON.stringify(
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["/images/pet/l1.jpg"],
      ),
      capacity,
      species: JSON.stringify(
        Array.isArray(body.species) ? body.species : ["caes", "gatos"],
      ),
      petSizes: JSON.stringify(
        Array.isArray(body.petSizes)
          ? body.petSizes
          : ["pequeno", "medio", "grande"],
      ),
      onlyCats: Boolean(body.onlyCats),
      yard: Boolean(body.yard),
      amenities: JSON.stringify(
        Array.isArray(body.amenities) ? body.amenities : [],
      ),
      typicalDay:
        typeof body.typicalDay === "string" ? body.typicalDay : null,
      experience:
        typeof body.experience === "string" ? body.experience : null,
      acceptsPuppies: Boolean(body.acceptsPuppies),
      acceptsSeniors: Boolean(body.acceptsSeniors),
      offersMedication: Boolean(body.offersMedication),
      specialties: JSON.stringify(specialties),
      exoticSpecies: JSON.stringify(
        Array.isArray(body.exoticSpecies) ? body.exoticSpecies : [],
      ),
      accessible: Boolean(body.accessible),
      nonSlip: Boolean(body.nonSlip),
      ramps: Boolean(body.ramps),
      nightLight: Boolean(body.nightLight),
      insulinSupport: Boolean(body.insulinSupport),
      catification: Boolean(body.catification),
      highWalls: Boolean(body.highWalls),
      quietSpace: Boolean(body.quietSpace),
      offPeakWalks: Boolean(body.offPeakWalks),
      terrariumPower: Boolean(body.terrariumPower),
      humidityControl: Boolean(body.humidityControl),
      liveFood: Boolean(body.liveFood),
      vetStudent: Boolean(body.vetStudent),
      exclusiveOnly,
    },
  });

  if (!user.since || !user.bio) {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        since: user.since ?? new Date().getFullYear(),
        bio: user.bio ?? "Anfitrião no HospedaPet.",
      },
    });
  }

  const fresh = await prisma.listing.findUniqueOrThrow({
    where: { id: listing.id },
    include: { user: true, reviews: true },
  });

  return NextResponse.json({ listing: toListing(fresh) });
}
