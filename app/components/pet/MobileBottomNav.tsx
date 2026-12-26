"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LuCalendarDays,
  LuHeart,
  LuHouse,
  LuLogIn,
  LuMessageSquare,
  LuUserRound,
} from "react-icons/lu";

import { useAuthModal } from "@/app/hooks/usePetUI";
import { useDemo } from "./DemoProvider";

/**
 * Barra inferior de navegação, só em telas estreitas (mobile/APK):
 * Início, Favoritos, Reservas, Mensagens e Perfil/Entrar sempre ao
 * alcance do polegar, sem precisar abrir o menu do topo. Respeita a
 * área segura inferior do aparelho; o layout reserva espaço embaixo
 * para ela nunca cobrir conteúdo nem botões. Some em telas largas,
 * onde a barra do topo já mostra tudo.
 */
export default function MobileBottomNav() {
  const pathname = usePathname() ?? "/";
  const openAuth = useAuthModal((state) => state.open);
  const { favorites, conversations, user, myListings } = useDemo();
  const loggedIn = Boolean(user && !user.isGuest);
  const unread = conversations.reduce((total, item) => total + item.unread, 0);

  const items = [
    {
      key: "inicio",
      label: "Início",
      href: "/",
      icon: LuHouse,
      active: pathname === "/",
      badge: 0,
      badgeLabel: "Início",
    },
    {
      key: "favoritos",
      label: "Favoritos",
      href: "/favoritos",
      icon: LuHeart,
      active: pathname.startsWith("/favoritos"),
      badge: favorites.length,
      badgeLabel:
        favorites.length > 0
          ? `Favoritos, ${favorites.length} ${favorites.length === 1 ? "espaço salvo" : "espaços salvos"}`
          : "Favoritos",
    },
    {
      key: "reservas",
      label: "Reservas",
      href: "/reservas",
      icon: LuCalendarDays,
      active: pathname.startsWith("/reservas"),
      badge: 0,
      badgeLabel: "Reservas",
    },
    {
      key: "mensagens",
      label: "Mensagens",
      href: "/mensagens",
      icon: LuMessageSquare,
      active: pathname.startsWith("/mensagens"),
      badge: unread,
      badgeLabel:
        unread > 0
          ? `Mensagens, ${unread} ${unread === 1 ? "não lida" : "não lidas"}`
          : "Mensagens",
    },
  ];

  const itemClass = (active: boolean) =>
    `relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-extrabold transition ${
      active ? "text-coral-dark" : "text-muted hover:text-ink"
    }`;

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto flex w-full max-w-[560px] items-stretch px-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              aria-label={item.badgeLabel}
              className={itemClass(item.active)}
            >
              <span className="relative">
                <Icon size={21} strokeWidth={2.2} aria-hidden="true" />
                {item.badge > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-coral px-1 text-[10px] font-extrabold leading-none text-white">
                    <span aria-hidden="true">{item.badge > 9 ? "9+" : item.badge}</span>
                  </span>
                )}
              </span>
              <span className="truncate">{item.label}</span>
              <span
                aria-hidden="true"
                className={`absolute inset-x-4 top-0 h-[3px] rounded-full ${
                  item.active ? "bg-coral" : "bg-transparent"
                }`}
              />
            </Link>
          );
        })}
        {loggedIn ? (
          <Link
            href="/perfil"
            aria-current={pathname.startsWith("/perfil") ? "page" : undefined}
            aria-label={
              myListings.length > 0
                ? "Perfil, você também é anfitrião"
                : "Perfil"
            }
            className={itemClass(pathname.startsWith("/perfil"))}
          >
            <span className="relative">
              <LuUserRound size={21} strokeWidth={2.2} aria-hidden="true" />
              {myListings.length > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1.5 -top-1 h-2.5 w-2.5 rounded-full bg-moss ring-2 ring-cream"
                />
              )}
            </span>
            <span className="truncate">Perfil</span>
            <span
              aria-hidden="true"
              className={`absolute inset-x-4 top-0 h-[3px] rounded-full ${
                pathname.startsWith("/perfil") ? "bg-coral" : "bg-transparent"
              }`}
            />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => openAuth("login")}
            className={itemClass(false)}
          >
            <LuLogIn size={21} strokeWidth={2.2} aria-hidden="true" />
            <span className="truncate">Entrar</span>
          </button>
        )}
      </div>
    </nav>
  );
}
