#!/usr/bin/env node
// Создаёт страницу витрины для компании: node tools/new-page.mjs <slug>
// Копирует pavyzdys/index.html в папку <slug>/ и меняет имя компании.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const slug = (process.argv[2] || '').toLowerCase();
const reserved = ['app', 'fonts', 'demo', 'demos', 'tools', 'supabase', 'kabinetas', 'pavyzdys', 'reference', 'node_modules'];
if (!/^[a-z0-9-]{2,40}$/.test(slug) || reserved.includes(slug)) {
  console.error('Ошибка: укажите slug компании (a-z, 0-9, «-», 2–40 символов), как в базе. Пример: node tools/new-page.mjs kopu-nuoma');
  process.exit(1);
}
const dir = path.join(ROOT, slug);
if (fs.existsSync(dir)) { console.error('Ошибка: папка ' + slug + '/ уже существует.'); process.exit(1); }
let html = fs.readFileSync(path.join(ROOT, 'pavyzdys', 'index.html'), 'utf8');
html = html.replace('data-business="pavyzdys"', `data-business="${slug}"`)
  .replace(/<title>[^<]*<\/title>/, '<title>Užklausa</title>')
  .replace(/<meta name="description"[^>]*>\n?/, '')
  .replace(/<meta name="robots"[^>]*>\n?/, '');   // у тестовой компании noindex, у настоящей — нет
fs.mkdirSync(dir);
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log('Готово: ' + slug + '/index.html');
console.log('После публикации: https://che-za.github.io/dengo-uzklausa/' + slug + '/');
