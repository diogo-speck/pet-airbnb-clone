import { NextResponse } from "next/server";

import { getOrCreateUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { buildState } from "@/lib/state";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const user = await getOrCreateUser();
  const state = await buildState(user);

  return NextResponse.json(state);
}
