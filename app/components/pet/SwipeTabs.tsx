"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useAuthModal } from "@/app/hooks/usePetUI";
import { useDemo } from "./DemoProvider";
import {
  readPreferences,
  usePreferences,
  type SwipeSensitivity,
} from "./preferences";

/**
 * Arrastar horizontalmente troca de aba na ordem da barra inferior,
 * como um carrossel de telas. Só nas raízes das abas e em telas
 * estreitas; nunca sobre carrosséis horizontais, mapas, campos,
 * botões, links ou diálogos — nesses lugares o gesto é deles.
 * A troca é anunciada para leitor de tela e a animação respeita
 * prefers-reduced-motion (CSS).
 */
const TABS = [
  { path: "/", label: "Início" },
  { path: "/favoritos", label: "Favoritos" },
  { path: "/reservas", label: "Reservas" },
  { path: "/mensagens", label: "Mensagens" },
  { path: "/perfil", label: "Perfil" },
] as const;

/**
 * Decide se o gesto troca de aba. Antes: só distância longa (>= 72px
 * em até 700ms, ângulo 1,6x) — o Diogo achou pouco sensível. Agora:
 * distância menor OU um "flick" curto e rápido, com ângulo um pouco
 * mais tolerante, sem virar rolagem vertical disfarçada.
 */
export const SWIPE_THRESHOLDS: Record<
  SwipeSensitivity,
  { distance: number; flickDistance: number; flickVelocity: number }
> = {
  normal: { distance: 48, flickDistance: 24, flickVelocity: 0.35 },
  alta: { distance: 32, flickDistance: 16, flickVelocity: 0.25 },
};

export function decideSwipe(
  dx: number,
  dy: number,
  durationMs: number,
  sensitivity: SwipeSensitivity,
): "left" | "right" | null {
  if (durationMs > 600) return null;
  if (Math.abs(dy) > 64) return null;
  if (Math.abs(dx) < Math.abs(dy) * 1.4) return null;
  const { distance, flickDistance, flickVelocity } =
    SWIPE_THRESHOLDS[sensitivity];
  const velocity = Math.abs(dx) / Math.max(durationMs, 1);
  const longEnough = Math.abs(dx) >= distance;
  const flick = Math.abs(dx) >= flickDistance && velocity >= flickVelocity;
  if (!longEnough && !flick) return null;
  return dx < 0 ? "left" : "right";
}

const IGNORE_SELECTOR =
  'a, button, input, textarea, select, [role="dialog"], [data-no-swipe], .leaflet-container';

function hasHorizontalScrollAncestor(target: HTMLElement): boolean {
  let el: HTMLElement | null = target;
  while (el && el !== document.body) {
    if (el.scrollWidth > el.clientWidth + 8) {
      const overflowX = window.getComputedStyle(el).overflowX;
      if (overflowX === "auto" || overflowX === "scroll") return true;
    }
    el = el.parentElement;
  }
  return false;
}

export default function SwipeTabs({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const openAuth = useAuthModal((state) => state.open);
  const { user } = useDemo();
  const { preferences } = usePreferences();
  const loggedIn = Boolean(user && !user.isGuest);
  const [announcement, setAnnouncement] = useState("");
  const start = useRef<{ x: number; y: number; time: number } | null>(null);
  const [direction, setDirection] = useState<"left" | "right" | null>(null);

  void preferences;
  const tabIndex = TABS.findIndex((tab) => tab.path === pathname);

  useEffect(() => {
    if (direction) {
      const timer = window.setTimeout(() => setDirection(null), 320);
      return () => window.clearTimeout(timer);
    }
  }, [direction, pathname]);

  const onTouchStart = (event: React.TouchEvent) => {
    start.current = null;
    if (!readPreferences().swipeEnabled) return;
    if (tabIndex < 0 || window.innerWidth >= 1024) return;
    if (event.touches.length !== 1) return;
    const target = event.target as HTMLElement;
    if (target.closest(IGNORE_SELECTOR)) return;
    if (hasHorizontalScrollAncestor(target)) return;
    const touch = event.touches[0];
    start.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    const origin = start.current;
    start.current = null;
    if (!origin || tabIndex < 0) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - origin.x;
    const dy = touch.clientY - origin.y;
    const current = readPreferences();
    if (!current.swipeEnabled) return;
    const swipeDirection = decideSwipe(
      dx,
      dy,
      Date.now() - origin.time,
      current.swipeSensitivity,
    );
    if (!swipeDirection) return;

    const nextIndex = swipeDirection === "left" ? tabIndex + 1 : tabIndex - 1;
    if (nextIndex < 0 || nextIndex >= TABS.length) return;
    const next = TABS[nextIndex];
    setDirection(swipeDirection);

    if (next.path === "/perfil" && !loggedIn) {
      setAnnouncement("Entrar na sua conta");
      openAuth("login");
      return;
    }
    setAnnouncement(next.label);
    router.push(next.path);
  };

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className={
        direction === "left"
          ? "tab-slide-left"
          : direction === "right"
            ? "tab-slide-right"
            : undefined
      }
    >
      {children}
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
