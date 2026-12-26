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
  return { name: 'Heute üben', count, bad: 0 };
};
