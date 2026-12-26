/**
 * Fundação de pagamentos do HospedaPet (produção, 26/12/2026).
 *
 * Independente de provedor: o app fala com esta interface e cada
 * provedor (Mercado Pago, Pagar.me etc.) entra como adaptador quando
 * Diogo criar a conta e guardar as chaves no servidor. Enquanto nenhum
 * provedor estiver configurado, só o adaptador simulado/sandbox roda —
 * e a tela diz isso com todas as letras, sem fingir cobrança real.
 *
 * Regras que não podem regredir:
 * - Reserva só vira "confirmada" depois da confirmação do provedor
 *   (webhook assinado ou consulta ao provedor), nunca pelo clique.
 * - Retry usa a mesma chave de idempotência: não cobra duas vezes.
 * - Reserva aguardando pagamento expira e libera as datas.
 * - Valores em centavos (inteiros), taxa e repasse registrados.
 */

export type PaymentMethod = "pix" | "cartao";

export type PaymentStatus =
  | "pendente"
  | "pago"
  | "falhou"
  | "expirado"
  | "reembolsado"
  | "parcialmente_reembolsado";

export type ReservationStatus =
  | "aguardando_pagamento"
  | "confirmada"
  | "cancelada"
  | "expirada"
  | "concluida";

export interface PaymentPolicy {
  /** Taxa da plataforma sobre o subtotal (0.10 = 10%, como hoje). */
  platformFeeRate: number;
  /** Minutos que uma reserva aguarda pagamento antes de expirar. */
  pendingTtlMinutes: number;
  /**
   * Cancelamento pelo tutor: faixas por dias até o início.
   * Padrões sensatos para ele aprovar/ajustar — decisão comercial dele.
   */
  cancellationTiers: { minDaysBeforeStart: number; refundRate: number }[];
}

export const PAYMENT_POLICY: PaymentPolicy = {
  platformFeeRate: 0.1,
  pendingTtlMinutes: 30,
  cancellationTiers: [
    { minDaysBeforeStart: 7, refundRate: 1 },
    { minDaysBeforeStart: 3, refundRate: 0.5 },
    { minDaysBeforeStart: 0, refundRate: 0 },
  ],
};

export interface PaymentQuote {
  subtotalCents: number;
  platformFeeCents: number;
  hostPayoutCents: number;
  totalCents: number;
}

/** Subtotal em reais (preço × unidades) -> valores em centavos. */
export function quotePayment(
  subtotalReais: number,
  policy: PaymentPolicy = PAYMENT_POLICY,
): PaymentQuote {
  const subtotalCents = Math.max(0, Math.round(subtotalReais * 100));
  const platformFeeCents = Math.round(subtotalCents * policy.platformFeeRate);
  return {
    subtotalCents,
    platformFeeCents,
    // O anfitrião recebe o subtotal; a taxa é somada para o tutor,
    // como a tela já mostra hoje (subtotal + taxa de serviço).
    hostPayoutCents: subtotalCents,
    totalCents: subtotalCents + platformFeeCents,
  };
}

/** Chave estável por reserva: retry/reclique nunca duplica a cobrança. */
export function paymentIdempotencyKey(reservationId: string): string {
  return `hospedapet-reserva-${reservationId}`;
}

export function paymentExpiresAt(
  createdAt: Date,
  policy: PaymentPolicy = PAYMENT_POLICY,
): Date {
  return new Date(createdAt.getTime() + policy.pendingTtlMinutes * 60_000);
}

export function isPaymentExpired(
  status: PaymentStatus,
  expiresAt: string | Date | null | undefined,
  now: Date = new Date(),
): boolean {
  if (status !== "pendente" || !expiresAt) return false;
  return new Date(expiresAt).getTime() <= now.getTime();
}

/** Datas só ficam bloqueadas com pagamento pago ou pendente válido. */
export function reservationBlocksDates(
  status: ReservationStatus | undefined,
  paymentStatus: PaymentStatus | undefined,
  expiresAt: string | Date | null | undefined,
  now: Date = new Date(),
): boolean {
  if (status === "cancelada" || status === "expirada") return false;
  if (paymentStatus === "reembolsado") return false;
  if (paymentStatus && isPaymentExpired(paymentStatus, expiresAt, now)) {
    return false;
  }
  return true;
}

const TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  pendente: ["pago", "falhou", "expirado"],
  pago: ["reembolsado", "parcialmente_reembolsado"],
  parcialmente_reembolsado: ["reembolsado"],
  falhou: [],
  expirado: [],
  reembolsado: [],
};

export function canTransitionPayment(
  from: PaymentStatus,
  to: PaymentStatus,
): boolean {
  return from === to || TRANSITIONS[from].includes(to);
}

/** Quanto volta ao tutor ao cancelar, pela política parametrizável. */
export function refundQuote(
  totalCents: number,
  startDate: string | Date,
  now: Date = new Date(),
  policy: PaymentPolicy = PAYMENT_POLICY,
): { refundCents: number; refundRate: number; daysBeforeStart: number } {
  const daysBeforeStart = Math.floor(
    (new Date(startDate).getTime() - now.getTime()) / 86_400_000,
  );
  const tier =
    [...policy.cancellationTiers]
      .sort((a, b) => b.minDaysBeforeStart - a.minDaysBeforeStart)
      .find((item) => daysBeforeStart >= item.minDaysBeforeStart) ??
    policy.cancellationTiers[policy.cancellationTiers.length - 1];
  const refundRate = tier?.refundRate ?? 0;
  return {
    refundCents: Math.round(totalCents * refundRate),
    refundRate,
    daysBeforeStart,
  };
}

export interface ChargeRequest {
  reservationId: string;
  payerId: string;
  hostId: string;
  method: PaymentMethod;
  quote: PaymentQuote;
  idempotencyKey: string;
  expiresAt: Date;
}

export interface ChargeResult {
  provider: string;
  providerChargeId: string;
  status: PaymentStatus;
  /** Pix copia-e-cola / link de checkout do provedor, quando houver. */
  paymentUrl?: string;
  pixCode?: string;
}

export interface WebhookEvent {
  provider: string;
  eventId: string;
  providerChargeId: string;
  status: PaymentStatus;
  raw: unknown;
}

/** Interface única que cada provedor real vai implementar no servidor. */
export interface PaymentProvider {
  readonly name: string;
  readonly configured: boolean;
  createCharge(request: ChargeRequest): Promise<ChargeResult>;
  refund(providerChargeId: string, amountCents: number): Promise<void>;
  parseWebhook(headers: Headers, body: string): Promise<WebhookEvent>;
}

/**
 * Adaptador simulado/sandbox: testa o fluxo inteiro sem chaves.
 * Nunca confirma sozinho — a confirmação simulada é um ato explícito
 * (botão de sandbox / RPC), igual ao webhook faria em produção.
 */
export const simulatedProvider: PaymentProvider = {
  name: "simulado",
  configured: false,
  async createCharge(request) {
    return {
      provider: "simulado",
      providerChargeId: `sim-${request.idempotencyKey}`,
      status: "pendente",
    };
  },
  async refund() {
    // Sandbox: nenhum dinheiro se move.
  },
  async parseWebhook(_headers, body) {
    const parsed = JSON.parse(body) as {
      eventId?: string;
      providerChargeId?: string;
      status?: PaymentStatus;
    };
    if (!parsed.eventId || !parsed.providerChargeId || !parsed.status) {
      throw new Error("Evento de webhook incompleto.");
    }
    return {
      provider: "simulado",
      eventId: parsed.eventId,
      providerChargeId: parsed.providerChargeId,
      status: parsed.status,
      raw: parsed,
    };
  },
};

/** Provedor ativo hoje: nenhum configurado -> simulado, dito na tela. */
export function activePaymentProvider(): PaymentProvider {
  return simulatedProvider;
}
