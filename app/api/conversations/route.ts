import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { toConversation } from "@/lib/serializers";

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
    include: { user: true },
  });

  if (!listing) {
    return NextResponse.json(
      { error: "Espaço não encontrado." },
      { status: 404 },
    );
  }

  if (listing.userId === user.id) {
    return NextResponse.json(
      { error: "Você é o anfitrião deste espaço." },
      { status: 400 },
    );
  }

  const existing = await prisma.conversation.findUnique({
    where: { listingId_tutorId: { listingId, tutorId: user.id } },
    include: { messages: { orderBy: { createdAt: "asc" } }, tutor: true },
  });

  if (existing) {
    return NextResponse.json({
      conversationId: existing.id,
      conversation: toConversation(existing, user.id),
    });
  }

  const created = await prisma.conversation.create({
    data: {
      id: typeof body.id === "string" && body.id ? body.id : undefined,
      listingId,
      tutorId: user.id,
      hostId: listing.userId,
      hostName: listing.user.name,
    },
    include: { messages: { orderBy: { createdAt: "asc" } }, tutor: true },
  });

  return NextResponse.json({
    conversationId: created.id,
    conversation: toConversation(created, user.id),
  });
}
