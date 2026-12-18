import type { User } from "@prisma/client";

import { getStaticBlocks } from "@/app/components/pet/data";
import { prisma } from "./db";
import {
  toConversation,
  toListing,
  toMeetGreet,
  toPet,
  toReview,
  toTrip,
} from "./serializers";

export async function buildState(user: User) {
  const [
    listings,
    favorites,
    reservations,
    allReservations,
    pets,
    conversations,
    meetGreets,
    reviews,
  ] = await Promise.all([
    prisma.listing.findMany({
      include: {
        user: true,
        reviews: { where: { userId: null }, orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.favorite.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.reservation.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.reservation.findMany({
      select: { listingId: true, startDate: true, endDate: true },
    }),
    prisma.pet.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.conversation.findMany({
      where: { OR: [{ tutorId: user.id }, { hostId: user.id }] },
      include: {
        messages: { orderBy: { createdAt: "asc" } },
        tutor: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.meetGreet.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.review.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const blocks = [
    ...getStaticBlocks().map((block) => ({
      listingId: block.listingId,
      startDate: block.startDate.toISOString(),
      endDate: block.endDate.toISOString(),
    })),
    ...allReservations.map((reservation) => ({
      listingId: reservation.listingId,
      startDate: reservation.startDate.toISOString(),
      endDate: reservation.endDate.toISOString(),
    })),
  ];

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      isGuest: user.isGuest,
      image: user.image,
    },
    favorites: favorites.map((favorite) => favorite.listingId),
    trips: reservations.map(toTrip),
    listings: listings.map(toListing),
    blocks,
    pets: pets.map(toPet),
    conversations: conversations.map((conversation) =>
      toConversation(conversation, user.id),
    ),
    meetGreets: meetGreets.map(toMeetGreet),
    userReviews: reviews.map(toReview),
  };
}
