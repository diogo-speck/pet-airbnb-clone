import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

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
