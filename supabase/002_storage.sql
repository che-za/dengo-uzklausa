-- =====================================================================
-- Dengo Užklausa · 002 · хранилище фото
-- Смотреть фото может любой (публичный bucket, витрина).
-- Загружать и удалять — только владелец и только в папку своей компании:
--   uzklausa-photos/<business_id>/<файл>.jpg
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uzklausa-photos', 'uzklausa-photos', true, 3145728,
        array['image/jpeg', 'image/png', 'image/webp']);

create function private.owns_folder(p_name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.business_members m
    where m.user_id = (select auth.uid())
      and m.business_id::text = (storage.foldername(p_name))[1]
  );
$$;
revoke all on function private.owns_folder(text) from public;
grant execute on function private.owns_folder(text) to authenticated;

create policy "uzklausa: owner reads own photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'uzklausa-photos' and private.owns_folder(name));

create policy "uzklausa: owner uploads own photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'uzklausa-photos' and private.owns_folder(name));

create policy "uzklausa: owner deletes own photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'uzklausa-photos' and private.owns_folder(name));
