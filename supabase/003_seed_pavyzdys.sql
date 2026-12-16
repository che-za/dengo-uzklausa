-- =====================================================================
-- Dengo Užklausa · 003 · тестовая компания «pavyzdys» (ВЫМЫШЛЕННЫЕ данные)
-- =====================================================================

with b as (
  insert into public.businesses (slug, name, active, phone_whatsapp, email, phone_display, address, hours,
                                 seller_name, seller_address, lang_default, hero)
  values ('pavyzdys', 'Pavyzdinė priekabų nuoma', true, '37064937311', 'dominik.knude+uzklausa@gmail.com',
          '+370 649 37311', 'Pavyzdžio g. 1, Klaipėda', 'I–VII 8:00–20:00',
          'Pavyzdinis pardavėjas', 'Pavyzdžio g. 1, Klaipėda', 'lt',
          jsonb_build_object(
            'lt', 'Priekabų nuoma Klaipėdoje',
            'ru', 'Аренда прицепов в Клайпеде',
            'sub_lt', 'Pasirinkite priekabą ir datas — kainą matysite iš karto. Pavyzdys: įmonė ir kainos išgalvotos.',
            'sub_ru', 'Выберите прицеп и даты — цену увидите сразу. Пример: компания и цены вымышленные.'))
  returning id
),
it as (
  insert into public.items (business_id, position, name_lt, name_ru, desc_lt, desc_ru, specs, unit, tiers,
                            deposit_cents, available, available_note)
  select b.id, x.position, x.name_lt, x.name_ru, x.desc_lt, x.desc_ru, x.specs::jsonb, 'day', x.tiers::jsonb,
         x.deposit, x.available, x.note
  from b, (values
    (1, 'Lengva priekaba 750 kg', 'Лёгкий прицеп 750 кг',
     'Nedidelė priekaba buities daiktams, sodo atliekoms ar baldams pervežti. Tinka vairuojantiems su B kategorija.',
     'Небольшой прицеп для перевозки вещей, садового мусора или мебели. Подходит для водителей с категорией B.',
     '[{"k_lt":"Kėbulas","k_ru":"Кузов","v":"2,0 × 1,2 m"},{"k_lt":"Bendra masė","k_ru":"Полная масса","v":"750 kg"},{"k_lt":"Kategorija","k_ru":"Категория","v":"B"}]',
     '[{"from":1,"price_cents":2000},{"from":3,"price_cents":1700},{"from":7,"price_cents":1400}]', 5000, true, null),
    (2, 'Priekaba su tentu 1300 kg', 'Прицеп с тентом 1300 кг',
     'Uždara priekaba su tentu — krovinys apsaugotas nuo lietaus. Patogu kraustantis.',
     'Закрытый прицеп с тентом — груз защищён от дождя. Удобно при переезде.',
     '[{"k_lt":"Kėbulas","k_ru":"Кузов","v":"2,6 × 1,3 × 1,5 m"},{"k_lt":"Bendra masė","k_ru":"Полная масса","v":"1300 kg"},{"k_lt":"Kategorija","k_ru":"Категория","v":"B"}]',
     '[{"from":1,"price_cents":3000},{"from":3,"price_cents":2600},{"from":7,"price_cents":2200}]', 10000, true, null),
    (3, 'Automobilvežis 2700 kg', 'Автовоз 2700 кг',
     'Platforma automobiliui pervežti, su gerve ir tvirtinimo diržais.',
     'Платформа для перевозки автомобиля, с лебёдкой и ремнями крепления.',
     '[{"k_lt":"Platforma","k_ru":"Платформа","v":"4,0 × 2,0 m"},{"k_lt":"Bendra masė","k_ru":"Полная масса","v":"2700 kg"},{"k_lt":"Kategorija","k_ru":"Категория","v":"BE"},{"k_lt":"Gervė","k_ru":"Лебёдка","v":"✓"}]',
     '[{"from":1,"price_cents":6000},{"from":3,"price_cents":5500},{"from":7,"price_cents":5000}]', 20000, false, 'Laisva nuo sausio 15 d.'),
    (4, 'Motociklų priekaba', 'Прицеп для мотоциклов',
     'Priekaba 1–2 motociklams, su ratų fiksatoriais.',
     'Прицеп для 1–2 мотоциклов, с фиксаторами колёс.',
     '[{"k_lt":"Motociklų","k_ru":"Мотоциклов","v":"1–2"},{"k_lt":"Kategorija","k_ru":"Категория","v":"B"}]',
     '[{"from":1,"price_cents":1500},{"from":7,"price_cents":1200}]', 5000, true, null)
  ) as x(position, name_lt, name_ru, desc_lt, desc_ru, specs, tiers, deposit, available, note)
  returning 1
),
ex as (
  insert into public.extras (business_id, position, name_lt, name_ru, price_cents, per)
  select b.id, x.* from b, (values
    (1, 'Tvirtinimo diržai', 'Ремни крепления', 300, 'order'),
    (2, 'Spyna', 'Замок', 200, 'order'),
    (3, 'Tentas', 'Тент', 300, 'unit')
  ) as x(position, name_lt, name_ru, price_cents, per)
  returning 1
),
dl as (
  insert into public.delivery_options (business_id, position, name_lt, name_ru, price_cents)
  select b.id, x.* from b, (values
    (1, 'Pristatymas Klaipėdoje', 'Доставка по Клайпеде', 1500),
    (2, 'Pristatymas Klaipėdos r.', 'Доставка по Клайпедскому р-ну', 2500)
  ) as x(position, name_lt, name_ru, price_cents)
  returning 1
)
-- Тестовый владелец (пользователя создал Доминик в Authentication → Users)
insert into public.business_members (business_id, user_id)
select b.id, u.id from b, auth.users u
where u.email = 'dominik.knude+uzklausa@gmail.com';
