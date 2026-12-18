import { NextResponse } from "next/server";

import {
  createSession,
  getSessionUser,
  hashPassword,
  publicUser,
} from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";

export async function POST(request: Request) {
  await ensureSeeded();

  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const phone = String(body?.phone ?? "").trim();
  const password = String(body?.password ?? "");

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Informe seu nome completo." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Informe um e-mail válido." },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "A senha precisa ter pelo menos 8 caracteres." },
      { status: 400 },
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    return NextResponse.json(
      { error: "Este e-mail já está cadastrado. Entre com sua senha." },
      { status: 409 },
    );
  }

  const current = await getSessionUser();

  if (current && !current.isGuest) {
    return NextResponse.json(
      { error: "Saia da conta atual para criar outra." },
      { status: 400 },
    );
  }

  const hashedPassword = await hashPassword(password);

  if (current && current.isGuest) {
    const user = await prisma.user.update({
      where: { id: current.id },
      data: {
        name,
        email,
        phone: phone || null,
        hashedPassword,
        isGuest: false,
      },
    });

    return NextResponse.json({ user: publicUser(user) });
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      hashedPassword,
      image: "/images/avatars/voce.jpg",
    },
  });

  await createSession(user.id);
  return NextResponse.json({ user: publicUser(user) });
}
