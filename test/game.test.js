const test = require('node:test');
const assert = require('node:assert');
const TEAMS = require('../teams.js');
const Game = require('../game.js');

const start = (kind, stars) => ({ ...Game.load(null), kind, stars });

test('каждая команда корзины выпадает ровно один раз', () => {
  for (const kind of ['clubs', 'nations', 'all']) {
    for (const stars of ['5', '4.5']) {
      let state = start(kind, stars);
      const size = Game.teams(TEAMS, kind, stars).length;
      const seen = [];
      let next;
      while ((next = Game.spin(state, TEAMS))) {
        state = next;
        seen.push(...state.current[`${kind}|${stars}`].names);
      }
      assert.strictEqual(seen.length, size, `${kind} ${stars}`);
      assert.strictEqual(new Set(seen).size, size);
      assert.strictEqual(Game.left(state, TEAMS), 0);
    }
  }
});

test('режим «вместе» объединяет клубы и сборные', () => {
  assert.strictEqual(Game.teams(TEAMS, 'all', '5').length, 16);
  assert.strictEqual(Game.teams(TEAMS, 'all', '4.5').length, 30);
});

test('у каждой корзины свой список выпавших', () => {
  const state = Game.spin(start('clubs', '5'), TEAMS);
  assert.strictEqual(Game.left(state, TEAMS), 6);
  assert.strictEqual(Game.left({ ...state, kind: 'all' }, TEAMS), 16);
});

test('победа считается один раз за матч и отменяется', () => {
  let state = Game.spin(start('clubs', '5'), TEAMS);
  state = Game.mark(state, 0);
  state = Game.mark(state, 1);
  assert.deepStrictEqual(state.score, [1, 0]);
  state = Game.undo(state);
  assert.deepStrictEqual(state.score, [0, 0]);
  assert.deepStrictEqual(Game.mark(state, 1).score, [0, 1]);
});

test('без выпавшей пары счёт не меняется', () => {
  assert.deepStrictEqual(Game.mark(start('clubs', '5'), 0).score, [0, 0]);
});

test('сброс команд и сброс счёта независимы', () => {
  const played = Game.mark(Game.spin(start('clubs', '5'), TEAMS), 0);
  const teamsReset = Game.resetTeams(played);
  assert.strictEqual(Game.left(teamsReset, TEAMS), 8);
  assert.deepStrictEqual(teamsReset.score, [1, 0]);
  const scoreReset = Game.resetScore(played);
  assert.deepStrictEqual(scoreReset.score, [0, 0]);
  assert.strictEqual(Game.left(scoreReset, TEAMS), 6);
});

test('сохранённое состояние восстанавливается, мусор даёт пустое', () => {
  const played = Game.mark(Game.spin(start('nations', '4.5'), TEAMS), 1);
  assert.deepStrictEqual(Game.load(JSON.stringify(played)), played);
  const empty = Game.load(null);
  assert.deepStrictEqual([empty.kind, empty.stars, empty.score], ['clubs', '5', [0, 0]]);
  for (const raw of ['{oops', '"x"', '{"kind":"zzz","score":[1,"a"],"drawn":5,"current":{"clubs|5":{"names":1}}}']) {
    assert.deepStrictEqual(Game.load(raw), empty, raw);
  }
});

test("корзина 4★ выбирается и запоминается", () => {
  const state = Game.spin(start("clubs", "4"), TEAMS);
  assert.strictEqual(Game.left(state, TEAMS), 32);
  assert.strictEqual(Game.load(JSON.stringify(state)).stars, "4");
});
