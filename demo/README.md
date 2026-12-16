# Демо для компании — как сделать

1. Заполните JSON-файл по схеме ниже (удобно попросить Claude в чате собрать его по открытой информации о компании).
2. Выполните в папке проекта:

   ```
   node tools/make-demo.mjs demo/example-data.json
   ```

   Будет создан **один файл** `demos/<slug>-<6 случайных символов>/index.html`.
   Случайный суффикс нужен, чтобы адрес нельзя было угадать.
3. Опубликуйте (`git add demos && git commit -m "demo" && git push`) — страница появится по адресу,
   который напечатает генератор (на https://uzklausa.dengo-ai.lt), примерно через 1–2 минуты.

### Короткий адрес: `--path`

```
node tools/make-demo.mjs demo/tolema-priekabos.json --path tolema
```

Демо ляжет в `tolema/index.html` в корне сайта → https://uzklausa.dengo-ai.lt/tolema/ (без случайного суффикса,
поэтому адрес угадать проще — для отправки компании это удобнее).

- Имя папки: a-z, 0-9 и «-», до 40 символов.
- Нельзя: `app`, `fonts`, `kabinetas`, `pavyzdys`, `demo`, `demos`, `tools`, `supabase` (и служебные `reference`, `node_modules`, `design-system`).
- Если папка уже есть — генератор остановится. Чтобы пересобрать то же демо, добавьте `--force`
  (перезаписывается только папка, где лежит демо; страницу живой витрины он не тронет).
- `noindex, nofollow` и защита страницы (CSP) — такие же, как у остальных демо. В `robots.txt` эта папка **не** добавляется.
- Опубликовать: `git add tolema && git commit -m "demo" && git push`.

## Правила демо (встроены в шаблон, менять нельзя)

- Крупная плашка сверху: «Pavyzdys jūsų įmonei — demonstracinė versija. Užklausos niekur nesiunčiamos.»
- `noindex, nofollow` (и папка `/demos/` в `robots.txt`, если демо лежит там).
- Кнопки отправки (WhatsApp, Messenger, Instagram, SMS, e-mail) отключены, работает только «Kopijuoti».
- Контакты компании (телефон, WhatsApp, e-mail, Messenger, Instagram) в демо **не используются** — генератор их игнорирует.
- Фотографии не используются: показываются нарисованные иллюстрации.
- Внизу: «Sukurta Dengo · dengo-ai.lt» и info@dengo-ai.lt.
- Страница не обращается к базе: в ней запрещены любые сетевые запросы (`connect-src 'none'`).

## Схема `data.json`

```json
{
  "business": {
    "slug": "imone",                     // обязательно: a-z, 0-9, «-», 2–40 символов (будет в адресе)
    "name": "Įmonės pavadinimas",        // обязательно, до 100 символов
    "hours": "I–V 8:00–18:00",           // необязательно
    "address": "Gatvė 1, Miestas",       // адрес самовывоза, необязательно
    "seller_name": "UAB Pavyzdys",       // продавец (по закону), необязательно в демо
    "seller_address": "Gatvė 1, Miestas",
    "lang_default": "lt",                // "lt" или "ru"
    "languages": ["lt"],                 // необязательно: ["lt"] = только литовский, без переключателя LT/RU;
                                         // ["ru"] = только русский; по умолчанию ["lt", "ru"]
    "accent": "#C2410C",                 // цвет кнопок компании; белый текст на нём должен читаться
    "round_eur": true,                   // необязательно: true = сумма позиции округляется до целого евро
                                         // (7 × 12,86 € = 90 €, а не 90,02 €); доп. опции и доставка — нет. По умолчанию false
    "hero": { "lt": "Antraštė", "ru": "Заголовок", "sub_lt": "Paantraštė", "sub_ru": "Подзаголовок" }
  },
  "items": [                             // 1–60 позиций
    {
      "name_lt": "Lengva priekaba 750 kg",   // обязательно
      "name_ru": "Лёгкий прицеп 750 кг",
      "desc_lt": "…", "desc_ru": "…",
      "specs": [ { "k_lt": "Kėbulas", "k_ru": "Кузов", "v": "2,0 × 1,2 m" } ],   // до 12
      "unit": "day",                     // day (para) | hour (val.) | piece (vnt.) | m2
      "tiers": [                         // цена за единицу; первая ступень from = 1, дальше по возрастанию
        { "from": 1, "price_eur": 20 },
        { "from": 3, "price_eur": 17 },
        { "from": 7, "price_eur": 14 }
      ],
      "deposit_eur": 50,                 // залог, необязательно
      "available": true,                 // false = «Užimta»
      "available_note": "Laisva nuo sausio 15 d."   // необязательно
    }
  ],
  "extras": [                            // доп. опции, необязательно
    { "name_lt": "Tvirtinimo diržai", "name_ru": "Ремни крепления", "price_eur": 3, "per": "order" },
    { "name_lt": "Tentas", "name_ru": "Тент", "price_eur": 3, "per": "unit" }   // unit = × срок аренды
  ],
  "delivery": [                          // варианты доставки; самовывоз (0 €) есть всегда
    { "name_lt": "Pristatymas mieste", "name_ru": "Доставка по городу", "price_eur": 15 }
  ]
}
```

Комментарии `//` выше — только для пояснения; в настоящем JSON-файле их быть не должно.
Полный рабочий пример — `demo/example-data.json`.

Цены можно указывать и в центах: `"price_cents": 2000` вместо `"price_eur": 20`.
