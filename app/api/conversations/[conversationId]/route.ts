import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toConversation } from "@/lib/serializers";

const HOST_REPLIES = [
  "Oi! Que bom falar com você. Pode me contar um pouco da rotina do seu pet?",
  "Claro, sem problema! Eu mando fotos e recadinhos todos os dias.",
  "Consigo sim. O ideal é marcarmos um Meet & Greet antes, sem custo, para todos ficarem à vontade.",
  "Perfeito! Assim que você confirmar as datas, eu bloqueio a agenda e já organizo o cantinho dele.",
];

export async function POST(
  request: Request,
  { params }: { params: Promise<{ conversationId: string }> },
) {
  const { conversationId } = await params;
  const user = await getOrCreateUser();

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: { host: true },
  });

  if (
    !conversation ||
    (conversation.tutorId !== user.id && conversation.hostId !== user.id)
  ) {
    return NextResponse.json(
      { error: "Conversa não encontrada." },
      { status: 404 },
    );
  }

  const body = await request.json().catch(() => null);
  const action = body?.action;

  if (action === "send") {
    if (conversation.blocked) {
      return NextResponse.json(
        { error: "Esta conversa está bloqueada." },
        { status: 400 },
      );
    }

    const text = String(body?.text ?? "").trim().slice(0, 2000);

    if (!text) {
      return NextResponse.json(
        { error: "Escreva uma mensagem." },
        { status: 400 },
      );
    }

    const isTutor = conversation.tutorId === user.id;

    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: user.id,
        from: isTutor ? "tutor" : "host",
        text,
      },
    });

    // Seeded hosts have no login, so they answer automatically.
    if (isTutor && conversation.host.isSeed) {
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderId: conversation.hostId,
          from: "host",
          text: HOST_REPLIES[Math.floor(Math.random() * HOST_REPLIES.length)],
        },
      });
    }

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });
  } else if (action === "read") {
    await prisma.message.updateMany({
      where: {
        conversationId: conversation.id,
        senderId: { not: user.id },
        readAt: null,
      },
      data: { readAt: new Date() },
    });
  } else if (action === "block") {
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { blocked: !conversation.blocked },
    });
  } else {
    return NextResponse.json(
      { error: "Ação inválida." },
      { status: 400 },
    );
  }

  const fresh = await prisma.conversation.findUniqueOrThrow({
    where: { id: conversation.id },
    include: { messages: { orderBy: { createdAt: "asc" } }, tutor: true },
  });

  return NextResponse.json({
    conversation: toConversation(fresh, user.id),
  });
}
