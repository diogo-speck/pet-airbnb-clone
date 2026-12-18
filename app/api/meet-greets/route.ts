import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { toMeetGreet } from "@/lib/serializers";

export async function POST(request: Request) {
  await ensureSeeded();

  const user = await getOrCreateUser();
  const body = await request.json().catch(() => null);
  const listingId = typeof body?.listingId === "string" ? body.listingId : "";
  const date = typeof body?.date === "string" ? body.date : "";
  const time = typeof body?.time === "string" ? body.time : "";

  if (!listingId || !date || !time) {
    return NextResponse.json(
      { error: "Informe o dia e o horário do encontro." },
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

  const meetGreet = await prisma.meetGreet.create({
    data: {
      id: typeof body.id === "string" && body.id ? body.id : undefined,
      userId: user.id,
      listingId,
      date: date.slice(0, 20),
      time: time.slice(0, 10),
      note: String(body.note ?? "").slice(0, 400),
      status: "confirmado",
    },
  });

  return NextResponse.json({ meetGreet: toMeetGreet(meetGreet) });
}
