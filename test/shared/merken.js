// Merkliste: Einträge setzen, wegnehmen, aus dem Test übernehmen, kaputte Daten überstehen
const assert = require('node:assert/strict');
const M = require('../../src/shared/merken.js');
module.exports = () => {
  let count = 0; const eq = (a, b) => { count++; assert.deepEqual(a, b); }, ja = () => true, T = M.heute();
  let l = M.setze([], 'E07', 1, 0); eq(l, [['E07', 1, 0, T]]); eq(M.stand(l, 'E07', 1), 0); eq(M.stand(l, 'E07', 2), null);
  l = M.setze(l, 'E07', 2, 1); eq(l, [['E07', 2, 1, T], ['E07', 1, 0, T]]);
  eq(M.setze(l, 'E07', 1, 1), [['E07', 1, 1, T], ['E07', 2, 1, T]]); eq(M.setze(l, 'E07', 1, null), [['E07', 2, 1, T]]); eq(M.setze([['E07', 1, 1, 5]], 'E07', 1, 1), [['E07', 1, 1, T]]);
  eq(M.eintragen(l, [['B07', 1, 1], ['E07', 1, 1], ['B07', 1, 0]]), [['B07', 1, 0, T], ['E07', 1, 1, T], ['E07', 2, 1, T]]);
  eq(M.eintragen([], [['B07', 1, 0], ['B07', 1, 1]]), [['B07', 1, 0, T]]);
  const n = M.setze(l, 'G04', 1, 2); eq(M.stand(n, 'G04', 1), 2); eq(M.lese(JSON.stringify(n), ja), n);
  eq(M.eintragen(n, [['G04', 1, 0]]), n); eq(M.stand(M.eintragen(n, [['G04', 1, 1]]), 'G04', 1), 1);      // „Hatten wir noch nicht“ bleibt bei falscher Antwort
  eq(M.lese(JSON.stringify(l), ja), l);
  for (const s of [null, '', '{', '{}', '5', 'null', '[1,null,["E07"],["E07",3,1],["E07",1,3],[7,1,1]]']) eq(M.lese(s, ja), []);
  eq(M.lese('[["E07",1,0],["E07",1,1],["X99",1,1]]', t => t === 'E07'), [['E07', 1, 0]]);
  eq(M.lese('[["E07",1,0],["E08",1,1,20000],["E09",1,1,"x"]]', ja), [['E07', 1, 0], ['E08', 1, 1, 20000], ['E09', 1, 1]]);      // alte Einträge ohne Tag gelten weiter
  eq(M.heute(new Date(2027, 2, 28, 23, 59)) - M.heute(new Date(2027, 2, 27, 0, 1)), 1); eq(M.heute(new Date(1970, 0, 8, 12)), 7);      // auch bei der Zeitumstellung
  return { name: 'Merkliste', count, bad: 0 };
};
