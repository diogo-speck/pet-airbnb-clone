"use client";

/**
 * Viagem compartilhada (somente-leitura) na versão estática: a reserva é
 * encontrada pelo token no estado salvo neste navegador.
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  LuCalendarDays,
  LuCheck,
  LuClipboardList,
  LuFileText,
  LuPawPrint,
  LuShieldCheck,
  LuUsers,
} from "react-icons/lu";

import { useDemo } from "@/app/components/pet/DemoProvider";
import type { TripCheckin, TripMood } from "@/lib/pet-types";

const MOOD_LABEL: Record<TripMood, string> = {
  calmo: "Calmo",
  agitado: "Agitado",
  apatico: "Apático",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function isOffPattern(checkin: TripCheckin) {
  return !checkin.water || !checkin.food || checkin.mood === "apatico";
}

export default function TrackClient() {
  const params = useSearchParams() ?? new URLSearchParams();
  const token = params.get("token") ?? "";
  const { ready, trips, pets, findListing } = useDemo();

  const trip = trips.find((item) => item.shareToken === token);
  const listing = trip ? findListing(trip.listingId) : undefined;

  if (!ready) {
    return null;
  }

  if (!trip || !listing) {
    return (
      <div className="mx-auto w-full max-w-[860px] px-5 pb-10 pt-8 sm:px-8 md:pt-12">
        <div className="rounded-[32px] border border-line bg-white p-6 shadow-[0_18px_50px_rgba(34,48,42,0.08)] sm:p-9">
          <h1 className="font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[40px]">
            Link não encontrado
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Este link de acompanhamento não corresponde a nenhuma reserva
            neste navegador. Confira o endereço ou peça um novo link para
            quem fez a reserva.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2.5 text-xs font-extrabold text-ink transition hover:border-ink/35"
          >
            Conhecer o HospedaPet
          </Link>
        </div>
      </div>
    );
  }

  const tripPets = pets.filter((pet) => (trip.petIds ?? []).includes(pet.id));
  const checkins = trip.checkins ?? [];
  const petLabel =
    tripPets.length > 0
      ? tripPets.map((pet) => pet.name).join(" e ")
      : trip.pets === 1
        ? "seu pet"
        : "seus pets";

  return (
    <div className="mx-auto w-full max-w-[860px] px-5 pb-10 pt-8 sm:px-8 md:pt-12">
      <div className="rounded-[32px] border border-line bg-white p-6 shadow-[0_18px_50px_rgba(34,48,42,0.08)] sm:p-9">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1.5 text-[11px] font-extrabold text-moss">
          <LuUsers size={13} aria-hidden="true" />
          Link somente-leitura
        </span>
        <h1 className="mt-4 font-display text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[44px]">
          Acompanhando {petLabel}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Esta página mostra a estadia em tempo real, sem precisar de login.
          Quem recebeu o link pode ver, mas não alterar nada.
        </p>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-cream/70 p-4">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
              Anfitrião
            </p>
            <p className="mt-1 text-sm font-extrabold text-ink">
              {listing.host.name}
            </p>
            <p className="text-xs text-muted">
              {listing.neighborhood}, {listing.city} — {listing.state}
            </p>
          </div>
          <div className="rounded-2xl bg-cream/70 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
              <LuCalendarDays size={13} aria-hidden="true" />
              Período
            </p>
            <p className="mt-1 text-sm font-extrabold text-ink">
              {formatDate(trip.startDate)} a {formatDate(trip.endDate)}
            </p>
            <p className="text-xs text-muted">
              {trip.nights} {trip.nights === 1 ? "diária" : "diárias"} ·{" "}
              {trip.pets} {trip.pets === 1 ? "pet" : "pets"}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1.5 text-[11px] font-extrabold text-moss">
            <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
            Reserva confirmada
          </span>
          {trip.failoverAt && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sun/35 px-3 py-1.5 text-[11px] font-extrabold text-ink">
              <LuShieldCheck size={12} aria-hidden="true" />
              Plano B acionado
            </span>
          )}
          {tripPets.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-extrabold text-ink">
              <LuPawPrint size={12} aria-hidden="true" />
              {tripPets
                .map((pet) => `${pet.name} (${pet.breed ?? pet.age})`)
                .join(" · ")}
            </span>
          )}
        </div>

        {trip.careNotes && (
          <section className="mt-7 rounded-2xl border border-line bg-sage/40 p-4">
            <h2 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-moss-dark">
              Protocolo de medicação
            </h2>
            <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink">
              {trip.careNotes}
            </p>
          </section>
        )}

        <section className="mt-7">
          <h2 className="flex items-center gap-2 font-display text-[24px] font-semibold tracking-[-0.02em] text-ink">
            <LuClipboardList size={18} className="text-coral-dark" aria-hidden="true" />
            Registros do dia
          </h2>
          {checkins.length === 0 ? (
            <p className="mt-2 rounded-2xl bg-cream/70 px-4 py-3 text-sm text-muted">
              Nenhum check-in registrado ainda. Os registros aparecem aqui
              conforme a estadia acontece.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {checkins.map((item) => (
                <li
                  key={item.id}
                  className={`rounded-2xl px-4 py-3 text-sm font-semibold leading-relaxed ${
                    isOffPattern(item)
                      ? "bg-coral-soft text-coral-dark"
                      : "bg-sage/60 text-moss-dark"
                  }`}
                >
                  <span className="font-extrabold">
                    {new Date(item.date).toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>{" "}
                  · Água {item.water ? "ok" : "baixa"} · Comida{" "}
                  {item.food ? "ok" : "parcial"} · {MOOD_LABEL[item.mood]}
                  {item.note ? ` · ${item.note}` : ""}
                </li>
              ))}
            </ul>
          )}
        </section>

        {trip.reportNotes && (
          <section className="mt-7">
            <h2 className="flex items-center gap-2 font-display text-[24px] font-semibold tracking-[-0.02em] text-ink">
              <LuFileText size={18} className="text-coral-dark" aria-hidden="true" />
              Relatório de check-out
            </h2>
            <p className="mt-2 rounded-2xl bg-cream/70 px-4 py-3 text-sm leading-relaxed text-ink">
              {trip.reportNotes}
            </p>
          </section>
        )}

        <div className="mt-8 border-t border-line pt-5 text-xs text-muted">
          <p>
            Este link é somente-leitura e foi gerado pelo tutor na Agenda da
            Matilha. Para reservar ou falar com o anfitrião, acesse o HospedaPet.
          </p>
          <Link
            href="/"
            className="mt-3 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2.5 text-xs font-extrabold text-ink transition hover:border-ink/35"
          >
            Conhecer o HospedaPet
          </Link>
        </div>
      </div>
    </div>
  );
}
