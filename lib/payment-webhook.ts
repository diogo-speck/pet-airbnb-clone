import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Contrato do webhook de pagamento (servidor).
 *
 * Cada provedor assina o corpo com o segredo dele; aqui fica a
 * verificação genérica HMAC-SHA256 em tempo constante. O adaptador do
 * provedor escolhido traduz o formato/headers dele para este contrato.
 * Segredo só em variável de ambiente do servidor — nunca no app/repo.
 */
export function verifyWebhookSignature(
  body: string,
  signatureHeader: string | null,
  secret: string | undefined,
): boolean {
  if (!secret || !signatureHeader) return false;
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  const given = signatureHeader.trim().toLowerCase().replace(/^sha256=/, "");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(given, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function signWebhookBody(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body).digest("hex");
}
