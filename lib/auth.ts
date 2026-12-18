import { randomBytes } from "crypto";
import bcrypt from "bcrypt";
import { cookies } from "next/headers";
import type { User } from "@prisma/client";

import { prisma } from "./db";
import type { SessionUser } from "./pet-types";

const COOKIE_NAME = "hospedapet_session";
const SESSION_DAYS = 30;

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function publicUser(user: User): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    isGuest: user.isGuest,
    image: user.image,
  };
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({ data: { token, userId, expiresAt } });

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!session || session.expiresAt < new Date()) {
    return null;
  }

  return session.user;
}

/**
 * Returns the logged-in user or creates a guest account for this browser.
 * Guests can explore, book and publish; registering upgrades the same account.
 */
export async function getOrCreateUser(): Promise<User> {
  const existing = await getSessionUser();

  if (existing) {
    return existing;
  }

  const user = await prisma.user.create({
    data: {
      name: "Visitante",
      isGuest: true,
      image: "/images/avatars/voce.jpg",
    },
  });

  await createSession(user.id);
  return user;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;

  if (token) {
    await prisma.session.deleteMany({ where: { token } });
  }

  store.delete(COOKIE_NAME);
}
