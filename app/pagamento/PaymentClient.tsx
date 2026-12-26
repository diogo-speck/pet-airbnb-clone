"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LuClock, LuCreditCard, LuQrCode, LuShieldCheck } from "react-icons/lu";
import toast from "react-hot-toast";

import { useDemo } from "@/app/components/pet/DemoProvider";
import { brl } from "@/app/components/pet/format";
import { isPaymentExpired, quotePayment } from "@/lib/payments";

export default function PaymentClient() {
  const router = useRouter();
  const { trips, findListing, ready, payTripSimulated, cancelTrip } = useDemo();
  const [tripId] = useState(() =>
    typeof window === "undefined"
      ? ""
      : (new URLSearchParams(window.location.search).get("reserva") ?? ""),
  );
  const [paying, setPaying] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const trip = trips.find((item) => item.id === tripId);
  const listing = trip ? findListing(trip.listingId) : undefined;

  if (!ready) {
    return <div className="mx-auto max-w-[640px] px-5 py-16 text-muted">Carregando…</div>;
  }
  if (!trip) {
    return (
      <div className="mx-auto max-w-[640px] px-5 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">Reserva não encontrada</h1>
        <Link href="/reservas" className="mt-5 inline-flex rounded-full bg-coral px-6 py-3 text-sm font-extrabold text-white">
          Ver minhas reservas
        </Link>
      </div>
    );
  }

  const subtotal = trip.subtotalPrice ?? Math.round(trip.totalPrice / 1.1);
  const quote = quotePayment(subtotal);
  const expired = isPaymentExpired(
    trip.paymentStatus ?? "pendente",
    trip.paymentExpiresAt,
    new Date(now),
  );
  const paid = trip.paymentStatus === "pago";
  const minutesLeft = trip.paymentExpiresAt
    ? Math.max(0, Math.ceil((new Date(trip.paymentExpiresAt).getTime() - now) / 60_000))
    : null;

  const pay = async () => {
    if (paying || paid || expired) return;
    setPaying(true);
    try {
      await payTripSimulated(trip.id);
      toast.success("Pagamento simulado confirmado. Reserva confirmada!");
      router.push("/reservas");
    } catch {
      // Provider já avisou; fica na tela para tentar de novo.
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[640px] px-5 py-10 sm:px-8">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
        Pagamento
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-ink">
        {paid ? "Reserva confirmada" : expired ? "Prazo expirado" : "Falta pagar"}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {listing?.title ?? "Espaço"} · {trip.payment === "cartao" ? "Cartão" : "Pix"}
      </p>

      <div className="mt-6 rounded-[28px] border border-line bg-white p-6 shadow-sm">
        <dl className="space-y-2.5 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-bold text-ink">{brl(quote.subtotalCents / 100)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Taxa de serviço (10%)</dt><dd className="font-bold text-ink">{brl(quote.platformFeeCents / 100)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Repasse ao anfitrião</dt><dd className="font-bold text-ink">{brl(quote.hostPayoutCents / 100)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-base"><dt className="font-extrabold text-ink">Total</dt><dd className="font-extrabold text-ink">{brl(quote.totalCents / 100)}</dd></div>
        </dl>

        {!paid && !expired && (
          <>
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-sand/70 px-3.5 py-3 text-xs font-bold text-ink">
              {trip.payment === "cartao" ? <LuCreditCard size={16} /> : <LuQrCode size={16} />}
              {trip.payment === "cartao" ? "Cartão de crédito" : "Pix"}
              {minutesLeft !== null && (
                <span className="ml-auto inline-flex items-center gap-1 text-muted">
                  <LuClock size={13} /> {minutesLeft} min para pagar
                </span>
              )}
            </div>
            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
              <LuShieldCheck size={15} className="mt-0.5 shrink-0 text-moss" />
              O provedor de pagamento ainda não está configurado. Este
              checkout é simulado (sandbox): nenhuma cobrança real é feita
              e a reserva só confirma após a confirmação simulada, do mesmo
              jeito que o webhook do provedor confirmará em produção.
            </p>
            <button
              type="button"
              onClick={() => void pay()}
              disabled={paying}
              className="mt-5 h-12 w-full rounded-2xl bg-coral text-sm font-extrabold text-white transition hover:bg-coral-dark disabled:opacity-50"
            >
              {paying ? "Confirmando…" : "Simular confirmação do pagamento"}
            </button>
            <button
              type="button"
              onClick={() => void cancelTrip(trip.id).then(() => router.push("/reservas")).catch(() => undefined)}
              className="mt-2 h-11 w-full rounded-2xl text-sm font-extrabold text-coral-dark hover:bg-coral-soft"
            >
              Cancelar reserva
            </button>
          </>
        )}
        {expired && !paid && (
          <p className="mt-5 rounded-xl bg-coral-soft px-4 py-3 text-sm font-bold text-coral-dark">
            O prazo de pagamento acabou e as datas foram liberadas. Faça uma
            nova reserva se ainda quiser o espaço.
          </p>
        )}
        {paid && (
          <Link href="/reservas" className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-coral text-sm font-extrabold text-white">
            Ver minha reserva
          </Link>
        )}
      </div>
    </div>
  );
}
