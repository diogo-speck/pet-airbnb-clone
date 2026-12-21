-- HospedaPet — login (Supabase Auth) + escrita real com RLS por usuário.
-- Idempotente: pode rodar mais de uma vez. Aplique depois do setup
-- inicial (tabelas + seed + catálogo público). Não contém segredos.
--
-- Modelo: o usuário do Auth (auth.users) ganha uma linha em "User" com
-- id = auth.uid()::text e "authUserId" = auth.uid(). As políticas
-- comparam as colunas de dono com auth.uid()::text, então cada conta só
-- lê/escreve o que é dela; o catálogo (Listing, Review, colunas
-- públicas do anfitrião) continua legível sem login.

alter table "User" add column if not exists "authUserId" uuid;
create unique index if not exists "User_authUserId_key"
  on "User" ("authUserId") where "authUserId" is not null;

-- Perfil: cria/liga a linha de "User" do usuário logado e a devolve.
-- security definer porque email/phone não têm grant público.
create or replace function public.ensure_my_profile(p_name text default null, p_phone text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text := auth.jwt() ->> 'email';
  v_row "User"%rowtype;
begin
  if v_uid is null then
    raise exception 'não autenticado';
  end if;

  select * into v_row from "User" where "authUserId" = v_uid;
  if found then
    if (p_name is not null and length(trim(p_name)) >= 2) or p_phone is not null then
      update "User"
         set name = coalesce(nullif(trim(p_name), ''), name),
             phone = coalesce(nullif(trim(p_phone), ''), phone),
             "updatedAt" = now()
       where id = v_row.id
       returning * into v_row;
    end if;
  else
    insert into "User" (id, "authUserId", name, email, phone, "isGuest", "isSeed", "createdAt", "updatedAt")
    values (
      v_uid::text,
      v_uid,
      coalesce(nullif(trim(p_name), ''), split_part(coalesce(v_email, 'tutor'), '@', 1)),
      v_email,
      nullif(trim(p_phone), ''),
      false,
      false,
      now(),
      now()
    )
    on conflict (id) do update
      set "authUserId" = excluded."authUserId", "updatedAt" = now()
    returning * into v_row;
  end if;

  return jsonb_build_object(
    'id', v_row.id, 'name', v_row.name, 'email', v_row.email,
    'phone', v_row.phone, 'isGuest', v_row."isGuest", 'image', v_row.image
  );
end;
$$;

-- Conversa: cria (ou devolve) a conversa do tutor com o anfitrião do
-- espaço. security definer para ler o dono do Listing sem expor "User".
create or replace function public.ensure_conversation(p_listing_id text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text := auth.uid()::text;
  v_listing "Listing"%rowtype;
  v_host_name text;
  v_id text;
begin
  if v_uid is null then
    raise exception 'não autenticado';
  end if;
  select * into v_listing from "Listing" where id = p_listing_id;
  if not found then
    raise exception 'espaço não encontrado';
  end if;
  if v_listing."userId" = v_uid then
    raise exception 'você é o anfitrião deste espaço';
  end if;

  select id into v_id from "Conversation"
   where "listingId" = p_listing_id and "tutorId" = v_uid;
  if v_id is not null then
    return v_id;
  end if;

  select name into v_host_name from "User" where id = v_listing."userId";
  v_id := 'conv-' || gen_random_uuid()::text;
  insert into "Conversation" (id, "listingId", "tutorId", "hostId", "hostName", blocked, "createdAt", "updatedAt")
  values (v_id, p_listing_id, v_uid, v_listing."userId", coalesce(v_host_name, 'Anfitrião'), false, now(), now());
  return v_id;
end;
$$;

-- Mensagem: valida participante, grava e, se o anfitrião é do seed
-- (sem login), responde automaticamente como na versão com servidor.
create or replace function public.send_message(p_conversation_id text, p_text text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text := auth.uid()::text;
  v_conv "Conversation"%rowtype;
  v_is_tutor boolean;
  v_host_is_seed boolean;
  v_replies text[] := array[
    'Oi! Que bom falar com você. Pode me contar um pouco da rotina do seu pet?',
    'Claro, sem problema! Eu mando fotos e recadinhos todos os dias.',
    'Consigo sim. O ideal é marcarmos um Meet & Greet antes, sem custo, para todos ficarem à vontade.',
    'Perfeito! Assim que você confirmar as datas, eu bloqueio a agenda e já organizo o cantinho dele.'
  ];
begin
  if v_uid is null then
    raise exception 'não autenticado';
  end if;
  select * into v_conv from "Conversation" where id = p_conversation_id;
  if not found or (v_conv."tutorId" <> v_uid and v_conv."hostId" <> v_uid) then
    raise exception 'conversa não encontrada';
  end if;
  if v_conv.blocked then
    raise exception 'esta conversa está bloqueada';
  end if;
  if length(trim(coalesce(p_text, ''))) = 0 then
    raise exception 'escreva uma mensagem';
  end if;

  v_is_tutor := v_conv."tutorId" = v_uid;
  insert into "Message" (id, "conversationId", "senderId", "from", text, "createdAt")
  values ('msg-' || gen_random_uuid()::text, p_conversation_id, v_uid,
          case when v_is_tutor then 'tutor' else 'host' end,
          left(trim(p_text), 2000), now());

  select "isSeed" into v_host_is_seed from "User" where id = v_conv."hostId";
  if v_is_tutor and coalesce(v_host_is_seed, false) then
    insert into "Message" (id, "conversationId", "senderId", "from", text, "createdAt")
    values ('msg-' || gen_random_uuid()::text, p_conversation_id, v_conv."hostId",
            'host', v_replies[1 + floor(random() * array_length(v_replies, 1))::int], now());
  end if;

  update "Conversation" set "updatedAt" = now() where id = p_conversation_id;
end;
$$;

-- Datas ocupadas para a agenda pública, sem expor quem reservou.
create or replace function public.reservation_blocks()
returns table ("listingId" text, "startDate" timestamptz, "endDate" timestamptz)
language sql
security definer
set search_path = public
as $$
  select "listingId", "startDate", "endDate" from "Reservation";
$$;

revoke all on function public.ensure_my_profile(text, text) from public, anon;
revoke all on function public.ensure_conversation(text) from public, anon;
revoke all on function public.send_message(text, text) from public, anon;
grant execute on function public.ensure_my_profile(text, text) to authenticated;
grant execute on function public.ensure_conversation(text) to authenticated;
grant execute on function public.send_message(text, text) to authenticated;
grant execute on function public.reservation_blocks() to anon, authenticated;

-- Grants de escrita para usuários logados (RLS decide linha a linha).
grant insert, update, delete on table "Listing" to authenticated;
grant select, insert, update, delete on table "Pet" to authenticated;
grant select, insert, update, delete on table "Reservation" to authenticated;
grant select, insert, delete on table "Favorite" to authenticated;
grant select, update on table "Conversation" to authenticated;
grant select, update on table "Message" to authenticated;
grant select, insert, update, delete on table "MeetGreet" to authenticated;
grant insert, update, delete on table "Review" to authenticated;

-- Listing: catálogo público (política existente) + dono escreve o seu.
drop policy if exists "dono_escreve_listing" on "Listing";
create policy "dono_escreve_listing" on "Listing"
  for all to authenticated
  using ("userId" = auth.uid()::text)
  with check ("userId" = auth.uid()::text);

-- Review: avaliações são públicas para leitura; cada um escreve a sua.
drop policy if exists "catalogo_publico_review" on "Review";
create policy "catalogo_publico_review" on "Review"
  for select to anon, authenticated using (true);
drop policy if exists "dono_escreve_review" on "Review";
create policy "dono_escreve_review" on "Review"
  for all to authenticated
  using ("userId" = auth.uid()::text)
  with check ("userId" = auth.uid()::text);

drop policy if exists "dono_pet" on "Pet";
create policy "dono_pet" on "Pet"
  for all to authenticated
  using ("userId" = auth.uid()::text)
  with check ("userId" = auth.uid()::text);

drop policy if exists "dono_reservation" on "Reservation";
create policy "dono_reservation" on "Reservation"
  for all to authenticated
  using ("userId" = auth.uid()::text)
  with check ("userId" = auth.uid()::text);

drop policy if exists "dono_favorite" on "Favorite";
create policy "dono_favorite" on "Favorite"
  for all to authenticated
  using ("userId" = auth.uid()::text)
  with check ("userId" = auth.uid()::text);

drop policy if exists "dono_meetgreet" on "MeetGreet";
create policy "dono_meetgreet" on "MeetGreet"
  for all to authenticated
  using ("userId" = auth.uid()::text)
  with check ("userId" = auth.uid()::text);

-- Conversation/Message: só os dois participantes.
drop policy if exists "participante_conversation" on "Conversation";
create policy "participante_conversation" on "Conversation"
  for select to authenticated
  using ("tutorId" = auth.uid()::text or "hostId" = auth.uid()::text);
drop policy if exists "participante_atualiza_conversation" on "Conversation";
create policy "participante_atualiza_conversation" on "Conversation"
  for update to authenticated
  using ("tutorId" = auth.uid()::text or "hostId" = auth.uid()::text)
  with check ("tutorId" = auth.uid()::text or "hostId" = auth.uid()::text);

drop policy if exists "participante_message" on "Message";
create policy "participante_message" on "Message"
  for select to authenticated
  using (exists (
    select 1 from "Conversation" c
     where c.id = "Message"."conversationId"
       and (c."tutorId" = auth.uid()::text or c."hostId" = auth.uid()::text)
  ));
drop policy if exists "participante_atualiza_message" on "Message";
create policy "participante_atualiza_message" on "Message"
  for update to authenticated
  using (exists (
    select 1 from "Conversation" c
     where c.id = "Message"."conversationId"
       and (c."tutorId" = auth.uid()::text or c."hostId" = auth.uid()::text)
  ))
  with check (exists (
    select 1 from "Conversation" c
     where c.id = "Message"."conversationId"
       and (c."tutorId" = auth.uid()::text or c."hostId" = auth.uid()::text)
  ));
