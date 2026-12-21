// Merkliste: Einträge setzen, wegnehmen, aus dem Test übernehmen, kaputte Daten überstehen
const assert = require('node:assert/strict');
const M = require('../../src/shared/merken.js');
module.exports = () => {
  let count = 0; const eq = (a, b) => { count++; assert.deepEqual(a, b); }, ja = () => true;
  let l = M.setze([], 'E07', 1, 0); eq(l, [['E07', 1, 0]]); eq(M.stand(l, 'E07', 1), 0); eq(M.stand(l, 'E07', 2), null);
  l = M.setze(l, 'E07', 2, 1); eq(l, [['E07', 2, 1], ['E07', 1, 0]]);
  eq(M.setze(l, 'E07', 1, 1), [['E07', 1, 1], ['E07', 2, 1]]); eq(M.setze(l, 'E07', 1, null), [['E07', 2, 1]]);
  eq(M.eintragen(l, [['B07', 1, 1], ['E07', 1, 1], ['B07', 1, 0]]), [['B07', 1, 0], ['E07', 1, 1], ['E07', 2, 1]]);
  eq(M.eintragen([], [['B07', 1, 0], ['B07', 1, 1]]), [['B07', 1, 0]]);
  eq(M.lese(JSON.stringify(l), ja), l);
  for (const s of [null, '', '{', '{}', '5', 'null', '[1,null,["E07"],["E07",3,1],["E07",1,2],[7,1,1]]']) eq(M.lese(s, ja), []);
  eq(M.lese('[["E07",1,0],["E07",1,1],["X99",1,1]]', t => t === 'E07'), [['E07', 1, 0]]);
  return { name: 'Merkliste', count, bad: 0 };
};
