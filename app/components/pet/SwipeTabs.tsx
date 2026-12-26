"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LuPawPrint } from "react-icons/lu";

import { useAuthModal } from "@/app/hooks/usePetUI";
import { useDemo } from "./DemoProvider";
import { readPreferences } from "./preferences";

/**
 * Arrastar horizontalmente troca de aba na ordem da barra inferior,
 * como um carrossel de telas. Só nas raízes das abas e em telas
 * estreitas; nunca sobre carrosséis horizontais, mapas, campos ou
 * diálogos — nesses lugares o gesto é deles.
 *
 * O gesto é escutado na janela, não só no conteúdo da página: em
 * telas curtas (Mensagens com poucas conversas) a área vazia abaixo
 * dos cards fica fora do conteúdo — era ali que o arrasto "travava"
 * e só funcionava começando sobre o card (relato de 26/12/2026).
 * Header, barra inferior e rodapé ficam de fora.
 *
 * Durante o arrasto, uma camada bege/creme (a cor principal do app;
 * no alto contraste, o fundo escuro correspondente) entra em fade
 * acompanhando o dedo, com a pata no centro. Ao passar do limiar e
 * soltar, a camada completa e a aba troca por baixo dela; soltando
 * antes, ela volta suave. Sem renderizar as outras abas: só
 * opacity/transform na camada, sem re-render por movimento.
 * A troca é anunciada para leitor de tela e prefers-reduced-motion
 * dispensa a camada (troca direta).
 */
const TABS = [
  { path: "/", label: "Início" },
  { path: "/favoritos", label: "Favoritos" },
  { path: "/reservas", label: "Reservas" },
  { path: "/mensagens", label: "Mensagens" },
  { path: "/perfil", label: "Perfil" },
] as const;

/**
 * Decide se o gesto troca de aba. Sensibilidade única, a mais
 * sensível (pedido do Diogo em 26/12/2026 — a opção Normal saiu das
 * Configurações): distância curta OU um "flick" curto e rápido, com
 * ângulo tolerante, sem virar rolagem vertical disfarçada.
 */
export const SWIPE_THRESHOLD = {
  distance: 32,
  flickDistance: 16,
  flickVelocity: 0.25,
} as const;

export function decideSwipe(
  dx: number,
  dy: number,
  durationMs: number,
): "left" | "right" | null {
  if (durationMs > 600) return null;
  if (Math.abs(dy) > 64) return null;
  if (Math.abs(dx) < Math.abs(dy) * 1.4) return null;
  const { distance, flickDistance, flickVelocity } = SWIPE_THRESHOLD;
  const velocity = Math.abs(dx) / Math.max(durationMs, 1);
  const longEnough = Math.abs(dx) >= distance;
  const flick = Math.abs(dx) >= flickDistance && velocity >= flickVelocity;
  if (!longEnough && !flick) return null;
  return dx < 0 ? "left" : "right";
}

/**
 * Progresso da camada de transição para um deslocamento: 0 no toque,
 * 1 com ~120px de arrasto. Puro para testar sem aparelho.
 */
export function swipeProgress(dx: number): number {
  return Math.min(1, Math.abs(dx) / 120);
}

/**
 * Índice da aba para um pathname. No APK (exportação estática com
 * trailingSlash) o pathname vem "/favoritos/", "/reservas/" etc. —
 * comparar exato com "/favoritos" só casava a raiz "/" e o swipe
 * morria depois da primeira troca (bug relatado em 26/12/2026).
 * Normaliza barra final e sufixo index.html antes de comparar.
 */
export function tabIndexForPathname(pathname: string): number {
  let normalized = pathname.replace(/\/index\.html$/, "");
  if (normalized.length > 1) normalized = normalized.replace(/\/+$/, "");
  if (normalized === "") normalized = "/";
  return TABS.findIndex((tab) => tab.path === normalized);
}

// Links e botões NÃO entram aqui: nas abas de lista (Favoritos,
// Reservas, Mensagens) quase toda a tela é card clicável e descartar
// o gesto neles matava o swipe. O gesto só vira troca se andar na
// horizontal além do limiar; nesse caso o clique que viria depois é
// suprimido. Toque parado continua clicando.
const IGNORE_SELECTOR =
  'input, textarea, select, header, nav, footer, [role="dialog"], [data-no-swipe], .leaflet-container';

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

function reducedMotion(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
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
  const loggedIn = Boolean(user && !user.isGuest);
  const [announcement, setAnnouncement] = useState("");
  const start = useRef<{ x: number; y: number; time: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const pawRef = useRef<HTMLSpanElement | null>(null);
  const navTimer = useRef<number | null>(null);
  const [direction, setDirection] = useState<"left" | "right" | null>(null);

  const tabIndex = tabIndexForPathname(pathname);
  // Os listeners vivem na janela e leem o estado mais recente daqui.
  const stateRef = useRef({ tabIndex, loggedIn });
  useEffect(() => {
    stateRef.current = { tabIndex, loggedIn };
  }, [tabIndex, loggedIn]);

  useEffect(() => {
    if (direction) {
      const timer = window.setTimeout(() => setDirection(null), 320);
      return () => window.clearTimeout(timer);
    }
  }, [direction, pathname]);

  // Aba nova montada por baixo da camada: ela sai em fade.
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    overlay.style.transition = "opacity 220ms ease-out";
    overlay.style.opacity = "0";
    if (pawRef.current) pawRef.current.style.opacity = "0";
  }, [pathname]);

  useEffect(() => {
    const setOverlay = (progress: number, animated: boolean) => {
      const overlay = overlayRef.current;
      if (!overlay) return;
      overlay.style.transition = animated
        ? "opacity 180ms ease-out"
        : "none";
      overlay.style.opacity = String(progress);
      if (pawRef.current) {
        pawRef.current.style.transition = animated
          ? "opacity 180ms ease-out, transform 180ms ease-out"
          : "none";
        pawRef.current.style.opacity = String(Math.min(1, progress * 1.4));
        pawRef.current.style.transform = `scale(${0.85 + progress * 0.15})`;
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      start.current = null;
      if (!readPreferences().swipeEnabled) return;
      if (stateRef.current.tabIndex < 0 || window.innerWidth >= 1024) return;
      if (event.touches.length !== 1) return;
      const target = event.target as HTMLElement | null;
      if (!target || typeof target.closest !== "function") return;
      if (target.closest(IGNORE_SELECTOR)) return;
      if (hasHorizontalScrollAncestor(target)) return;
      const touch = event.touches[0];
      start.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    };

    const onTouchMove = (event: TouchEvent) => {
      const origin = start.current;
      if (!origin || reducedMotion()) return;
      const touch = event.touches[0];
      if (!touch) return;
      const dx = touch.clientX - origin.x;
      const dy = touch.clientY - origin.y;
      const { tabIndex: index } = stateRef.current;
      const nextIndex = dx < 0 ? index + 1 : index - 1;
      // Rolagem vertical ou ponta da barra: sem camada.
      if (
        Math.abs(dx) < Math.abs(dy) * 1.4 ||
        nextIndex < 0 ||
        nextIndex >= TABS.length
      ) {
        setOverlay(0, false);
        return;
      }
      setOverlay(swipeProgress(dx), false);
    };

    const finish = (
      nextPath: string,
      swipeDirection: "left" | "right",
    ) => {
      if (reducedMotion() || !overlayRef.current) {
        navigate(nextPath, swipeDirection);
        return;
      }
      // Completa o fade e troca a aba por baixo da camada; o
      // efeito de pathname faz a camada sair na tela nova.
      setOverlay(1, true);
      navTimer.current = window.setTimeout(
        () => navigate(nextPath, swipeDirection),
        170,
      );
    };

    const navigate = (
      nextPath: string,
      swipeDirection: "left" | "right",
    ) => {
      const next = TABS.find((tab) => tab.path === nextPath);
      if (!next) return;
      setDirection(swipeDirection);
      if (next.path === "/perfil" && !stateRef.current.loggedIn) {
        setAnnouncement("Entrar na sua conta");
        openAuth("login");
        // Sem troca de página, a camada sai aqui mesmo.
        setOverlay(0, true);
        return;
      }
      setAnnouncement(next.label);
      router.push(next.path);
    };

    const onTouchEnd = (event: TouchEvent) => {
      const origin = start.current;
      start.current = null;
      const { tabIndex: index } = stateRef.current;
      if (!origin || index < 0) return;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - origin.x;
      const dy = touch.clientY - origin.y;
      if (!readPreferences().swipeEnabled) {
        setOverlay(0, true);
        return;
      }
      const swipeDirection = decideSwipe(dx, dy, Date.now() - origin.time);
      if (!swipeDirection) {
        setOverlay(0, true);
        return;
      }
      const nextIndex = swipeDirection === "left" ? index + 1 : index - 1;
      if (nextIndex < 0 || nextIndex >= TABS.length) {
        setOverlay(0, true);
        return;
      }
      // O toque que arrastou gera um clique ao soltar; sem suprimir,
      // o card sob o dedo abriria junto com a troca de aba.
      suppressClickUntil.current = Date.now() + 500;
      finish(TABS[nextIndex].path, swipeDirection);
    };

    const onTouchCancel = () => {
      start.current = null;
      setOverlay(0, true);
    };

    const onClickCapture = (event: MouseEvent) => {
      if (Date.now() < suppressClickUntil.current) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchCancel, { passive: true });
    window.addEventListener("click", onClickCapture, true);
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
      window.removeEventListener("click", onClickCapture, true);
      if (navTimer.current) window.clearTimeout(navTimer.current);
    };
    // router/openAuth são estáveis; o resto vem de stateRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={
        direction === "left"
          ? "tab-slide-left"
          : direction === "right"
            ? "tab-slide-right"
            : undefined
      }
    >
      {children}
      {/* Camada de transição do arrasto: bege/creme no claro, fundo
          escuro correspondente no alto contraste (bg-cream troca com
          o tema). Não recebe toque nem é lida por leitor de tela. */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        data-testid="swipe-transition"
        className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-cream opacity-0"
        style={{ willChange: "opacity" }}
      >
        <span ref={pawRef} className="text-coral opacity-0">
          <LuPawPrint size={72} aria-hidden="true" />
        </span>
      </div>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
