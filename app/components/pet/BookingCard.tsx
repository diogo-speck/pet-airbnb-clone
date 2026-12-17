"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  LuCalendarDays,
  LuCheck,
  LuMinus,
  LuPlus,
  LuShieldCheck,
  LuStar,
} from "react-icons/lu";
import toast from "react-hot-toast";
import type { Range } from "react-date-range";

import { useDemo } from "./DemoProvider";
import { stayTotal, type PetListing } from "./data";
import {
  billableUnits,
  brl,
  defaultRange,
  expandDisabledDates,
  formatRangeShort,
} from "./format";
import PetCalendar from "./PetCalendar";

interface BookingCardProps {
  listing: PetListing;
}

const BOOK_LABEL: Record<PetListing["service"], string> = {
  hospedagem: "Reservar estadia",
  creche: "Reservar diária",
  passeio: "Agendar passeio",
  visita: "Agendar visita",
};

const BookingCard: React.FC<BookingCardProps> = ({ listing }) => {
  const router = useRouter();
  const { addTrip, blocks } = useDemo();
  const [dateRange, setDateRange] = useState<Range>(() => defaultRange());
  const [pets, setPets] = useState(1);

  const disabledDates = useMemo(
    () => expandDisabledDates(blocks, listing.id),
    [blocks, listing.id],
  );

  const start = dateRange.startDate;
  const end = dateRange.endDate;
  const units = billableUnits(start, end);
  const valid = Boolean(start && end && end >= start && units > 0);
  const totals = stayTotal(listing.price, units);
  const unitWord = (count: number) =>
    `${count} ${count === 1 ? listing.priceUnit : `${listing.priceUnit}s`}`;

  const onReserve = () => {
    if (!valid || !start || !end) {
      return;
    }

    addTrip({
      listingId: listing.id,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      totalPrice: totals.total,
      pets,
      nights: units,
    });

    toast.success("Reserva confirmada. Seu pet vai amar!");
    router.push("/reservas");
  };

  return (
    <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_18px_50px_rgba(34,48,42,0.10)]">
      <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-5">
        <div>
          <span className="font-display text-[32px] font-semibold leading-none tracking-[-0.02em] text-ink">
            {brl(listing.price)}
          </span>
          <span className="ml-1.5 text-sm font-semibold text-muted">
            / {listing.priceUnit}
          </span>
        </div>
        {listing.reviewCount > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-sand px-3 py-1.5 text-xs font-extrabold text-ink">
            <LuStar
              size={13}
              fill="currentColor"
              strokeWidth={0}
              aria-hidden="true"
            />
            {listing.rating.toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
            <span className="font-semibold text-muted">
              ({listing.reviewCount})
            </span>
          </span>
        ) : (
          <span className="rounded-full bg-sage px-3 py-1.5 text-xs font-extrabold text-moss">
            Espaço novo
          </span>
        )}
      </div>

      <div className="border-t border-line pt-3">
        <div className="flex items-center justify-between gap-3 px-5 pb-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
            <LuCalendarDays size={13} aria-hidden="true" />
            Escolha as datas
          </p>
          <p className="text-right text-xs font-extrabold text-ink">
            {valid && start && end
              ? `${formatRangeShort(start, end)} · ${units} ${
                  units === 1 ? listing.priceUnit : `${listing.priceUnit}s`
                }`
              : "Selecione entrada e saída"}
          </p>
        </div>

        <PetCalendar
          value={dateRange}
          onChange={(next) => setDateRange({ ...next, key: "selection" })}
          disabledDates={disabledDates}
        />
      </div>

      <div className="border-t border-line px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold text-ink">Quem vai?</p>
            <p className="text-xs text-muted">
              Até {listing.capacity} {listing.capacity === 1 ? "pet" : "pets"}{" "}
              neste espaço
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Menos um pet"
              disabled={pets <= 1}
              onClick={() => setPets((value) => Math.max(1, value - 1))}
              className="grid h-9 w-9 place-items-center rounded-full border-2 border-line text-ink transition hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <LuMinus size={15} aria-hidden="true" />
            </button>
            <span className="w-6 text-center text-lg font-extrabold text-ink">
              {pets}
            </span>
            <button
              type="button"
              aria-label="Mais um pet"
              disabled={pets >= listing.capacity}
              onClick={() =>
                setPets((value) => Math.min(listing.capacity, value + 1))
              }
              className="grid h-9 w-9 place-items-center rounded-full border-2 border-line text-ink transition hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <LuPlus size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-line px-5 pb-5 pt-4">
        {valid ? (
          <dl className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">
                {brl(listing.price)} × {unitWord(units)}
              </dt>
              <dd className="font-bold text-ink">{brl(totals.subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="inline-flex items-center gap-1.5 text-muted">
                Taxa de serviço
                <span className="rounded-full bg-sage px-1.5 py-0.5 text-[10px] font-extrabold text-moss">
                  10%
                </span>
              </dt>
              <dd className="font-bold text-ink">{brl(totals.fee)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-line pt-3 text-base">
              <dt className="font-extrabold text-ink">Total</dt>
              <dd className="font-extrabold text-ink">{brl(totals.total)}</dd>
            </div>
          </dl>
        ) : (
          <p className="flex items-center gap-2 rounded-xl bg-sand/70 px-3.5 py-3 text-xs text-muted">
            <LuCheck size={14} className="shrink-0 text-moss" aria-hidden="true" />
            Escolha a data de saída no calendário para ver o total.
          </p>
        )}

        <button
          type="button"
          onClick={onReserve}
          disabled={!valid}
          className="mt-4 inline-flex h-13 w-full items-center justify-center rounded-2xl bg-coral px-5 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {BOOK_LABEL[listing.service]}
        </button>

        <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-[11px] leading-relaxed text-muted">
          <LuShieldCheck
            size={14}
            className="mt-0.5 shrink-0 text-moss"
            aria-hidden="true"
          />
          Você ainda não será cobrado. Esta é uma demonstração: a reserva fica
          salva no seu navegador.
        </p>
      </div>
    </div>
  );
};

export default BookingCard;
