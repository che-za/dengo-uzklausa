-- Проверка прав ВЛАДЕЛЬЦА (RLS) без пароля: запросы выполняются от его имени внутри базы.
-- Запуск: Supabase → SQL Editor → вставить файл → Run. Все изменения откатываются / удаляются в конце.
-- Ожидается: во всех строках результата ok = true.

insert into public.businesses (slug, name, active) values ('test-isjungta', 'TEST išjungta įmonė', false);
insert into public.items (business_id, name_lt) select id, 'TEST prekė' from public.businesses where slug = 'test-isjungta';
insert into public.extras (business_id, name_lt) select id, 'TEST extra' from public.businesses where slug = 'test-isjungta';

create temp table if not exists sec_results(n serial, test text, ok boolean, info text);
truncate sec_results;
do $$
declare
  uid uuid; pav uuid; off uuid; it uuid; offit uuid; c int; ok boolean; info text;
  r text[] := '{}';
begin
  select m.user_id into uid from public.business_members m join public.businesses b on b.id = m.business_id where b.slug = 'pavyzdys' limit 1;
  select id into pav from public.businesses where slug = 'pavyzdys';
  select id into off from public.businesses where slug = 'test-isjungta';
  select id into it from public.items where business_id = pav order by position limit 1;
  select id into offit from public.items where business_id = off limit 1;

  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  set local role authenticated;

  select count(*) into c from public.businesses where id = off;
  r := r || ('не видит чужую выключенную компанию|' || (c = 0) || '|' || c);
  select count(*) into c from public.business_members;
  r := r || ('видит только свою связку владельца|' || (c = 1) || '|' || c);
  update public.items set name_lt = name_lt where id = it; get diagnostics c = row_count;
  r := r || ('меняет свою позицию|' || (c = 1) || '|' || c);
  update public.items set name_lt = 'HACK' where id = offit; get diagnostics c = row_count;
  r := r || ('не меняет чужую позицию|' || (c = 0) || '|' || c);
  update public.businesses set name = 'HACK' where id = off; get diagnostics c = row_count;
  r := r || ('не меняет чужую компанию|' || (c = 0) || '|' || c);
  delete from public.extras where business_id = off; get diagnostics c = row_count;
  r := r || ('не удаляет чужие опции|' || (c = 0) || '|' || c);
  begin update public.businesses set slug = 'hack' where id = pav; ok := false; info := 'updated';
  exception when insufficient_privilege then ok := true; info := sqlerrm; end;
  r := r || ('нельзя поменять slug|' || ok || '|' || info);
  begin update public.businesses set active = false where id = pav; ok := false; info := 'updated';
  exception when insufficient_privilege then ok := true; info := sqlerrm; end;
  r := r || ('нельзя поменять active|' || ok || '|' || info);
  begin update public.items set business_id = off where id = it; ok := false; info := 'updated';
  exception when insufficient_privilege then ok := true; info := sqlerrm; end;
  r := r || ('нельзя перенести позицию в чужую компанию|' || ok || '|' || info);
  begin insert into public.items (business_id, name_lt) values (off, 'HACK'); ok := false; info := 'inserted';
  exception when insufficient_privilege then ok := true; info := sqlerrm; end;
  r := r || ('нельзя добавить позицию в чужую компанию|' || ok || '|' || info);
  begin insert into public.business_members (business_id, user_id) values (off, uid); ok := false; info := 'inserted';
  exception when insufficient_privilege then ok := true; info := sqlerrm; end;
  r := r || ('нельзя сделать себя владельцем чужой компании|' || ok || '|' || info);
  begin update public.items set photos = array['uzklausa-photos/' || off || '/a.jpg'] where id = it; ok := false; info := 'updated';
  exception when check_violation then ok := true; info := sqlerrm; end;
  r := r || ('нельзя записать фото из чужой папки|' || ok || '|' || info);
  begin insert into storage.objects (bucket_id, name, owner) values ('uzklausa-photos', off || '/x.jpg', uid); ok := false; info := 'inserted';
  exception when insufficient_privilege then ok := true; info := sqlerrm; end;
  r := r || ('нельзя загрузить файл в чужую папку|' || ok || '|' || info);

  reset role;
  perform set_config('request.jwt.claims', '', true);
  insert into sec_results (test, ok, info)
  select split_part(x, '|', 1), split_part(x, '|', 2)::boolean, split_part(x, '|', 3) from unnest(r) x;
end $$;

delete from public.businesses where slug = 'test-isjungta';
select test, ok, left(info, 90) info from sec_results order by n;
