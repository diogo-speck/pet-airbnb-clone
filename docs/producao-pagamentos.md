# HospedaPet para produção — auditoria e pagamentos (26/12/2026)

## O que já dá para fazer sem depender do Diogo (feito nesta rodada)

- Fundação de pagamento independente de provedor (`lib/payments.ts`):
  estados, split registrado (subtotal, taxa de 10%, repasse), valores em
  centavos, idempotência por reserva, expiração de 30 min liberando
  datas, política de cancelamento parametrizável (100% ≥7 dias, 50%
  3–6 dias, 0% <3 dias — padrões para ele aprovar) e adaptador simulado.
- Banco: tabela `Payment` + `PaymentEvent` (webhook idempotente),
  estados na `Reservation`, RLS (cliente nunca marca pago), RPC de
  sandbox e de cancelamento com reembolso registrado, `reservation_blocks`
  só bloqueia confirmada ou pendente dentro do prazo.
  SQL em `docs/supabase-pagamentos.sql`, aplicado no projeto real.
- Checkout honesto em `/pagamento`: resumo com split, Pix/cartão como
  métodos previstos e aviso claro de modo simulado enquanto o provedor
  não estiver configurado. Reserva só confirma após a confirmação.
- Webhook como contrato de servidor (`app/api/pagamentos/webhook`),
  assinatura HMAC em tempo constante, 501 enquanto não configurado.
  Nada publicado.
- Termos de Uso e Privacidade/LGPD em pt-BR como rascunho marcado.
- Denúncia real registrada (`Report`) e exclusão de dados do usuário
  no perfil (LGPD).
- CI já existia (lint, tipos, testes com cobertura); rodada adiciona
  build estático do APK ao CI.

## O que precisa do Diogo (ranqueado)

1. **Pessoa jurídica e provedor de pagamento.** Recomendação pesquisada
   em fontes oficiais em 26/12/2026: **Asaas** se operar com CNPJ
   (MEI ou outra PJ) — split para anfitrião PF por subconta, Conta
   Escrow com retenção até o serviço (máx. 45 dias), Pix R$ 1,99,
   cartão 2,99% + R$ 0,49 com recebimento D+32. Confirmar por escrito:
   custo do escrow/subcontas, limites iniciais (até 10 subcontas,
   R$ 2.000/subconta, 60 dias), CNAE/MEI e chargeback.
   Alternativa: **Pagar.me** (recebedor PF, cartão em 15 dias, split
   PSP negociado, retenção operacional via saque manual).
   **Mercado Pago** só se continuar PF: split 1:1 simples, mas sem
   retenção verdadeira até o fim do serviço. Stripe não recomendado
   para começar: split doméstico para anfitrião PF não confirmado.
   Taxas são fotografia de 26/12/2026 e mudam — valem as do contrato.
2. **Conta sandbox + chaves do provedor** guardadas só no servidor
   (nunca no app/repo/chat) e domínio HTTPS público para webhook.
3. **Hospedagem/URL pública** (ex.: Vercel): webhook, página de
   redefinição web, links compartilháveis e site.
4. **SMTP próprio** (ex.: Resend): e-mail em português, sem limite de
   2/hora, código digitável/OTP e religar confirmação de e-mail.
5. **Login Google**: cliente OAuth no Google Cloud colado no Supabase.
6. **Decisões comerciais**: taxa da plataforma, política de
   cancelamento final, prazo de repasse prometido ao anfitrião,
   suavizar promessas da home e textos jurídicos finais.
7. **Release Android**: keystore de release, conta Play Console,
   ficha da loja, política de privacidade pública.
8. **Operação**: suporte/moderação de denúncias, reconciliação
   financeira, reserva para chargeback/estorno e contabilidade
   (comissão, notas, limite do MEI).

## Checklist de lançamento

- [ ] Provedor escolhido, contrato e sandbox homologado ponta a ponta
- [ ] Webhook hospedado com assinatura + idempotência + reconsulta
- [ ] SMTP próprio e confirmação de e-mail religada
- [ ] Termos/Privacidade revisados e publicados em URL pública
- [ ] URL pública no ar (site, redefinição, compartilhamento)
- [ ] Keystore de release e build assinado testado no aparelho
- [ ] Play Console: ficha, screenshots, classificação, privacidade
- [ ] Suporte e moderação definidos (quem lê denúncias, prazos)
- [ ] Reconciliação e rotina de repasse/estorno testadas
- [ ] Backup do banco e plano de pausa do plano gratuito resolvidos
