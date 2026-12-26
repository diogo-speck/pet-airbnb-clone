"use client";

import Link from "next/link";
import { useState } from "react";
import {
  LuCheck,
  LuClipboardList,
  LuCopy,
  LuExternalLink,
  LuFileText,
  LuMessageSquare,
  LuSiren,
  LuTriangleAlert,
  LuUsers,
} from "react-icons/lu";
import toast from "react-hot-toast";

import type { PetListing } from "@/app/components/pet/data";
import type { StoredTrip, TripMood } from "@/lib/pet-types";

interface TripExtrasProps {
  trip: StoredTrip;
  backupListing?: PetListing;
  onFailover: () => Promise<void>;
  onSaveReport: (notes: string) => Promise<void>;
  onCheckin: (input: {
    water: boolean;
    food: boolean;
    mood: TripMood;
    note?: string;
  }) => Promise<void>;
  onOpenChat: () => void;
}

const MOOD_LABEL: Record<TripMood, string> = {
  calmo: "Calmo",
  agitado: "Agitado",
  apatico: "Apático",
};

function isOffPattern(checkin: { water: boolean; food: boolean; mood: TripMood }) {
  return !checkin.water || !checkin.food || checkin.mood === "apatico";
}

const TripExtras: React.FC<TripExtrasProps> = ({
  trip,
  backupListing,
  onFailover,
  onSaveReport,
  onCheckin,
  onOpenChat,
}) => {
  const [confirmFailover, setConfirmFailover] = useState(false);
  const [failoverBusy, setFailoverBusy] = useState(false);
  const [reportDraft, setReportDraft] = useState(trip.reportNotes ?? "");
  const [reportBusy, setReportBusy] = useState(false);
  const [water, setWater] = useState(true);
  const [food, setFood] = useState(true);
  const [mood, setMood] = useState<TripMood>("calmo");
  const [note, setNote] = useState("");
  const [checkinBusy, setCheckinBusy] = useState(false);

  const checkins = trip.checkins ?? [];
  const lastTwo = checkins.slice(-2);
  const anomaly =
    lastTwo.length === 2 && lastTwo.every((item) => isOffPattern(item));

  const copyLink = async () => {
    if (!trip.shareToken) {
      return;
    }

    const link = `${window.location.origin}/acompanhar/${trip.shareToken}`;

    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copiado. A família acompanha sem login.");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };

  const handleFailover = async () => {
    setFailoverBusy(true);
    try {
      await onFailover();
      setConfirmFailover(false);
      toast.success("Plano B acionado. A diferença da diária fica com a Garantia HospedaPet.");
    } catch {
      // Provider já avisou o erro; sem sucesso falso.
    } finally {
      setFailoverBusy(false);
    }
  };

  const handleReport = async () => {
    setReportBusy(true);
    try {
      await onSaveReport(reportDraft);
      toast.success("Relatório salvo no manual vivo do pet.");
    } catch {
      // Provider já avisou o erro.
    } finally {
      setReportBusy(false);
    }
  };

  const handleCheckin = async (event: React.FormEvent) => {
    event.preventDefault();
    setCheckinBusy(true);
    try {
      await onCheckin({ water, food, mood, note: note.trim() || undefined });
      setNote("");
      setWater(true);
      setFood(true);
      setMood("calmo");
      toast.success("Registro do dia salvo.");
    } catch {
      // Mantém o formulário para tentar de novo.
    } finally {
      setCheckinBusy(false);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      {anomaly && (
        <div className="rounded-2xl border border-coral/30 bg-coral-soft px-3.5 py-3 text-xs font-bold leading-relaxed text-coral-dark">
          <p className="flex items-start gap-2">
            <LuTriangleAlert
              size={15}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            Dois registros seguidos fora do padrão. Fale com o anfitrião ou
            acione a telemedicina veterinária.
          </p>
          <button
            type="button"
            onClick={onOpenChat}
            className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[11px] font-extrabold text-coral-dark transition hover:bg-cream"
          >
            <LuMessageSquare size={12} aria-hidden="true" />
            Falar com o anfitrião
          </button>
        </div>
      )}

      {trip.failoverAt ? (
        <div className="rounded-2xl bg-sun/25 px-3.5 py-3 text-xs font-bold leading-relaxed text-ink">
          <p className="inline-flex items-center gap-1.5">
            <LuSiren size={14} className="text-coral-dark" aria-hidden="true" />
            Plano B acionado
          </p>
          <p className="mt-1 font-semibold text-muted">
            A estadia foi transferida para o anfitrião reserva. A diferença da
            diária fica por conta da Garantia HospedaPet.
          </p>
        </div>
      ) : (
        backupListing && (
          <div className="rounded-2xl border border-line bg-cream/60 px-3.5 py-3">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
              <LuSiren size={13} className="text-coral-dark" aria-hidden="true" />
              Anfitrião reserva (Plano B)
            </p>
            <p className="mt-1.5 text-xs font-bold leading-relaxed text-ink">
              {backupListing.host.name} · {backupListing.neighborhood},{" "}
              {backupListing.city}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
              Pré-aprovado na mesma região. Se o anfitrião titular cancelar ou
              ficar sem responder, a estadia vai para ele sem custo extra.
            </p>
            {confirmFailover ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-muted">
                  Acionar o Plano B agora?
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmFailover(false)}
                  className="inline-flex h-8 items-center rounded-full border border-line bg-white px-3 text-[11px] font-extrabold text-ink transition hover:border-ink/30"
                >
                  Manter
                </button>
                <button
                  type="button"
                  disabled={failoverBusy}
                  onClick={() => void handleFailover()}
                  className="inline-flex h-8 items-center rounded-full bg-coral px-3 text-[11px] font-extrabold text-white transition hover:bg-coral-dark disabled:opacity-50"
                >
                  {failoverBusy ? "Acionando..." : "Sim, acionar"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmFailover(true)}
                className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3 text-[11px] font-extrabold text-ink transition hover:border-ink/35"
              >
                <LuSiren size={12} aria-hidden="true" />
                Acionar Plano B
              </button>
            )}
          </div>
        )
      )}

      {trip.shareToken && (
        <div className="rounded-2xl border border-line bg-white px-3.5 py-3">
          <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
            <LuUsers size={13} className="text-coral-dark" aria-hidden="true" />
            Viagem compartilhada
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
            Gere um link somente-leitura para a família acompanhar a estadia
            sem criar conta.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void copyLink()}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3 text-[11px] font-extrabold text-ink transition hover:border-ink/35"
            >
              <LuCopy size={12} aria-hidden="true" />
              Copiar link
            </button>
            <Link
              href={`/acompanhar/${trip.shareToken}`}
              target="_blank"
              className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-extrabold text-coral-dark transition hover:bg-coral-soft"
            >
              <LuExternalLink size={12} aria-hidden="true" />
              Abrir acompanhamento
            </Link>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-line bg-white px-3.5 py-3">
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
          <LuClipboardList
            size={13}
            className="text-coral-dark"
            aria-hidden="true"
          />
          Registro do dia
        </p>

        {checkins.length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {checkins.slice(-3).map((item) => (
              <li
                key={item.id}
                className={`rounded-xl px-2.5 py-2 text-[11px] font-semibold leading-relaxed ${
                  isOffPattern(item)
                    ? "bg-coral-soft text-coral-dark"
                    : "bg-sage/70 text-moss-dark"
                }`}
              >
                {new Date(item.date).toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                })}{" "}
                · Água {item.water ? "ok" : "baixa"} · Comida{" "}
                {item.food ? "ok" : "parcial"} · {MOOD_LABEL[item.mood]}
                {item.note ? ` · ${item.note}` : ""}
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleCheckin} className="mt-2.5 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setWater((value) => !value)}
              aria-pressed={water}
              className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11px] font-extrabold transition ${
                water
                  ? "border-moss bg-sage text-moss-dark"
                  : "border-line bg-white text-muted"
              }`}
            >
              <LuCheck size={12} aria-hidden="true" />
              Bebeu água
            </button>
            <button
              type="button"
              onClick={() => setFood((value) => !value)}
              aria-pressed={food}
              className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11px] font-extrabold transition ${
                food
                  ? "border-moss bg-sage text-moss-dark"
                  : "border-line bg-white text-muted"
              }`}
            >
              <LuCheck size={12} aria-hidden="true" />
              Comeu bem
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(MOOD_LABEL) as TripMood[]).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setMood(value)}
                aria-pressed={mood === value}
                className={`h-8 rounded-full border px-3 text-[11px] font-extrabold transition ${
                  mood === value
                    ? "border-ink bg-ink text-cream"
                    : "border-line bg-white text-ink hover:border-ink/30"
                }`}
              >
                {MOOD_LABEL[value]}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={300}
              placeholder="Observação rápida (opcional)"
              aria-label="Observação rápida do check-in (opcional)"
              className="min-w-0 flex-1 rounded-xl border-2 border-line bg-white px-3 py-2 text-xs font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted/70 focus:border-coral"
            />
            <button
              type="submit"
              disabled={checkinBusy}
              className="inline-flex h-9 shrink-0 items-center rounded-xl bg-coral px-3.5 text-xs font-extrabold text-white transition hover:bg-coral-dark disabled:opacity-50"
            >
              {checkinBusy ? "Salvando..." : "Registrar"}
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-line bg-white px-3.5 py-3">
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
          <LuFileText size={13} className="text-coral-dark" aria-hidden="true" />
          Relatório de check-out
        </p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
          O que o anfitrião aprendeu sobre o seu pet fica salvo no manual vivo
          da Carteirinha.
        </p>
        <textarea
          value={reportDraft}
          onChange={(event) => setReportDraft(event.target.value)}
          rows={2}
          maxLength={1500}
          placeholder="Ex.: Descobriu que adora bolinha de tênis. Ficou calmo com música clássica."
          aria-label="Relatório de check-out"
          className="mt-2 w-full resize-none rounded-xl border-2 border-line bg-white px-3 py-2 text-xs font-semibold leading-relaxed text-ink outline-none placeholder:font-normal placeholder:text-muted/70 focus:border-coral"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-muted">
            {trip.reportNotes ? "Relatório salvo." : "Ainda sem relatório."}
          </span>
          <button
            type="button"
            disabled={reportBusy}
            onClick={() => void handleReport()}
            className="inline-flex h-8 items-center rounded-full border border-ink/15 bg-white px-3 text-[11px] font-extrabold text-ink transition hover:border-ink/35 disabled:opacity-50"
          >
            {reportBusy ? "Salvando..." : "Salvar relatório"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TripExtras;
