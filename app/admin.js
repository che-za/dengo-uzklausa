/* =====================================================================
   Dengo Užklausa — кабинет владельца.
   Вход: Supabase Auth (e-mail + пароль) через fetch, без библиотек.
   Права проверяет база (RLS): владелец видит и меняет только свою компанию.
   Ключ ниже — ПУБЛИЧНЫЙ (из app/config.js). Секретного ключа здесь нет.
   ===================================================================== */
(function () {
'use strict';
const C = window.DengoCore, CFG = window.DENGO_CONFIG, h = C.h, ICON = C.ICON;
const BUCKET = 'uzklausa-photos', MAXP = 5;

const T = {
  lt: {
    title: 'Kabinetas', email: 'El. paštas', password: 'Slaptažodis', login: 'Prisijungti', logout: 'Atsijungti',
    loginErr: 'Neteisingas el. paštas arba slaptažodis.', netErr: 'Nepavyko prisijungti. Patikrinkite interneto ryšį.',
    rateErr: 'Per daug bandymų. Pabandykite po kelių minučių.', loading: 'Kraunama…',
    noBiz: 'Jūsų paskyra dar nesusieta su jokia įmone. Susisiekite su Dengo: info@dengo-ai.lt',
    pick: 'Pasirinkite įmonę', open: 'Atidaryti puslapį', inactive: 'Puslapis dar neįjungtas — lankytojai jo nemato.',
    tabItems: 'Prekės', tabExtras: 'Papildomai', tabSettings: 'Nustatymai',
    free: 'Laisva', busy: 'Užimta', note: 'Pastaba', notePh: 'pvz. Laisva nuo sausio 15 d.',
    edit: 'Redaguoti', hidden: 'Paslėpta', addItem: 'Pridėti prekę', newItem: 'Nauja prekė',
    nameLt: 'Pavadinimas (LT)', nameRu: 'Pavadinimas (RU)', descLt: 'Aprašymas (LT)', descRu: 'Aprašymas (RU)',
    specs: 'Charakteristikos', specK: 'Savybė (LT)', specKRu: 'Savybė (RU)', specV: 'Reikšmė', addRow: 'Pridėti eilutę',
    unit: 'Kaina skaičiuojama už', units: { day: 'parą', hour: 'valandą', piece: 'vienetą', m2: 'm²' },
    tiers: 'Kainos pagal kiekį', tierFrom: 'Nuo (kiekis)', tierPrice: 'Kaina, € už vienetą', addTier: 'Pridėti pakopą',
    tierHint: 'Pirmoji pakopa — nuo 1. Pvz.: nuo 1 — 20 €, nuo 3 — 17 €, nuo 7 — 14 €.',
    tierErr1: 'Pirmoji pakopa turi prasidėti nuo 1.', tierErrDup: 'Kiekiai pakopose neturi kartotis.',
    deposit: 'Užstatas, € (nebūtina)', photos: 'Nuotraukos (iki 5)', addPhoto: 'Įkelti nuotrauką', uploading: 'Įkeliama…',
    main: 'Pagrindinė', makeMain: 'Padaryti pagrindine', del: 'Ištrinti', sure: 'Tikrai ištrinti?',
    hide: 'Paslėpti iš puslapio', delItem: 'Ištrinti prekę',
    extras: 'Papildomos paslaugos', extraPer: 'Kaina', perOrder: 'už užsakymą', perUnit: 'už vienetą (parą, val.)',
    addExtra: 'Pridėti paslaugą', newExtra: 'Nauja paslauga',
    delivery: 'Pristatymas', pickupNote: 'Atsiėmimas savo transportu (0 €) rodomas visada — jo pridėti nereikia.',
    addDelivery: 'Pridėti pristatymo būdą', newDelivery: 'Pristatymas', price: 'Kaina, €',
    sBiz: 'Įmonė', sName: 'Pavadinimas', sChannels: 'Kur klientai siųs žinutę', sWa: 'WhatsApp numeris',
    sWaH: 'Tik skaičiai su šalies kodu, be „+“. Pvz.: 37061234567',
    sMs: 'Messenger puslapio vardas', sMsH: 'Iš nuorodos facebook.com/<vardas>. Pvz.: manoimone',
    sIg: 'Instagram vardas', sIgH: 'Be @. Pvz.: manoimone', sEmail: 'El. paštas', sPhone: 'Telefonas (rodomas puslapyje)',
    sPhoneH: 'Pvz.: +370 612 34567', sAddr: 'Atsiėmimo adresas', sHours: 'Darbo laikas', sHoursH: 'Pvz.: I–V 8:00–18:00, VI 9:00–14:00',
    sSeller: 'Pardavėjo duomenys', sSellerH: 'Įstatymas reikalauja nurodyti, kas parduoda (įmonės ar asmens vardas ir adresas). Rodoma puslapio apačioje.',
    sSellerName: 'Pardavėjas (įmonė ar vardas, pavardė)', sSellerAddr: 'Pardavėjo adresas',
    sHero: 'Viršutinis tekstas (baneris)', sHeroLt: 'Antraštė (LT)', sHeroRu: 'Antraštė (RU)', sSubLt: 'Paantraštė (LT)', sSubRu: 'Paantraštė (RU)',
    sLang: 'Puslapio kalba pagal nutylėjimą',
    sRound: 'Apvalinti sumą iki euro', sRoundH: 'Pvz., 7 paros × 12,86 € = 90 €, o ne 90,02 €. Papildomos paslaugos ir pristatymas neapvalinami.',
    saved: 'Išsaugota', saveErr: 'Nepavyko išsaugoti. Įkelti tikri duomenys.', badVal: 'Netinkama reikšmė.',
    badPrice: 'Įveskite kainą, pvz. 17 arba 17,50', badFormat: 'Netinkamas formatas.', session: 'Sesija baigėsi — prisijunkite iš naujo.',
    uploadErr: 'Nepavyko įkelti nuotraukos.', tooMany: 'Daugiausia 5 nuotraukos.', required: 'Privalomas laukas.',
    lang: 'Kalba'
  },
  ru: {
    title: 'Кабинет', email: 'E-mail', password: 'Пароль', login: 'Войти', logout: 'Выйти',
    loginErr: 'Неверный e-mail или пароль.', netErr: 'Не удалось войти. Проверьте интернет.',
    rateErr: 'Слишком много попыток. Попробуйте через несколько минут.', loading: 'Загрузка…',
    noBiz: 'Ваш аккаунт ещё не привязан к компании. Напишите в Dengo: info@dengo-ai.lt',
    pick: 'Выберите компанию', open: 'Открыть страницу', inactive: 'Страница ещё не включена — посетители её не видят.',
    tabItems: 'Позиции', tabExtras: 'Дополнительно', tabSettings: 'Настройки',
    free: 'Свободно', busy: 'Занято', note: 'Заметка', notePh: 'напр. Laisva nuo sausio 15 d.',
    edit: 'Изменить', hidden: 'Скрыто', addItem: 'Добавить позицию', newItem: 'Nauja prekė',
    nameLt: 'Название (LT)', nameRu: 'Название (RU)', descLt: 'Описание (LT)', descRu: 'Описание (RU)',
    specs: 'Характеристики', specK: 'Свойство (LT)', specKRu: 'Свойство (RU)', specV: 'Значение', addRow: 'Добавить строку',
    unit: 'Цена за', units: { day: 'сутки', hour: 'час', piece: 'штуку', m2: 'м²' },
    tiers: 'Цены по количеству', tierFrom: 'От (кол-во)', tierPrice: 'Цена, € за единицу', addTier: 'Добавить ступень',
    tierHint: 'Первая ступень — от 1. Напр.: от 1 — 20 €, от 3 — 17 €, от 7 — 14 €.',
    tierErr1: 'Первая ступень должна начинаться с 1.', tierErrDup: 'Количества в ступенях не должны повторяться.',
    deposit: 'Залог, € (необязательно)', photos: 'Фото (до 5)', addPhoto: 'Загрузить фото', uploading: 'Загрузка…',
    main: 'Главное', makeMain: 'Сделать главным', del: 'Удалить', sure: 'Точно удалить?',
    hide: 'Скрыть со страницы', delItem: 'Удалить позицию',
    extras: 'Доп. опции', extraPer: 'Цена', perOrder: 'за заказ', perUnit: 'за единицу (сутки, час)',
    addExtra: 'Добавить опцию', newExtra: 'Nauja paslauga',
    delivery: 'Доставка', pickupNote: 'Самовывоз (0 €) показывается всегда — добавлять его не нужно.',
    addDelivery: 'Добавить вариант доставки', newDelivery: 'Pristatymas', price: 'Цена, €',
    sBiz: 'Компания', sName: 'Название', sChannels: 'Куда клиенты отправят сообщение', sWa: 'Номер WhatsApp',
    sWaH: 'Только цифры с кодом страны, без «+». Напр.: 37061234567',
    sMs: 'Имя страницы Messenger', sMsH: 'Из ссылки facebook.com/<имя>. Напр.: manoimone',
    sIg: 'Имя в Instagram', sIgH: 'Без @. Напр.: manoimone', sEmail: 'E-mail', sPhone: 'Телефон (виден на странице)',
    sPhoneH: 'Напр.: +370 612 34567', sAddr: 'Адрес самовывоза', sHours: 'Время работы', sHoursH: 'Напр.: I–V 8:00–18:00, VI 9:00–14:00',
    sSeller: 'Данные продавца', sSellerH: 'Закон требует указать, кто продаёт (название компании или имя и адрес). Показывается внизу страницы.',
    sSellerName: 'Продавец (компания или имя, фамилия)', sSellerAddr: 'Адрес продавца',
    sHero: 'Верхний текст (баннер)', sHeroLt: 'Заголовок (LT)', sHeroRu: 'Заголовок (RU)', sSubLt: 'Подзаголовок (LT)', sSubRu: 'Подзаголовок (RU)',
    sLang: 'Язык страницы по умолчанию',
    sRound: 'Округлять сумму до евро', sRoundH: 'Например, 7 суток × 12,86 € = 90 €, а не 90,02 €. Доп. услуги и доставка не округляются.',
    saved: 'Сохранено', saveErr: 'Не удалось сохранить. Загружены актуальные данные.', badVal: 'Недопустимое значение.',
    badPrice: 'Введите цену, напр. 17 или 17,50', badFormat: 'Неверный формат.', session: 'Сессия истекла — войдите снова.',
    uploadErr: 'Не удалось загрузить фото.', tooMany: 'Максимум 5 фото.', required: 'Обязательное поле.',
    lang: 'Язык'
  }
};

const KEY_S = 'dengo_uzklausa_session', KEY_L = 'dengo_uzklausa_admlang', KEY_B = 'dengo_uzklausa_biz';
let lang = C.store.get(KEY_L) === 'ru' ? 'ru' : 'lt';
let SESSION = C.store.get(KEY_S);
let B = null, BIZ = [], ITEMS = [], EXTRAS = [], DELIV = [], tab = 'items', openId = null;
const L = () => T[lang];
const root = document.getElementById('adm');

/* ---------- вход и сессия ---------- */
function saveSession(s) {
  SESSION = { access_token: s.access_token, refresh_token: s.refresh_token,
    expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600),
    user: { id: s.user && s.user.id, email: s.user && s.user.email } };
  C.store.set(KEY_S, SESSION);
}
function dropSession() { SESSION = null; try { localStorage.removeItem(KEY_S); } catch (e) { /* */ } }
async function authPost(path, body, tok) {
  const hd = { apikey: CFG.key, 'Content-Type': 'application/json' }; if (tok) hd.Authorization = 'Bearer ' + tok;
  const r = await fetch(CFG.url + '/auth/v1/' + path, { method: 'POST', headers: hd, body: JSON.stringify(body || {}) });
  const txt = await r.text(); let b = null; try { b = txt ? JSON.parse(txt) : null; } catch (_) { /* */ }
  if (!r.ok) { const e = new Error((b && (b.msg || b.error_description || b.message)) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
  return b;
}
let refreshing = null;
function refreshSession() {
  if (!refreshing) {
    refreshing = (async () => {
      if (!SESSION) { const e = new Error('no_session'); e.status = 401; throw e; }
      try { saveSession(await authPost('token?grant_type=refresh_token', { refresh_token: SESSION.refresh_token })); }
      catch (e) { if (e.status) dropSession(); throw e; }
    })();
    refreshing.catch(() => {}).finally(() => { refreshing = null; });
  }
  return refreshing;
}
async function token() {
  if (!SESSION) { const e = new Error('no_session'); e.status = 401; throw e; }
  if (SESSION.expires_at - 60 < Date.now() / 1000) await refreshSession();
  return SESSION.access_token;
}
setInterval(() => { if (SESSION && SESSION.expires_at - 300 < Date.now() / 1000) refreshSession().catch(() => {}); }, 60000);

/* ---------- база ---------- */
async function api(path, opts = {}, again = true) {
  const tok = await token();
  const hd = { apikey: CFG.key, 'Content-Type': 'application/json', Accept: 'application/json', Authorization: 'Bearer ' + tok };
  if (opts.prefer) hd.Prefer = opts.prefer;
  const r = await fetch(CFG.url + '/rest/v1/' + path, { method: opts.method || 'GET', headers: hd, body: opts.body });
  if (r.status === 401 && again) { await refreshSession(); return api(path, opts, false); }
  const txt = await r.text(); let b = null; try { b = txt ? JSON.parse(txt) : null; } catch (_) { /* */ }
  if (!r.ok) { const e = new Error((b && b.message) || ('HTTP ' + r.status)); e.status = r.status; e.code = b && b.code; throw e; }
  return b;
}
async function patch(table, id, data) {
  const r = await api(table + '?id=eq.' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify(data), prefer: 'return=representation' });
  if (!Array.isArray(r) || !r.length) throw new Error('not_saved');
  return r[0];
}
async function insert(table, data) {
  const r = await api(table, { method: 'POST', body: JSON.stringify(data), prefer: 'return=representation' });
  return Array.isArray(r) ? r[0] : r;
}
const removeRow = (table, id) => api(table + '?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });

/* ---------- фото ---------- */
const rnd = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function shrink(file, max = 1400, q = 0.82) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/jpeg', q);
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('decode')); };
    im.src = url;
  });
}
async function upload(blob) {
  const path = B.id + '/' + rnd() + '.jpg';
  const tok = await token();
  const r = await fetch(CFG.url + '/storage/v1/object/' + BUCKET + '/' + path, { method: 'POST',
    headers: { apikey: CFG.key, Authorization: 'Bearer ' + tok, 'Content-Type': 'image/jpeg', 'x-upsert': 'false', 'cache-control': 'max-age=31536000' }, body: blob });
  if (!r.ok) throw new Error('upload ' + r.status);
  return BUCKET + '/' + path;
}
function removeFiles(paths) {
  const pre = paths.filter(p => C.PHOTO_RE.test(p)).map(p => p.slice(BUCKET.length + 1));
  if (!pre.length) return;
  token().then(tok => fetch(CFG.url + '/storage/v1/object/' + BUCKET, { method: 'DELETE',
    headers: { apikey: CFG.key, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: pre }) })).catch(() => {});
}

/* ---------- всплывашка ---------- */
let tt = null; const toastEl = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
document.body.append(toastEl);
function toast(text, ms) { toastEl.textContent = text; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), ms || 2000); }

/* ---------- сохранение одного изменения ---------- */
async function save(table, id, data, after) {
  try {
    const row = await patch(table, id, data);
    const list = table === 'items' ? ITEMS : table === 'extras' ? EXTRAS : table === 'delivery_options' ? DELIV : null;
    if (list) { const i = list.findIndex(x => x.id === id); if (i >= 0) list[i] = row; }
    else if (table === 'businesses') B = Object.assign(B, row);
    toast(L().saved);
    if (after) after(row);
    return row;
  } catch (e) { await failed(e); return null; }
}
async function failed(e) {
  if (e && (e.status === 401 || e.message === 'no_session')) { dropSession(); renderLogin(L().session); return; }
  toast(e && e.code === '23514' ? L().badVal + ' ' + L().saveErr : L().saveErr, 4500);
  try { await loadBiz(); render(); } catch (_) { /* */ }
}

/* ---------- ввод чисел ---------- */
function parseEur(s) {
  s = String(s || '').trim().replace(/\s/g, '').replace('€', '');
  if (!/^\d{1,6}([.,]\d{1,2})?$/.test(s)) return null;
  const [a, b = ''] = s.replace(',', '.').split('.');
  return +a * 100 + +(b + '00').slice(0, 2);
}
const eur = (c) => c == null ? '' : (c % 100 === 0 ? String(c / 100) : (c / 100).toFixed(2).replace('.', ','));

/* =====================================================================
   Экраны
   ===================================================================== */
function topBar() {
  const langs = h('div', { class: 'langs', role: 'group', 'aria-label': L().lang },
    ['lt', 'ru'].map(x => h('button', { type: 'button', class: 'lang', 'aria-pressed': String(lang === x), text: x.toUpperCase(),
      onclick: () => { lang = x; C.store.set(KEY_L, x); document.documentElement.lang = x; render(); } })));
  return h('header', { class: 'top' }, h('div', { class: 'top-in' },
    h('span', { class: 'brand', text: B ? B.name : 'Dengo · ' + L().title }),
    h('div', { class: 'top-act' }, langs,
      SESSION ? h('button', { type: 'button', class: 'btn-top', onclick: logout, text: L().logout }) : null)));
}

function renderLogin(msg) {
  B = null;
  root.textContent = '';
  const em = h('input', { type: 'email', autocomplete: 'username', required: true, id: 'em', value: (SESSION && SESSION.user && SESSION.user.email) || '' });
  const pw = h('input', { type: 'password', autocomplete: 'current-password', required: true, id: 'pw' });
  const err = h('p', { class: 'err', role: 'alert', text: msg || '' });
  const btn = h('button', { type: 'submit', class: 'btn btn-pri btn-big', text: L().login });
  const form = h('form', { class: 'login', novalidate: true },
    h('h1', { text: 'Dengo · ' + L().title }),
    h('label', { class: 'fld' }, h('span', { class: 'fld-l', text: L().email }), em),
    h('label', { class: 'fld' }, h('span', { class: 'fld-l', text: L().password }), pw), err, btn);
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); err.textContent = '';
    if (!em.value.trim() || !pw.value) { err.textContent = L().loginErr; return; }
    btn.disabled = true; btn.textContent = L().loading;
    try {
      saveSession(await authPost('token?grant_type=password', { email: em.value.trim(), password: pw.value }));
      pw.value = '';
      await start();
    } catch (x) {
      err.textContent = x.status === 400 || x.status === 401 ? L().loginErr : x.status === 429 ? L().rateErr : L().netErr;
      btn.disabled = false; btn.textContent = L().login;
    }
  });
  root.append(topBar(), h('main', { class: 'adm-main' }, form));
  (em.value ? pw : em).focus();
}

async function logout() {
  const tok = SESSION && SESSION.access_token;
  dropSession();
  if (tok) authPost('logout', {}, tok).catch(() => {});
  renderLogin();
}

function message(text, withLogout) {
  root.textContent = '';
  root.append(topBar(), h('main', { class: 'adm-main' }, h('p', { class: 'state', text })));
}

async function loadBiz() {
  const all = await api('items?select=*&business_id=eq.' + B.id + '&order=position.asc,created_at.asc');
  const [bz] = await api('businesses?select=*&id=eq.' + B.id);
  if (bz) B = bz;
  ITEMS = all;
  EXTRAS = await api('extras?select=*&business_id=eq.' + B.id + '&order=position.asc');
  DELIV = await api('delivery_options?select=*&business_id=eq.' + B.id + '&order=position.asc');
}

async function start() {
  message(L().loading);
  try {
    const mem = await api('business_members?select=business_id&user_id=eq.' + encodeURIComponent(SESSION.user.id));
    if (!mem.length) { message(L().noBiz); return; }
    BIZ = await api('businesses?select=id,name,slug,active&id=in.(' + mem.map(m => m.business_id).join(',') + ')&order=name.asc');
    const saved = C.store.get(KEY_B);
    const pick = BIZ.find(b => b.id === saved) || (BIZ.length === 1 ? BIZ[0] : null);
    if (!pick) { renderPick(); return; }
    await choose(pick.id);
  } catch (e) {
    if (e.status === 401 || e.message === 'no_session') { dropSession(); renderLogin(L().session); return; }
    root.textContent = '';
    root.append(topBar(), h('main', { class: 'adm-main' }, h('div', { class: 'state', role: 'alert' },
      h('p', { text: L().netErr }), h('button', { type: 'button', class: 'btn btn-sec', onclick: start, text: '↻' }))));
  }
}
function renderPick() {
  B = null; root.textContent = '';
  root.append(topBar(), h('main', { class: 'adm-main' }, h('h1', { class: 'pick-h', text: L().pick }),
    h('ul', { class: 'pick' }, BIZ.map(b => h('li', null, h('button', { type: 'button', class: 'btn btn-sec btn-big', text: b.name, onclick: () => choose(b.id) }))))));
}
async function choose(id) {
  B = { id }; C.store.set(KEY_B, id);
  await loadBiz(); render();
}

/* ---------- главный экран ---------- */
function render() {
  if (!SESSION) { renderLogin(); return; }
  if (!B || !B.slug) { start(); return; }
  const focusId = document.activeElement && document.activeElement.id;
  root.textContent = '';
  const tabs = [['items', L().tabItems], ['extras', L().tabExtras], ['settings', L().tabSettings]];
  const nav = h('div', { class: 'tabs', role: 'tablist' }, tabs.map(([id, label]) => h('button', { type: 'button', role: 'tab', id: 'tab-' + id,
    'aria-selected': String(tab === id), 'aria-controls': 'panel', tabindex: tab === id ? '0' : '-1', text: label,
    onclick: () => { tab = id; render(); document.getElementById('tab-' + id).focus(); },
    onkeydown: (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const i = tabs.findIndex(t => t[0] === tab); tab = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length][0]; render(); document.getElementById('tab-' + tab).focus(); } } })));
  const panel = h('section', { class: 'panel', id: 'panel', role: 'tabpanel', 'aria-labelledby': 'tab-' + tab });
  if (tab === 'items') panel.append(itemsPanel());
  else if (tab === 'extras') panel.append(extrasPanel());
  else panel.append(settingsPanel());
  root.append(topBar(), h('main', { class: 'adm-main' },
    h('div', { class: 'bizline' },
      BIZ.length > 1 ? h('button', { type: 'button', class: 'btn-link', text: '← ' + L().pick, onclick: renderPick }) : null,
      h('a', { class: 'btn btn-sec', href: '../' + encodeURIComponent(B.slug) + '/', target: '_blank', rel: 'noopener', text: L().open + ' ↗' })),
    !B.active ? h('p', { class: 'warn', text: L().inactive }) : null,
    nav, panel));
  if (focusId) { const el = document.getElementById(focusId); if (el) el.focus(); }
}

/* ---------- поля ---------- */
let uid = 0;
function fld(label, input, hint) {
  if (!input.id) input.id = 'f' + (++uid);
  const err = h('span', { class: 'err', role: 'alert' });
  input._err = err;
  return h('div', { class: 'fld' }, h('label', { class: 'fld-l', for: input.id, text: label }), input, hint ? h('span', { class: 'fld-h', text: hint }) : null, err);
}
function text(value, onChange, attrs) {
  const i = h('input', Object.assign({ type: 'text', value: value == null ? '' : String(value) }, attrs || {}));
  i.addEventListener('change', () => onChange(i.value.trim(), i));
  return i;
}
function area(value, onChange, attrs) {
  const i = h('textarea', Object.assign({ rows: '3' }, attrs || {})); i.value = value || '';
  i.addEventListener('change', () => onChange(i.value.trim(), i));
  return i;
}
const showErr = (i, msg) => { if (i && i._err) i._err.textContent = msg || ''; };

/* ---------- вкладка «Позиции» ---------- */
function thumb(item) {
  const src = C.photoURL(item.photos && item.photos[0], CFG);
  const box = h('div', { class: 'thumb-s' });
  if (src) box.append(h('img', { src, alt: '', loading: 'lazy' })); else box.insertAdjacentHTML('afterbegin', C.artFor(item));
  return box;
}
function switchBtn(item) {
  const b = h('button', { type: 'button', role: 'switch', class: 'switch ' + (item.available ? 'on' : 'off'), 'aria-checked': String(item.available),
    'aria-label': (item.name_lt || '') + ': ' + (item.available ? L().free : L().busy) },
    h('span', { class: 'knob' }), h('span', { class: 'sw-t', text: item.available ? L().free : L().busy }));
  b.addEventListener('click', async () => {
    const v = !item.available; b.disabled = true;
    const row = await save('items', item.id, { available: v });
    if (row) { const nb = switchBtn(row); b.replaceWith(nb); nb.focus(); } else b.disabled = false;
  });
  return b;
}
let armed = null;
function confirmBtn(label, onConfirm, cls) {
  const b = h('button', { type: 'button', class: 'btn btn-del ' + (cls || ''), svg: ICON.trash }, h('span', { text: label }));
  b.addEventListener('click', () => {
    if (armed === b) { armed = null; onConfirm(); return; }
    armed = b; b.classList.add('armed'); b.querySelector('span').textContent = L().sure;
    setTimeout(() => { if (armed === b) { armed = null; b.classList.remove('armed'); b.querySelector('span').textContent = label; } }, 4000);
  });
  return b;
}

function itemsPanel() {
  const list = h('ul', { class: 'rows' });
  for (const it of ITEMS) {
    const open = openId === it.id;
    const note = text(it.available_note, (v, i) => save('items', it.id, { available_note: v || null }), { maxlength: '120', placeholder: L().notePh, id: 'note-' + it.id });
    const row = h('li', { class: 'row' + (open ? ' open' : '') },
      h('div', { class: 'row-top' }, thumb(it),
        h('div', { class: 'row-name' }, h('b', { text: it.name_lt }), it.hidden ? h('span', { class: 'tag', text: L().hidden }) : null),
        switchBtn(it)),
      h('div', { class: 'row-note' }, fld(L().note, note)),
      h('button', { type: 'button', class: 'btn-link', 'aria-expanded': String(open), id: 'ed-' + it.id, text: (open ? '▴ ' : '▾ ') + L().edit,
        onclick: () => { openId = open ? null : it.id; render(); } }),
      open ? itemEditor(it) : null);
    list.append(row);
  }
  const add = h('button', { type: 'button', class: 'btn btn-pri', svg: ICON.plus, id: 'add-item' }, h('span', { text: L().addItem }));
  add.addEventListener('click', async () => {
    add.disabled = true;
    try {
      const pos = ITEMS.reduce((m, x) => Math.max(m, x.position || 0), 0) + 1;
      const row = await insert('items', { business_id: B.id, name_lt: L().newItem, unit: 'day', tiers: [{ from: 1, price_cents: 0 }], position: pos });
      ITEMS.push(row); openId = row.id; render(); toast(L().saved);
    } catch (e) { failed(e); }
  });
  return h('div', null, list, add);
}

function itemEditor(it) {
  const S = (field) => (v, i) => {
    if (field === 'name_lt' && !v) { showErr(i, L().required); return; }
    showErr(i, ''); save('items', it.id, { [field]: v || null }, field === 'name_lt' ? () => { const b = i.closest('.row').querySelector('.row-name b'); if (b) b.textContent = v; } : null);
  };
  const ed = h('div', { class: 'editor' });
  ed.append(
    h('div', { class: 'two' }, fld(L().nameLt, text(it.name_lt, S('name_lt'), { maxlength: '150', required: true })), fld(L().nameRu, text(it.name_ru, S('name_ru'), { maxlength: '150' }))),
    h('div', { class: 'two' }, fld(L().descLt, area(it.desc_lt, S('desc_lt'), { maxlength: '3000' })), fld(L().descRu, area(it.desc_ru, S('desc_ru'), { maxlength: '3000' }))),
    specsEditor(it), tiersEditor(it));
  const dep = text(eur(it.deposit_cents), (v, i) => {
    if (!v) { showErr(i, ''); save('items', it.id, { deposit_cents: null }); return; }
    const c = parseEur(v); if (c == null) { showErr(i, L().badPrice); return; }
    showErr(i, ''); save('items', it.id, { deposit_cents: c });
  }, { inputmode: 'decimal', class: 'short' });
  ed.append(fld(L().deposit, dep), photosEditor(it));
  const hid = h('input', { type: 'checkbox', checked: !!it.hidden, id: 'hid-' + it.id });
  hid.addEventListener('change', () => save('items', it.id, { hidden: hid.checked }, () => render()));
  ed.append(h('label', { class: 'check', for: hid.id }, hid, h('span', { text: L().hide })),
    confirmBtn(L().delItem, async () => {
      try { await removeRow('items', it.id); removeFiles(it.photos || []); ITEMS = ITEMS.filter(x => x.id !== it.id); openId = null; render(); toast(L().saved); }
      catch (e) { failed(e); }
    }));
  return ed;
}

function specsEditor(it) {
  const box = h('fieldset', { class: 'sub' }, h('legend', { text: L().specs }));
  const rows = h('div', { class: 'grid-rows' });
  const collect = () => [...rows.querySelectorAll('.spec')].map(r => {
    const [a, b, c] = r.querySelectorAll('input'); return { k_lt: a.value.trim(), k_ru: b.value.trim(), v: c.value.trim() };
  }).filter(s => s.k_lt && s.v);
  const push = () => save('items', it.id, { specs: collect() });
  const mk = (s) => {
    const a = h('input', { type: 'text', value: s.k_lt || '', maxlength: '60', 'aria-label': L().specK, placeholder: L().specK });
    const b = h('input', { type: 'text', value: s.k_ru || '', maxlength: '60', 'aria-label': L().specKRu, placeholder: L().specKRu });
    const c = h('input', { type: 'text', value: s.v || '', maxlength: '120', 'aria-label': L().specV, placeholder: L().specV });
    for (const i of [a, b, c]) i.addEventListener('change', push);
    const r = h('div', { class: 'spec' }, a, b, c, h('button', { type: 'button', class: 'icon-btn', 'aria-label': L().del, svg: ICON.trash,
      onclick: () => { r.remove(); push(); } }));
    return r;
  };
  (it.specs || []).forEach(s => rows.append(mk(s)));
  const add = h('button', { type: 'button', class: 'btn-link', text: '+ ' + L().addRow, onclick: () => {
    if (rows.children.length >= 12) return; const r = mk({}); rows.append(r); r.querySelector('input').focus();
  } });
  box.append(rows, add);
  return box;
}

function tiersEditor(it) {
  const box = h('fieldset', { class: 'sub' }, h('legend', { text: L().tiers }));
  const unit = h('select', { id: 'unit-' + it.id }, ['day', 'hour', 'piece', 'm2'].map(u => {
    const o = h('option', { value: u, text: L().units[u] }); if (it.unit === u) o.selected = true; return o;
  }));
  unit.addEventListener('change', () => save('items', it.id, { unit: unit.value }));
  const err = h('p', { class: 'err', role: 'alert' });
  const rows = h('div', { class: 'grid-rows' });
  const collect = () => {
    const out = [];
    for (const r of rows.querySelectorAll('.tier')) {
      const [a, b] = r.querySelectorAll('input');
      const f = Math.floor(+a.value), p = parseEur(b.value);
      if (!(f >= 1) || p == null) return { err: L().badPrice };
      out.push({ from: f, price_cents: p });
    }
    out.sort((x, y) => x.from - y.from);
    if (!out.length || out[0].from !== 1) return { err: L().tierErr1 };
    if (new Set(out.map(x => x.from)).size !== out.length) return { err: L().tierErrDup };
    return { tiers: out };
  };
  const push = () => { const r = collect(); if (r.err) { err.textContent = r.err; return; } err.textContent = ''; save('items', it.id, { tiers: r.tiers }); };
  const mk = (t) => {
    const a = h('input', { type: 'number', min: '1', step: '1', inputmode: 'numeric', value: String(t.from), 'aria-label': L().tierFrom });
    const b = h('input', { type: 'text', inputmode: 'decimal', value: eur(t.price_cents), 'aria-label': L().tierPrice });
    a.addEventListener('change', push); b.addEventListener('change', push);
    const r = h('div', { class: 'tier' }, h('span', { class: 'tier-l', text: L().tierFrom }), a, h('span', { class: 'tier-l', text: L().tierPrice }), b,
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': L().del, svg: ICON.trash, onclick: () => {
        if (rows.children.length <= 1) return; r.remove(); push();
      } }));
    return r;
  };
  C.sortedTiers(it).forEach(t => rows.append(mk(t)));
  const add = h('button', { type: 'button', class: 'btn-link', text: '+ ' + L().addTier, onclick: () => {
    if (rows.children.length >= 10) return;
    const last = [...rows.querySelectorAll('.tier input[type=number]')].reduce((m, i) => Math.max(m, +i.value || 0), 0);
    const r = mk({ from: last + 1, price_cents: null }); rows.append(r); r.querySelectorAll('input')[1].focus();
  } });
  box.append(fld(L().unit, unit), h('p', { class: 'fld-h', text: L().tierHint }), rows, err, add);
  return box;
}

function photosEditor(it) {
  const box = h('fieldset', { class: 'sub' }, h('legend', { text: L().photos }));
  const photos = it.photos || [];
  const grid = h('ul', { class: 'photos' });
  photos.forEach((p, i) => {
    const src = C.photoURL(p, CFG);
    grid.append(h('li', { class: 'ph' }, h('img', { src, alt: L().photos + ' ' + (i + 1), loading: 'lazy' }),
      i === 0 ? h('span', { class: 'tag', text: L().main }) : h('button', { type: 'button', class: 'btn-link', text: L().makeMain, onclick: () => {
        const n = [p].concat(photos.filter(x => x !== p)); save('items', it.id, { photos: n }, () => render());
      } }),
      confirmBtn(L().del, () => {
        save('items', it.id, { photos: photos.filter(x => x !== p) }, () => { removeFiles([p]); render(); });
      }, 'btn-sm')));
  });
  box.append(grid);
  if (photos.length < MAXP) {
    const inp = h('input', { type: 'file', accept: 'image/*', multiple: true, class: 'sr', id: 'up-' + it.id });
    const lab = h('label', { class: 'btn btn-sec', for: inp.id, svg: ICON.plus }, h('span', { text: L().addPhoto }));
    inp.addEventListener('change', async () => {
      const files = [...inp.files].slice(0, MAXP - photos.length);
      if (inp.files.length > files.length) toast(L().tooMany, 3000);
      if (!files.length) return;
      lab.querySelector('span').textContent = L().uploading; inp.disabled = true;
      const added = [];
      for (const f of files) {
        try { added.push(await upload(await shrink(f))); } catch (e) { toast(L().uploadErr, 3500); }
      }
      if (added.length) {
        const row = await save('items', it.id, { photos: photos.concat(added).slice(0, MAXP) });
        if (!row) removeFiles(added);
      }
      render();
    });
    box.append(inp, lab);
  }
  return box;
}

/* ---------- вкладка «Дополнительно» ---------- */
function simpleRows(table, list, withPer, newName, addLabel) {
  const ul = h('ul', { class: 'rows' });
  for (const x of list) {
    const S = (field) => (v, i) => { if (field === 'name_lt' && !v) { showErr(i, L().required); return; } showErr(i, ''); save(table, x.id, { [field]: v || null }); };
    const price = text(eur(x.price_cents), (v, i) => { const c = parseEur(v || '0'); if (c == null) { showErr(i, L().badPrice); return; } showErr(i, ''); save(table, x.id, { price_cents: c }); }, { inputmode: 'decimal', class: 'short' });
    let per = null;
    if (withPer) {
      per = h('select', null, [['order', L().perOrder], ['unit', L().perUnit]].map(([v, t]) => { const o = h('option', { value: v, text: t }); if (x.per === v) o.selected = true; return o; }));
      per.addEventListener('change', () => save(table, x.id, { per: per.value }));
    }
    ul.append(h('li', { class: 'row' }, h('div', { class: 'xrow' },
      fld(L().nameLt, text(x.name_lt, S('name_lt'), { maxlength: '100' })),
      fld(L().nameRu, text(x.name_ru, S('name_ru'), { maxlength: '100' })),
      fld(L().price, price), per ? fld(L().extraPer, per) : null),
      confirmBtn(L().del, async () => {
        try { await removeRow(table, x.id); list.splice(list.indexOf(x), 1); render(); toast(L().saved); } catch (e) { failed(e); }
      }, 'btn-sm')));
  }
  const add = h('button', { type: 'button', class: 'btn btn-sec', svg: ICON.plus }, h('span', { text: addLabel }));
  add.addEventListener('click', async () => {
    add.disabled = true;
    try {
      const pos = list.reduce((m, x) => Math.max(m, x.position || 0), 0) + 1;
      const row = await insert(table, Object.assign({ business_id: B.id, name_lt: newName, price_cents: 0, position: pos }, withPer ? { per: 'order' } : {}));
      list.push(row); render(); toast(L().saved);
    } catch (e) { failed(e); }
  });
  return h('div', null, ul, add);
}
function extrasPanel() {
  return h('div', { class: 'stack' },
    h('section', null, h('h2', { text: L().extras }), simpleRows('extras', EXTRAS, true, L().newExtra, L().addExtra)),
    h('section', null, h('h2', { text: L().delivery }), h('p', { class: 'fld-h', text: L().pickupNote }),
      simpleRows('delivery_options', DELIV, false, L().newDelivery, L().addDelivery)));
}

/* ---------- вкладка «Настройки» ---------- */
function settingsPanel() {
  const RX = { phone_whatsapp: C.RX.wa, messenger_page: C.RX.ms, instagram: C.RX.ig, email: C.RX.mail, phone_display: C.RX.tel };
  const S = (field, max) => (v, i) => {
    if (field === 'name' && !v) { showErr(i, L().required); return; }
    if (field === 'instagram') v = v.replace(/^@/, '');
    if (field === 'phone_whatsapp') v = v.replace(/[\s+()-]/g, '');
    if (v && RX[field] && !RX[field].test(v)) { showErr(i, L().badFormat); return; }
    showErr(i, ''); i.value = v;
    save('businesses', B.id, { [field]: v || null }, field === 'name' ? () => { const b = document.querySelector('.top .brand'); if (b) b.textContent = v; } : null);
  };
  const hero = (k) => (v) => save('businesses', B.id, { hero: Object.assign({}, B.hero || {}, { [k]: v }) });
  const t = (field, max, attrs) => text(B[field], S(field), Object.assign({ maxlength: String(max) }, attrs || {}));
  const langSel = h('select', null, [['lt', 'Lietuvių'], ['ru', 'Русский']].map(([v, n]) => { const o = h('option', { value: v, text: n }); if (B.lang_default === v) o.selected = true; return o; }));
  langSel.addEventListener('change', () => save('businesses', B.id, { lang_default: langSel.value }));
  const rnd = h('input', { type: 'checkbox', checked: B.round_eur === true, id: 'round-eur' });
  rnd.addEventListener('change', () => save('businesses', B.id, { round_eur: rnd.checked }, () => { B.round_eur = rnd.checked; }));
  const hv = B.hero || {};
  return h('div', { class: 'stack' },
    h('section', null, h('h2', { text: L().sBiz }), fld(L().sName, t('name', 100)), fld(L().sLang, langSel),
      h('label', { class: 'check', for: rnd.id }, rnd, h('span', { text: L().sRound })), h('p', { class: 'fld-h', text: L().sRoundH })),
    h('section', null, h('h2', { text: L().sChannels }),
      fld(L().sWa, t('phone_whatsapp', 15, { inputmode: 'numeric' }), L().sWaH),
      fld(L().sMs, t('messenger_page', 80), L().sMsH),
      fld(L().sIg, t('instagram', 31), L().sIgH),
      fld(L().sEmail, t('email', 200, { type: 'email', inputmode: 'email' })),
      fld(L().sPhone, t('phone_display', 30, { type: 'tel' }), L().sPhoneH)),
    h('section', null, h('h2', { text: L().sAddr }),
      fld(L().sAddr, t('address', 300)), fld(L().sHours, t('hours', 200), L().sHoursH)),
    h('section', null, h('h2', { text: L().sSeller }), h('p', { class: 'fld-h', text: L().sSellerH }),
      fld(L().sSellerName, t('seller_name', 200)), fld(L().sSellerAddr, t('seller_address', 300))),
    h('section', null, h('h2', { text: L().sHero }),
      fld(L().sHeroLt, text(hv.lt, hero('lt'), { maxlength: '200' })), fld(L().sSubLt, text(hv.sub_lt, hero('sub_lt'), { maxlength: '200' })),
      fld(L().sHeroRu, text(hv.ru, hero('ru'), { maxlength: '200' })), fld(L().sSubRu, text(hv.sub_ru, hero('sub_ru'), { maxlength: '200' }))));
}

/* ---------- запуск ---------- */
document.documentElement.lang = lang;
if (!CFG) { root.textContent = 'config'; return; }
if (SESSION) start(); else renderLogin();
})();
