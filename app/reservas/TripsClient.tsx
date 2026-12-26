"use client";

import Link from "next/link";
import { SafePhoto } from "@/app/components/pet/Photo";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  LuArrowRight,
  LuCalendarDays,
  LuCheck,
  LuClock,
  LuHeartHandshake,
  LuMessageSquare,
  LuPawPrint,
  LuStar,
  LuX,
} from "react-icons/lu";
import toast from "react-hot-toast";

import { useDemo } from "@/app/components/pet/DemoProvider";
import ReviewModal from "@/app/components/pet/ReviewModal";
import TripExtras from "./TripExtras";
import {
  SERVICE_META,
  conversationHref,
  listingHref,
  type PetListing,
} from "@/app/components/pet/data";
import {
  brl,
  formatDayKey,
  formatRangeLong,
} from "@/app/components/pet/format";
import useScrollToTop from "@/app/hooks/useScrollToTop";

const TripsClient = () => {
  useScrollToTop();
  const router = useRouter();
  const {
    trips,
    cancelTrip,
    failoverTrip,
    saveTripReport,
    addTripCheckin,
    findListing,
    ready,
    meetGreets,
    cancelMeetGreet,
    ensureConversation,
  } = useDemo();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const [reviewListing, setReviewListing] = useState<PetListing | null>(null);

  const ordered = useMemo(() => {
    const upcoming = trips
      .filter((trip) => new Date(trip.endDate).getTime() >= now)
      .sort(
        (a, b) =>
          new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
      );
    const past = trips
      .filter((trip) => new Date(trip.endDate).getTime() < now)
      .sort(
        (a, b) =>
          new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
      );
    return [...upcoming, ...past];
  }, [trips, now]);

  const onConfirmCancel = async (tripId: string) => {
    try {
      await cancelTrip(tripId);
      setConfirming(null);
      toast.success("Reserva cancelada. As datas ficaram livres e o reembolso, quando houver, segue a política de cancelamento.");
    } catch {
      // Provider já avisou o erro.
    }
  };

  const onCancelMeet = async (meetGreetId: string) => {
    try {
      await cancelMeetGreet(meetGreetId);
      toast.success("Meet & Greet cancelado.");
    } catch {
      // Provider já avisou o erro.
    }
  };

  const openChat = async (listingId: string) => {
    try {
      const conversationId = await ensureConversation(listingId);
      router.push(conversationHref(conversationId));
    } catch {
      // Provider já avisou o erro.
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1160px] px-5 pb-4 pt-8 sm:px-8 md:pt-12 lg:px-10">
      {reviewListing && (
        <ReviewModal
          listing={reviewListing}
          open={Boolean(reviewListing)}
          onClose={() => setReviewListing(null)}
        />
      )}

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
            Suas reservas
          </p>
          <h1 className="mt-2 font-display text-[38px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[46px]">
            Agenda da Matilha
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Tudo o que está marcado para o seu pet, incluindo os encontros de
            Meet & Greet. Tudo fica salvo na sua conta.
          </p>
        </div>
        <Link
          href="/#resultados"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-extrabold text-ink transition hover:border-ink/35 sm:self-auto"
        >
          Explorar mais lugares
          <LuArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {ready && meetGreets.length > 0 && (
        <section className="mt-9">
          <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-ink">
            Meets & Greets agendados
          </h2>
          <p className="mt-1 text-sm text-muted">
            Encontros gratuitos para conhecer o anfitrião antes de reservar.
          </p>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {meetGreets.map((item) => {
              const listing = findListing(item.listingId);

              if (!listing) {
                return null;
              }

              return (
                <article
                  key={item.id}
                  className="rounded-3xl border border-line bg-white p-5 shadow-[0_8px_28px_rgba(34,48,42,0.05)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sage text-moss">
                        <LuHeartHandshake size={18} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-ink">
                          {listing.title}
                        </p>
                        <p className="text-xs text-muted">
                          com {listing.host.name}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sage px-2.5 py-1 text-[11px] font-extrabold text-moss">
                      <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
                      Confirmado
                    </span>
                  </div>
                  <p className="mt-4 flex items-center gap-2 text-sm font-bold text-ink">
                    <LuCalendarDays
                      size={15}
                      className="text-coral-dark"
                      aria-hidden="true"
                    />
                    {formatDayKey(item.date)}
                    <span className="inline-flex items-center gap-1 text-muted">
                      <LuClock size={14} aria-hidden="true" />
                      {item.time}
                    </span>
                  </p>
                  {item.note && (
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      “{item.note}”
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={listingHref(listing.id)}
                      className="inline-flex h-9 items-center rounded-full border border-line px-4 text-xs font-extrabold text-ink transition hover:border-ink/30"
                    >
                      Ver espaço
                    </Link>
                    <button
                      type="button"
                      onClick={() => void openChat(listing.id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-4 text-xs font-extrabold text-ink transition hover:border-ink/30"
                    >
                      <LuMessageSquare size={13} aria-hidden="true" />
                      Combinar local
                    </button>
                    <button
                      type="button"
                      onClick={() => void onCancelMeet(item.id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-extrabold text-coral-dark transition hover:bg-coral-soft"
                    >
                      <LuX size={13} aria-hidden="true" />
                      Cancelar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {!ready ? (
        <div className="mt-9 grid gap-5 xl:grid-cols-2">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-[320px] animate-pulse rounded-[28px] border border-line bg-sand/60"
            />
          ))}
        </div>
      ) : ordered.length === 0 ? (
        <div className="mt-9 rounded-[2rem] border border-line bg-white px-6 py-14 text-center sm:px-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-coral-soft text-coral-dark">
            <LuPawPrint size={28} aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-display text-[32px] font-semibold tracking-[-0.02em] text-ink">
            Nenhuma reserva marcada. Ainda.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Escolha um lugar com cara de casa, veja as datas livres e faça a
            primeira reserva do seu pet.
          </p>
          <Link
            href="/#resultados"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white transition hover:bg-coral-dark"
          >
            Encontrar um lugar
            <LuArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-9 grid gap-5 xl:grid-cols-2">
          {ordered.map((trip) => {
            const listing = findListing(trip.listingId);

            if (!listing) {
              return null;
            }

            const start = new Date(trip.startDate);
            const end = new Date(trip.endDate);
            const serviceId = trip.service ?? listing.service;
            const service = SERVICE_META[serviceId];
            const ServiceIcon = service.icon;
            const unit = service.unit;
            const isPast = end.getTime() < now;

            return (
              <article
                key={trip.id}
                className="overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_10px_32px_rgba(34,48,42,0.06)]"
              >
                <div className="flex h-full flex-col sm:flex-row">
                  <Link
                    href={listingHref(listing.id)}
                    aria-label={`Ver ${listing.title}`}
                    className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden bg-sand sm:aspect-auto sm:w-[210px]"
                  >
                    <SafePhoto
                      src={listing.images[0] ?? null}
                      alt=""
                      sizes="(max-width: 640px) 100vw, 220px"
                      className="object-cover transition duration-500 hover:scale-105"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-2.5 py-1 text-[11px] font-extrabold text-moss">
                        <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
                        {trip.status === "aguardando_pagamento"
                          ? "Aguardando pagamento"
                          : trip.status === "cancelada"
                            ? "Cancelada"
                            : trip.status === "expirada"
                              ? "Expirada"
                              : isPast
                                ? "Concluída"
                                : "Confirmada"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-2.5 py-1 text-[11px] font-extrabold text-ink">
                        <ServiceIcon size={12} aria-hidden="true" />
                        {service.label}
                      </span>
                      {trip.demo && (
                        <span className="rounded-full bg-sun/35 px-2.5 py-1 text-[11px] font-extrabold text-ink">
                          Reserva de demonstração
                        </span>
                      )}
                    </div>

                    <Link href={listingHref(listing.id)}>
                      <h2 className="mt-3 font-display text-[25px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink transition hover:text-coral">
                        {listing.title}
                      </h2>
                    </Link>
                    <p className="mt-1 text-sm text-muted">
                      {listing.neighborhood}, {listing.city} — {listing.state}
                    </p>

                    <div className="mt-4 space-y-2 text-sm font-bold text-ink">
                      <p className="flex items-start gap-2">
                        <LuCalendarDays
                          size={16}
                          className="mt-0.5 shrink-0 text-coral-dark"
                          aria-hidden="true"
                        />
                        {formatRangeLong(start, end)}
                      </p>
                      <p className="flex items-center gap-2">
                        <LuPawPrint
                          size={16}
                          className="shrink-0 text-coral-dark"
                          aria-hidden="true"
                        />
                        {trip.pets} {trip.pets === 1 ? "pet" : "pets"} ·{" "}
                        {trip.nights} {trip.nights === 1 ? unit : `${unit}s`} ·
                        com {listing.host.name}
                      </p>
                      {trip.careNotes && (
                        <p className="rounded-xl bg-sage/70 px-3 py-2 text-xs font-semibold leading-relaxed text-moss-dark">
                          Protocolo de medicação: {trip.careNotes}
                        </p>
                      )}
                    </div>

                    <TripExtras
                      trip={trip}
                      backupListing={
                        trip.backupListingId
                          ? findListing(trip.backupListingId)
                          : undefined
                      }
                      onFailover={() => failoverTrip(trip.id)}
                      onSaveReport={(notes) => saveTripReport(trip.id, notes)}
                      onCheckin={(input) => addTripCheckin(trip.id, input)}
                      onOpenChat={() => void openChat(listing.id)}
                    />

                    <div className="mt-auto pt-5">
                      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                            Total ·{" "}
                            {trip.payment === "cartao" ? "Cartão" : "Pix"}
                          </p>
                          <p className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                            {brl(trip.totalPrice)}
                          </p>
                        </div>

                        {confirming === trip.id ? (
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <span className="basis-full text-right text-xs font-bold text-muted">
                              Cancelar mesmo?
                            </span>
                            <button
                              type="button"
                              onClick={() => setConfirming(null)}
                              className="inline-flex h-10 items-center rounded-full border border-line px-4 text-xs font-extrabold text-ink transition hover:border-ink/30"
                            >
                              Manter
                            </button>
                            <button
                              type="button"
                              onClick={() => void onConfirmCancel(trip.id)}
                              className="inline-flex h-10 items-center rounded-full bg-coral px-4 text-xs font-extrabold text-white transition hover:bg-coral-dark"
                            >
                              Sim, cancelar
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {isPast && (
                            <button
                              type="button"
                              onClick={() => setReviewListing(listing)}
                              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-4 text-xs font-extrabold text-ink transition hover:border-ink/30"
                            >
                              <LuStar size={13} aria-hidden="true" />
                              Avaliar
                            </button>
                            )}
                            {trip.status === "aguardando_pagamento" && (
                              <Link
                                href={`/pagamento?reserva=${encodeURIComponent(trip.id)}`}
                                className="inline-flex h-10 items-center rounded-full bg-coral px-4 text-xs font-extrabold text-white transition hover:bg-coral-dark"
                              >
                                Pagar agora
                              </Link>
                            )}
                            <Link
                              href={listingHref(listing.id)}
                              className="inline-flex h-10 items-center rounded-full border border-line px-4 text-xs font-extrabold text-ink transition hover:border-ink/30"
                            >
                              Ver espaço
                            </Link>
                            {!isPast && (
                            <button
                              type="button"
                              onClick={() => setConfirming(trip.id)}
                              className="inline-flex h-10 items-center rounded-full px-3 text-xs font-extrabold text-coral-dark transition hover:bg-coral-soft"
                            >
                              Cancelar reserva
                            </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TripsClient;
