import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { toPet } from "@/lib/serializers";

const SIZES = ["pequeno", "medio", "grande"];

export async function POST(request: Request) {
  await ensureSeeded();

  const user = await getOrCreateUser();
  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Dê um nome para o seu pet." },
      { status: 400 },
    );
  }

  const pet = await prisma.pet.create({
    data: {
      id: typeof body.id === "string" && body.id ? body.id : undefined,
      userId: user.id,
      name: name.slice(0, 60),
      species:
        body.species === "gatos" || body.species === "exoticos"
          ? body.species
          : "caes",
      size: SIZES.includes(body.size) ? body.size : "medio",
      age: String(body.age ?? "idade não informada").slice(0, 40),
      breed: body.breed ? String(body.breed).slice(0, 60) : null,
      notes: body.notes ? String(body.notes).slice(0, 600) : null,
    },
  });

  return NextResponse.json({ pet: toPet(pet) });
}
