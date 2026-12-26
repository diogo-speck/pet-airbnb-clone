"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  LuCalendarDays,
  LuChevronRight,
  LuHouse,
  LuPause,
  LuPlus,
  LuSettings,
} from "react-icons/lu";

import { useDemo } from "@/app/components/pet/DemoProvider";
import { priceLabel } from "@/app/components/pet/format";
import { PhotoPicker, SafePhoto } from "@/app/components/pet/Photo";
import Settings from "@/app/components/pet/Settings";
import { useAuthModal, useHostModal, useTutorial } from "@/app/hooks/usePetUI";
import useScrollToTop from "@/app/hooks/useScrollToTop";

/**
 * Resumo de anfitrião dentro do perfil: mesmos dados da área completa
 * (/anfitriao), sem duplicar escrita — editar/pausar/excluir continuam lá.
 */
function HostSummary() {
  const { ready, user, myListings, hostReservations } = useDemo();
  const openAuth = useAuthModal((state) => state.open);
  const openHost = useHostModal((state) => state.onOpen);
  const loggedIn = Boolean(user && !user.isGuest);
  const [futureCount, setFutureCount] = useState<number | null>(null);

  useEffect(() => {
    if (!loggedIn) return;
    let cancelled = false;
    hostReservations()
      .then((reservations) => {
        if (cancelled) return;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        setFutureCount(
          reservations.filter(
            (reservation) =>
              new Date(`${reservation.endDate.slice(0, 10)}T00:00:00`) >=
              today,
          ).length,
        );
      })
      .catch(() => {
        // Resumo é atalho: se a leitura falhar, a área completa mostra o erro.
        if (!cancelled) setFutureCount(null);
      });
    return () => {
      cancelled = true;
    };
  }, [hostReservations, loggedIn]);

  const onAir = myListings.filter((listing) => !listing.paused).length;
  const paused = myListings.length - onAir;

  return (
    <section
      aria-label="Você como anfitrião"
      className="mt-6 rounded-[28px] border border-line bg-white p-5 shadow-[0_12px_34px_rgba(34,48,42,0.07)] sm:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
            Anfitrião
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
            Seus espaços
          </h2>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-coral-soft text-coral-dark">
          <LuHouse size={20} aria-hidden="true" />
        </span>
      </div>

      {!ready ? (
        <div className="mt-5 h-20 animate-pulse rounded-2xl bg-sand/60" />
      ) : myListings.length === 0 ? (
        <>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {loggedIn
              ? "Você ainda não publicou nenhum espaço. Publique seu cantinho e receba reservas de tutores da sua região."
              : "Publique um espaço para receber reservas — entrando na conta, ele fica salvo e você acompanha as reservas recebidas."}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={openHost}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
            >
              <LuPlus size={16} aria-hidden="true" />
              Publicar meu espaço
            </button>
            {!loggedIn && (
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-line bg-white px-6 text-sm font-extrabold text-ink transition hover:border-coral"
              >
                Entrar
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {onAir === 1 ? "1 espaço no ar" : `${onAir} espaços no ar`}
            {paused > 0 &&
              ` · ${paused === 1 ? "1 pausado" : `${paused} pausados`}`}
            {loggedIn && futureCount !== null && (
              <>
                {" · "}
                {futureCount === 0
                  ? "nenhuma reserva recebida por vir"
                  : futureCount === 1
                    ? "1 reserva recebida por vir"
                    : `${futureCount} reservas recebidas por vir`}
              </>
            )}
            {!loggedIn && " · salvos neste aparelho"}
          </p>

          <ul className="mt-4 space-y-3">
            {myListings.slice(0, 3).map((listing) => (
              <li key={listing.id}>
                <Link
                  href="/anfitriao"
                  className="flex items-center gap-3 rounded-2xl border border-line bg-cream/60 p-3 transition hover:border-coral"
                >
                  <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <SafePhoto
                      src={listing.images?.[0]}
                      alt=""
                      sizes="64px"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-extrabold text-ink">
                        {listing.title}
                      </span>
                      {listing.paused ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-cream">
                          <LuPause size={10} aria-hidden="true" />
                          Pausado
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full bg-moss/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-moss">
                          No ar
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted">
                      {listing.neighborhood}, {listing.city} ·{" "}
                      {priceLabel(listing.price, listing.priceUnit)}
                    </span>
                  </span>
                  <LuChevronRight
                    size={18}
                    className="shrink-0 text-muted"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
          {myListings.length > 3 && (
            <p className="mt-3 text-xs font-bold text-muted">
              e mais {myListings.length - 3}{" "}
              {myListings.length - 3 === 1 ? "espaço" : "espaços"} na área do
              anfitrião
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/anfitriao"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
            >
              <LuCalendarDays size={16} aria-hidden="true" />
              Área do anfitrião
            </Link>
            <button
              type="button"
              onClick={openHost}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-line bg-white px-6 text-sm font-extrabold text-ink transition hover:border-coral"
            >
              <LuPlus size={16} aria-hidden="true" />
              Publicar novo espaço
            </button>
            {!loggedIn && (
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-line bg-white px-6 text-sm font-extrabold text-ink transition hover:border-coral"
              >
                Entrar para ver reservas recebidas
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

const ProfileClient = () => {
  useScrollToTop();
  const { user, ready, setProfilePhoto, deleteMyData } = useDemo();
  const openAuth = useAuthModal((state) => state.open);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState("");
  const loggedIn = Boolean(user && !user.isGuest);

  const change = async (file: File | null) => {
    setBusy(true);
    try {
      await setProfilePhoto(file);
      toast.success(file ? "Foto de perfil atualizada." : "Foto removida.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Não foi possível salvar.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pb-4 pt-8 sm:px-8 md:pt-12">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
        Sua conta
      </p>
      <div className="mt-2 flex items-center justify-between gap-4">
        <h1 className="font-display text-[38px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[46px]">
          Meu perfil
        </h1>
        <a
          href="#configuracoes"
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl border-2 border-line bg-white px-4 text-sm font-extrabold text-ink transition hover:border-coral"
        >
          <LuSettings aria-hidden="true" className="text-lg" />
          Configurações
        </a>
      </div>

      <div className="mt-8 rounded-[28px] border border-line bg-white p-5 shadow-[0_12px_34px_rgba(34,48,42,0.07)] sm:p-7">
        {!ready ? (
          <div className="h-24 animate-pulse rounded-2xl bg-sand/60" />
        ) : loggedIn ? (
          <>
            <p className="text-lg font-extrabold text-ink">{user?.name}</p>
            <p className="mb-5 text-sm text-muted">
              {user?.email ?? "Conta HospedaPet"}
            </p>
            <PhotoPicker
              round
              busy={busy}
              src={user?.image}
              label="Foto de perfil"
              onPick={(file) => change(file)}
              onRemove={() => change(null)}
            />
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Sem foto, mostramos o boneco padrão. A foto fica salva na sua
              conta e aparece no app e em qualquer versão em que você entrar.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-muted">
              Entre na sua conta para colocar uma foto de perfil e salvar
              fotos dos seus pets e espaços.
            </p>
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="mt-5 inline-flex h-12 items-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
            >
              Entrar ou criar conta
            </button>
          </>
        )}
      </div>

      <Settings />

      <section className="mt-6 rounded-[28px] border border-line bg-white p-5 sm:p-7">
        <h2 className="font-display text-2xl font-semibold text-ink">Primeiros passos</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Um passeio rápido por buscar, reservar, conversar e hospedar.
        </p>
        <button
          type="button"
          onClick={() => useTutorial.getState().open()}
          className="mt-4 inline-flex h-12 items-center rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark"
        >
          Ver tutorial
        </button>
      </section>

      <HostSummary />

      {loggedIn && (
        <section className="mt-6 rounded-[28px] border border-coral/40 bg-white p-5 sm:p-7">
          <h2 className="font-display text-2xl font-semibold text-ink">Excluir meus dados</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Apaga pets, reservas, espaços, mensagens, favoritos e avaliações
            da sua conta e encerra a sessão. Não dá para desfazer. Para
            confirmar, digite EXCLUIR.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <input
              value={confirmDelete}
              onChange={(event) => setConfirmDelete(event.target.value)}
              placeholder="EXCLUIR"
              aria-label="Digite EXCLUIR para confirmar a exclusão dos seus dados"
              className="h-11 rounded-xl border-2 border-line px-3 text-sm font-bold text-ink"
            />
            <button
              type="button"
              disabled={confirmDelete !== "EXCLUIR" || busy}
              onClick={() => {
                setBusy(true);
                void deleteMyData()
                  .then(() => toast.success("Seus dados foram excluídos."))
                  .catch((error) =>
                    toast.error(error instanceof Error ? error.message : "Não foi possível excluir."),
                  )
                  .finally(() => setBusy(false));
              }}
              className="h-11 rounded-xl bg-coral px-5 text-sm font-extrabold text-white disabled:opacity-40"
            >
              Excluir meus dados
            </button>
          </div>
          <p className="mt-3 text-xs text-muted">
            Veja também os <Link href="/termos" className="font-bold underline">Termos de Uso</Link> e a{" "}
            <Link href="/privacidade" className="font-bold underline">Privacidade e LGPD</Link>.
          </p>
        </section>
      )}
    </div>
  );
};

export default ProfileClient;
