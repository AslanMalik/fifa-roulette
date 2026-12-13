const test = require('node:test');
const assert = require('node:assert');
const { pickPair } = require('../pick.js');

const teams = [{ name: 'A', ovr: 86 }, { name: 'B', ovr: 82 }, { name: 'C', ovr: 79 }];

test('две разные команды с любой разницей OVR, все на обеих сторонах', () => {
  const sides = [new Set(), new Set()];
  for (let i = 0; i < 1000; i++) {
    const [a, b] = pickPair(teams);
    assert.notStrictEqual(a.name, b.name);
    sides[0].add(a.name); sides[1].add(b.name);
  }
  assert.deepStrictEqual(sides.map(s => s.size), [3, 3]);
});

test('меньше двух команд — пары нет', () => {
  assert.strictEqual(pickPair([teams[0]]), null);
  assert.strictEqual(pickPair([]), null);
});
