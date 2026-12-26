import { NextResponse } from "next/server";

import { verifyWebhookSignature } from "@/lib/payment-webhook";

/**
 * Webhook do provedor de pagamento — contrato pronto para hospedagem.
 *
 * Nada é publicado por esta rodada: a rota só funciona quando houver
 * backend hospedado com as variáveis de servidor configuradas:
 *   PAYMENT_WEBHOOK_SECRET  segredo de assinatura do provedor
 *   SUPABASE_SERVICE_ROLE_KEY  só no servidor, nunca no app
 *
 * Fluxo em produção: validar assinatura -> registrar evento único em
 * PaymentEvent (idempotência) -> reconsultar a cobrança no provedor ->
 * atualizar Payment/Reservation. O retorno visual do app nunca confirma
 * pagamento; quem confirma é este webhook (ou a reconsulta).
 */
export async function POST(request: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !serviceRole) {
    return NextResponse.json(
      { error: "Provedor de pagamento ainda não configurado." },
      { status: 501 },
    );
  }

  const body = await request.text();
  const signature =
    request.headers.get("x-hospedapet-signature") ??
    request.headers.get("x-signature");
  if (!verifyWebhookSignature(body, signature, secret)) {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
  }

  // O adaptador do provedor escolhido traduz o evento e aplica a
  // transição com idempotência (PaymentEvent unique provider+eventId).
  // Até lá, nenhum evento real é aceito como confirmação.
  return NextResponse.json(
    { error: "Adaptador do provedor ainda não implementado." },
    { status: 501 },
  );
}
