import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toPet } from "@/lib/serializers";

const SIZES = ["pequeno", "medio", "grande"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ petId: string }> },
) {
  const { petId } = await params;
  const user = await getOrCreateUser();
  const body = await request.json().catch(() => null);

  if (!body) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const existing = await prisma.pet.findFirst({
    where: { id: petId, userId: user.id },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Pet não encontrado." },
      { status: 404 },
    );
  }

  const pet = await prisma.pet.update({
    where: { id: petId },
    data: {
      name:
        typeof body.name === "string" && body.name.trim().length >= 2
          ? body.name.trim().slice(0, 60)
          : existing.name,
      species:
        body.species === "gatos" ||
        body.species === "caes" ||
        body.species === "exoticos"
          ? body.species
          : existing.species,
      size: SIZES.includes(body.size) ? body.size : existing.size,
      age:
        typeof body.age === "string" && body.age.trim()
          ? body.age.trim().slice(0, 40)
          : existing.age,
      breed:
        typeof body.breed === "string"
          ? body.breed.trim().slice(0, 60) || null
          : existing.breed,
      notes:
        typeof body.notes === "string"
          ? body.notes.trim().slice(0, 600) || null
          : existing.notes,
    },
  });

  return NextResponse.json({ pet: toPet(pet) });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ petId: string }> },
) {
  const { petId } = await params;
  const user = await getOrCreateUser();

  await prisma.pet.deleteMany({ where: { id: petId, userId: user.id } });

  return NextResponse.json({ ok: true });
}
