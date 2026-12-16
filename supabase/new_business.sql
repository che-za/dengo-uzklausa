-- =====================================================================
-- ШАБЛОН: новая компания в Dengo Užklausa
-- Где запускать: Supabase → проект «Dengo uzklausa» → SQL Editor → New query →
--                вставить ВЕСЬ файл (после замены) → Run.
--
-- Перед запуском:
--   1) Создайте владельцу пользователя: Authentication → Users → Add user →
--      Create new user (его e-mail, пароль, галочка Auto Confirm User).
--   2) Замените ниже ВСЕ места, помеченные  <<< ЗАМЕНИТЬ >>>.
--   3) После запуска создайте страницу витрины командой
--         node tools/new-page.mjs <slug>
--      и опубликуйте (git add, commit, push).
--
-- Компания создаётся ВЫКЛЮЧЕННОЙ (active = false): посетители её не видят.
-- Владелец может зайти в кабинет и всё заполнить. Включение — в самом низу.
-- =====================================================================

with b as (
  insert into public.businesses (slug, name, phone_whatsapp, email, phone_display, address, hours,
                                 seller_name, seller_address, lang_default, round_eur)
  values (
    'imone',                          -- <<< ЗАМЕНИТЬ >>> адрес страницы: a-z, 0-9, «-» (напр. 'kopu-nuoma')
    'Įmonės pavadinimas',             -- <<< ЗАМЕНИТЬ >>> название компании
    '37060000000',                    -- <<< ЗАМЕНИТЬ >>> WhatsApp: цифры с кодом страны, без «+» (или null)
    'info@imone.lt',                  -- <<< ЗАМЕНИТЬ >>> e-mail для заявок (или null)
    '+370 600 00000',                 -- <<< ЗАМЕНИТЬ >>> телефон для показа на странице (или null)
    'Gatvė 1, Miestas',               -- <<< ЗАМЕНИТЬ >>> адрес самовывоза (или null)
    'I–V 8:00–18:00',                 -- <<< ЗАМЕНИТЬ >>> время работы (или null)
    'UAB Įmonė',                      -- <<< ЗАМЕНИТЬ >>> продавец: название компании или имя, фамилия
    'Gatvė 1, Miestas',               -- <<< ЗАМЕНИТЬ >>> адрес продавца
    'lt',                             -- язык страницы по умолчанию: 'lt' или 'ru'
    false)                            -- true = сумма позиции округляется до целого евро (можно поменять в кабинете)
  returning id
)
insert into public.business_members (business_id, user_id)
select b.id, u.id
from b, auth.users u
where u.email = 'savininkas@imone.lt';  -- <<< ЗАМЕНИТЬ >>> e-mail владельца (как в шаге 1)

-- Проверка: должна появиться одна строка с e-mail владельца.
select b.slug, b.name, b.active, u.email as owner
from public.businesses b
join public.business_members m on m.business_id = b.id
join auth.users u on u.id = m.user_id
where b.slug = 'imone';                -- <<< ЗАМЕНИТЬ >>> тот же slug

-- ---------------------------------------------------------------------
-- ВКЛЮЧИТЬ страницу (когда владелец всё заполнил). Запускать отдельно:
--   update public.businesses set active = true where slug = 'imone';   -- <<< ЗАМЕНИТЬ >>> slug
-- Не сработает, если не заполнены данные продавца (seller_name, seller_address) — так и задумано.
-- ---------------------------------------------------------------------
