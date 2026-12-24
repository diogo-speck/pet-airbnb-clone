-- Área do anfitrião (24/12/2026): pausar/reativar espaço, reservas
-- recebidas e exclusão segura. Idempotente: pode rodar de novo.
-- Aplicado no projeto real via Management API; migration Prisma
-- equivalente em prisma/migrations/20261224020000_anfitriao_pausa_reservas.

-- 1) Espaço pausado sai do catálogo público, mas o dono continua vendo.
alter table public."Listing"
  add column if not exists paused boolean not null default false;

drop policy if exists catalogo_publico_listing on public."Listing";
create policy catalogo_publico_listing on public."Listing"
  for select using (paused = false);
-- A policy dono_escreve_listing (userId = auth.uid()) continua valendo:
-- o dono lê/edita/pausa/exclui os próprios espaços, pausados ou não.

-- 2) Ninguém reserva (nem agenda Meet & Greet) em espaço pausado de
-- outra pessoa. Policy restritiva: soma com a policy do dono da reserva.
drop policy if exists reserva_so_espaco_ativo on public."Reservation";
create policy reserva_so_espaco_ativo on public."Reservation"
  as restrictive for insert to authenticated
  with check (exists (
    select 1 from public."Listing" l
    where l.id = "listingId"
      and (l.paused = false or l."userId" = (auth.uid())::text)
  ));

drop policy if exists meetgreet_so_espaco_ativo on public."MeetGreet";
create policy meetgreet_so_espaco_ativo on public."MeetGreet"
  as restrictive for insert to authenticated
  with check (exists (
    select 1 from public."Listing" l
    where l.id = "listingId"
      and (l.paused = false or l."userId" = (auth.uid())::text)
  ));

-- 3) Reservas recebidas nos espaços do usuário logado.
-- security definer mínimo: só reservas de espaços do próprio dono,
-- com nome/foto do hóspede e nomes dos pets — nunca e-mail/telefone.
create or replace function public.host_reservations()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(item order by item_start desc), '[]'::jsonb)
  from (
    select
      r."startDate" as item_start,
      jsonb_build_object(
        'id', r.id,
        'listingId', r."listingId",
        'listingTitle', l.title,
        'listingPaused', l.paused,
        'guestName', u.name,
        'guestImage', u.image,
        'petNames', coalesce((
          select jsonb_agg(p.name order by p."createdAt")
          from public."Pet" p
          where p."userId" = r."userId"
            and p.id in (
              select jsonb_array_elements_text(
                case
                  when r."petIds" is not null and r."petIds" like '[%'
                  then r."petIds"::jsonb
                  else '[]'::jsonb
                end
              )
            )
        ), '[]'::jsonb),
        'pets', r.pets,
        'service', r.service,
        'startDate', r."startDate",
        'endDate', r."endDate",
        'nights', r.nights,
        'totalPrice', r."totalPrice",
        'careNotes', r."careNotes",
        'createdAt', r."createdAt"
      ) as item
    from public."Reservation" r
    join public."Listing" l on l.id = r."listingId"
    join public."User" u on u.id = r."userId"
    where l."userId" = (auth.uid())::text
  ) rows;
$$;
revoke all on function public.host_reservations() from public, anon;
grant execute on function public.host_reservations() to authenticated;

-- 4) Exclusão segura do próprio espaço: com reserva futura (ainda não
-- terminada), recusa com 'reserva_futura' em vez de apagar a reserva
-- do hóspede em silêncio. Sem reserva futura, o DELETE cascateia
-- favoritos, avaliações, conversas, Meet & Greets e reservas passadas
-- (FKs on delete cascade já existentes).
create or replace function public.delete_my_listing(p_listing_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner text;
begin
  select "userId" into v_owner
  from public."Listing"
  where id = p_listing_id;

  if v_owner is null or v_owner <> (auth.uid())::text then
    raise exception 'espaco_nao_encontrado';
  end if;

  if exists (
    select 1 from public."Reservation"
    where "listingId" = p_listing_id
      and "endDate" >= current_date
  ) then
    raise exception 'reserva_futura';
  end if;

  delete from public."Listing" where id = p_listing_id;
end;
$$;
revoke all on function public.delete_my_listing(text) from public, anon;
grant execute on function public.delete_my_listing(text) to authenticated;
