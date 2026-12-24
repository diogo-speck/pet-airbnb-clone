import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export async function POST(request: Request) {
  await ensureSeeded();

  const user = await getOrCreateUser();
  const body = await request.json().catch(() => null);
  const listingId = typeof body?.listingId === "string" ? body.listingId : "";

  if (!listingId) {
    return NextResponse.json(
      { error: "Espaço não informado." },
      { status: 400 },
    );
  }

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: { id: true },
  });

  if (!listing) {
    return NextResponse.json(
      { error: "Espaço não encontrado." },
      { status: 404 },
    );
  }

  const existing = await prisma.favorite.findUnique({
    where: { userId_listingId: { userId: user.id, listingId } },
  });

  // Intenção explícita quando enviada; sem ela, alterna (compatível).
  const on = typeof body?.on === "boolean" ? body.on : !existing;
  if (on && !existing) {
    await prisma.favorite.create({ data: { userId: user.id, listingId } });
  } else if (!on && existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { listingId: true },
  });

  return NextResponse.json({
    favorites: favorites.map((favorite) => favorite.listingId),
    added: on,
  });
}
