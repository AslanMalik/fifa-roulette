(function () {
  // Возвращает [моя команда, команда друга] или null, если пару собрать не из кого.
  function pickPair(teams, random = Math.random) {
    if (teams.length < 2) return null;
    const first = Math.floor(random() * teams.length);
    let second = Math.floor(random() * (teams.length - 1));
    if (second >= first) second++;
    return [teams[first], teams[second]];
  }

  if (typeof module !== 'undefined') module.exports = { pickPair };
  else globalThis.pickPair = pickPair;
})();
