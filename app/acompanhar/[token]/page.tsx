import Link from "next/link";
import { notFound } from "next/navigation";
import {
  LuCalendarDays,
  LuCheck,
  LuClipboardList,
  LuFileText,
  LuPawPrint,
  LuShieldCheck,
  LuUsers,
} from "react-icons/lu";

import { prisma } from "@/lib/db";
import type { TripCheckin, TripMood } from "@/lib/pet-types";

export const dynamic = "force-dynamic";

const MOOD_LABEL: Record<TripMood, string> = {
  calmo: "Calmo",
  agitado: "Agitado",
  apatico: "Apático",
};

function parseList(value: string | null): string[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseCheckins(value: string | null): TripCheckin[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as TripCheckin[]) : [];
  } catch {
    return [];
  }
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function isOffPattern(checkin: TripCheckin) {
  return !checkin.water || !checkin.food || checkin.mood === "apatico";
}

export default async function TrackPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const reservation = await prisma.reservation.findUnique({
    where: { shareToken: token },
    include: {
      listing: { include: { user: true } },
      user: true,
    },
  });

  if (!reservation) {
    notFound();
  }

  const petIds = parseList(reservation.petIds);
  const pets =
    petIds.length > 0
      ? await prisma.pet.findMany({ where: { id: { in: petIds } } })
      : [];
  const checkins = parseCheckins(reservation.checkins);
  const petLabel =
    pets.length > 0
      ? pets.map((pet) => pet.name).join(" e ")
      : reservation.pets === 1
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
              {reservation.listing.user.name}
            </p>
            <p className="text-xs text-muted">
              {reservation.listing.neighborhood}, {reservation.listing.city} —{" "}
              {reservation.listing.state}
            </p>
          </div>
          <div className="rounded-2xl bg-cream/70 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
              <LuCalendarDays size={13} aria-hidden="true" />
              Período
            </p>
            <p className="mt-1 text-sm font-extrabold text-ink">
              {formatDate(reservation.startDate)} a{" "}
              {formatDate(reservation.endDate)}
            </p>
            <p className="text-xs text-muted">
              {reservation.nights}{" "}
              {reservation.nights === 1 ? "diária" : "diárias"} ·{" "}
              {reservation.pets} {reservation.pets === 1 ? "pet" : "pets"}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1.5 text-[11px] font-extrabold text-moss">
            <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
            Reserva confirmada
          </span>
          {reservation.failoverAt && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sun/35 px-3 py-1.5 text-[11px] font-extrabold text-ink">
              <LuShieldCheck size={12} aria-hidden="true" />
              Plano B acionado
            </span>
          )}
          {pets.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-extrabold text-ink">
              <LuPawPrint size={12} aria-hidden="true" />
              {pets
                .map((pet) => `${pet.name} (${pet.breed ?? pet.age})`)
                .join(" · ")}
            </span>
          )}
        </div>

        {reservation.careNotes && (
          <section className="mt-7 rounded-2xl border border-line bg-sage/40 p-4">
            <h2 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-moss-dark">
              Protocolo de medicação
            </h2>
            <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink">
              {reservation.careNotes}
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

        {reservation.reportNotes && (
          <section className="mt-7">
            <h2 className="flex items-center gap-2 font-display text-[24px] font-semibold tracking-[-0.02em] text-ink">
              <LuFileText size={18} className="text-coral-dark" aria-hidden="true" />
              Relatório de check-out
            </h2>
            <p className="mt-2 rounded-2xl bg-cream/70 px-4 py-3 text-sm leading-relaxed text-ink">
              {reservation.reportNotes}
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
