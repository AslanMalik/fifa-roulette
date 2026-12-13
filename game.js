// Правила игры без интерфейса. Функции не меняют состояние, а возвращают новое.
(function () {
  const pickPair = typeof module !== 'undefined' ? require('./pick.js').pickPair : globalThis.pickPair;

  const KINDS = ['clubs', 'nations', 'all'];
  const STARS = ['5', '4.5', '4'];

  const empty = () => ({ kind: 'clubs', stars: '5', drawn: {}, current: {}, score: [0, 0] });
  const key = state => `${state.kind}|${state.stars}`;

  const isNames = v => Array.isArray(v) && v.every(n => typeof n === 'string');
  const isScore = v => Array.isArray(v) && v.length === 2 && v.every(n => Number.isInteger(n) && n >= 0);
  const isMatch = v => !!v && isNames(v.names) && v.names.length === 2 && [null, 0, 1].includes(v.winner);
  const keep = (object, ok) => Object.fromEntries(Object.entries(Object(object)).filter(([, v]) => ok(v)));

  function load(raw) {
    let saved = null;
    try { saved = JSON.parse(raw); } catch { /* мусор: начинаем с чистого состояния */ }
    const state = empty();
    if (!saved || typeof saved !== 'object') return state;
    if (KINDS.includes(saved.kind)) state.kind = saved.kind;
    if (STARS.includes(saved.stars)) state.stars = saved.stars;
    if (isScore(saved.score)) state.score = saved.score;
    state.drawn = keep(saved.drawn, isNames);
    state.current = keep(saved.current, isMatch);
    return state;
  }

  const teams = (all, kind, stars) =>
    kind === 'all' ? [...all.clubs[stars], ...all.nations[stars]] : all[kind][stars];

  function available(state, all) {
    const drawn = state.drawn[key(state)] || [];
    return teams(all, state.kind, state.stars).filter(t => !drawn.includes(t.name));
  }

  const left = (state, all) => available(state, all).length;

  function spin(state, all, random) {
    const pair = pickPair(available(state, all), random);
    if (!pair) return null;
    const names = pair.map(t => t.name);
    const k = key(state);
    return {
      ...state,
      drawn: { ...state.drawn, [k]: [...(state.drawn[k] || []), ...names] },
      current: { ...state.current, [k]: { names, winner: null } },
    };
  }

  function setWinner(state, winner, delta) {
    const k = key(state);
    const score = state.score.slice();
    const side = winner === null ? state.current[k].winner : winner;
    score[side] = Math.max(0, score[side] + delta);
    return { ...state, score, current: { ...state.current, [k]: { ...state.current[k], winner } } };
  }

  function mark(state, winner) {
    const match = state.current[key(state)];
    return match && match.winner === null ? setWinner(state, winner, 1) : state;
  }

  function undo(state) {
    const match = state.current[key(state)];
    return match && match.winner !== null ? setWinner(state, null, -1) : state;
  }

  const resetTeams = state => ({ ...state, drawn: {}, current: {} });

  // Отметки победителя снимаются, чтобы «Отменить» не уводило новый счёт.
  const resetScore = state => ({
    ...state,
    score: [0, 0],
    current: Object.fromEntries(Object.entries(state.current).map(([k, m]) => [k, { ...m, winner: null }])),
  });

  const Game = { load, teams, left, spin, mark, undo, resetTeams, resetScore };
  if (typeof module !== 'undefined') module.exports = Game;
  else globalThis.Game = Game;
})();
