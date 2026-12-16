// Автотест расчёта цены и сообщения: node tools/test-core.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const C = require('../app/app.js');

let fails = 0, passes = 0;
const eq = (name, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) passes++;
  else { fails++; console.log('FAIL', name, '\n  got: ', got, '\n  want:', want); }
};

// данные как у тестовой компании «pavyzdys»
const data = C.normalize({
  business: { slug: 'pavyzdys', name: 'Pavyzdinė priekabų nuoma', phone_whatsapp: '37060011122',
    email: 'info+uzklausa@pavyzdys.lt', phone_display: '+370 600 11122' },
  items: [
    { id: 'a', name_lt: 'Lengva priekaba 750 kg', name_ru: 'Лёгкий прицеп 750 кг', unit: 'day', tiers: [{ from: 1, price_cents: 2000 }, { from: 3, price_cents: 1700 }, { from: 7, price_cents: 1400 }] },
    { id: 'b', name_lt: 'Priekaba su tentu 1300 kg', name_ru: 'Прицеп с тентом 1300 кг', unit: 'day', tiers: [{ from: 1, price_cents: 3000 }, { from: 3, price_cents: 2600 }, { from: 7, price_cents: 2200 }] },
    { id: 'c', name_lt: 'Automobilvežis 2700 kg', name_ru: 'Автовоз 2700 кг', unit: 'day', available: false, tiers: [{ from: 1, price_cents: 6000 }, { from: 3, price_cents: 5500 }, { from: 7, price_cents: 5000 }] },
    { id: 'd', name_lt: 'Motociklų priekaba', name_ru: 'Прицеп для мотоциклов', unit: 'day', tiers: [{ from: 1, price_cents: 1500 }, { from: 7, price_cents: 1200 }] },
    { id: 'h', name_lt: 'Generatorius', unit: 'hour', tiers: [{ from: 1, price_cents: 500 }, { from: 5, price_cents: 400 }] }
  ],
  extras: [
    { id: 'x1', name_lt: 'Tvirtinimo diržai', name_ru: 'Ремни крепления', price_cents: 300, per: 'order' },
    { id: 'x2', name_lt: 'Spyna', name_ru: 'Замок', price_cents: 200, per: 'order' },
    { id: 'x3', name_lt: 'Tentas', name_ru: 'Тент', price_cents: 300, per: 'unit' }
  ],
  delivery: [
    { id: 'd1', name_lt: 'Pristatymas Klaipėdoje', name_ru: 'Доставка по Клайпеде', price_cents: 1500 },
    { id: 'd2', name_lt: 'Pristatymas Klaipėdos r.', name_ru: 'Доставка по Клайпедскому р-ну', price_cents: 2500 }
  ]
});
const cartFor = (id, days, extra = {}) => Object.assign({ lines: [{ id, from: '2027-01-10', to: C.addDays('2027-01-10', days), qty: 1 }],
  extras: [], delivery: 'pickup', name: '', phone: '', comment: '' }, extra);

// 1) ступени: 1, 3, 7, 10 суток для каждой позиции
const expect = { a: [2000, 1700 * 3, 1400 * 7, 1400 * 10], b: [3000, 2600 * 3, 2200 * 7, 2200 * 10],
  c: [6000, 5500 * 3, 5000 * 7, 5000 * 10], d: [1500, 1500 * 3, 1200 * 7, 1200 * 10] };
for (const id of Object.keys(expect)) [1, 3, 7, 10].forEach((n, i) => eq(`tier ${id} ${n}d`, C.calc(data, cartFor(id, n)).total, expect[id][i]));
// граница: 2 и 6 суток
eq('tier a 2d', C.calc(data, cartFor('a', 2)).total, 4000);
eq('tier a 6d', C.calc(data, cartFor('a', 6)).total, 1700 * 6);
// 0 суток (в тот же день) = минимум 1; обратные даты = ошибка + 1
eq('same day = 1', C.calc(data, cartFor('a', 0)).lines[0].q, 1);
const bad = C.calc(data, { lines: [{ id: 'a', from: '2027-01-10', to: '2027-01-08' }], extras: [], delivery: 'pickup' });
eq('reverse dates err', [bad.lines[0].err, bad.lines[0].q], ['errDates', 1]);
// почасовая позиция: количество
eq('hour 4', C.calc(data, { lines: [{ id: 'h', qty: 4 }], extras: [], delivery: 'pickup' }).total, 2000);
eq('hour 5', C.calc(data, { lines: [{ id: 'h', qty: 5 }], extras: [], delivery: 'pickup' }).total, 2000);

// 2) опции и доставка: тент 3 суток + диржаи (order) + тентас (unit 3×3) + доставка 15
const c1 = C.calc(data, cartFor('b', 3, { extras: ['x1', 'x3'], delivery: 'd1' }));
eq('extras+delivery total', c1.total, 7800 + 300 + 900 + 1500);
eq('unit extra mult', c1.extras.find(e => e.extra.id === 'x3').mult, 3);
// две позиции: опция per='unit' умножается на наибольшее количество (срок аренды)
const two = C.calc(data, { lines: [{ id: 'a', from: '2027-01-10', to: '2027-01-12' }, { id: 'd', from: '2027-01-10', to: '2027-01-15' }], extras: ['x3', 'x2'], delivery: 'd2' });
eq('two lines total', two.total, 2000 * 2 + 1500 * 5 + 300 * 5 + 200 + 2500);
// пустая заявка: опции и доставка не считаются
eq('empty cart', C.calc(data, { lines: [], extras: ['x1'], delivery: 'd1' }).total, 0);

// 3) сообщение LT
const cartLt = cartFor('b', 3, { extras: ['x1'], name: 'Jonas', phone: '+370 600 00000' });
const msgLt = C.buildMessage(data, cartLt, 'lt', C.calc(data, cartLt));
eq('msg lt', msgLt, [
  'Sveiki! Norėčiau išsinuomoti:',
  '• Priekaba su tentu 1300 kg — 3 paros (2027-01-10 – 2027-01-13)',
  '• Papildomai: Tvirtinimo diržai',
  'Atsiėmimas: savo transportu',
  'Preliminari kaina: 81,00 €',
  'Ar laisva šiomis datomis?',
  'Vardas: Jonas, tel. +370 600 00000'].join('\n'));
// сообщение RU, доставка, занятая позиция, комментарий
const cartRu = { lines: [{ id: 'c', from: '2027-01-10', to: '2027-01-20' }], extras: ['x3'], delivery: 'd1', name: '', phone: '+37060000000', comment: 'Нужен на выходные' };
const msgRu = C.buildMessage(data, cartRu, 'ru', C.calc(data, cartRu));
eq('msg ru', msgRu, [
  'Здравствуйте! Хочу арендовать:',
  '• Автовоз 2700 кг — 10 суток (2027-01-10 – 2027-01-20) — сейчас занято, спрашиваю о других датах',
  '• Дополнительно: Тент',
  'Доставка по Клайпеде (15,00 €)',
  'Предварительная цена: 545,00 €',
  'Свободно ли на эти даты?',
  'Тел.: +37060000000',
  'Комментарий: Нужен на выходные'].join('\n'));

// формы слов
eq('lt plural', [1, 2, 9, 10, 11, 12, 21, 22].map(n => C.qtyText(n, 'day', 'lt')),
  ['1 para', '2 paros', '9 paros', '10 parų', '11 parų', '12 parų', '21 para', '22 paros']);
eq('ru plural', [1, 2, 5, 11, 21].map(n => C.qtyText(n, 'day', 'ru')), ['1 сутки', '2 суток', '5 суток', '11 суток', '21 сутки']);
eq('money', [C.money(8100), C.money(123456), C.money(5)], ['81,00 €', '1 234,56 €', '0,05 €']);

// 4) ссылки: wa.me кодирует текст; декодирование даёт исходное сообщение
const ch = C.channels(data.business, msgLt, 'lt');
eq('channels shown', ch.map(c => c.id), ['wa', 'sms', 'mail']);   // Messenger и Instagram не заполнены
const wa = new URL(ch[0].href);
eq('wa host', wa.origin + wa.pathname, 'https://wa.me/37060011122');
eq('wa text decodes', wa.searchParams.get('text'), msgLt);
eq('wa no raw newline', /[\n ]/.test(ch[0].href), false);
eq('sms', ch[1].href.startsWith('sms:+37060011122?&body='), true);
eq('sms decodes', decodeURIComponent(ch[1].href.split('&body=')[1]), msgLt);
eq('mailto', ch[2].href.startsWith('mailto:info+uzklausa@pavyzdys.lt?subject='), true);
// все каналы
const all = C.channels({ name: 'X', phone_whatsapp: '37060000000', messenger_page: 'pavyzdys.lt', instagram: 'pavyzdys_lt', email: 'a@b.lt' }, 'hi', 'ru');
eq('all channels', all.map(c => c.href), ['https://wa.me/37060000000?text=hi', 'https://m.me/pavyzdys.lt', 'https://ig.me/m/pavyzdys_lt', 'sms:+37060000000?&body=hi', 'mailto:a@b.lt?subject=%D0%97%D0%B0%D1%8F%D0%B2%D0%BA%D0%B0%20%E2%80%94%20X&body=hi']);
// мусор в контактах не превращается в ссылки
eq('bad channels hidden', C.channels({ phone_whatsapp: '+370 6', messenger_page: 'a/b', instagram: '@x"', email: 'x@y.lt?cc=z@q.lt' }, 'hi', 'lt').length, 0);

// 5) экранирование: текст с HTML остаётся текстом в сообщении
const xss = C.normalize({ business: {}, items: [{ id: 'z', name_lt: '<b>test</b> & "x"', tiers: [{ from: 1, price_cents: 100 }] }] });
const mx = C.buildMessage(xss, { lines: [{ id: 'z', from: '2027-01-10', to: '2027-01-11' }], extras: [], delivery: 'pickup' }, 'lt', C.calc(xss, { lines: [{ id: 'z', from: '2027-01-10', to: '2027-01-11' }], extras: [], delivery: 'pickup' }));
eq('xss text kept', mx.includes('• <b>test</b> & "x" — 1 para'), true);
// фото: только пути из хранилища
eq('photo path ok', C.PHOTO_RE.test('uzklausa-photos/0f3c3a37-1111-2222-3333-444455556666/abc_1.jpg'), true);
eq('photo path bad', ['https://evil.lt/x.jpg', 'uzklausa-photos/../x.jpg', 'uzklausa-photos/0f3c3a37-1111-2222-3333-444455556666/a.svg'].some(p => C.PHOTO_RE.test(p)), false);

// 6) round_eur: ступени «неделя — 90 €, месяц — 210 €» (цены в центах, как после make-demo)
const mmaRaw = { business: { slug: 'apvalinimas', name: 'Testas', round_eur: true } };
const mmaItems = [
  { id: 'm0', name_lt: 'Atvira priekaba', name_ru: 'Открытый прицеп', unit: 'day', tiers: [{ from: 1, price_cents: 1500 }, { from: 7, price_cents: 1286 }, { from: 30, price_cents: 700 }] },
  { id: 'm1', name_lt: 'Priekaba su tentu', name_ru: 'Прицеп с тентом', unit: 'day', tiers: [{ from: 1, price_cents: 2500 }, { from: 7, price_cents: 1429 }, { from: 30, price_cents: 833 }] }
];
const mma = C.normalize({ business: mmaRaw.business, items: mmaItems,
  extras: [{ id: 'e1', name_lt: 'Diržai', price_cents: 333, per: 'order' }, { id: 'e2', name_lt: 'Tentas', price_cents: 117, per: 'unit' }],
  delivery: [{ id: 'dl', name_lt: 'Pristatymas', price_cents: 1255 }] });
const mmaNo = C.normalize({ business: Object.assign({}, mmaRaw.business, { round_eur: false }), items: mmaItems });
eq('round_eur flag', mma.business.round_eur, true);
const t = (d, id, n) => C.calc(d, cartFor(id, n)).total;
eq('mma open 1d', t(mma, 'm0', 1), 1500);
eq('mma open 7d', t(mma, 'm0', 7), 9000);
eq('mma open 30d', t(mma, 'm0', 30), 21000);
eq('mma open 10d', t(mma, 'm0', 10), 12900);
eq('mma tent 7d', t(mma, 'm1', 7), 10000);
eq('mma tent 30d', t(mma, 'm1', 30), 25000);
eq('no round 7d', t(mmaNo, 'm0', 7), 9002);
eq('no round 10d', t(mmaNo, 'm0', 10), 12860);
eq('pavyzdys not rounded', data.business.round_eur, false);
// доп. опции и доставка не округляются: 90 + 3,33 + 7×1,17 + 12,55
eq('extras not rounded', C.calc(mma, cartFor('m0', 7, { extras: ['e1', 'e2'], delivery: 'dl' })).total, 9000 + 333 + 7 * 117 + 1255);
// сообщение показывает те же суммы
for (const lg of ['lt', 'ru']) {
  const cart = cartFor('m0', 7), r = C.calc(mma, cart), m = C.buildMessage(mma, cart, lg, r);
  eq('msg sum ' + lg, m.includes('90,00 €') && !m.includes('90,02'), true);
}
// цена на карточке — первая ступень
eq('basePrice', [C.basePrice(mma.items[0]), C.basePrice(mma.items[1]), C.basePrice(data.items[0])], [1500, 2500, 2000]);

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
