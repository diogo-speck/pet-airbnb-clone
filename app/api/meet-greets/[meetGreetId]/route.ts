import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ meetGreetId: string }> },
) {
  const { meetGreetId } = await params;
  const user = await getOrCreateUser();

  await prisma.meetGreet.deleteMany({
    where: { id: meetGreetId, userId: user.id },
  });

  return NextResponse.json({ ok: true });
}
