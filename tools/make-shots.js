// Собирает shots.js и credits.html из shots/credits.json. Запуск: node tools/make-shots.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const credits = require('../shots/credits.json');
const FACES = require('../faces.js');
const teams = Object.values(require('../teams.js')).flatMap(kind => Object.values(kind).flat());
const names = Object.fromEntries(teams.map(t => [t.logo, `${FACES[t.logo][1]}, ${t.name}`]));

// Где по горизонтали стоит игрок на широком кадре, в процентах. По умолчанию середина.
const FOCUS = { 1325: 10, 111545: 89, 5: 48, 9: 59, 21: 36, 32: 59, 52: 31, 65: 71, 74: 57, 106: 27, 144: 90, 450: 43, 479: 55, 1322: 55, 1328: 46, 1330: 52, 1335: 46, 1337: 40, 1338: 55, 1343: 36, 1362: 52, 1377: 46, 1411: 46, 1799: 52, 1808: 31, 1943: 48, 110374: 60, 115841: 52 };

const ids = Object.keys(credits);
fs.writeFileSync(path.join(root, 'shots.js'), `// Фото с матчей: номер команды → положение игрока по горизонтали, %. Собрано tools/make-shots.js.
(function () {
  const SHOTS = {
${ids.map(id => `    ${id}: ${FOCUS[id] ?? 50},`).join('\n')}
  };
  if (typeof module !== 'undefined') module.exports = SHOTS;
  else globalThis.SHOTS = SHOTS;
})();
`);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const row = id => {
  const c = credits[id];
  if (c.web) return `  <li><b>${esc(names[id])}</b><br>Сайт: ${esc(c.author)}. <a href="${esc(c.url)}">Оригинал</a></li>`;
  const license = c.licenseUrl ? `<a href="${esc(c.licenseUrl)}">${esc(c.license)}</a>` : esc(c.license);
  return `  <li><b>${esc(names[id])}</b><br>Автор: ${esc(c.author)}. Лицензия: ${license}. <a href="${esc(c.url)}">Оригинал</a></li>`;
};
const list = web => ids.filter(id => !!credits[id].web === web).map(row).join('\n');
fs.writeFileSync(path.join(root, 'credits.html'), `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Авторы фото</title>
<style>
  body { max-width: 640px; margin: 0 auto; padding: 16px; background: #0d1330; color: #f5f6fb; font: 14px/1.5 -apple-system, "Segoe UI", Roboto, sans-serif; }
  a { color: #ffd02e; }
  li { margin-bottom: 10px; }
  ul { list-style: none; padding: 0; }
</style>
</head>
<body>
<p><a href="./">Назад к жеребьёвке</a></p>
<h1>Авторы фото</h1>
<h2>Свободные фото</h2>
<p>Взяты с Wikimedia Commons, уменьшены и обрезаны.</p>
<ul>
${list(false)}
</ul>
<h2>Фото с сайтов клубов и новостей</h2>
<p>Найдены через поиск Google. Права принадлежат их авторам и изданиям; эти фото только для личного пользования.</p>
<ul>
${list(true)}
</ul>
</body>
</html>
`);
console.log(ids.length, 'фото');
