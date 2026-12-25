"use client";

import { useEffect, useState } from "react";
import {
  LuCalendarClock,
  LuCheck,
  LuClock,
  LuHeartHandshake,
  LuX,
} from "react-icons/lu";
import toast from "react-hot-toast";

import { useDemo } from "./DemoProvider";
import type { PetListing } from "./data";
import { toDateKey } from "./format";

const TIMES = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"];

interface MeetGreetModalProps {
  listing: PetListing;
  open: boolean;
  onClose: () => void;
}

const MeetGreetModal: React.FC<MeetGreetModalProps> = ({
  listing,
  open,
  onClose,
}) => {
  if (!open) {
    return null;
  }

  return <MeetGreetDialog listing={listing} onClose={onClose} />;
};

const MeetGreetDialog: React.FC<{
  listing: PetListing;
  onClose: () => void;
}> = ({ listing, onClose }) => {
  const { scheduleMeetGreet } = useDemo();
  const [date, setDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);
    return toDateKey(tomorrow);
  });
  const [time, setTime] = useState(TIMES[1]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const confirm = async () => {
    if (!date || saving) {
      if (!date) setError("Escolha o dia do encontro.");
      return;
    }
    const when = new Date(`${date}T${time}:00`);
    if (when.getTime() <= Date.now()) {
      setError("Esse horário já passou. Escolha outro dia ou horário.");
      return;
    }
    setSaving(true);
    try {
      await scheduleMeetGreet({
        listingId: listing.id,
        date,
        time,
        note: note.trim(),
      });
      toast.success("Meet & Greet agendado! É gratuito e sem compromisso.");
      onClose();
    } catch {
      setError("Não foi possível agendar agora. Tente de novo.");
    } finally {
      setSaving(false);
    }
  };

  const today = toDateKey(new Date());

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/45 p-0 pt-[env(safe-area-inset-top)] backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Agendar Meet & Greet com ${listing.host.name}`}
        className="flex max-h-[92vh] w-full max-w-[540px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-sage text-moss">
              <LuHeartHandshake size={19} aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-xl font-semibold tracking-[-0.02em] text-ink">
                Meet & Greet
              </p>
              <p className="text-xs text-muted">
                Encontro gratuito com {listing.host.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Meet & Greet"
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-sand hover:text-ink"
          >
            <LuX size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          <p className="rounded-2xl bg-sage px-4 py-3 text-sm leading-relaxed text-moss-dark">
            O Meet & Greet é um encontro em pessoa, sem custo, para você, seu
            pet e o anfitrião se conhecerem antes de reservar. Combine o local
            pela mensagem.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="meet-greet-date"
                className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted"
              >
                Dia
              </label>
              <div className="relative">
                <LuCalendarClock
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="meet-greet-date"
                  type="date"
                  min={today}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="w-full rounded-xl border-2 border-line bg-white py-3 pl-10 pr-3 text-sm font-semibold text-ink outline-none transition focus:border-coral"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="meet-greet-time"
                className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted"
              >
                Horário
              </label>
              <div className="relative">
                <LuClock
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <select
                  id="meet-greet-time"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  className="w-full appearance-none rounded-xl border-2 border-line bg-white py-3 pl-10 pr-3 text-sm font-semibold text-ink outline-none transition focus:border-coral"
                >
                  {TIMES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="meet-greet-note"
              className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted"
            >
              Recado para o anfitrião (opcional)
            </label>
            <textarea
              id="meet-greet-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              maxLength={280}
              placeholder="Ex.: A Luna é tímida no começo. Podemos encontrar no seu quintal?"
              className="w-full resize-none rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-semibold leading-relaxed text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-coral-soft px-3.5 py-2.5 text-sm font-bold text-coral-dark"
            >
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-line px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl px-5 text-sm font-extrabold text-ink transition hover:bg-sand"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => void confirm()}
            disabled={saving}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-coral px-6 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:opacity-60"
          >
            <LuCheck size={16} strokeWidth={2.6} aria-hidden="true" />
            {saving ? "Agendando..." : "Agendar grátis"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MeetGreetModal;
