import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { toReview } from "@/lib/serializers";

export async function POST(request: Request) {
  await ensureSeeded();

  const user = await getOrCreateUser();
  const body = await request.json().catch(() => null);
  const listingId = typeof body?.listingId === "string" ? body.listingId : "";
  const text = String(body?.text ?? "").trim();

  if (!listingId || text.length < 15) {
    return NextResponse.json(
      { error: "Conte um pouco mais sobre a experiência." },
      { status: 400 },
    );
  }

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
  });

  if (!listing) {
    return NextResponse.json(
      { error: "Espaço não encontrado." },
      { status: 404 },
    );
  }

  const rating = Math.min(5, Math.max(1, Math.trunc(Number(body.rating) || 5)));

  const review = await prisma.review.create({
    data: {
      id: typeof body.id === "string" && body.id ? body.id : undefined,
      listingId,
      userId: user.id,
      author: String(body.author || user.name).slice(0, 80),
      pet: String(body.pet || "Seu pet").slice(0, 120),
      rating,
      date: String(body.date || "").slice(0, 60),
      text: text.slice(0, 2000),
    },
  });

  const reviewCount = listing.reviewCount + 1;
  const ratingAvg =
    Math.round(
      ((listing.rating * listing.reviewCount + rating) / reviewCount) * 100,
    ) / 100;

  await prisma.listing.update({
    where: { id: listingId },
    data: { rating: ratingAvg, reviewCount },
  });

  return NextResponse.json({
    review: toReview(review),
    listing: { id: listingId, rating: ratingAvg, reviewCount },
  });
}
