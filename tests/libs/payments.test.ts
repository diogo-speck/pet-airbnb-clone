import { describe, expect, it } from "vitest";

import {
  canTransitionPayment,
  isPaymentExpired,
  paymentExpiresAt,
  paymentIdempotencyKey,
  quotePayment,
  refundQuote,
  reservationBlocksDates,
  simulatedProvider,
} from "@/lib/payments";
import {
  signWebhookBody,
  verifyWebhookSignature,
} from "@/lib/payment-webhook";

describe("quotePayment", () => {
  it("registra subtotal, taxa de 10%, repasse e total em centavos", () => {
    expect(quotePayment(300)).toEqual({
      subtotalCents: 30000,
      platformFeeCents: 3000,
      hostPayoutCents: 30000,
      totalCents: 33000,
    });
  });
});

describe("idempotência e expiração", () => {
  it("chave estável por reserva (retry não duplica)", () => {
    expect(paymentIdempotencyKey("trip-1")).toBe(
      paymentIdempotencyKey("trip-1"),
    );
    expect(paymentIdempotencyKey("trip-1")).not.toBe(
      paymentIdempotencyKey("trip-2"),
    );
  });

  it("pendente expira em 30 min e libera as datas", () => {
    const created = new Date("2026-12-26T12:00:00Z");
    const expires = paymentExpiresAt(created);
    expect(isPaymentExpired("pendente", expires, new Date("2026-12-26T12:29:00Z"))).toBe(false);
    expect(isPaymentExpired("pendente", expires, new Date("2026-12-26T12:31:00Z"))).toBe(true);
    expect(
      reservationBlocksDates("aguardando_pagamento", "pendente", expires, new Date("2026-12-26T12:31:00Z")),
    ).toBe(false);
    expect(
      reservationBlocksDates("confirmada", "pago", expires, new Date("2026-12-26T13:00:00Z")),
    ).toBe(true);
    expect(reservationBlocksDates("cancelada", "reembolsado", null)).toBe(false);
  });
});

describe("transições e reembolso", () => {
  it("só confirma a partir de pendente", () => {
    expect(canTransitionPayment("pendente", "pago")).toBe(true);
    expect(canTransitionPayment("expirado", "pago")).toBe(false);
    expect(canTransitionPayment("pago", "reembolsado")).toBe(true);
  });

  it("política de cancelamento por antecedência", () => {
    const now = new Date("2026-12-26T12:00:00Z");
    expect(refundQuote(33000, "2027-01-05T12:00:00Z", now).refundCents).toBe(33000);
    expect(refundQuote(33000, "2026-12-30T12:00:00Z", now).refundCents).toBe(16500);
    expect(refundQuote(33000, "2026-12-27T12:00:00Z", now).refundCents).toBe(0);
  });
});

describe("adaptador simulado e webhook", () => {
  it("cria cobrança pendente sem confirmar sozinho", async () => {
    const charge = await simulatedProvider.createCharge({
      reservationId: "trip-1",
      payerId: "u1",
      hostId: "u2",
      method: "pix",
      quote: quotePayment(100),
      idempotencyKey: paymentIdempotencyKey("trip-1"),
      expiresAt: new Date(),
    });
    expect(charge.status).toBe("pendente");
    expect(simulatedProvider.configured).toBe(false);
  });

  it("assinatura HMAC válida passa, inválida não", () => {
    const body = JSON.stringify({ eventId: "e1" });
    const signature = signWebhookBody(body, "segredo-de-teste");
    expect(verifyWebhookSignature(body, signature, "segredo-de-teste")).toBe(true);
    expect(verifyWebhookSignature(body, signature, "outro")).toBe(false);
    expect(verifyWebhookSignature(body, null, "segredo-de-teste")).toBe(false);
    expect(verifyWebhookSignature(body, signature, undefined)).toBe(false);
  });
});
