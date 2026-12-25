import type {
  Conversation,
  Listing,
  MeetGreet,
  Message,
  Pet,
  Reservation,
  Review,
  User,
} from "@prisma/client";

import type {
  ExoticSpeciesId,
  Host,
  PetListing,
  PetSizeId,
  ServiceId,
  SpeciesId,
  SpecialtyId,
} from "@/app/components/pet/data";
import type {
  ChatMessage,
  StoredConversation,
  StoredMeetGreet,
  StoredPet,
  StoredReview,
  StoredTrip,
  TripCheckin,
} from "./pet-types";

type ListingRow = Listing & { user: User; reviews: Review[] };
type ConversationRow = Conversation & { messages: Message[]; tutor: User };

function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function toListing(row: ListingRow): PetListing {
  const host: Host = {
    id: row.user.id,
    name: row.user.name,
    avatar: row.user.image ?? null,
    since: row.user.since ?? new Date(row.user.createdAt).getFullYear(),
    superhost: row.user.superhost,
    bio: row.user.bio ?? "Anfitrião no HospedaPet.",
    responseTime: row.user.responseTime ?? "Responde em até 1 hora",
    backgroundCheck:
      row.user.backgroundCheck === "avancado"
        ? "avancado"
        : row.user.backgroundCheck === "basico"
          ? "basico"
          : undefined,
    repeatClientsPct: row.user.repeatClientsPct ?? undefined,
    responseRate: row.user.responseRate ?? undefined,
  };

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    city: row.city,
    state: row.state,
    neighborhood: row.neighborhood,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
    service: row.service as ServiceId,
    services: parseJson<ServiceId[]>(row.services, []),
    price: row.price,
    priceUnit: row.priceUnit,
    serviceRates: parseJson<Partial<Record<ServiceId, number>> | undefined>(
      row.serviceRates,
      undefined,
    ),
    rating: row.rating,
    reviewCount: row.reviewCount,
    isNew: row.isNew || undefined,
    paused: row.paused || undefined,
    images: parseJson<string[]>(row.images, []),
    capacity: row.capacity,
    species: parseJson<SpeciesId[]>(row.species, []),
    petSizes: parseJson<PetSizeId[]>(row.petSizes, []),
    onlyCats: row.onlyCats,
    yard: row.yard,
    amenities: parseJson<string[]>(row.amenities, []),
    host,
    reviews: row.reviews
      .filter((review) => review.userId === null)
      .map((review) => ({
        id: review.id,
        author: review.author,
        pet: review.pet,
        rating: review.rating,
        date: review.date,
        text: review.text,
      })),
    typicalDay: row.typicalDay ?? undefined,
    experience: row.experience ?? undefined,
    acceptsPuppies: row.acceptsPuppies || undefined,
    acceptsSeniors: row.acceptsSeniors || undefined,
    offersMedication: row.offersMedication || undefined,
    specialties: parseJson<SpecialtyId[]>(row.specialties, []),
    exoticSpecies: parseJson<ExoticSpeciesId[]>(row.exoticSpecies, []),
    accessible: row.accessible || undefined,
    nonSlip: row.nonSlip || undefined,
    ramps: row.ramps || undefined,
    nightLight: row.nightLight || undefined,
    insulinSupport: row.insulinSupport || undefined,
    catification: row.catification || undefined,
    highWalls: row.highWalls || undefined,
    quietSpace: row.quietSpace || undefined,
    offPeakWalks: row.offPeakWalks || undefined,
    terrariumPower: row.terrariumPower || undefined,
    humidityControl: row.humidityControl || undefined,
    liveFood: row.liveFood || undefined,
    vetStudent: row.vetStudent || undefined,
    exclusiveOnly: row.exclusiveOnly || undefined,
  };
}

export function toTrip(row: Reservation): StoredTrip {
  return {
    id: row.id,
    listingId: row.listingId,
    startDate: row.startDate.toISOString(),
    endDate: row.endDate.toISOString(),
    totalPrice: row.totalPrice,
    pets: row.pets,
    nights: row.nights,
    createdAt: row.createdAt.toISOString(),
    service: (row.service ?? undefined) as ServiceId | undefined,
    payment: row.payment === "cartao" ? "cartao" : row.payment === "pix" ? "pix" : undefined,
    petIds: parseJson<string[] | undefined>(row.petIds, undefined),
    careNotes: row.careNotes ?? undefined,
    backupListingId: row.backupListingId ?? undefined,
    failoverAt: row.failoverAt ? row.failoverAt.toISOString() : undefined,
    shareToken: row.shareToken ?? undefined,
    reportNotes: row.reportNotes ?? undefined,
    checkins: parseJson<TripCheckin[] | undefined>(row.checkins, undefined),
  };
}

export function toPet(row: Pet): StoredPet {
  return {
    id: row.id,
    name: row.name,
    species: row.species as SpeciesId,
    size: row.size as PetSizeId,
    age: row.age,
    breed: row.breed ?? undefined,
    notes: row.notes ?? undefined,
  };
}

export function toConversation(
  row: ConversationRow,
  currentUserId: string,
): StoredConversation {
  const isTutor = row.tutorId === currentUserId;

  const messages: ChatMessage[] = row.messages.map((message) => ({
    id: message.id,
    from: message.senderId === currentUserId ? "tutor" : "host",
    text: message.text,
    at: message.createdAt.toISOString(),
  }));

  const unread = row.messages.filter(
    (message) => message.senderId !== currentUserId && !message.readAt,
  ).length;

  return {
    id: row.id,
    listingId: row.listingId,
    hostName: isTutor ? row.hostName : row.tutor.name,
    messages,
    unread,
    blocked: row.blocked,
  };
}

export function toMeetGreet(row: MeetGreet): StoredMeetGreet {
  return {
    id: row.id,
    listingId: row.listingId,
    date: row.date,
    time: row.time,
    note: row.note,
    status: row.status as StoredMeetGreet["status"],
    createdAt: row.createdAt.toISOString(),
  };
}

export function toReview(row: Review): StoredReview {
  return {
    id: row.id,
    listingId: row.listingId,
    author: row.author,
    pet: row.pet,
    rating: row.rating,
    date: row.date,
    text: row.text,
    createdAt: row.createdAt.toISOString(),
  };
}
