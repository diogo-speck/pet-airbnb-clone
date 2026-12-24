-- HospedaPet — fotos reais (perfil, pets e espaços) no Supabase Storage.
-- Idempotente. Sem segredos: o cliente usa a chave anon + JWT do usuário.
--
-- Bucket público "photos": leitura pública (catálogo/perfil), escrita só
-- do dono na própria pasta {auth.uid()}/... Limite 5 MB, só imagens.
-- URLs públicas ficam em "User".image, "Pet".image e "Listing".images.

alter table "Pet" add column if not exists "image" text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'photos',
  'photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "fotos_leitura_publica" on storage.objects;
create policy "fotos_leitura_publica" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'photos');

drop policy if exists "fotos_dono_insere" on storage.objects;
create policy "fotos_dono_insere" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "fotos_dono_atualiza" on storage.objects;
create policy "fotos_dono_atualiza" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "fotos_dono_apaga" on storage.objects;
create policy "fotos_dono_apaga" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Foto de perfil: grava só a própria linha e só URL do bucket na
-- própria pasta (ou null para remover). security definer porque a
-- tabela "User" não tem grant de escrita para o cliente.
create or replace function public.set_my_profile_image(p_image text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row "User"%rowtype;
begin
  if v_uid is null then
    raise exception 'não autenticado';
  end if;
  if p_image is not null
     and position('/storage/v1/object/public/photos/' || v_uid::text || '/' in p_image) = 0 then
    raise exception 'foto fora da sua pasta';
  end if;

  update "User"
     set image = p_image, "updatedAt" = now()
   where "authUserId" = v_uid
   returning * into v_row;
  if not found then
    raise exception 'perfil não encontrado';
  end if;

  return jsonb_build_object(
    'id', v_row.id, 'name', v_row.name, 'email', v_row.email,
    'phone', v_row.phone, 'isGuest', v_row."isGuest", 'image', v_row.image
  );
end;
$$;

revoke all on function public.set_my_profile_image(text) from public, anon;
grant execute on function public.set_my_profile_image(text) to authenticated;

-- Anfitrião com espaço publicado: nome/foto públicos no catálogo
-- (antes só o seed era visível; espaço de usuário real vinha sem dono).
-- Os grants de coluna já limitam a leitura às colunas públicas —
-- email/phone/senha continuam fora.
drop policy if exists "catalogo_publico_host" on "User";
create policy "catalogo_publico_host" on "User"
  for select to anon, authenticated
  using (
    "isSeed" = true
    or exists (select 1 from "Listing" l where l."userId" = "User".id)
  );
