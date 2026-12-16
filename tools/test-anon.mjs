// Проверка прав анонимного посетителя через REST (публичный ключ):
//   node tools/test-anon.mjs <id скрытой позиции> <id выключенной компании>
import fs from 'node:fs';
const cfgSrc = fs.readFileSync(new URL('../app/config.js', import.meta.url), 'utf8');
const URLB = cfgSrc.match(/url:\s*'([^']+)'/)[1], KEY = cfgSrc.match(/key:\s*'([^']+)'/)[1];
const [hiddenId, offBiz] = process.argv.slice(2);
const H = { apikey: KEY, 'Content-Type': 'application/json', Accept: 'application/json' };
const req = async (method, path, body, extra) => {
  const r = await fetch(URLB + path, { method, headers: Object.assign({}, H, extra || {}), body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) { j = t; }
  return { s: r.status, j };
};
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'ok   ' : 'FAIL ') + name + (cond ? '' : '  → ' + JSON.stringify(info).slice(0, 200))); if (!cond) fails++; };
const empty = (r) => r.s === 200 && Array.isArray(r.j) && r.j.length === 0;
const denied = (r) => r.s === 401 || r.s === 403 || (r.s === 200 && Array.isArray(r.j) && r.j.length === 0) || r.s === 404;

let r = await req('GET', '/rest/v1/businesses?select=slug,active');
ok('видны только включённые компании', r.s === 200 && r.j.every(b => b.active) && r.j.some(b => b.slug === 'pavyzdys'), r);
ok('выключенная компания не видна', empty(await req('GET', '/rest/v1/businesses?id=eq.' + offBiz)));
ok('позиции выключенной компании не видны', empty(await req('GET', '/rest/v1/items?business_id=eq.' + offBiz)));
ok('опции выключенной компании не видны', empty(await req('GET', '/rest/v1/extras?business_id=eq.' + offBiz)));
ok('доставка выключенной компании не видна', empty(await req('GET', '/rest/v1/delivery_options?business_id=eq.' + offBiz)));
ok('скрытая позиция не видна', empty(await req('GET', '/rest/v1/items?id=eq.' + hiddenId)));
r = await req('GET', '/rest/v1/items?select=hidden');
ok('среди видимых позиций нет скрытых', r.s === 200 && r.j.length > 0 && r.j.every(x => x.hidden === false), r);
r = await req('GET', '/rest/v1/business_members');
ok('business_members закрыта', r.s === 401 || r.s === 403, r);

const anyItem = (await req('GET', '/rest/v1/items?select=id&limit=1')).j[0].id;
r = await req('PATCH', '/rest/v1/items?id=eq.' + anyItem, { name_lt: 'HACK' }, { Prefer: 'return=representation' });
ok('нельзя изменить позицию', denied(r), r);
r = await req('POST', '/rest/v1/items', { business_id: offBiz, name_lt: 'HACK' }, { Prefer: 'return=representation' });
ok('нельзя добавить позицию', r.s === 401 || r.s === 403, r);
r = await req('DELETE', '/rest/v1/items?id=eq.' + anyItem, null, { Prefer: 'return=representation' });
ok('нельзя удалить позицию', denied(r), r);
r = await req('PATCH', '/rest/v1/businesses?slug=eq.pavyzdys', { name: 'HACK' }, { Prefer: 'return=representation' });
ok('нельзя изменить компанию', denied(r), r);
r = await req('POST', '/rest/v1/businesses', { slug: 'hack', name: 'HACK' });
ok('нельзя создать компанию', r.s === 401 || r.s === 403, r);
r = await req('PATCH', '/rest/v1/extras?business_id=not.is.null', { price_cents: 0 }, { Prefer: 'return=representation' });
ok('нельзя изменить опции', denied(r), r);
r = await req('DELETE', '/rest/v1/delivery_options?business_id=not.is.null', null, { Prefer: 'return=representation' });
ok('нельзя удалить доставку', denied(r), r);
r = await req('POST', '/rest/v1/business_members', { business_id: offBiz, user_id: '00000000-0000-0000-0000-000000000000' });
ok('нельзя стать владельцем', r.s === 401 || r.s === 403, r);
r = await req('POST', '/rest/v1/rpc/rls_auto_enable', {});
ok('служебная функция закрыта', r.s >= 400, r);
r = await fetch(URLB + '/storage/v1/object/uzklausa-photos/' + offBiz + '/hack.jpg', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'image/jpeg' }, body: new Uint8Array([255, 216, 255]) });
ok('аноним не может загрузить фото', r.status >= 400, r.status);
r = await fetch(URLB + '/storage/v1/object/list/uzklausa-photos', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ prefix: '' }) });
const lst = await r.json().catch(() => null);
ok('аноним не видит список файлов', r.status >= 400 || (Array.isArray(lst) && lst.length === 0), lst);
r = await req('POST', '/auth/v1/signup', { email: 'test-signup-check@example.com', password: 'Abcdef123456!' });
ok('регистрация выключена', r.s >= 400, r);

console.log(fails ? `\n${fails} FAIL` : '\nВсе проверки анонимного доступа пройдены');
process.exit(fails ? 1 : 0);
