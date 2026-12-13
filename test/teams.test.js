const test = require('node:test');
const assert = require('node:assert');
const TEAMS = require('../teams.js');

test('размеры корзин', () => {
  assert.strictEqual(TEAMS.clubs['5'].length, 8);
  assert.strictEqual(TEAMS.clubs['4.5'].length, 20);
  assert.strictEqual(TEAMS.nations['5'].length, 8);
  assert.strictEqual(TEAMS.nations['4.5'].length, 10);
  assert.strictEqual(TEAMS.clubs['4'].length, 34);
  assert.strictEqual(TEAMS.nations['4'].length, 14);
});

test('имена не повторяются, рейтинги заполнены', () => {
  const all = Object.values(TEAMS).flatMap(k => Object.values(k)).flat();
  assert.strictEqual(new Set(all.map(t => t.name)).size, all.length);
  for (const t of all) {
    assert.ok(t.league, t.name);
    for (const key of ['ovr', 'att', 'mid', 'def']) assert.ok(Number.isInteger(t[key]), `${t.name} ${key}`);
  }
});

test('у каждой команды есть эмблема в формате PNG', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const all = Object.values(TEAMS).flatMap(k => Object.values(k)).flat();
  assert.strictEqual(new Set(all.map(t => t.logo)).size, all.length);
  for (const t of all) {
    const file = path.join(__dirname, '..', 'logos', `${t.logo}.png`);
    assert.strictEqual(fs.readFileSync(file).subarray(1, 4).toString(), 'PNG', t.name);
  }
});

test("у каждой команды есть два цвета", () => {
  const COLORS = require("../colors.js");
  for (const t of Object.values(TEAMS).flatMap(k => Object.values(k)).flat()) {
    assert.match(String(COLORS[t.logo]), /^#[0-9a-f]{6},#[0-9a-f]{6}$/i, t.name);
  }
});

test('у каждой команды есть игрок с фото в формате PNG', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const FACES = require('../faces.js');
  for (const t of Object.values(TEAMS).flatMap(k => Object.values(k)).flat()) {
    const [id, name] = FACES[t.logo] || [];
    assert.ok(name, t.name);
    const file = path.join(__dirname, '..', 'players', `${id}.png`);
    assert.strictEqual(fs.readFileSync(file).subarray(1, 4).toString(), 'PNG', `${t.name}: ${name}`);
  }
});

test('фото с матча привязано к команде, чтобы форма совпадала; есть файл JPEG и автор', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const TEAMS = require('../teams.js');
  const SHOTS = require('../shots.js');
  const credits = require('../shots/credits.json');
  const logos = new Set(Object.values(TEAMS).flatMap(kind => Object.values(kind).flat()).map(t => String(t.logo)));
  const page = fs.readFileSync(path.join(__dirname, '..', 'credits.html'), 'utf8');
  assert.ok(Object.keys(SHOTS).length > 30);
  for (const [logo, focus] of Object.entries(SHOTS)) {
    assert.ok(logos.has(logo), logo);
    assert.ok(focus >= 0 && focus <= 100, logo);
    const bytes = fs.readFileSync(path.join(__dirname, '..', 'shots', logo + '.jpg'));
    assert.deepStrictEqual([bytes[0], bytes[1]], [0xff, 0xd8], logo);
    assert.ok(credits[logo].author && credits[logo].license, logo);
    assert.ok(page.includes(credits[logo].url.replace(/&/g, '&amp;')), logo);
  }
  const files = fs.readdirSync(path.join(__dirname, '..', 'shots')).filter(f => f.endsWith('.jpg'));
  assert.strictEqual(files.length, Object.keys(SHOTS).length);
});

test('у каждой команды есть фото с матча: афише нечем его заменить', () => {
  const SHOTS = require('../shots.js');
  const missing = Object.values(TEAMS).flatMap(k => Object.values(k).flat()).filter(t => SHOTS[t.logo] === undefined);
  assert.deepStrictEqual(missing.map(t => t.name), []);
});
