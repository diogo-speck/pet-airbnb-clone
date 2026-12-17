import { NextResponse } from "next/server";

/**
 * Legacy NextAuth proxy isolated from the static Space build: the demo has
 * no login, so requests simply pass through (and static export ignores it).
 */
export function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/trips", "/reservations", "/properties", "/favorites"],
};
