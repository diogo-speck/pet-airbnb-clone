-- Fundação de pagamentos (26/12/2026): estados da reserva, tabela
-- Payment com split registrado, denúncia real e exclusão de dados.
-- Idempotente e aditivo: pode rodar de novo sem apagar nada.
-- Migration Prisma equivalente:
-- prisma/migrations/20261226000000_pagamentos_producao.
--
-- Segurança: o cliente NUNCA marca pagamento como pago. Insert só como
-- 'pendente' pelo próprio pagador; confirmação só via webhook do
-- provedor (service_role no servidor) ou RPC de sandbox abaixo, que só
-- aceita provider='simulado'. Valores em centavos.

-- 1) Estados na reserva. Linhas antigas seguem confirmadas/pagas
--    (eram simuladas e já valiam como reserva).
alter table public."Reservation"
  add column if not exists status text not null default 'confirmada',
  add column if not exists "paymentStatus" text not null default 'pago',
  add column if not exists "paymentExpiresAt" timestamptz;

-- 2) Pagamentos.
create table if not exists public."Payment" (
  id text primary key,
  "reservationId" text not null references public."Reservation"(id) on delete cascade,
  "payerId" text not null,
  "hostId" text not null,
  provider text not null default 'simulado',
  "providerChargeId" text,
  method text not null check (method in ('pix', 'cartao')),
  status text not null default 'pendente'
    check (status in ('pendente','pago','falhou','expirado','reembolsado','parcialmente_reembolsado')),
  "subtotalCents" integer not null check ("subtotalCents" >= 0),
  "platformFeeCents" integer not null check ("platformFeeCents" >= 0),
  "hostPayoutCents" integer not null check ("hostPayoutCents" >= 0),
  "totalCents" integer not null check ("totalCents" >= 0),
  "refundedCents" integer not null default 0 check ("refundedCents" >= 0),
  "idempotencyKey" text not null unique,
  "expiresAt" timestamptz,
  "paidAt" timestamptz,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);
create index if not exists payment_reservation_idx
  on public."Payment" ("reservationId");
create index if not exists payment_payer_idx on public."Payment" ("payerId");
create index if not exists payment_host_idx on public."Payment" ("hostId");

alter table public."Payment" enable row level security;
revoke all on table public."Payment" from anon;
grant select, insert on table public."Payment" to authenticated;

drop policy if exists pagamento_le_partes on public."Payment";
create policy pagamento_le_partes on public."Payment"
  for select to authenticated
  using ("payerId" = (auth.uid())::text or "hostId" = (auth.uid())::text);

drop policy if exists pagamento_cria_pendente on public."Payment";
create policy pagamento_cria_pendente on public."Payment"
  for insert to authenticated
  with check (
    "payerId" = (auth.uid())::text
    and status = 'pendente'
    and exists (
      select 1 from public."Reservation" r
      where r.id = "reservationId" and r."userId" = (auth.uid())::text
    )
  );
-- Sem policy de update/delete para authenticated: status só muda pelo
-- servidor (webhook) ou pelas RPCs abaixo.

-- 3) Eventos de webhook (idempotência do lado do servidor).
create table if not exists public."PaymentEvent" (
  id text primary key,
  provider text not null,
  "eventId" text not null,
  "providerChargeId" text,
  status text,
  "createdAt" timestamptz not null default now(),
  unique (provider, "eventId")
);
alter table public."PaymentEvent" enable row level security;
revoke all on table public."PaymentEvent" from anon, authenticated;

-- 4) Confirmação simulada (sandbox): só provider='simulado', só o
--    pagador, só pendente e dentro do prazo. Em produção quem confirma
--    é o webhook assinado do provedor, nunca o cliente.
create or replace function public.confirm_simulated_payment(p_payment_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment public."Payment"%rowtype;
begin
  select * into v_payment from public."Payment" where id = p_payment_id;
  if v_payment.id is null
     or v_payment."payerId" <> (auth.uid())::text
     or v_payment.provider <> 'simulado' then
    raise exception 'pagamento_nao_encontrado';
  end if;
  if v_payment.status = 'pago' then
    return jsonb_build_object('status', 'pago', 'already', true);
  end if;
  if v_payment.status <> 'pendente'
     or (v_payment."expiresAt" is not null and v_payment."expiresAt" <= now()) then
    update public."Payment"
      set status = 'expirado', "updatedAt" = now()
      where id = p_payment_id and status = 'pendente';
    update public."Reservation"
      set status = 'expirada', "paymentStatus" = 'expirado'
      where id = v_payment."reservationId" and status = 'aguardando_pagamento';
    raise exception 'pagamento_expirado';
  end if;
  update public."Payment"
    set status = 'pago', "paidAt" = now(), "updatedAt" = now()
    where id = p_payment_id;
  update public."Reservation"
    set status = 'confirmada', "paymentStatus" = 'pago'
    where id = v_payment."reservationId";
  return jsonb_build_object('status', 'pago', 'already', false);
end;
$$;
revoke all on function public.confirm_simulated_payment(text) from public, anon;
grant execute on function public.confirm_simulated_payment(text) to authenticated;

-- 5) Cancelar reserva paga com reembolso simulado registrado.
--    O valor do reembolso vem da política no app; aqui só o dono da
--    reserva, pagamento simulado e teto do total pago.
create or replace function public.cancel_paid_reservation(
  p_reservation_id text,
  p_refund_cents integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment public."Payment"%rowtype;
  v_reservation public."Reservation"%rowtype;
  v_refund integer;
begin
  select * into v_reservation
  from public."Reservation"
  where id = p_reservation_id
    and "userId" = (auth.uid())::text;
  if v_reservation.id is null then
    raise exception 'reserva_nao_encontrada';
  end if;
  if v_reservation.status = 'cancelada' then
    return jsonb_build_object('refundCents', 0, 'already', true);
  end if;
  select p.* into v_payment
  from public."Payment" p
  where p."reservationId" = p_reservation_id
  order by p."createdAt" desc
  limit 1;
  -- Reserva legada (anterior à fundação de pagamentos, ex. 24/12/2026):
  -- nasceu confirmada/paga por padrão, sem linha em Payment e sem
  -- cobrança real. Cancelar só muda o estado; não há o que reembolsar
  -- num provedor. Sem isto ela ficava travada para sempre.
  if v_payment.id is null then
    update public."Reservation"
      set status = 'cancelada', "paymentStatus" = 'reembolsado'
      where id = p_reservation_id;
    return jsonb_build_object(
      'refundCents', greatest(0, p_refund_cents), 'legacy', true
    );
  end if;
  if v_payment.provider <> 'simulado' then
    raise exception 'pagamento_real_sem_provedor';
  end if;
  v_refund := greatest(0, least(p_refund_cents, v_payment."totalCents"));
  update public."Payment"
    set status = case
          when v_refund >= v_payment."totalCents" then 'reembolsado'
          when v_refund > 0 then 'parcialmente_reembolsado'
          else status end,
        "refundedCents" = v_refund,
        "updatedAt" = now()
    where id = v_payment.id;
  update public."Reservation"
    set status = 'cancelada',
        "paymentStatus" = case
          when v_refund >= v_payment."totalCents" then 'reembolsado'
          when v_refund > 0 then 'parcialmente_reembolsado'
          else "paymentStatus" end
    where id = p_reservation_id;
  return jsonb_build_object('refundCents', v_refund);
end;
$$;
revoke all on function public.cancel_paid_reservation(text, integer) from public, anon;
grant execute on function public.cancel_paid_reservation(text, integer) to authenticated;

-- 5b) Auto-reserva segue permitida por enquanto (Diogo usa para testar
--     o próprio espaço; cancelar funciona com pagamento e, após a
--     correção acima, também na reserva legada). Bloquear na criação
--     é decisão de produção a tomar com ele antes do provedor real.

-- 6) Datas bloqueadas: só reserva confirmada ou aguardando pagamento
--    dentro do prazo. Expirada/cancelada libera as datas.
create or replace function public.reservation_blocks()
returns table ("listingId" text, "startDate" timestamptz, "endDate" timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select "listingId", "startDate", "endDate"
  from public."Reservation"
  where status = 'confirmada'
     or (status = 'aguardando_pagamento'
         and ("paymentExpiresAt" is null or "paymentExpiresAt" > now()));
$$;
grant execute on function public.reservation_blocks() to anon, authenticated;

-- 7) Denúncia real (moderação): registra, não promete revisão humana
--    que ainda não existe. Leitura só de quem denunciou; equipe lê
--    pelo servidor/dashboard.
create table if not exists public."Report" (
  id text primary key,
  "reporterId" text not null,
  "conversationId" text,
  "listingId" text,
  "reportedUserId" text,
  reason text not null,
  details text,
  status text not null default 'aberta'
    check (status in ('aberta','em_analise','resolvida','arquivada')),
  "createdAt" timestamptz not null default now()
);
alter table public."Report" enable row level security;
revoke all on table public."Report" from anon;
grant select, insert on table public."Report" to authenticated;
drop policy if exists denuncia_propria on public."Report";
create policy denuncia_propria on public."Report"
  for select to authenticated
  using ("reporterId" = (auth.uid())::text);
drop policy if exists denuncia_cria on public."Report";
create policy denuncia_cria on public."Report"
  for insert to authenticated
  with check ("reporterId" = (auth.uid())::text and status = 'aberta');

-- 8) Exclusão dos dados do usuário (LGPD): apaga os registros públicos
--    do próprio usuário. A conta de autenticação em si é removida pelo
--    servidor (service_role) quando houver backend hospedado; até lá o
--    app encerra a sessão e os dados somem.
create or replace function public.delete_my_data()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text := (auth.uid())::text;
begin
  if v_uid is null then
    raise exception 'sem_sessao';
  end if;
  delete from public."Message" m
    using public."Conversation" c
    where m."conversationId" = c.id
      and (c."tutorId" = v_uid or c."hostId" = v_uid);
  delete from public."Conversation"
    where "tutorId" = v_uid or "hostId" = v_uid;
  delete from public."Payment" where "payerId" = v_uid or "hostId" = v_uid;
  delete from public."Reservation" where "userId" = v_uid;
  delete from public."MeetGreet" where "userId" = v_uid;
  delete from public."Favorite" where "userId" = v_uid;
  delete from public."Review" where "userId" = v_uid;
  delete from public."Pet" where "userId" = v_uid;
  delete from public."Report" where "reporterId" = v_uid;
  delete from public."Listing" where "userId" = v_uid;
  delete from public."User" where id = v_uid;
end;
$$;
revoke all on function public.delete_my_data() from public, anon;
grant execute on function public.delete_my_data() to authenticated;
