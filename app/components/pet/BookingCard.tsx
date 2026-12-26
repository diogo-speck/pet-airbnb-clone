"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  LuCalendarDays,
  LuCheck,
  LuCreditCard,
  LuMinus,
  LuPlus,
  LuQrCode,
  LuShieldCheck,
  LuStar,
} from "react-icons/lu";
import toast from "react-hot-toast";
import type { Range } from "react-date-range";

import { useDemo } from "./DemoProvider";
import {
  SERVICE_META,
  servicePrice,
  serviceUnit,
  stayTotal,
  type PetListing,
  type ServiceId,
} from "./data";
import {
  billableUnits,
  brl,
  datesOverlap,
  defaultRange,
  expandDisabledDates,
  formatRangeShort,
} from "./format";
import PetCalendar from "./PetCalendar";
import { paymentExpiresAt } from "@/lib/payments";

interface BookingCardProps {
  listing: PetListing;
}

const BOOK_LABEL: Record<ServiceId, string> = {
  hospedagem: "Garantir a toca",
  creche: "Garantir a diária",
  passeio: "Agendar passeio",
  visita: "Agendar visita",
  casa: "Reservar cuidado em casa",
  treino: "Agendar sessão",
};

const BookingCard: React.FC<BookingCardProps> = ({ listing }) => {
  const router = useRouter();
  const { addTrip, blocks, pets: petProfiles } = useDemo();
  const [service, setService] = useState<ServiceId>(listing.service);
  const [dateRange, setDateRange] = useState<Range>(() => defaultRange());
  const [pets, setPets] = useState(1);
  const [petId, setPetId] = useState<string>(petProfiles[0]?.id ?? "");
  const [payment, setPayment] = useState<"pix" | "cartao">("pix");
  const [careNotes, setCareNotes] = useState("");
  const [saving, setSaving] = useState(false);
  // Pets carregam assíncronos: sem sincronizar, a reserva saía sem pet.
  const effectivePetId = petId || petProfiles[0]?.id || "";

  const disabledDates = useMemo(
    () => expandDisabledDates(blocks, listing.id),
    [blocks, listing.id],
  );

  const price = servicePrice(listing, service);
  const unit = serviceUnit(service);
  const start = dateRange.startDate;
  const end = dateRange.endDate;
  const units = billableUnits(start, end);
  const valid = Boolean(start && end && end >= start && units > 0);
  const totals = stayTotal(price, units);
  const unitWord = (count: number) => `${count} ${count === 1 ? unit : `${unit}s`}`;

  const onReserve = async () => {
    if (!valid || !start || !end || saving) {
      return;
    }
    const overlaps = blocks.some(
      (block) =>
        block.listingId === listing.id &&
        datesOverlap(start, end, block.startDate, block.endDate),
    );
    if (overlaps) {
      toast.error("Essas datas já estão ocupadas neste espaço. Escolha outro período.");
      return;
    }
    setSaving(true);
    try {
      const trip = await addTrip({
      listingId: listing.id,
      hostId: listing.host.id,
      subtotalPrice: totals.subtotal,
      status: "aguardando_pagamento",
      paymentStatus: "pendente",
      paymentExpiresAt: paymentExpiresAt(new Date()).toISOString(),
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      totalPrice: totals.total,
      pets,
      nights: units,
      service,
      payment,
        petIds: effectivePetId ? [effectivePetId] : undefined,
        careNotes: careNotes.trim() || undefined,
      });
      toast.success("Reserva criada. Falta concluir o pagamento.");
      router.push(`/pagamento?reserva=${encodeURIComponent(trip.id)}`);
    } catch {
      // O provider já avisou o erro; fica na tela para tentar de novo.
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_18px_50px_rgba(34,48,42,0.10)]">
      <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
            A partir de
          </span>
          <div>
            <span className="font-display text-[32px] font-semibold leading-none tracking-[-0.02em] text-ink">
              {brl(price)}
            </span>
            <span className="ml-1.5 text-sm font-semibold text-muted">
              / {unit}
            </span>
          </div>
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

      {listing.services.length > 1 && (
        <div className="border-t border-line px-5 py-4">
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
            Escolha o serviço
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {listing.services.map((item) => {
              const meta = SERVICE_META[item];
              const Icon = meta.icon;
              const selected = service === item;
              const itemPrice = servicePrice(listing, item);

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setService(item)}
                  aria-pressed={selected}
                  className={`flex items-start gap-2 rounded-2xl border-2 px-3 py-2.5 text-left transition ${
                    selected
                      ? "border-coral bg-coral-soft/60"
                      : "border-line hover:border-ink/25"
                  }`}
                >
                  <Icon
                    size={16}
                    className={
                      selected ? "mt-0.5 text-coral-dark" : "mt-0.5 text-muted"
                    }
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-extrabold leading-tight text-ink">
                      {meta.label}
                    </span>
                    <span className="block text-[11px] font-semibold text-muted">
                      {brl(itemPrice)} / {meta.unit}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {listing.exclusiveOnly && (
        <div className="border-t border-line bg-sun/20 px-5 py-3 text-xs font-bold leading-relaxed text-ink">
          Santuário 1x1: a agenda fica travada só para o seu pet. Nenhum outro
          animal na casa durante a estadia.
        </div>
      )}

      <div className="border-t border-line pt-3">
        <div className="flex items-center justify-between gap-3 px-5 pb-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
            <LuCalendarDays size={13} aria-hidden="true" />
            Escolha as datas
          </p>
          <p className="text-right text-xs font-extrabold text-ink">
            {valid && start && end
              ? `${formatRangeShort(start, end)} · ${unitWord(units)}`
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
        {petProfiles.length > 0 && (
          <div className="mb-4">
            <label
              htmlFor="booking-pet"
              className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted"
            >
              Qual pet vai?
            </label>
            <select
              id="booking-pet"
              value={petId}
              onChange={(event) => setPetId(event.target.value)}
              className="w-full appearance-none rounded-xl border-2 border-line bg-white px-3.5 py-2.5 text-sm font-bold text-ink outline-none focus:border-coral"
            >
              {petProfiles.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.name} · {pet.breed ?? pet.age}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold text-ink">Quantos pets?</p>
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

      {(listing.offersMedication || listing.insulinSupport) && (
        <div className="border-t border-line px-5 py-4">
          <label
            htmlFor="booking-care"
            className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted"
          >
            Protocolo de medicação (horário, dose e observações)
          </label>
          <textarea
            id="booking-care"
            value={careNotes}
            onChange={(event) => setCareNotes(event.target.value)}
            rows={2}
            maxLength={400}
            placeholder="Ex.: Insulina às 8h e 20h, 2 unidades. Comprimido após o jantar."
            className="w-full resize-none rounded-xl border-2 border-line bg-white px-3.5 py-2.5 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-coral"
          />
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
            O anfitrião recebe esse protocolo na reserva e registra cada
            aplicação com carimbo de horário.
          </p>
        </div>
      )}

      <div className="border-t border-line px-5 pb-5 pt-4">
        {valid ? (
          <dl className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">
                {brl(price)} × {unitWord(units)}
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

        <div className="mt-4">
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
            Forma de pagamento
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPayment("pix")}
              aria-pressed={payment === "pix"}
              className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-extrabold transition ${
                payment === "pix"
                  ? "border-moss bg-sage text-moss-dark"
                  : "border-line text-ink hover:border-ink/25"
              }`}
            >
              <LuQrCode size={16} aria-hidden="true" />
              Pix
            </button>
            <button
              type="button"
              onClick={() => setPayment("cartao")}
              aria-pressed={payment === "cartao"}
              className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-extrabold transition ${
                payment === "cartao"
                  ? "border-moss bg-sage text-moss-dark"
                  : "border-line text-ink hover:border-ink/25"
              }`}
            >
              <LuCreditCard size={16} aria-hidden="true" />
              Cartão
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void onReserve()}
          disabled={!valid || saving}
          className="mt-4 inline-flex h-13 w-full items-center justify-center rounded-2xl bg-coral px-5 text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Confirmando..." : BOOK_LABEL[service]}
        </button>

        <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-[11px] leading-relaxed text-muted">
          <LuShieldCheck
            size={14}
            className="mt-0.5 shrink-0 text-moss"
            aria-hidden="true"
          />
          A reserva só é confirmada após a confirmação do pagamento. O
          provedor ainda não está configurado: o checkout roda em modo
          simulado (sandbox), sem cobrança real.
        </p>
      </div>
    </div>
  );
};

export default BookingCard;
