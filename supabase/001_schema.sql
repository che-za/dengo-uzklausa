-- =====================================================================
-- Dengo Užklausa · 001 · таблицы, проверки, права, RLS
-- Заказы НЕ хранятся. Только каталог компании и её настройки.
-- Цены — в центах (20,00 € = 2000).
-- =====================================================================

create schema if not exists private;
revoke all on schema private from public;

-- ---------------------------------------------------------------------
-- 1. Проверки содержимого jsonb/массивов (используются в CHECK)
-- ---------------------------------------------------------------------

-- Характеристики: [{k_lt, k_ru, v}], не больше 12
create function private.valid_specs(s jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
declare e jsonb;
begin
  if s is null or jsonb_typeof(s) <> 'array' or jsonb_array_length(s) > 12 then return false; end if;
  for e in select value from jsonb_array_elements(s) loop
    if jsonb_typeof(e) <> 'object'
       or (e - 'k_lt' - 'k_ru' - 'v') <> '{}'::jsonb
       or jsonb_typeof(e->'k_lt') is distinct from 'string'
       or jsonb_typeof(e->'k_ru') is distinct from 'string'
       or jsonb_typeof(e->'v')    is distinct from 'string'
       or length(e->>'k_lt') not between 1 and 60
       or length(e->>'k_ru') > 60
       or length(e->>'v') not between 1 and 120 then
      return false;
    end if;
  end loop;
  return true;
end $$;

-- Ступени цен: [{from, price_cents}], from по возрастанию, первый from = 1
create function private.valid_tiers(t jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
declare e jsonb; f numeric; p numeric; prev numeric := 0; i int := 0;
begin
  if t is null or jsonb_typeof(t) <> 'array' or jsonb_array_length(t) not between 1 and 10 then return false; end if;
  for e in select value from jsonb_array_elements(t) loop
    i := i + 1;
    if jsonb_typeof(e) <> 'object'
       or (e - 'from' - 'price_cents') <> '{}'::jsonb
       or jsonb_typeof(e->'from') is distinct from 'number'
       or jsonb_typeof(e->'price_cents') is distinct from 'number' then
      return false;
    end if;
    f := (e->>'from')::numeric; p := (e->>'price_cents')::numeric;
    if f <> trunc(f) or p <> trunc(p) or p < 0 or p > 10000000 or f > 100000 then return false; end if;
    if i = 1 and f <> 1 then return false; end if;
    if i > 1 and f <= prev then return false; end if;
    prev := f;
  end loop;
  return true;
end $$;

-- Фото: не больше 5, только файлы из своей папки хранилища
create function private.valid_photos(p text[], bid uuid)
returns boolean language sql immutable set search_path = '' as $$
  select p is not null and cardinality(p) <= 5 and coalesce((
    select bool_and(x ~ ('^uzklausa-photos/' || bid::text || '/[A-Za-z0-9_-]{1,80}\.(jpg|jpeg|png|webp)$'))
    from unnest(p) x), true)
$$;

-- Тексты баннера: {lt, ru, sub_lt, sub_ru} — только строки
create function private.valid_hero(h jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select h is not null and jsonb_typeof(h) = 'object'
     and (h - 'lt' - 'ru' - 'sub_lt' - 'sub_ru') = '{}'::jsonb
     and coalesce((select bool_and(jsonb_typeof(v) = 'string' and length(v #>> '{}') <= 200)
                   from jsonb_each(h) as x(k, v)), true)
$$;

-- ---------------------------------------------------------------------
-- 2. Таблицы
-- ---------------------------------------------------------------------
create table public.businesses (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  name            text not null check (length(name) between 1 and 100),
  active          boolean not null default false,          -- включается только вручную (SQL)
  phone_whatsapp  text check (phone_whatsapp ~ '^[0-9]{8,15}$'),           -- 3706xxxxxxx, без «+»
  messenger_page  text check (messenger_page ~ '^[A-Za-z0-9.]{1,80}$'),    -- имя страницы для m.me
  instagram       text check (instagram ~ '^[A-Za-z0-9._]{1,30}$'),        -- без @
  email           text check (length(email) <= 200 and email ~ '^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$'),
  phone_display   text check (phone_display ~ '^\+?[0-9 ()-]{6,30}$'),
  address         text check (length(address) <= 300),                    -- самовывоз
  hours           text check (length(hours) <= 200),
  seller_name     text check (length(seller_name) <= 200),                -- данные продавца (закон)
  seller_address  text check (length(seller_address) <= 300),
  lang_default    text not null default 'lt' check (lang_default in ('lt', 'ru')),
  hero            jsonb not null default '{}'::jsonb check (private.valid_hero(hero)),
  currency        text not null default 'EUR' check (currency = 'EUR'),
  created_at      timestamptz not null default now(),
  constraint active_needs_seller check (
    not active or (nullif(btrim(seller_name), '') is not null and nullif(btrim(seller_address), '') is not null)
  )
);

-- Кто владелец. Заполняется только вручную (SQL).
create table public.business_members (
  business_id  uuid not null references public.businesses(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (business_id, user_id)
);
create index on public.business_members (user_id);

create table public.items (
  id              uuid primary key default gen_random_uuid(),
  business_id     uuid not null references public.businesses(id) on delete cascade,
  name_lt         text not null check (length(name_lt) between 1 and 150),
  name_ru         text check (length(name_ru) <= 150),
  desc_lt         text check (length(desc_lt) <= 3000),
  desc_ru         text check (length(desc_ru) <= 3000),
  specs           jsonb not null default '[]'::jsonb check (private.valid_specs(specs)),
  photos          text[] not null default '{}',
  unit            text not null default 'day' check (unit in ('day', 'hour', 'piece', 'm2')),
  tiers           jsonb not null default '[{"from":1,"price_cents":0}]'::jsonb check (private.valid_tiers(tiers)),
  deposit_cents   int check (deposit_cents between 0 and 10000000),
  available       boolean not null default true,
  available_note  text check (length(available_note) <= 120),
  hidden          boolean not null default false,
  position        int not null default 0,
  created_at      timestamptz not null default now(),
  constraint photos_safe check (private.valid_photos(photos, business_id))
);
create index on public.items (business_id, position);

create table public.extras (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses(id) on delete cascade,
  name_lt      text not null check (length(name_lt) between 1 and 100),
  name_ru      text check (length(name_ru) <= 100),
  price_cents  int not null default 0 check (price_cents between 0 and 10000000),
  per          text not null default 'order' check (per in ('order', 'unit')),
  position     int not null default 0
);
create index on public.extras (business_id, position);

create table public.delivery_options (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses(id) on delete cascade,
  name_lt      text not null check (length(name_lt) between 1 and 100),
  name_ru      text check (length(name_ru) <= 100),
  price_cents  int not null default 0 check (price_cents between 0 and 10000000),
  position     int not null default 0
);
create index on public.delivery_options (business_id, position);

-- ---------------------------------------------------------------------
-- 3. «Этот пользователь — владелец этой компании?»
-- ---------------------------------------------------------------------
create function private.is_member(p_business uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.business_members m
    where m.business_id = p_business and m.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_member(uuid), private.valid_specs(jsonb), private.valid_tiers(jsonb),
                       private.valid_photos(text[], uuid), private.valid_hero(jsonb) from public;
grant usage on schema private to authenticated;
grant execute on function private.is_member(uuid), private.valid_specs(jsonb), private.valid_tiers(jsonb),
                          private.valid_photos(text[], uuid), private.valid_hero(jsonb) to authenticated;

-- ---------------------------------------------------------------------
-- 4. Права на таблицы (автоматическая выдача выключена — всё явно)
-- ---------------------------------------------------------------------
revoke all on public.businesses, public.business_members, public.items,
              public.extras, public.delivery_options from public, anon, authenticated;

-- Посетитель: только чтение каталога
grant select on public.businesses, public.items, public.extras, public.delivery_options to anon, authenticated;

-- Владелец: видит свою связку
grant select on public.business_members to authenticated;

-- Владелец: меняет настройки компании, но не slug / active / currency / id
grant update (name, phone_whatsapp, messenger_page, instagram, email, phone_display, address, hours,
              seller_name, seller_address, lang_default, hero)
  on public.businesses to authenticated;

-- Владелец: ведёт каталог (business_id и id у существующих строк не меняются)
grant insert, delete on public.items, public.extras, public.delivery_options to authenticated;
grant update (name_lt, name_ru, desc_lt, desc_ru, specs, photos, unit, tiers, deposit_cents,
              available, available_note, hidden, position)
  on public.items to authenticated;
grant update (name_lt, name_ru, price_cents, per, position) on public.extras to authenticated;
grant update (name_lt, name_ru, price_cents, position) on public.delivery_options to authenticated;

-- ---------------------------------------------------------------------
-- 5. RLS
-- ---------------------------------------------------------------------
alter table public.businesses       enable row level security;
alter table public.business_members enable row level security;
alter table public.items            enable row level security;
alter table public.extras           enable row level security;
alter table public.delivery_options enable row level security;

-- Компании
create policy "anon: active businesses" on public.businesses
  for select to anon using (active);
create policy "auth: active or own businesses" on public.businesses
  for select to authenticated using (active or private.is_member(id));
create policy "owner: update own business" on public.businesses
  for update to authenticated using (private.is_member(id)) with check (private.is_member(id));

-- Связка владельца — только своя
create policy "owner: own membership" on public.business_members
  for select to authenticated using (user_id = (select auth.uid()));

-- Позиции
create policy "anon: visible items" on public.items
  for select to anon
  using (not hidden and exists (select 1 from public.businesses b where b.id = business_id and b.active));
create policy "auth: visible or own items" on public.items
  for select to authenticated
  using ((not hidden and exists (select 1 from public.businesses b where b.id = business_id and b.active))
         or private.is_member(business_id));
create policy "owner: insert items" on public.items
  for insert to authenticated with check (private.is_member(business_id));
create policy "owner: update items" on public.items
  for update to authenticated using (private.is_member(business_id)) with check (private.is_member(business_id));
create policy "owner: delete items" on public.items
  for delete to authenticated using (private.is_member(business_id));

-- Доп. опции
create policy "anon: extras" on public.extras
  for select to anon
  using (exists (select 1 from public.businesses b where b.id = business_id and b.active));
create policy "auth: extras" on public.extras
  for select to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.active)
         or private.is_member(business_id));
create policy "owner: insert extras" on public.extras
  for insert to authenticated with check (private.is_member(business_id));
create policy "owner: update extras" on public.extras
  for update to authenticated using (private.is_member(business_id)) with check (private.is_member(business_id));
create policy "owner: delete extras" on public.extras
  for delete to authenticated using (private.is_member(business_id));

-- Доставка
create policy "anon: delivery" on public.delivery_options
  for select to anon
  using (exists (select 1 from public.businesses b where b.id = business_id and b.active));
create policy "auth: delivery" on public.delivery_options
  for select to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.active)
         or private.is_member(business_id));
create policy "owner: insert delivery" on public.delivery_options
  for insert to authenticated with check (private.is_member(business_id));
create policy "owner: update delivery" on public.delivery_options
  for update to authenticated using (private.is_member(business_id)) with check (private.is_member(business_id));
create policy "owner: delete delivery" on public.delivery_options
  for delete to authenticated using (private.is_member(business_id));
