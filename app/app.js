/* =====================================================================
   Dengo Užklausa — витрина (общий код живой витрины и демо).
   Без библиотек и внешних запросов (кроме Supabase в живой витрине).
   Все тексты из базы выводятся только как текст (textContent).
   ===================================================================== */
(function (root) {
'use strict';

/* ---------------------------------------------------------------------
   Тексты интерфейса
   --------------------------------------------------------------------- */
const T = {
  lt: {
    cart: 'Užklausa', loading: 'Kraunama…', retry: 'Bandyti dar kartą',
    loadErr: 'Nepavyko įkelti katalogo. Patikrinkite interneto ryšį.',
    notFound: 'Puslapis nerastas arba dar neįjungtas.',
    empty: 'Katalogas kol kas tuščias.', catalog: 'Katalogas',
    from: 'nuo', cheaper: 'Ilgiau — pigiau', free: 'Laisva', busy: 'Užimta',
    add: 'Pridėti į užklausą', askOther: 'Paklausti dėl kitų datų', inCart: 'Užklausoje',
    details: 'Plačiau', specs: 'Charakteristikos', prices: 'Kainos', deposit: 'Užstatas',
    close: 'Uždaryti', photo: 'Nuotrauka',
    cartTitle: 'Jūsų užklausa', cartEmpty: 'Užklausa tuščia. Pasirinkite iš katalogo.',
    toCatalog: 'Į katalogą',
    dateFrom: 'Paėmimas', dateTo: 'Grąžinimas', qty: 'Kiekis', remove: 'Pašalinti',
    busyLine: 'Šiuo metu užimta — žinutėje paklausite dėl kitų datų.',
    extras: 'Papildomai', delivery: 'Atsiėmimas ir pristatymas',
    pickup: 'Atsiėmimas savo transportu', pickupAt: 'Atsiėmimo vieta',
    price: 'Preliminari kaina',
    confirmNote: 'Galutinę kainą ir laisvas datas patvirtins nuomotojas.',
    yourData: 'Jūsų duomenys (nebūtina)', name: 'Vardas', phone: 'Telefonas',
    comment: 'Komentaras', commentHint: 'iki 300 simbolių',
    message: 'Žinutė', sendVia: 'Išsiųskite žinutę',
    copy: 'Kopijuoti', copied: 'Žinutė nukopijuota',
    copyFail: 'Nepavyko nukopijuoti — pažymėkite tekstą ir nukopijuokite.',
    share: 'Dalintis', pasteHint: 'Žinutė nukopijuota — įklijuokite ją pokalbyje.',
    privacy: 'Ši svetainė nesaugo jūsų duomenų — žinutę siunčiate patys.',
    seller: 'Pardavėjas', hours: 'Darbo laikas', contacts: 'Kontaktai', address: 'Adresas',
    errDates: 'Grąžinimo data negali būti ankstesnė už paėmimo datą.',
    errNoDates: 'Pasirinkite datas.',
    demoBanner: 'Pavyzdys jūsų įmonei — demonstracinė versija. Užklausos niekur nesiunčiamos.',
    demoOnly: 'demonstracinė versija', perUnitWord: 'už', lang: 'Kalba',
    total: 'Iš viso', delivery1: 'Pristatymas',
    m_hello: 'Sveiki! Norėčiau išsinuomoti:', m_extras: 'Papildomai',
    m_pickup: 'Atsiėmimas: savo transportu', m_delivery: 'Pristatymas',
    m_price: 'Preliminari kaina', m_qDates: 'Ar laisva šiomis datomis?',
    m_qAvail: 'Ar galite patvirtinti?', m_busy: 'šiuo metu užimta, klausiu dėl kitų datų',
    m_name: 'Vardas', m_tel: 'tel.', m_telOnly: 'Tel.', m_comment: 'Komentaras',
    m_subject: 'Užklausa'
  },
  ru: {
    cart: 'Заявка', loading: 'Загрузка…', retry: 'Повторить',
    loadErr: 'Не удалось загрузить каталог. Проверьте интернет.',
    notFound: 'Страница не найдена или ещё не включена.',
    empty: 'Каталог пока пуст.', catalog: 'Каталог',
    from: 'от', cheaper: 'Дольше — дешевле', free: 'Свободно', busy: 'Занято',
    add: 'Добавить в заявку', askOther: 'Спросить о других датах', inCart: 'В заявке',
    details: 'Подробнее', specs: 'Характеристики', prices: 'Цены', deposit: 'Залог',
    close: 'Закрыть', photo: 'Фото',
    cartTitle: 'Ваша заявка', cartEmpty: 'Заявка пуста. Выберите из каталога.',
    toCatalog: 'В каталог',
    dateFrom: 'Получение', dateTo: 'Возврат', qty: 'Количество', remove: 'Убрать',
    busyLine: 'Сейчас занято — в сообщении спросите о других датах.',
    extras: 'Дополнительно', delivery: 'Получение и доставка',
    pickup: 'Самовывоз своим транспортом', pickupAt: 'Место самовывоза',
    price: 'Предварительная цена',
    confirmNote: 'Окончательную цену и свободные даты подтвердит арендодатель.',
    yourData: 'Ваши данные (необязательно)', name: 'Имя', phone: 'Телефон',
    comment: 'Комментарий', commentHint: 'до 300 символов',
    message: 'Сообщение', sendVia: 'Отправьте сообщение',
    copy: 'Скопировать', copied: 'Сообщение скопировано',
    copyFail: 'Не удалось скопировать — выделите текст и скопируйте.',
    share: 'Поделиться', pasteHint: 'Сообщение скопировано — вставьте его в чат.',
    privacy: 'Сайт не хранит ваши данные — сообщение вы отправляете сами.',
    seller: 'Продавец', hours: 'Время работы', contacts: 'Контакты', address: 'Адрес',
    errDates: 'Дата возврата не может быть раньше даты получения.',
    errNoDates: 'Выберите даты.',
    demoBanner: 'Пример для вашей компании — демо-версия. Заявки никуда не отправляются.',
    demoOnly: 'демо-версия', perUnitWord: 'за', lang: 'Язык',
    total: 'Итого', delivery1: 'Доставка',
    m_hello: 'Здравствуйте! Хочу арендовать:', m_extras: 'Дополнительно',
    m_pickup: 'Получение: самовывоз', m_delivery: 'Доставка',
    m_price: 'Предварительная цена', m_qDates: 'Свободно ли на эти даты?',
    m_qAvail: 'Можете подтвердить?', m_busy: 'сейчас занято, спрашиваю о других датах',
    m_name: 'Имя', m_tel: 'тел.', m_telOnly: 'Тел.', m_comment: 'Комментарий',
    m_subject: 'Заявка'
  }
};

/* единицы: короткая форма для цены и формы по числу */
const UNIT = {
  lt: { day: ['para', 'paros', 'parų'], hour: ['val.', 'val.', 'val.'], piece: ['vnt.', 'vnt.', 'vnt.'], m2: ['m²', 'm²', 'm²'] },
  ru: { day: ['сутки', 'суток', 'суток'], hour: ['час', 'часа', 'часов'], piece: ['шт.', 'шт.', 'шт.'], m2: ['м²', 'м²', 'м²'] }
};
const PER = { lt: { day: 'para', hour: 'val.', piece: 'vnt.', m2: 'm²' }, ru: { day: 'сутки', hour: 'час', piece: 'шт.', m2: 'м²' } };

function pluralIdx(n, lang) {
  const a = n % 10, b = n % 100;
  if (lang === 'ru') {
    if (a === 1 && b !== 11) return 0;
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 1;
    return 2;
  }
  if (a === 1 && b !== 11) return 0;
  if (a >= 2 && a <= 9 && (b < 12 || b > 19)) return 1;
  return 2;
}
const unitWord = (n, unit, lang) => (UNIT[lang][unit] || UNIT[lang].piece)[pluralIdx(n, lang)];
const qtyText = (n, unit, lang) => n + ' ' + unitWord(n, unit, lang);

/* ---------------------------------------------------------------------
   Деньги и даты
   --------------------------------------------------------------------- */
function groupInt(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
function money(cents) {
  const neg = cents < 0; cents = Math.abs(Math.round(cents));
  const s = groupInt(String(Math.floor(cents / 100))) + ',' + String(cents % 100).padStart(2, '0') + ' €';
  return neg ? '−' + s : s;
}
function moneyShort(cents) {
  cents = Math.round(cents);
  return cents % 100 === 0 ? groupInt(String(cents / 100)) + ' €' : money(cents);
}
const pad = n => String(n).padStart(2, '0');
function isoLocal(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function addDays(iso, n) { const [y, m, d] = iso.split('-').map(Number); return isoLocal(new Date(y, m - 1, d + n)); }
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function daysBetween(a, b) {
  if (!DATE_RE.test(a || '') || !DATE_RE.test(b || '')) return null;
  const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

/* ---------------------------------------------------------------------
   Расчёт цены
   --------------------------------------------------------------------- */
function sortedTiers(item) {
  const t = Array.isArray(item.tiers) ? item.tiers.filter(x => x && x.from >= 1 && x.price_cents >= 0) : [];
  t.sort((a, b) => a.from - b.from);
  return t.length ? t : [{ from: 1, price_cents: 0 }];
}
/* ступень с наибольшим from ≤ количества */
function tierFor(item, q) {
  let best = null;
  for (const t of sortedTiers(item)) if (t.from <= q) best = t;
  return best || sortedTiers(item)[0];
}
/* цена за 1 единицу (ступень from = 1) — её показываем на карточке */
function basePrice(item) { return tierFor(item, 1).price_cents; }
/* сумма позиции: цена ступени × количество; при round_eur — до целого евро */
function lineTotal(priceCents, q, roundEur) {
  const c = priceCents * q;
  return roundEur ? Math.round(c / 100) * 100 : c;
}

/* количество по строке заявки: для 'day' — число суток между датами (минимум 1) */
function lineQty(item, line) {
  if (item.unit === 'day') {
    const d = daysBetween(line.from, line.to);
    if (d === null) return { q: 1, err: 'errNoDates' };
    if (d < 0) return { q: 1, err: 'errDates' };
    return { q: Math.max(1, d), err: null };
  }
  const q = Math.floor(Number(line.qty));
  return { q: Number.isFinite(q) && q >= 1 ? Math.min(q, 100000) : 1, err: null };
}

function calc(data, cart) {
  const byId = new Map(data.items.map(i => [i.id, i]));
  const roundEur = !!(data.business && data.business.round_eur === true);
  const lines = [];
  for (const ln of cart.lines) {
    const item = byId.get(ln.id); if (!item) continue;
    const { q, err } = lineQty(item, ln);
    const tier = tierFor(item, q);
    lines.push({ item, q, err, from: ln.from, to: ln.to, unitPrice: tier.price_cents, total: lineTotal(tier.price_cents, q, roundEur) });
  }
  const maxQ = lines.reduce((m, l) => Math.max(m, l.q), lines.length ? 1 : 0);
  const extras = [];
  for (const ex of data.extras) {
    if (!cart.extras.includes(ex.id) || !lines.length) continue;
    const mult = ex.per === 'unit' ? maxQ : 1;
    extras.push({ extra: ex, mult, total: ex.price_cents * mult });
  }
  const delivery = cart.delivery && cart.delivery !== 'pickup' ? data.delivery.find(d => d.id === cart.delivery) || null : null;
  const deliveryCents = delivery && lines.length ? delivery.price_cents : 0;
  const total = lines.reduce((s, l) => s + l.total, 0) + extras.reduce((s, e) => s + e.total, 0) + deliveryCents;
  return { lines, extras, delivery, deliveryCents, total, maxQ };
}

/* ---------------------------------------------------------------------
   Сообщение
   --------------------------------------------------------------------- */
const nm = (o, lang, f = 'name') => (lang === 'ru' && o[f + '_ru'] && String(o[f + '_ru']).trim()) ? o[f + '_ru'] : (o[f + '_lt'] || '');

function buildMessage(data, cart, lang, c) {
  const L = T[lang], out = [L.m_hello];
  let hasDay = false;
  for (const l of c.lines) {
    let s = '• ' + nm(l.item, lang) + ' — ' + qtyText(l.q, l.item.unit, lang);
    if (l.item.unit === 'day') { hasDay = true; if (!l.err) s += ' (' + l.from + ' – ' + l.to + ')'; }
    if (!l.item.available) s += ' — ' + L.m_busy;
    out.push(s);
  }
  if (c.extras.length) out.push('• ' + L.m_extras + ': ' + c.extras.map(e => nm(e.extra, lang)).join(', '));
  if (c.delivery) {
    const n = nm(c.delivery, lang);
    const label = n.toLowerCase().startsWith(L.m_delivery.toLowerCase()) ? n : L.m_delivery + ': ' + n;
    out.push(label + ' (' + money(c.deliveryCents) + ')');
  } else out.push(L.m_pickup);
  out.push(L.m_price + ': ' + money(c.total));
  out.push(hasDay ? L.m_qDates : L.m_qAvail);
  const name = (cart.name || '').trim(), tel = (cart.phone || '').trim();
  if (name && tel) out.push(L.m_name + ': ' + name + ', ' + L.m_tel + ' ' + tel);
  else if (name) out.push(L.m_name + ': ' + name);
  else if (tel) out.push(L.m_telOnly + ': ' + tel);
  const com = (cart.comment || '').trim();
  if (com) out.push(L.m_comment + ': ' + com);
  return out.join('\n');
}

/* ---------------------------------------------------------------------
   Каналы связи (показываем только заполненные и корректные)
   --------------------------------------------------------------------- */
const RX = {
  wa: /^[0-9]{8,15}$/, ms: /^[A-Za-z0-9.]{1,80}$/, ig: /^[A-Za-z0-9._]{1,30}$/,
  mail: /^[^@\s<>"?&#]+@[^@\s<>"?&#]+\.[^@\s<>"?&#]+$/, tel: /^\+?[0-9 ()-]{6,30}$/
};
function smsNumber(b) {
  if (b.phone_display && RX.tel.test(b.phone_display)) return b.phone_display.replace(/[^0-9+]/g, '');
  if (b.phone_whatsapp && RX.wa.test(b.phone_whatsapp)) return '+' + b.phone_whatsapp;
  return '';
}
function channels(b, msg, lang) {
  const e = encodeURIComponent, out = [];
  if (b.phone_whatsapp && RX.wa.test(b.phone_whatsapp))
    out.push({ id: 'wa', label: 'WhatsApp', href: 'https://wa.me/' + b.phone_whatsapp + '?text=' + e(msg) });
  if (b.messenger_page && RX.ms.test(b.messenger_page))
    out.push({ id: 'ms', label: 'Messenger', href: 'https://m.me/' + b.messenger_page, copyFirst: true });
  if (b.instagram && RX.ig.test(b.instagram))
    out.push({ id: 'ig', label: 'Instagram', href: 'https://ig.me/m/' + b.instagram, copyFirst: true });
  const tel = smsNumber(b);
  if (tel) out.push({ id: 'sms', label: 'SMS', href: 'sms:' + tel + '?&body=' + e(msg) });
  if (b.email && RX.mail.test(b.email))
    out.push({ id: 'mail', label: 'E-mail', href: 'mailto:' + b.email + '?subject=' + e(T[lang].m_subject + ' — ' + b.name) + '&body=' + e(msg) });
  return out;
}

/* ---------------------------------------------------------------------
   Фото и иллюстрации-заглушки (нарисованы вручную, без чужих картинок)
   --------------------------------------------------------------------- */
const PHOTO_RE = /^uzklausa-photos\/[0-9a-f-]{36}\/[A-Za-z0-9_-]{1,80}\.(jpg|jpeg|png|webp)$/;
function photoURL(path, cfg) { return cfg && cfg.url && PHOTO_RE.test(path || '') ? cfg.url + '/storage/v1/object/public/' + path : ''; }

const W = (body) => '<svg class="ill" viewBox="0 0 320 180" aria-hidden="true" focusable="false">' +
  '<ellipse class="i-s" cx="160" cy="158" rx="140" ry="7"/>' + body + '</svg>';
const WHEEL = (cx, cy, r) => '<circle class="i-d" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/><circle class="i-l" cx="' + cx + '" cy="' + cy + '" r="' + Math.round(r * 0.38) + '"/>';
const BAR = (x1, x2, y) => '<path class="i-st" d="M' + x1 + ' ' + y + 'H' + x2 + '"/><circle class="i-d" cx="' + (x2 - 2) + '" cy="' + y + '" r="5"/>' +
  '<path class="i-st" d="M' + (x1 - 26) + ' ' + y + 'V' + (y + 20) + '"/><circle class="i-d" cx="' + (x1 - 26) + '" cy="' + (y + 26) + '" r="6"/>';
const ART = {
  light: W(BAR(70, 22, 120) +
    '<rect class="i-d" x="64" y="74" width="182" height="9" rx="2"/>' +
    '<rect class="i-a" x="68" y="82" width="174" height="40" rx="3"/>' +
    '<path class="i-b" d="M76 92h158"/><rect class="i-r" x="238" y="110" width="8" height="8" rx="1"/>' +
    '<path class="i-d" d="M128 122a27 27 0 0 1 54 0z"/>' + WHEEL(155, 132, 20)),
  tent: W(BAR(70, 22, 120) +
    '<path class="i-l" d="M70 80V44q0-14 14-14h142q14 0 14 14v36z"/>' +
    '<path class="i-st2" d="M112 32v48M155 30v50M198 32v48"/>' +
    '<rect class="i-d" x="64" y="78" width="182" height="8" rx="2"/>' +
    '<rect class="i-a" x="68" y="85" width="174" height="37" rx="3"/>' +
    '<rect class="i-r" x="238" y="110" width="8" height="8" rx="1"/>' +
    '<path class="i-d" d="M128 122a27 27 0 0 1 54 0z"/>' + WHEEL(155, 132, 20)),
  car: W(BAR(52, 12, 122) +
    '<rect class="i-a" x="48" y="112" width="232" height="12" rx="2"/>' +
    '<path class="i-st" d="M280 118l24 30"/><rect class="i-d" x="54" y="94" width="20" height="18" rx="3"/>' +
    '<path class="i-l" d="M92 112v-18q0-6 6-8l30-6 22-18q4-3 9-3h52q6 0 10 4l20 20 22 4q6 1 6 7v18z"/>' +
    '<path class="i-w" d="M156 70h28v16h-46zM190 70h12l14 16h-26z"/>' +
    '<circle class="i-d" cx="124" cy="106" r="11"/><circle class="i-d" cx="226" cy="106" r="11"/>' +
    WHEEL(150, 140, 15) + WHEEL(186, 140, 15)),
  moto: W(BAR(78, 26, 122) +
    '<rect class="i-a" x="74" y="114" width="176" height="10" rx="2"/>' +
    '<path class="i-d" d="M150 124a22 22 0 0 1 44 0z"/>' + WHEEL(172, 136, 16) +
    '<circle class="i-o" cx="112" cy="92" r="20"/><circle class="i-o" cx="214" cy="92" r="20"/>' +
    '<path class="i-st" d="M112 92l28-30h42l32 30M140 62l-8-14h-10M182 62l10 18"/>' +
    '<path class="i-a" d="M146 56q8-10 24-6l10 8h-36z"/><path class="i-d" d="M180 58h26q6 0 6 6h-30z"/>'),
  box: W('<path class="i-a" d="M100 60l60-24 60 24v74l-60 22-60-22z"/>' +
    '<path class="i-l" d="M100 60l60 22 60-22-60-24z"/><path class="i-st2" d="M160 82v74M130 48l60 22"/>')
};
function artFor(item) {
  const s = ((item.name_lt || '') + ' ' + (item.name_ru || '')).toLowerCase();
  if (/tent|тент/.test(s)) return ART.tent;
  if (/automobilvež|autovež|автовоз|platform|платформ|evakuat|эвакуат/.test(s)) return ART.car;
  if (/motocikl|мотоцикл|moto/.test(s)) return ART.moto;
  if (/priekab|прицеп|trailer/.test(s)) return ART.light;
  return ART.box;
}

/* ---------------------------------------------------------------------
   Значки (встроенный SVG)
   --------------------------------------------------------------------- */
const I = (d, cls) => '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
const ICON = {
  cart: I('<path d="M9 6h11l-1.5 8H8.2L6.5 3H3"/><circle cx="9.5" cy="19" r="1.5"/><circle cx="17.5" cy="19" r="1.5"/>'),
  close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: I('<path d="M5 12.5l4.5 4.5L19 7"/>'),
  trash: I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  copy: I('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>'),
  share: I('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>'),
  wa: I('<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9.5 9.5c.3 2 1.8 3.7 4 4.5l1-1 1.8.8-.4 1.5c-3.5.2-6.8-3.1-6.6-6.6l1.5-.4.8 1.8z"/>'),
  ms: I('<path d="M12 3C7 3 3 6.7 3 11.3c0 2.6 1.3 4.9 3.3 6.4V21l3-1.7c.9.3 1.8.4 2.7.4 5 0 9-3.7 9-8.4S17 3 12 3z"/><path d="M7.5 13.5l3-3.2 2 2 3.5-3.3"/>'),
  ig: I('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/>'),
  sms: I('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/>'),
  mail: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/>'),
  phone: I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  pin: I('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>')
};

/* ---------------------------------------------------------------------
   DOM-помощник: строки всегда вставляются как текст
   --------------------------------------------------------------------- */
function h(tag, props) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'svg') e.insertAdjacentHTML('afterbegin', v);      // только встроенные константы
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (let i = 2; i < arguments.length; i++) {
    const c = arguments[i];
    if (c == null || c === false) continue;
    if (Array.isArray(c)) c.forEach(x => x != null && x !== false && e.append(x instanceof Node ? x : String(x)));
    else e.append(c instanceof Node ? c : String(c));
  }
  return e;
}

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } }
};

/* ---------------------------------------------------------------------
   Нормализация данных (одинаково для базы и демо)
   --------------------------------------------------------------------- */
/* языки страницы: ['lt'], ['ru'] или ['lt','ru'] (по умолчанию оба) */
function langList(v) {
  const l = Array.isArray(v) ? ['lt', 'ru'].filter(x => v.includes(x)) : [];
  return l.length ? l : ['lt', 'ru'];
}
function normalize(raw, demo) {
  const b = raw.business || {};
  const items = (raw.items || []).map((it, i) => ({
    id: String(it.id || 'i' + i),
    name_lt: it.name_lt || '', name_ru: it.name_ru || '', desc_lt: it.desc_lt || '', desc_ru: it.desc_ru || '',
    specs: Array.isArray(it.specs) ? it.specs.filter(s => s && s.k_lt && s.v) : [],
    photos: demo ? [] : (Array.isArray(it.photos) ? it.photos.filter(p => PHOTO_RE.test(p)) : []),
    unit: ['day', 'hour', 'piece', 'm2'].includes(it.unit) ? it.unit : 'day',
    tiers: Array.isArray(it.tiers) ? it.tiers.map(t => ({ from: Math.floor(+t.from), price_cents: Math.round(+t.price_cents) }))
      .filter(t => t.from >= 1 && t.price_cents >= 0) : [],
    deposit_cents: it.deposit_cents == null ? null : Math.round(+it.deposit_cents),
    available: it.available !== false, available_note: it.available_note || ''
  }));
  const extras = (raw.extras || []).map((x, i) => ({ id: String(x.id || 'e' + i), name_lt: x.name_lt || '', name_ru: x.name_ru || '',
    price_cents: Math.round(+x.price_cents || 0), per: x.per === 'unit' ? 'unit' : 'order' }));
  const delivery = (raw.delivery || []).map((x, i) => ({ id: String(x.id || 'd' + i), name_lt: x.name_lt || '', name_ru: x.name_ru || '',
    price_cents: Math.round(+x.price_cents || 0) }));
  return { business: Object.assign({ hero: {} }, b, { hero: b.hero && typeof b.hero === 'object' ? b.hero : {}, round_eur: b.round_eur === true,
    languages: langList(b.languages) }), items, extras, delivery };
}

/* ---------------------------------------------------------------------
   Загрузка из Supabase (только чтение, публичный ключ)
   --------------------------------------------------------------------- */
async function loadLive(slug, cfg) {
  const get = async (path) => {
    const r = await fetch(cfg.url + '/rest/v1/' + path, { headers: { apikey: cfg.key, Accept: 'application/json' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  };
  const bs = await get('businesses?select=id,slug,name,phone_whatsapp,messenger_page,instagram,email,phone_display,address,hours,seller_name,seller_address,lang_default,hero,round_eur&slug=eq.' + encodeURIComponent(slug) + '&limit=1');
  if (!bs.length) return null;
  const q = 'business_id=eq.' + bs[0].id;
  const [items, extras, delivery] = await Promise.all([
    get('items?select=id,name_lt,name_ru,desc_lt,desc_ru,specs,photos,unit,tiers,deposit_cents,available,available_note&hidden=is.false&' + q + '&order=position.asc,created_at.asc'),
    get('extras?select=id,name_lt,name_ru,price_cents,per&' + q + '&order=position.asc'),
    get('delivery_options?select=id,name_lt,name_ru,price_cents&' + q + '&order=position.asc')
  ]);
  return { business: bs[0], items, extras, delivery };
}

/* =====================================================================
   Витрина
   ===================================================================== */
function startStore(mount) {
  const DEMO = mount.dataset.mode === 'demo';
  const cfg = root.DENGO_CONFIG || null;
  const slug = String(root.DENGO_BUSINESS || document.documentElement.dataset.business || '').toLowerCase();
  let data = null, lang = 'lt', cart = null, KEY = '';
  const $ = {};                                   // ссылки на живые элементы
  const today = () => isoLocal(new Date());

  const L = () => T[lang];
  const unitPer = (u) => '€/' + PER[lang][u];

  /* ---------- состояние заявки ---------- */
  function freshLine(id) { const f = addDays(today(), 1); return { id, from: f, to: addDays(f, 1), qty: 1 }; }
  function loadCart() {
    const s = store.get(KEY + 'cart'), ids = new Set(data.items.map(i => i.id));
    const c = { lines: [], extras: [], delivery: 'pickup', name: '', phone: '', comment: '' };
    if (s && typeof s === 'object') {
      const t = today();
      for (const l of Array.isArray(s.lines) ? s.lines : []) {
        if (!l || !ids.has(String(l.id)) || c.lines.some(x => x.id === String(l.id))) continue;
        const line = { id: String(l.id), from: String(l.from || ''), to: String(l.to || ''), qty: Math.max(1, Math.floor(+l.qty) || 1) };
        if (!DATE_RE.test(line.from) || line.from < t) { const f = freshLine(line.id); line.from = f.from; line.to = f.to; }
        if (!DATE_RE.test(line.to)) line.to = addDays(line.from, 1);
        c.lines.push(line);
      }
      const exIds = new Set(data.extras.map(e => e.id));
      c.extras = (Array.isArray(s.extras) ? s.extras : []).map(String).filter(x => exIds.has(x));
      c.delivery = data.delivery.some(d => d.id === s.delivery) ? s.delivery : 'pickup';
      c.name = String(s.name || '').slice(0, 60); c.phone = String(s.phone || '').slice(0, 30); c.comment = String(s.comment || '').slice(0, 300);
    }
    return c;
  }
  const saveCart = () => store.set(KEY + 'cart', cart);
  const inCart = (id) => cart.lines.some(l => l.id === id);

  /* ---------- каркас ---------- */
  function shell() {
    mount.textContent = '';
    if (DEMO) mount.append(h('div', { class: 'demo-banner', role: 'note', text: L().demoBanner }));
    $.head = h('header', { class: 'top' });
    $.main = h('main', { class: 'main', id: 'main' });
    $.foot = h('footer', { class: 'foot' });
    $.bar = h('button', { class: 'bar', type: 'button', hidden: true, onclick: openCart });
    $.toast = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
    $.itemDlg = h('dialog', { class: 'dlg dlg-item', 'aria-labelledby': 'item-title' });
    $.cartDlg = h('dialog', { class: 'dlg dlg-cart', 'aria-labelledby': 'cart-title' });
    for (const d of [$.itemDlg, $.cartDlg]) {
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });   // клик по фону
    }
    mount.append($.head, $.main, $.foot, $.bar, $.toast, $.itemDlg, $.cartDlg);
  }

  function renderHead() {
    const b = data ? data.business : {};
    $.head.textContent = '';
    // переключатель языка — только если у компании больше одного языка (и данные уже загружены)
    const langs = data && data.business.languages.length > 1 ? h('div', { class: 'langs', role: 'group', 'aria-label': L().lang },
      ['lt', 'ru'].map(x => h('button', { type: 'button', class: 'lang', 'aria-pressed': String(lang === x), lang: x,
        onclick: () => setLang(x), text: x.toUpperCase() }))) : null;
    const n = data ? cart.lines.length : 0;
    $.cartBtn = h('button', { type: 'button', class: 'cart-btn', onclick: openCart, disabled: !data, svg: ICON.cart },
      h('span', { text: L().cart + ' (' + n + ')' }));
    $.head.append(h('div', { class: 'top-in' }, h('a', { class: 'brand', href: '#main', text: b.name || ' ' }), h('div', { class: 'top-act' }, langs, $.cartBtn)));
  }

  function setLang(x) {
    if (x === lang) return;
    lang = x; document.documentElement.lang = x; store.set(KEY + 'lang', x);
    const cartOpen = $.cartDlg.open, itemOpen = $.itemDlg.open ? $.itemDlg.dataset.id : null;
    renderAll();
    if (cartOpen) renderCart();
    if (itemOpen) renderItem(itemOpen);
  }

  /* ---------- состояния ---------- */
  function showLoading() { $.main.textContent = ''; $.main.append(h('p', { class: 'state', role: 'status', text: L().loading })); }
  function showError(msgKey, retry) {
    $.main.textContent = '';
    $.main.append(h('div', { class: 'state', role: 'alert' }, h('p', { text: L()[msgKey] }),
      retry ? h('button', { class: 'btn btn-sec', type: 'button', onclick: boot, text: L().retry }) : null));
  }

  /* ---------- каталог ---------- */
  function renderMain() {
    const b = data.business, hero = b.hero || {};
    const title = (lang === 'ru' ? hero.ru : hero.lt) || hero.lt || b.name;
    const sub = (lang === 'ru' ? hero.sub_ru : hero.sub_lt) || '';
    $.main.textContent = '';
    $.main.append(h('section', { class: 'hero' }, h('h1', { text: title }), sub ? h('p', { text: sub }) : null));
    const sec = h('section', { class: 'catalog', 'aria-labelledby': 'cat-h' }, h('h2', { id: 'cat-h', class: 'sr', text: L().catalog }));
    if (!data.items.length) sec.append(h('p', { class: 'state', text: L().empty }));
    else sec.append(h('ul', { class: 'grid' }, data.items.map(card)));
    $.main.append(sec);
  }

  function media(item, cls) {
    const src = photoURL(item.photos[0], cfg);
    const box = h('div', { class: 'media ' + (cls || '') });
    if (src) box.append(h('img', { src, alt: '', loading: 'lazy', decoding: 'async' }));
    else box.insertAdjacentHTML('afterbegin', artFor(item));
    return box;
  }

  function badge(item) {
    return h('span', { class: 'badge ' + (item.available ? 'ok' : 'no') }, item.available ? L().free : L().busy);
  }

  function addButton(item, big) {
    const on = inCart(item.id);
    return h('button', { type: 'button', class: 'btn ' + (on ? 'btn-on' : item.available ? 'btn-pri' : 'btn-sec') + (big ? ' btn-big' : ''),
      'data-add': item.id, 'aria-pressed': String(on), svg: on ? ICON.check : ICON.plus,
      onclick: () => on ? openCart() : addToCart(item.id) },
      h('span', { text: on ? L().inCart : item.available ? L().add : L().askOther }));
  }

  function card(item) {
    const specs = item.specs.slice(0, 3);
    return h('li', { class: 'card', 'data-id': item.id },
      h('button', { type: 'button', class: 'card-media', 'aria-label': L().details + ': ' + nm(item, lang), tabindex: '-1', onclick: () => openItem(item.id) }, media(item)),
      h('div', { class: 'card-body' },
        h('h3', { class: 'card-title' }, h('button', { type: 'button', class: 'link', onclick: () => openItem(item.id), text: nm(item, lang) })),
        specs.length ? h('ul', { class: 'mini-specs' }, specs.map(s => h('li', null, h('span', { text: (lang === 'ru' && s.k_ru ? s.k_ru : s.k_lt) + ' ' }), h('b', { text: s.v })))) : null,
        h('div', { class: 'card-row' },
          h('div', { class: 'price-box' },
            h('span', { class: 'price' }, h('b', { text: moneyShort(basePrice(item)).replace(' €', '') }), ' ' + unitPer(item.unit)),
            sortedTiers(item).length > 1 ? h('span', { class: 'cheaper', text: L().cheaper }) : null),
          badge(item)),
        !item.available && item.available_note ? h('p', { class: 'note', text: item.available_note }) : null,
        addButton(item)));
  }

  function refreshCards() {
    for (const li of $.main.querySelectorAll('.card')) {
      const item = data.items.find(i => i.id === li.dataset.id); if (!item) continue;
      const old = li.querySelector('[data-add]'); if (old) old.replaceWith(addButton(item));
    }
    const ib = $.itemDlg.open && $.itemDlg.querySelector('[data-add]');
    if (ib) { const item = data.items.find(i => i.id === $.itemDlg.dataset.id); if (item) ib.replaceWith(addButton(item, true)); }
  }

  /* ---------- карточка позиции ---------- */
  function openItem(id) { renderItem(id); if (!$.itemDlg.open) $.itemDlg.showModal(); }
  function tierRows(item) {
    const t = sortedTiers(item);
    return t.map((x, i) => {
      const next = t[i + 1], u = item.unit;
      let label;
      if (next && next.from - 1 > x.from) label = x.from + '–' + (next.from - 1) + ' ' + unitWord(next.from - 1, u, lang);
      else if (next) label = qtyText(x.from, u, lang);
      else label = (t.length === 1 ? '' : x.from + '+ ') + (t.length === 1 ? unitWord(1, u, lang) : unitWord(x.from, u, lang));
      // для ступеней с from > 1 — итог ровно за from единиц (с учётом округления компании)
      const sum = x.from > 1 ? h('span', { class: 'tier-sum', text: qtyText(x.from, u, lang) + ' — ' +
        moneyShort(lineTotal(x.price_cents, x.from, data.business.round_eur)) }) : null;
      return h('tr', null, h('th', { scope: 'row', text: label }),
        h('td', null, h('span', { text: moneyShort(x.price_cents) + ' / ' + PER[lang][u] }), sum));
    });
  }
  function renderItem(id) {
    const item = data.items.find(i => i.id === id); if (!item) return;
    const d = $.itemDlg; d.dataset.id = id; d.textContent = '';
    const photos = item.photos.map(p => photoURL(p, cfg)).filter(Boolean);
    let gallery;
    if (photos.length) {
      const big = h('img', { src: photos[0], alt: nm(item, lang), decoding: 'async' });
      gallery = h('div', { class: 'gallery' }, h('div', { class: 'media media-big' }, big),
        photos.length > 1 ? h('div', { class: 'thumbs' }, photos.map((src, i) => h('button', { type: 'button', class: 'thumb', 'aria-label': L().photo + ' ' + (i + 1),
          'aria-current': i === 0 ? 'true' : null,
          onclick: (e) => { big.src = src; for (const b of e.currentTarget.parentNode.children) b.removeAttribute('aria-current'); e.currentTarget.setAttribute('aria-current', 'true'); } },
          h('img', { src, alt: '', loading: 'lazy' })))) : null);
    } else gallery = h('div', { class: 'gallery' }, media(item, 'media-big'));
    const desc = nm(item, lang, 'desc');
    d.append(h('div', { class: 'dlg-head' }, h('h2', { id: 'item-title', text: nm(item, lang) }),
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': L().close, svg: ICON.close, onclick: () => d.close() })),
      h('div', { class: 'dlg-body' },
        gallery,
        h('div', { class: 'item-status' }, badge(item), !item.available && item.available_note ? h('span', { class: 'note', text: item.available_note }) : null),
        desc ? h('p', { class: 'desc', text: desc }) : null,
        item.specs.length ? h('section', null, h('h3', { text: L().specs }), h('table', { class: 'tbl' }, h('tbody', null,
          item.specs.map(s => h('tr', null, h('th', { scope: 'row', text: lang === 'ru' && s.k_ru ? s.k_ru : s.k_lt }), h('td', { text: s.v })))))) : null,
        h('section', null, h('h3', { text: L().prices }), h('table', { class: 'tbl' }, h('tbody', null, tierRows(item)))),
        item.deposit_cents != null ? h('p', { class: 'deposit' }, L().deposit + ': ', h('b', { text: moneyShort(item.deposit_cents) })) : null),
      h('div', { class: 'dlg-foot' }, addButton(item, true)));
  }

  /* ---------- заявка ---------- */
  function addToCart(id) {
    if (!inCart(id)) { cart.lines.push(freshLine(id)); saveCart(); }
    updateCount(); refreshCards();
    toast(L().inCart + ': ' + nm(data.items.find(i => i.id === id), lang));
  }
  function removeLine(id) {
    cart.lines = cart.lines.filter(l => l.id !== id); saveCart();
    updateCount(); refreshCards(); renderCart();
    const t = $.cartDlg.querySelector('#cart-title'); if (t) t.focus();
  }
  function openCart() { if (!data) return; if ($.itemDlg.open) $.itemDlg.close(); renderCart(); if (!$.cartDlg.open) $.cartDlg.showModal(); }

  function updateCount() {
    const n = cart.lines.length, c = calc(data, cart);
    if ($.cartBtn) $.cartBtn.querySelector('span').textContent = L().cart + ' (' + n + ')';
    $.bar.hidden = n === 0;
    $.bar.textContent = '';
    $.bar.insertAdjacentHTML('afterbegin', ICON.cart);
    $.bar.append(h('span', { text: L().cart + ' (' + n + ')' }), h('b', { text: money(c.total) }));
    document.body.classList.toggle('has-bar', n > 0);
  }

  function field(label, input, hint) {
    return h('label', { class: 'fld' }, h('span', { class: 'fld-l', text: label }), input, hint ? h('span', { class: 'fld-h', text: hint }) : null);
  }

  function renderCart() {
    const d = $.cartDlg, Lx = L();
    d.textContent = '';
    d.append(h('div', { class: 'dlg-head' }, h('h2', { id: 'cart-title', tabindex: '-1', text: Lx.cartTitle }),
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': Lx.close, svg: ICON.close, onclick: () => d.close() })));
    const body = h('div', { class: 'dlg-body cart' });
    d.append(body);
    if (!cart.lines.length) {
      body.append(h('p', { class: 'state', text: Lx.cartEmpty }), h('button', { class: 'btn btn-sec', type: 'button', onclick: () => d.close(), text: Lx.toCatalog }));
      return;
    }
    $.lineRefs = {};
    const lines = h('ul', { class: 'lines' });
    for (const ln of cart.lines) {
      const item = data.items.find(i => i.id === ln.id); if (!item) continue;
      const sum = h('b', { class: 'line-sum' }), calcTxt = h('span', { class: 'line-calc' }), err = h('p', { class: 'err', role: 'alert' });
      $.lineRefs[ln.id] = { sum, calcTxt, err };
      let inputs;
      if (item.unit === 'day') {
        const f = h('input', { type: 'date', value: ln.from, min: today(), required: true });
        const t = h('input', { type: 'date', value: ln.to, min: ln.from || today(), required: true });
        f.addEventListener('change', () => {
          ln.from = f.value; t.min = f.value || today();
          if (DATE_RE.test(ln.from) && (!DATE_RE.test(ln.to) || ln.to <= ln.from)) { ln.to = addDays(ln.from, 1); t.value = ln.to; }
          changed();
        });
        t.addEventListener('change', () => { ln.to = t.value; changed(); });
        inputs = h('div', { class: 'dates' }, field(Lx.dateFrom, f), field(Lx.dateTo, t));
      } else {
        const q = h('input', { type: 'number', inputmode: 'numeric', min: '1', step: '1', value: String(ln.qty) });
        q.addEventListener('input', () => { ln.qty = Math.max(1, Math.floor(+q.value) || 1); changed(); });
        inputs = h('div', { class: 'dates' }, field(Lx.qty + ' (' + PER[lang][item.unit] + ')', q));
      }
      lines.append(h('li', { class: 'line' },
        h('div', { class: 'line-top' }, media(item, 'media-xs'),
          h('div', { class: 'line-name' }, h('b', { text: nm(item, lang) }), calcTxt),
          h('button', { type: 'button', class: 'icon-btn', 'aria-label': Lx.remove + ': ' + nm(item, lang), svg: ICON.trash, onclick: () => removeLine(ln.id) })),
        !item.available ? h('p', { class: 'note' }, Lx.busyLine + (item.available_note ? ' (' + item.available_note + ')' : '')) : null,
        inputs, err, h('div', { class: 'line-total' }, sum)));
    }
    body.append(lines);

    if (data.extras.length) {
      body.append(h('fieldset', { class: 'opts' }, h('legend', { text: Lx.extras }),
        data.extras.map(ex => {
          const cb = h('input', { type: 'checkbox', checked: cart.extras.includes(ex.id) });
          cb.addEventListener('change', () => {
            cart.extras = cart.extras.filter(x => x !== ex.id); if (cb.checked) cart.extras.push(ex.id); changed();
          });
          return h('label', { class: 'opt' }, cb, h('span', { text: nm(ex, lang) }),
            h('span', { class: 'opt-p', text: '+' + moneyShort(ex.price_cents) + (ex.per === 'unit' ? ' ' + Lx.perUnitWord + ' ' + PER[lang][cart.lines.length ? (data.items.find(i => i.id === cart.lines[0].id) || {}).unit || 'day' : 'day'] : '') }));
        })));
    }
    const group = 'dlv-' + Math.random().toString(36).slice(2, 7);
    const radio = (id, label, price) => {
      const r = h('input', { type: 'radio', name: group, value: id, checked: cart.delivery === id });
      r.addEventListener('change', () => { if (r.checked) { cart.delivery = id; changed(); } });
      return h('label', { class: 'opt' }, r, h('span', { text: label }), h('span', { class: 'opt-p', text: price ? '+' + moneyShort(price) : '0 €' }));
    };
    body.append(h('fieldset', { class: 'opts' }, h('legend', { text: Lx.delivery }),
      radio('pickup', Lx.pickup, 0),
      data.business.address ? h('p', { class: 'fld-h pickup-at', text: Lx.pickupAt + ': ' + data.business.address }) : null,
      data.delivery.map(dl => radio(dl.id, nm(dl, lang), dl.price_cents))));

    $.sum = h('div', { class: 'summary', 'aria-live': 'polite' });
    body.append($.sum);

    const nameI = h('input', { type: 'text', autocomplete: 'name', maxlength: '60', value: cart.name });
    const telI = h('input', { type: 'tel', autocomplete: 'tel', inputmode: 'tel', maxlength: '30', value: cart.phone });
    const comI = h('textarea', { rows: '3', maxlength: '300' }); comI.value = cart.comment;
    nameI.addEventListener('input', () => { cart.name = nameI.value.slice(0, 60); changed(true); });
    telI.addEventListener('input', () => { cart.phone = telI.value.slice(0, 30); changed(true); });
    comI.addEventListener('input', () => { cart.comment = comI.value.slice(0, 300); changed(true); });
    body.append(h('fieldset', { class: 'opts' }, h('legend', { text: Lx.yourData }),
      field(Lx.name, nameI), field(Lx.phone, telI), field(Lx.comment, comI, Lx.commentHint)));

    $.msg = h('textarea', { class: 'msg', readonly: true, rows: '9', 'aria-label': Lx.message, id: 'msg-preview' });
    $.send = h('div', { class: 'send' });
    body.append(h('section', { class: 'msg-box', 'aria-labelledby': 'send-h' },
      h('h3', { id: 'send-h', text: Lx.sendVia }), $.msg, $.send,
      h('p', { class: 'fld-h privacy', text: Lx.privacy })));
    refreshTotals();
  }

  function changed(textOnly) { saveCart(); refreshTotals(textOnly); }

  function refreshTotals(textOnly) {
    const c = calc(data, cart), Lx = L();
    if (!textOnly) {
      for (const l of c.lines) {
        const r = $.lineRefs && $.lineRefs[l.item.id]; if (!r) continue;
        r.calcTxt.textContent = qtyText(l.q, l.item.unit, lang) + ' × ' + moneyShort(l.unitPrice);
        r.sum.textContent = money(l.total);
        r.err.textContent = l.err ? Lx[l.err] : '';
      }
      $.sum.textContent = '';
      const rows = [];
      for (const l of c.lines) rows.push([nm(l.item, lang) + ' — ' + qtyText(l.q, l.item.unit, lang), l.total]);
      for (const e of c.extras) rows.push([nm(e.extra, lang) + (e.extra.per === 'unit' ? ' × ' + e.mult : ''), e.total]);
      rows.push([c.delivery ? nm(c.delivery, lang) : Lx.pickup, c.deliveryCents]);
      $.sum.append(h('table', { class: 'tbl sum-tbl' }, h('tbody', null, rows.map(r => h('tr', null, h('th', { scope: 'row', text: r[0] }), h('td', { text: money(r[1]) }))))),
        h('p', { class: 'total' }, h('span', { text: Lx.price }), h('b', { text: money(c.total) })),
        h('p', { class: 'fld-h', text: Lx.confirmNote }));
      updateCount();
    }
    const msg = buildMessage(data, cart, lang, c);
    $.msg.value = msg;
    renderSend(msg);
  }

  function renderSend(msg) {
    const Lx = L(), box = $.send;
    box.textContent = '';
    const copyBtn = h('button', { type: 'button', class: 'btn btn-pri', svg: ICON.copy, onclick: () => copy(msg, Lx.copied) }, h('span', { text: Lx.copy }));
    if (DEMO) {
      box.append(copyBtn);
      const off = h('div', { class: 'send-off' });
      for (const [id, label] of [['wa', 'WhatsApp'], ['ms', 'Messenger'], ['ig', 'Instagram'], ['sms', 'SMS'], ['mail', 'E-mail']])
        off.append(h('button', { type: 'button', class: 'btn btn-ch', disabled: true, 'aria-disabled': 'true', svg: ICON[id] }, h('span', { text: label })));
      box.append(off, h('p', { class: 'fld-h demo-note', text: Lx.demoOnly }));
      return;
    }
    const chs = channels(data.business, msg, lang);
    const wa = chs.find(c => c.id === 'wa');
    if (wa) box.append(h('a', { class: 'btn btn-wa', href: wa.href, target: '_blank', rel: 'noopener noreferrer', svg: ICON.wa }, h('span', { text: 'WhatsApp' })));
    box.append(copyBtn);
    if (navigator.share) box.append(h('button', { type: 'button', class: 'btn btn-sec', svg: ICON.share,
      onclick: () => navigator.share({ text: msg }).catch(() => {}) }, h('span', { text: Lx.share })));
    for (const c of chs) {
      if (c.id === 'wa') continue;
      box.append(h('a', { class: 'btn btn-ch', href: c.href, target: c.id === 'sms' || c.id === 'mail' ? null : '_blank',
        rel: 'noopener noreferrer', svg: ICON[c.id],
        onclick: c.copyFirst ? () => { copy(msg, Lx.pasteHint); } : null }, h('span', { text: c.label })));
    }
  }

  async function copy(text, okMsg) {
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) { ok = false; }
    if (!ok && $.msg) {
      try { $.msg.focus(); $.msg.select(); $.msg.setSelectionRange(0, text.length); ok = document.execCommand('copy'); } catch (e) { ok = false; }
    }
    toast(ok ? okMsg : L().copyFail, ok ? 2600 : 5000);
    if (!ok && $.msg) { $.msg.focus(); $.msg.select(); }
    return ok;
  }

  let tt = null;
  function toast(text, ms) {
    const host = mount.querySelector('dialog[open]') || mount;      // поверх открытого окна
    if ($.toast.parentNode !== host) host.append($.toast);
    $.toast.textContent = text; $.toast.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => $.toast.classList.remove('on'), ms || 2200);
  }

  /* ---------- подвал ---------- */
  function renderFoot() {
    const b = data ? data.business : {}, Lx = L();
    $.foot.textContent = '';
    if (!data) return;
    const rows = [];
    if (!DEMO) {
      const tel = smsNumber(b);
      if (b.phone_display && tel) rows.push(h('li', { svg: ICON.phone }, h('a', { href: 'tel:' + tel, text: b.phone_display })));
      if (b.email && RX.mail.test(b.email)) rows.push(h('li', { svg: ICON.mail }, h('a', { href: 'mailto:' + b.email, text: b.email })));
    }
    if (b.hours) rows.push(h('li', { svg: ICON.clock }, h('span', { text: Lx.hours + ': ' + b.hours })));
    if (b.address) rows.push(h('li', { svg: ICON.pin }, h('span', { text: Lx.pickupAt + ': ' + b.address })));
    $.foot.append(h('div', { class: 'foot-in' },
      h('p', { class: 'foot-name', text: b.name }),
      rows.length ? h('ul', { class: 'contacts', 'aria-label': Lx.contacts }, rows) : null,
      b.seller_name ? h('p', { class: 'seller', text: Lx.seller + ': ' + b.seller_name + (b.seller_address ? ', ' + b.seller_address : '') }) : null,
      h('p', { class: 'privacy', svg: ICON.info }, h('span', { text: Lx.privacy })),
      DEMO ? h('p', { class: 'made' }, 'Sukurta Dengo · ', h('a', { href: 'https://dengo-ai.lt', rel: 'noopener', text: 'dengo-ai.lt' }), ' · ', h('a', { href: 'mailto:info@dengo-ai.lt', text: 'info@dengo-ai.lt' })) : null));
  }

  function renderAll() {
    if (DEMO) { const db = mount.querySelector('.demo-banner'); if (db) db.textContent = L().demoBanner; }
    renderHead(); renderMain(); renderFoot(); updateCount();
    document.title = data.business.name + (DEMO ? ' · pavyzdys' : '');
  }

  /* ---------- запуск ---------- */
  async function boot() {
    renderHead(); showLoading();
    try {
      let raw;
      if (DEMO) raw = JSON.parse(document.getElementById('data').textContent);
      else {
        if (!cfg || !slug) { showError('notFound'); return; }
        raw = await loadLive(slug, cfg);
        if (!raw) { showError('notFound'); return; }
      }
      data = normalize(raw, DEMO);
      KEY = (DEMO ? 'dengo-demo:' : 'dengo:') + (data.business.slug || slug || 'x') + ':';
      const sl = store.get(KEY + 'lang');
      const lg = data.business.languages;
      lang = lg.length === 1 ? lg[0] : sl === 'ru' || sl === 'lt' ? sl : (data.business.lang_default === 'ru' ? 'ru' : 'lt');
      document.documentElement.lang = lang;
      cart = loadCart();
      renderAll();
      lastLoad = Date.now();
    } catch (e) {
      showError('loadErr', true);
    }
  }

  /* Живая витрина: когда страница снова становится видимой (вернулись на вкладку,
     разблокировали телефон), тихо подгружаем свежие цены и занятость.
     Заявка (корзина) сохраняется; при ошибке сети остаётся то, что было. */
  let lastLoad = 0, refreshing = false;
  async function refresh() {
    if (DEMO || !data || refreshing || Date.now() - lastLoad < 3000) return;
    refreshing = true;
    try {
      const raw = await loadLive(slug, cfg);
      if (!raw) return;
      data = normalize(raw, DEMO);
      cart = loadCart();
      const cartOpen = $.cartDlg.open, itemOpen = $.itemDlg.open ? $.itemDlg.dataset.id : null;
      renderAll();
      if (cartOpen) renderCart();
      if (itemOpen) { if (data.items.some(i => i.id === itemOpen)) renderItem(itemOpen); else $.itemDlg.close(); }
      lastLoad = Date.now();
    } catch (e) { /* без сети — оставляем показанное */ } finally { refreshing = false; }
  }
  if (!DEMO) {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) refresh(); });
  }

  try { const g = navigator.language || ''; if (/^ru\b/i.test(g)) lang = 'ru'; } catch (e) { /* ничего */ }
  shell();
  boot();
}

/* ---------------------------------------------------------------------
   Экспорт для кабинета, демо-генератора и тестов
   --------------------------------------------------------------------- */
const Core = { T, UNIT, PER, money, moneyShort, pluralIdx, qtyText, unitWord, daysBetween, addDays, isoLocal,
  sortedTiers, tierFor, basePrice, lineTotal, lineQty, calc, buildMessage, channels, smsNumber, normalize,
  PHOTO_RE, photoURL, artFor, ICON, h, store, RX };
root.DengoCore = Core;
if (typeof module === 'object' && module.exports) module.exports = Core;

if (typeof document !== 'undefined') {
  const go = () => { const m = document.getElementById('dengo-store'); if (m) startStore(m); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
}
})(typeof window !== 'undefined' ? window : globalThis);
