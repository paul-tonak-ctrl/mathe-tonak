// „Heute üben“: Auswahl der drei Aufgaben und die Adresse, in der die Runde steht
const assert = require('node:assert/strict');
global.MTC = global.MTC || require('../../src/shared/core.js'); global.THEMEN = global.THEMEN || require('../../src/themen.js');
const H = require('../../src/shared/heute.js'), V = require('../../src/mein-bereich/verzeichnis.js').bauen({});
module.exports = () => {
  let count = 0; const eq = (a, b, s) => { count++; assert.deepEqual(a, b, s); };
  const J = 20000, e = (t, s, w, tag) => s.split(' ').map(typ => ({ t, typ, d: 1, w, tag })), n = P => P.map(x => x.typ).join(' '), W = (A, ohne) => H.waehle(A, J, ohne);
  for (let i = 0; i < 50; i++) {
    eq(W([]), []); eq(W([e(8, 'A B', 2)]), []);                                                        // „Hatten wir noch nicht“ kommt nie dran
    eq(n(W([e(8, 'A B C D', 0)])), 'D C B');                                                           // am längsten nicht geübt zuerst
    eq(n(W([[...e(8, 'A B C D', 0), ...e(8, 'K L', 1)]])), 'L D C');                                   // eine zum Wiederholen, zwei zum Üben
    eq(n(W([e(8, 'A', 0)])), 'A A A'); eq(n(W([e(8, 'A B', 0)])), 'B A B'); eq(n(W([[...e(8, 'A', 0), ...e(8, 'K', 1)]])), 'K A A');
    eq(n(W([e(8, 'K L M N', 1)])), 'N M L'); eq(n(W([e(8, 'K', 1)])), 'K');                            // was schon klappt, kommt nur einmal
    eq(new Set(W([e(8, 'A B C', 0), e(6, 'X Y Z', 0), e(4, 'Q', 0)]).map(x => x.t)).size, 3);             // mehrere Themen mischen sich
    eq(n(W([e(8, 'A', 0, J - 1), e(6, 'X', 0, J - 9), e(4, 'Q', 0, J - 4)])), 'X Q A');                 // der älteste Tag zuerst, über Themen hinweg
    // „Kann ich“ wartet sieben Tage, ein Tag in der Zukunft (Uhr verstellt) sperrt nichts
    for (const [vor, da] of [[0, 0], [6, 0], [7, 1], [30, 1], [-3, 1]]) { eq(n(W([[...e(8, 'A B', 0, J), ...e(8, 'K', 1, J - vor)]])), da ? 'K B A' : 'B A B'); eq(W([e(8, 'K', 1, J - vor)]).length, da); eq(H.naechste([e(8, 'K', 1, J - vor)], J), da ? null : J - vor + 7); }
    eq(H.naechste([e(8, 'K', 1, J), e(6, 'L', 1, J - 5), e(4, 'A', 0, J)], J), J + 2);
    const l = e(8, 'A B C', 0), P = W([l]); eq(n(W([e(8, 'A B C D E', 0)], P)), 'E D C');                // noch eine Runde: zuerst, was noch nicht dran war
    eq(H.lese('?' + H.adresse('../', P, '10').split('?')[1]), { P, e: '10' });
  }
  const P = e(8, 'E07 F09 A01', 0).map(({ w, tag, ...x }) => ({ ...x, z: 5 }));
  eq(H.adresse('../', P, '1'), '../9/quadratische-funktionen/?heute=8.E07.1.5-8.F09.1.5-8.A01.1.5&e=1'); eq(H.adresse('../', P, '101').split('?')[0], '../mein-bereich/');
  for (const s of ['', '?heute=', '?heute=8.E07.1', '?heute=8.E07.3.5', '?heute=8.E07.1.5&e=11', '?heute=8.E07.1.5&e=2', '?heute=8.E"7.1.5', '?heute=1.N.1.1-1.N.1.1-1.N.1.1-1.N.1.1']) eq(H.lese(s), null, s);
  for (const t of V.typen) { const x = { t: V.themen[t.t].id, typ: t.id, d: 1, z: 999999 }; eq(H.lese('?' + H.adresse('', [x], '').split('?')[1]).P, [x]); }      // jede Kennung passt in die Adresse
  /* Probeklassenarbeit: höchstens acht, alle Themen vertreten, bei wenigen Typen vier Aufgaben, Adresse hin und zurück */
  const PR = l => H.probe(l).map(x => x.typ).join(' ');
  for (let i = 0; i < 50; i++) {
    eq(H.probe([]), []); eq(PR(e(8, 'A', 0)), 'A A A A'); eq(PR(e(8, 'A B C', 0)).split(' ').length, 4); eq(PR(e(8, 'A B C D E', 0)), 'A B C D E');
    const X = H.probe([...e(8, 'A B C D E F G H I J', 0), ...e(6, 'K', 0), ...e(4, 'L M', 1)]); eq(X.length, 8); eq(new Set(X.map(x => x.typ)).size, 8); eq([...new Set(X.map(x => x.t))], [8, 6, 4]);
    for (const k of [0, 7, null]) eq(H.lese('?' + H.adresse('../', X, '', { k, bis: 29712345 }).split('?')[1]), { P: X, e: '', probe: { k, bis: k === null ? 0 : 29712345 } });
    eq(H.adresse('../', X, '10101010', { k: null, bis: 0 }).split('?')[0], '../klassenarbeit/');
  }
  for (const s of ['?probe=', '?probe=8.E07.1.5&k=1&bis=5', '?probe=8.E07.1.5&k=0', '?probe=8.E07.1.5&k=0&bis=x', '?probe=' + Array(9).fill('8.E07.1.5').join('-')]) eq(H.lese(s), null, s);

  /* Lernplan: einen Schüler durch die Tage schicken. Am Tag bleibt die Menge gleich, alles kommt vor dem letzten Tag dran */
  const K = require('../../src/shared/termin.js'), key = x => x.t + '.' + x.typ + '.' + x.d, r = (n, g = [], stoff = []) => ({ n, geuebt: g, stoff });
  eq(K.plan(e(8, 'A', 0), null, J), null); eq(K.plan(e(8, 'A', 0), r(0), J), null); eq(K.plan([], r(5), J), null); eq(K.plan(e(8, 'A', 2), r(5), J), null); eq(K.plan(e(8, 'A B', 0), r(5, [], ['8.B']), J).dran.map(x => x.typ), ['B']);
  for (const [zahl, N] of [[1, 1], [1, 6], [2, 3], [4, 6], [7, 3], [12, 4], [20, 6], [9, 2], [30, 14], [40, 3], [5, 1]]) for (const klappt of [() => 1, () => 0, i => i % 2]) {
    let L = e(8, Array.from({ length: zahl }, (_, i) => 'T' + i).join(' '), 0, J); const dran = new Set(); let z = 0;
    for (let n = N; n >= 1; n--) {
      const tag = J + N - n, g = [], p = K.plan(L, r(n, g), tag), soll = p.soll; let m = 0;
      eq(p.tage.length, n - 1); eq(soll <= K.MAX && soll === p.dran.length && soll >= Math.min(K.MIN, zahl), true); eq(n === 1 ? p.tage : p.tage[p.tage.length - 1]?.l || [], []);
      if (N === n && klappt(0) === 1 && N > 1) { const alle = [...p.dran, ...p.tage.flatMap(d => d.l)]; eq(new Set(alle).size, alle.length); eq(alle.length + p.rest >= zahl, true); }
      for (let q = p; q.dran.length; q = K.plan(L, r(n, g), tag)) { const x = q.dran[0]; eq([q.soll, q.fertig], [soll, m]); dran.add(x.typ); g.push(key(x)); L = [{ ...x, w: klappt(z++), tag }, ...L.filter(y => y !== x)]; if (++m > 9) throw new Error('Der Tag hört nicht auf'); }
      eq(m, soll);
      if (n === 2) eq(dran.size >= Math.min(zahl, K.MAX * (N - 1)), true, `${zahl} Typen, ${N} Tage: ${dran.size}`);      // vor dem letzten Tag war alles einmal dran
    }
  }
  return { name: 'Heute üben', count, bad: 0 };
};
