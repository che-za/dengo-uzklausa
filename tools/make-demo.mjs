#!/usr/bin/env node
// =====================================================================
// Генератор демо: node tools/make-demo.mjs <data.json>
// Результат: demos/<slug>-<6 случайных символов>/index.html — ОДИН файл
// (CSS, JS и данные внутри; шрифты — ссылкой на /fonts/).
// Supabase не используется. Кнопки отправки отключены (правило демо).
// =====================================================================
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const die = (msg) => { console.error('Ошибка: ' + msg); process.exit(1); };

const file = process.argv[2];
if (!file) die('укажите файл с данными, например: node tools/make-demo.mjs demo/example-data.json');
let raw;
try { raw = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8')); }
catch (e) { die('не удалось прочитать JSON (' + e.message + ')'); }

/* ---------- проверка и приведение данных ---------- */
const str = (v, max, name, req) => {
  if (v == null || v === '') { if (req) die(`поле «${name}» обязательно`); return ''; }
  if (typeof v !== 'string') die(`поле «${name}» должно быть строкой`);
  if (v.length > max) die(`поле «${name}» длиннее ${max} символов`);
  return v.trim();
};
const cents = (o, name) => {
  if (o.price_cents != null) { if (!Number.isInteger(o.price_cents) || o.price_cents < 0) die(`${name}: price_cents — целое ≥ 0`); return o.price_cents; }
  if (typeof o.price_eur !== 'number' || !(o.price_eur >= 0)) die(`${name}: укажите price_eur (число ≥ 0)`);
  return Math.round(o.price_eur * 100);
};
const b = raw.business || die('нет раздела "business"');
const slug = str(b.slug, 40, 'business.slug', true).toLowerCase();
if (!/^[a-z0-9-]{2,40}$/.test(slug)) die('business.slug — только a-z, 0-9 и «-», 2–40 символов');
for (const k of ['phone_whatsapp', 'messenger_page', 'instagram', 'email', 'phone_display'])
  if (b[k]) console.warn(`Внимание: поле business.${k} в демо не используется (правило: никаких реальных контактов в кнопках).`);
let accent = null;
if (b.accent) {
  if (!/^#[0-9a-fA-F]{6}$/.test(b.accent)) die('business.accent — цвет вида #C2410C');
  const lum = (hex) => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = 1.05 / (lum(b.accent) + 0.05);
  if (ratio < 4.5) console.warn(`Внимание: белый текст на цвете ${b.accent} плохо читается (контраст ${ratio.toFixed(1)}:1, нужно ≥ 4.5). Возьмите цвет темнее.`);
  accent = b.accent;
}
const hero = {};
for (const k of ['lt', 'ru', 'sub_lt', 'sub_ru']) { const v = str((b.hero || {})[k], 200, 'business.hero.' + k); if (v) hero[k] = v; }
const business = {
  slug, name: str(b.name, 100, 'business.name', true),
  hours: str(b.hours, 200, 'business.hours'), address: str(b.address, 300, 'business.address'),
  seller_name: str(b.seller_name, 200, 'business.seller_name'), seller_address: str(b.seller_address, 300, 'business.seller_address'),
  lang_default: b.lang_default === 'ru' ? 'ru' : 'lt', hero,
  round_eur: b.round_eur === true
};
if (b.round_eur !== undefined && typeof b.round_eur !== 'boolean') die('business.round_eur — true или false (без кавычек)');
if (!Array.isArray(raw.items) || !raw.items.length) die('нужен хотя бы один элемент в "items"');
if (raw.items.length > 60) die('слишком много позиций (максимум 60)');
const items = raw.items.map((it, i) => {
  const n = `items[${i}]`;
  const unit = it.unit || 'day';
  if (!['day', 'hour', 'piece', 'm2'].includes(unit)) die(`${n}.unit — day, hour, piece или m2`);
  if (!Array.isArray(it.tiers) || !it.tiers.length || it.tiers.length > 10) die(`${n}.tiers — от 1 до 10 ступеней`);
  const tiers = it.tiers.map((t, j) => {
    if (!Number.isInteger(t.from) || t.from < 1) die(`${n}.tiers[${j}].from — целое ≥ 1`);
    return { from: t.from, price_cents: cents(t, `${n}.tiers[${j}]`) };
  });
  if (tiers[0].from !== 1) die(`${n}.tiers: первая ступень должна быть from = 1`);
  for (let j = 1; j < tiers.length; j++) if (tiers[j].from <= tiers[j - 1].from) die(`${n}.tiers: from по возрастанию`);
  const specs = (it.specs || []).slice(0, 12).map((s, j) => ({ k_lt: str(s.k_lt, 60, `${n}.specs[${j}].k_lt`, true), k_ru: str(s.k_ru, 60, `${n}.specs[${j}].k_ru`), v: str(s.v, 120, `${n}.specs[${j}].v`, true) }));
  let deposit = null;
  if (it.deposit_eur != null) { if (typeof it.deposit_eur !== 'number' || it.deposit_eur < 0) die(`${n}.deposit_eur — число ≥ 0`); deposit = Math.round(it.deposit_eur * 100); }
  return { id: 'i' + (i + 1), name_lt: str(it.name_lt, 150, n + '.name_lt', true), name_ru: str(it.name_ru, 150, n + '.name_ru'),
    desc_lt: str(it.desc_lt, 3000, n + '.desc_lt'), desc_ru: str(it.desc_ru, 3000, n + '.desc_ru'), specs, unit, tiers,
    deposit_cents: deposit, available: it.available !== false, available_note: str(it.available_note, 120, n + '.available_note') };
});
const extras = (raw.extras || []).map((x, i) => ({ id: 'e' + (i + 1), name_lt: str(x.name_lt, 100, `extras[${i}].name_lt`, true), name_ru: str(x.name_ru, 100, `extras[${i}].name_ru`),
  price_cents: cents(x, `extras[${i}]`), per: x.per === 'unit' ? 'unit' : 'order' }));
const delivery = (raw.delivery || []).map((x, i) => ({ id: 'd' + (i + 1), name_lt: str(x.name_lt, 100, `delivery[${i}].name_lt`, true), name_ru: str(x.name_ru, 100, `delivery[${i}].name_ru`),
  price_cents: cents(x, `delivery[${i}]`) }));

/* ---------- сборка одного файла ---------- */
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
let html = read('demo/template.html');
let css = read('app/app.css') + (accent ? `\n:root{--accent:${accent}}\n` : '');
let js = read('app/app.js');
if (/<\/style/i.test(css)) die('app.css содержит «</style»');
js = js.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const json = JSON.stringify({ business, items, extras, delivery }).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const sha = (s) => "'sha256-" + crypto.createHash('sha256').update(s, 'utf8').digest('base64') + "'";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const swap = (from, to) => {
  const n = html.split(from).length - 1;
  if (n !== 1) die(`шаблон demo/template.html изменён: не найдено «${from.slice(0, 60)}»`);
  html = html.replace(from, () => to);
};
const csp = `default-src 'none'; script-src ${sha(js)}; style-src 'self' ${sha(css)}; font-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'`;
html = html.replace(/<meta http-equiv="Content-Security-Policy" content="[^"]*">/, () => `<meta http-equiv="Content-Security-Policy" content="${csp}">`);
swap('<title>Pavyzdys</title>', `<title>${esc(business.name)} · pavyzdys</title>`);
swap('<link rel="stylesheet" href="../fonts/fonts.css">', '<link rel="stylesheet" href="../../fonts/fonts.css">');
swap('<link rel="stylesheet" href="../app/app.css">', `<style>${css}</style>`);
swap('<script src="../app/app.js" defer></script>', `<script>${js}</script>`);
html = html.replace(/<script type="application\/json" id="data">[\s\S]*?<\/script>/, () => `<script type="application/json" id="data">${json}</script>`);

const suffix = Array.from(crypto.randomBytes(6), x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
const dir = path.join(ROOT, 'demos', `${slug}-${suffix}`);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'index.html'), html);
const rel = path.relative(ROOT, path.join(dir, 'index.html')).split(path.sep).join('/');
console.log('Готово: ' + rel);
console.log('Ссылка после публикации: https://che-za.github.io/dengo-uzklausa/demos/' + `${slug}-${suffix}/`);
