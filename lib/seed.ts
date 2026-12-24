import { addDays } from "date-fns";
import bcrypt from "bcrypt";

import { PET_LISTINGS, stayTotal, type PetListing } from "@/app/components/pet/data";
import { prisma } from "./db";

let seedPromise: Promise<void> | null = null;

/** Seeds the database once per process, creating any missing listings. */
export function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = seed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }

  return seedPromise;
}

function slug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function nicheFields(listing: PetListing) {
  return {
    specialties: JSON.stringify(listing.specialties ?? []),
    exoticSpecies: JSON.stringify(listing.exoticSpecies ?? []),
    accessible: Boolean(listing.accessible),
    nonSlip: Boolean(listing.nonSlip),
    ramps: Boolean(listing.ramps),
    nightLight: Boolean(listing.nightLight),
    insulinSupport: Boolean(listing.insulinSupport),
    catification: Boolean(listing.catification),
    highWalls: Boolean(listing.highWalls),
    quietSpace: Boolean(listing.quietSpace),
    offPeakWalks: Boolean(listing.offPeakWalks),
    terrariumPower: Boolean(listing.terrariumPower),
    humidityControl: Boolean(listing.humidityControl),
    liveFood: Boolean(listing.liveFood),
    vetStudent: Boolean(listing.vetStudent),
    exclusiveOnly: Boolean(listing.exclusiveOnly),
  };
}

async function seed() {
  // Rename accounts created before the HospedaPet brand change.
  const legacyDemo = await prisma.user.findUnique({
    where: { email: "demo@colo.app" },
  });
  const currentDemo = await prisma.user.findUnique({
    where: { email: "demo@hospedapet.app" },
  });

  if (legacyDemo && !currentDemo) {
    await prisma.user.update({
      where: { id: legacyDemo.id },
      data: {
        email: "demo@hospedapet.app",
        hashedPassword: await bcrypt.hash("hospedapet1234", 10),
      },
    });
  }

  const legacyHosts = await prisma.user.findMany({
    where: { email: { endsWith: "@colo.demo" } },
    select: { id: true, email: true },
  });

  for (const host of legacyHosts) {
    const email = host.email?.replace("@colo.demo", "@hospedapet.demo");

    if (!email) {
      continue;
    }

    const taken = await prisma.user.findUnique({ where: { email } });

    if (!taken) {
      await prisma.user.update({ where: { id: host.id }, data: { email } });
    }
  }

  const hostIds = new Map<string, string>();

  for (const listing of PET_LISTINGS) {
    if (hostIds.has(listing.host.name)) {
      continue;
    }

    const email = `${slug(listing.host.name)}@hospedapet.demo`;
    const profile = {
      name: listing.host.name,
      image: listing.host.avatar,
      isSeed: true,
      bio: listing.host.bio,
      since: listing.host.since,
      superhost: listing.host.superhost,
      responseTime: listing.host.responseTime,
      backgroundCheck: listing.host.backgroundCheck ?? null,
      repeatClientsPct: listing.host.repeatClientsPct ?? null,
      responseRate: listing.host.responseRate ?? null,
    };

    const host = await prisma.user.upsert({
      where: { email },
      update: profile,
      create: { ...profile, email },
    });

    hostIds.set(listing.host.name, host.id);
  }

  for (const listing of PET_LISTINGS) {
    const existing = await prisma.listing.findUnique({
      where: { id: listing.id },
    });

    if (existing) {
      // Keep niche attributes in sync with the seed data.
      await prisma.listing.update({
        where: { id: listing.id },
        data: {
          ...nicheFields(listing),
          latitude: listing.latitude ?? null,
          longitude: listing.longitude ?? null,
        },
      });
      continue;
    }

    await prisma.listing.create({
      data: {
        id: listing.id,
        userId: hostIds.get(listing.host.name)!,
        title: listing.title,
        description: listing.description,
        city: listing.city,
        state: listing.state,
        neighborhood: listing.neighborhood,
        latitude: listing.latitude ?? null,
        longitude: listing.longitude ?? null,
        service: listing.service,
        services: JSON.stringify(listing.services),
        price: listing.price,
        priceUnit: listing.priceUnit,
        serviceRates: listing.serviceRates
          ? JSON.stringify(listing.serviceRates)
          : null,
        rating: listing.rating,
        reviewCount: listing.reviewCount,
        isNew: Boolean(listing.isNew),
        images: JSON.stringify(listing.images),
        capacity: listing.capacity,
        species: JSON.stringify(listing.species),
        petSizes: JSON.stringify(listing.petSizes),
        onlyCats: listing.onlyCats,
        yard: listing.yard,
        amenities: JSON.stringify(listing.amenities),
        typicalDay: listing.typicalDay ?? null,
        experience: listing.experience ?? null,
        acceptsPuppies: Boolean(listing.acceptsPuppies),
        acceptsSeniors: Boolean(listing.acceptsSeniors),
        offersMedication: Boolean(listing.offersMedication),
        ...nicheFields(listing),
      },
    });

    for (const review of listing.reviews) {
      await prisma.review.create({
        data: {
          listingId: listing.id,
          author: review.author,
          pet: review.pet,
          rating: review.rating,
          date: review.date,
          text: review.text,
        },
      });
    }
  }

  // Backfill share tokens for reservations created before the tracking link.
  const missingTokens = await prisma.reservation.findMany({
    where: { shareToken: null },
    select: { id: true },
  });

  for (const row of missingTokens) {
    await prisma.reservation.update({
      where: { id: row.id },
      data: { shareToken: crypto.randomUUID().replace(/-/g, "").slice(0, 12) },
    });
  }

  // Demo tutor account: demo@hospedapet.app / hospedapet1234
  const demo = await prisma.user.findUnique({
    where: { email: "demo@hospedapet.app" },
  });

  if (demo) {
    return;
  }

  const demoUser = await prisma.user.create({
    data: {
      name: "Você",
      email: "demo@hospedapet.app",
      phone: "(11) 99999-0000",
      hashedPassword: await bcrypt.hash("hospedapet1234", 10),
      image: "/images/avatars/voce.jpg",
    },
  });

  await prisma.pet.create({
    data: {
      userId: demoUser.id,
      name: "Luna",
      species: "gatos",
      size: "pequeno",
      age: "4 anos",
      breed: "SRD",
      notes:
        "Gata calma e curiosa. Toma remédio para a tireoide às 8h e adora um arranhador perto da janela.",
    },
  });

  for (const listingId of [
    "refugio-gatos-pinheiros",
    "casa-praia-florianopolis",
  ]) {
    await prisma.favorite.create({
      data: { userId: demoUser.id, listingId },
    });
  }

  const base = new Date();
  base.setHours(12, 0, 0, 0);
  const start = addDays(base, 18);
  const end = addDays(base, 21);

  await prisma.reservation.create({
    data: {
      id: "demo-floripa",
      userId: demoUser.id,
      listingId: "casa-praia-florianopolis",
      startDate: start,
      endDate: end,
      totalPrice: stayTotal(189, 3).total,
      pets: 1,
      nights: 3,
      service: "hospedagem",
      payment: "pix",
      shareToken: crypto.randomUUID().replace(/-/g, "").slice(0, 12),
    },
  });

  const marinaId = hostIds.get("Marina Costa");

  if (!marinaId) {
    return;
  }

  const now = new Date();
  const conversation = await prisma.conversation.create({
    data: {
      id: "conv-casa-vila-madalena",
      listingId: "casa-vila-madalena",
      tutorId: demoUser.id,
      hostId: marinaId,
      hostName: "Marina Costa",
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      senderId: demoUser.id,
      from: "tutor",
      text: "Oi, Marina! A Luna é bem calminha e passa o dia no sofá. Você consegue aplicar o remédio dela às 8h?",
      readAt: now,
      createdAt: addDays(now, -1),
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      senderId: marinaId,
      from: "host",
      text: "Oi! Consigo sim. Na adaptação os gatos ficam em um cantinho separado e eu mando foto do remédio todos os dias. Podemos marcar um Meet & Greet esta semana?",
      createdAt: now,
    },
  });
}
