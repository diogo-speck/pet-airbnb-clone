"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  LuCalendarDays,
  LuChevronDown,
  LuHandCoins,
  LuHeart,
  LuHouse,
  LuInfo,
  LuLogIn,
  LuLogOut,
  LuMenu,
  LuMessageSquare,
  LuPawPrint,
  LuSearch,
  LuUserRound,
  LuShieldCheck,
} from "react-icons/lu";

import { useAuthModal, useHostModal, usePetSearch } from "@/app/hooks/usePetUI";
import Logo from "./Logo";
import {
  formatRangeShort,
  parseDateValue,
} from "./format";
import { useDemo } from "./DemoProvider";
import { AvatarPhoto } from "./Photo";

function useSearchSummary() {
  const params = useSearchParams();
  const q = params?.get("q") ?? "";
  const start = parseDateValue(params?.get("start"));
  const end = parseDateValue(params?.get("end"));
  const pets = params?.get("pets");

  return {
    location: q || "Qualquer lugar",
    dates: formatRangeShort(start, end),
    pets: pets
      ? `${pets} ${pets === "1" ? "pet" : "pets"}`
      : "Adicionar pets",
  };
}

const PetNavbar = () => {
  const openSearch = usePetSearch((state) => state.open);
  const openHost = useHostModal((state) => state.onOpen);
  const openAuth = useAuthModal((state) => state.open);
  const { favorites, conversations, user, logout } = useDemo();
  const loggedIn = Boolean(user && !user.isGuest);
  const unread = conversations.reduce((total, item) => total + item.unread, 0);
  const summary = useSearchSummary();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const closeOnOutsidePress = (event: MouseEvent) => {
      if (menuRef.current?.contains(event.target as Node)) {
        return;
      }
      setMenuOpen(false);
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("mousedown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const onHost = useCallback(() => {
    setMenuOpen(false);
    openHost();
  }, [openHost]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b pt-[env(safe-area-inset-top)] border-line/80 bg-cream/92 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />

        <div className="hidden flex-1 justify-center px-3 lg:flex">
          <div className="flex h-[52px] w-full max-w-[590px] items-center rounded-full border border-line bg-white shadow-[0_3px_14px_rgba(34,48,42,0.07)] transition hover:shadow-[0_6px_20px_rgba(34,48,42,0.11)]">
            <button
              type="button"
              onClick={() => openSearch(1)}
              className="h-full min-w-0 flex-1 rounded-full px-5 text-left transition hover:bg-sand/70"
            >
              <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                Onde
              </span>
              <span className="block truncate text-[13px] font-bold text-ink">
                {summary.location}
              </span>
            </button>
            <span className="h-6 w-px shrink-0 bg-line" aria-hidden="true" />
            <button
              type="button"
              onClick={() => openSearch(2)}
              className="h-full w-[142px] shrink-0 rounded-full px-4 text-left transition hover:bg-sand/70"
            >
              <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                Quando
              </span>
              <span className="block truncate text-[13px] font-bold text-ink">
                {summary.dates}
              </span>
            </button>
            <span className="h-6 w-px shrink-0 bg-line" aria-hidden="true" />
            <button
              type="button"
              onClick={() => openSearch(3)}
              className="flex h-full min-w-0 flex-1 items-center justify-between gap-2 rounded-full pl-4 pr-2 text-left transition hover:bg-sand/70"
            >
              <span className="min-w-0">
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  Quem
                </span>
                <span className="block truncate text-[13px] font-bold text-ink">
                  {summary.pets}
                </span>
              </span>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-coral text-white transition hover:bg-coral-dark">
                <LuSearch size={16} strokeWidth={2.6} aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-1 justify-end lg:hidden">
          <button
            type="button"
            onClick={() => openSearch(0)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-bold text-ink shadow-sm transition hover:shadow-md"
          >
            <LuSearch size={16} strokeWidth={2.4} aria-hidden="true" />
            <span>Farejar</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onHost}
          className="hidden shrink-0 rounded-full px-4 py-2.5 text-sm font-extrabold text-ink transition hover:bg-white md:inline-flex"
        >
          Seja anfitrião
        </button>

        {loggedIn ? (
          <button
            type="button"
            onClick={() => void logout()}
            className="hidden shrink-0 rounded-full px-4 py-2.5 text-sm font-extrabold text-ink transition hover:bg-white md:inline-flex"
          >
            Sair
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openAuth("login")}
            className="inline-flex shrink-0 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-extrabold text-ink shadow-sm transition hover:shadow-md"
          >
            Entrar
          </button>
        )}

        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="flex h-11 items-center gap-2 rounded-full border border-line bg-white pl-3 pr-1.5 shadow-sm transition hover:shadow-md"
          >
            <LuMenu size={18} strokeWidth={2.2} aria-hidden="true" />
            <span className="relative block h-8 w-8 overflow-hidden rounded-full bg-sand">
              <AvatarPhoto src={user?.image} sizes="32px" />
            </span>
            <LuChevronDown
              size={14}
              strokeWidth={2.4}
              className={`hidden text-muted transition sm:block ${
                menuOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-[54px] w-[264px] overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-[0_18px_50px_rgba(34,48,42,0.18)]"
            >
              <div className="mb-1 flex items-center gap-3 rounded-xl bg-sand/60 px-3 py-3">
                <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-full">
                  <AvatarPhoto src={user?.image} sizes="40px" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-ink">
                    {loggedIn ? user?.name : "Oi! Você está explorando"}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {loggedIn
                      ? (user?.email ?? "Conta HospedaPet")
                      : "Entre para salvar seus dados"}
                  </p>
                </div>
              </div>

              <Link
                href="/perfil"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-sand/60"
              >
                <LuUserRound size={16} aria-hidden="true" />
                Meu perfil
              </Link>
              <Link
                href="/favoritos"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-sand/60"
              >
                <span className="inline-flex items-center gap-2.5">
                  <LuHeart size={16} aria-hidden="true" />
                  Cantinhos favoritos
                </span>
                {favorites.length > 0 && (
                  <span className="rounded-full bg-coral-soft px-2 py-0.5 text-[11px] font-extrabold text-coral-dark">
                    {favorites.length}
                  </span>
                )}
              </Link>
              <Link
                href="/reservas"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-sand/60"
              >
                <LuCalendarDays size={16} aria-hidden="true" />
                Agenda da Matilha
              </Link>
              <Link
                href="/pets"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-sand/60"
              >
                <LuPawPrint size={16} aria-hidden="true" />
                Carteirinha dos pets
              </Link>
              <Link
                href="/mensagens"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-sand/60"
              >
                <span className="inline-flex items-center gap-2.5">
                  <LuMessageSquare size={16} aria-hidden="true" />
                  Latidos & Miau
                </span>
                {unread > 0 && (
                  <span className="rounded-full bg-moss px-2 py-0.5 text-[11px] font-extrabold text-white">
                    {unread}
                  </span>
                )}
              </Link>
              <Link
                href="/anfitriao"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-sand/60"
              >
                <LuHouse size={16} aria-hidden="true" />
                Área do anfitrião
              </Link>
              <Link
                href="/#como-funciona"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-sand/60"
              >
                <LuInfo size={16} aria-hidden="true" />
                Como funciona
              </Link>
              <Link
                href="/seguranca"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-sand/60"
              >
                <LuShieldCheck size={16} aria-hidden="true" />
                Segurança
              </Link>
              <div className="my-1.5 h-px bg-line" />
              {loggedIn ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    closeMenu();
                    void logout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-ink transition hover:bg-sand/60"
                >
                  <LuLogOut size={16} aria-hidden="true" />
                  Sair da conta
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    closeMenu();
                    openAuth("login");
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-ink transition hover:bg-sand/60"
                >
                  <LuLogIn size={16} aria-hidden="true" />
                  Entrar ou criar conta
                </button>
              )}
              <Link
                href="/seja-anfitriao"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-sand/60"
              >
                <LuHandCoins size={16} aria-hidden="true" />
                Quero ser anfitrião
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={onHost}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-ink transition hover:bg-sand/60"
              >
                <LuHouse size={16} aria-hidden="true" />
                Publicar meu espaço
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default PetNavbar;
