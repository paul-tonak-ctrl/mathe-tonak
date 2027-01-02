// Test zum Eintippen (shared/antworten.js) in allen Themen, die antworten.js in dieser Form haben: Vollständigkeit, richtige und falsche Antworten, Werte stehen im Rechenweg
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '../../src');
const A = require('../../src/shared/antworten.js'), I = require('../../src/shared/eintippen.js'), THEMEN = require('../../src/themen.js');
/* so schreibt es ein Schüler: Bruch, wenn die Dezimalzahl nicht abbricht */
const schreib = v => { if (v === Infinity) return '∞'; if (v === -Infinity) return '-∞'; if (Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-6) return String(Math.round(v * 1e4) / 1e4).replace('.', ','); for (let n = 2; n < 200; n++) if (Math.abs(v * n - Math.round(v * n)) < 1e-7) return Math.round(v * n) + '/' + n; return String(v); };
const termText = k => k.map((c, e) => [c, e]).reverse().filter(([c]) => c).map(([c, e]) => (c < 0 ? '-' : '+') + schreib(Math.abs(c)) + ['', '*x', '*x^2'][e]).join('').replace(/^\+/, '') || '0';
const ein = f => f.text !== undefined ? f.text : f.art === 'wahl' ? f.soll : f.art === 'term' ? termText(f.soll) : schreib(f.soll);
const daneben = f => f.text !== undefined ? f.art === 'term' ? f.text.replace(/ *\+ *C$/, '') + '+x' : f.text + '+1' : f.art === 'wahl' ? f.opt.find(o => o !== f.soll) : f.art === 'term' ? termText([(f.soll[0] || 0) + 1, ...f.soll.slice(1)]) : Number.isFinite(f.soll) ? schreib(f.soll + 1) : '0';
/* alle Zahlen, die in der Lösung gedruckt stehen, ohne Vorzeichen */
const gedruckt = t => { const s = t.sol.join('\n').replace(/\{,\}/g, '.'), Z = [...s.matchAll(/\d+(?:\.\d+)?/g)].map(m => +m[0]); for (const m of s.matchAll(/\\[td]?frac\{(\d+)\}\{(\d+)\}/g)) Z.push(m[1] / m[2]); return Z; };
const steht = (Z, v) => Z.some(z => Math.abs(z - Math.abs(v)) < (Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? 1e-9 : 0.0051));
module.exports = () => {
  let count = 0, bad = 0; const ok = (b, s) => { count++; if (!b && bad++ < 30) console.log('FEHLER Antworten:', s); };
  for (const t of THEMEN.alle().filter(t => t.fertig && !fs.existsSync(path.join(src, 'themen', t.vorlage || t.slug, 'app.html')))) {      // Themen mit der gemeinsamen Seite
    const M = require('../../src/themen/' + t.slug + '/gen.js'), TYP = require('../../src/themen/' + t.slug + '/antworten.js'), S = A.neu(M, TYP);
    M.types.filter(x => x.kern && !x.aus).forEach(x => ok(TYP[x.id], `${t.titel}: ${x.id} fehlt in antworten.js (felder, liste oder papier)`));
    for (const id in TYP) {
      ok(M.byId[id], `${t.titel}: ${id} gibt es nicht`); if (!S.kann(id)) { ok(TYP[id].papier.length > 5, id + ': Grund für papier'); continue; }
      let z = 7; const rnd = () => { z = z * 48271 % 2147483647; return z; };
      for (let d = M.byId[id].nurExperte ? 2 : 0; d < 3; d++) for (let r = 0; r < 60; r++) {
        const x = S.eine(id, d, rnd), a = S.aufgabe(x, d), wo = `${t.titel} ${id} Stufe ${d}: ${a.q}`; if (TYP[id].geht) ok(TYP[id].geht(x), wo + ' passt nicht');
        const n = a.da ? a.da.length : 0, soll = a.da ? a.da.flat() : a.felder, W = soll.map(ein), je = a.da ? a.felder.filter(f => f.ab === 1).length : 0, P = (w, k = n) => S.pruefe(a, k, w);
        ok(!a.da || n < a.anz.namen.length, wo + ': so viele Einträge lassen sich nicht wählen'); ok(I.werte(S.pruefe, a, null).stand === 'leer', wo + ': leer');
        ok(!/undefined|NaN/.test(a.q + JSON.stringify(a.felder)), wo + ': Text'); if (a.da) ok(a.felder.every(f => !('soll' in f)), wo + ': Lösung verraten');
        ok(soll.every(f => f.art === 'wahl' ? f.opt.includes(f.soll) : f.art === 'term' || !Number.isNaN(f.soll)), wo + ': richtiger Wert ' + JSON.stringify(soll));
        ok(soll.every((f, i) => I.lesbar({ felder: soll }, i, W[i])), wo + ': nicht lesbar ' + W); ok(P(W).ok, wo + ': richtig zählt nicht ' + W + ' ' + JSON.stringify(P(W)));
        if (je && n > 1) { const G = []; for (let i = 0; i < W.length; i += je) G.unshift(...W.slice(i, i + je)); ok(P(G).ok, wo + ': andere Reihenfolge'); }
        if (a.da) ok(!P(n ? W.slice(je) : soll, n ? n - 1 : 0).ok === n > 0, wo + ': falsche Anzahl');
        soll.forEach((f, i) => { const w = W.slice(); w[i] = daneben(f); const e = P(w); ok(!e.ok && !e.hinweis && e.erkl, `${wo}: ${w} dürfte nicht zählen`); });
        const Z = gedruckt(x); soll.forEach(f => { if (f.art === 'zahl' && f.text === undefined && Number.isFinite(f.soll)) ok(steht(Z, f.soll), `${wo}: ${f.name} = ${f.soll} steht nicht im Rechenweg`); if (f.text !== undefined) (f.text.replace(/(\d),(\d)/g, '$1.$2').match(/\d+(?:\.\d+)?/g) || []).forEach(z => ok(steht(Z, +z), `${wo}: ${f.text} steht nicht im Rechenweg`)); else if (f.art === 'term') f.soll.forEach(c => ok(Math.abs(c) === 1 || !c || steht(Z, c), `${wo}: ${c} steht nicht im Rechenweg`)); });
      }
    }
    for (const d of [0, 1, 2]) for (const n of [3, 5, 8]) { const T = S.test(0, d, n, Math.random); ok(T.length === n && new Set(T.map(a => a.q)).size === n, `${t.titel}: Test mit ${n} Aufgaben`); }
  }
  /* Ergebnisse ohne Taschenrechner genau angeben */
  { const M = { byId: { X: { trap: '-' } }, types: [], mitTr: null }, a = { t: { typ: 'X' }, d: 0, felder: [A.zahl('x', 1 / 3)] }, S = A.neu(M, {}), T = A.neu({ ...M, mitTr: () => true }, {}); ok(S.pruefe(a, 0, ['1/3']).ok && S.pruefe(a, 0, ['0,33']).hinweis && !S.pruefe(a, 0, ['0,3']).ok && T.pruefe(a, 0, ['0,33']).ok && S.pruefe({ ...a, felder: [A.zahl('x', 6)] }, 0, ['2*3']).hinweis, 'Runden und Ausrechnen'); }
  /* Funktionsterme und Zahlen mit e, π, ln und √ */
  {
    const M = { byId: { X: { trap: '-' } }, types: [] }, S = A.neu(M, {}), P = (f, x) => { const e = S.pruefe({ t: { typ: 'X' }, d: 0, felder: [f] }, 0, [x]); return e.ok ? 'ja' : e.hinweis ? 'fast' : 'nein'; };
    const f = A.funktion('F(x) = ', x => x ** 4 / 4 - 2 * x, 'x^4/4-2x', 'F', 'stamm'), e = A.funktion('', x => Math.exp(2 * x) / 2 + 3 / x, 'e^(2x)/2+3/x'), alle = A.funktion('', x => x ** 3, 'x^3+C', 'F', 'alle');
    for (const x of ['x^4/4-2x', '1/4x^4 - 2x + 7', 'F(x)=0,25·x⁴−2x', '-2x+x^4:4+C', 'x*x*x*x/4-2x']) ok(P(f, x) === 'ja', 'Stammfunktion ' + x);
    for (const x of ['x^4/4', 'x^4-2x', 'x^3/3-2x', '4x^4-2x', '-x^4/4-2x']) ok(P(f, x) === 'nein', 'keine Stammfunktion ' + x);
    for (const x of ['1/2 e^(2x)+3/x', '0,5e^(2x)+3x^-1', '3x⁻¹+e^(2*x)/2', '3*x^(-1)+e^(2x)/2']) ok(P(e, x) === 'ja', 'Term ' + x);
    ok(P(e, 'e^(2x)/2+3/x+1') === 'nein' && P(alle, 'x^3') === 'fast' && P(alle, 'x^3+C') === 'ja' && P(alle, 'x^2+C') === 'nein', 'Konstante');
    for (const x of ['', '(x+1', 'x^', 'abc', 'e^2x', 'x^2^2', 'alert(1)', 'sin x', 'x+', '2x)', 'x^3+C+1', 'x²³x']) ok(!I.liesFunktion(x), 'dürfte nicht lesbar sein: ' + x);
    for (const [x, v] of [['√x', 2], ['2/3*x*√(x)', 16 / 3], ['x^(3/2)', 8], ['x^1/2', 2], ['sin(3x)/3', Math.sin(12) / 3], ['-x²', -16], ['1/2x', 2], ['(4-x)e^x', 0]]) ok(Math.abs(I.liesFunktion(x).f(4) - v) < 1e-9, x);
    const z = A.exakt('', Math.E ** 2 - 1, '', '', 'e^2-1'), p = A.exakt('', 9 * Math.PI / 2, '', '', '9π/2');
    ok(P(z, 'e^2-1') === 'ja' && P(z, 'e²-1') === 'ja' && P(z, '6,39') === 'fast' && P(z, 'e^2') === 'nein' && P(p, '4,5π') === 'ja' && P(p, '9/2*pi') === 'ja' && P(p, '9/2') === 'nein' && P(A.exakt('', Math.log(3), '', '', 'ln(3)'), 'x=ln(3)') === 'ja' && P(A.exakt('', 4, '', '', '4'), 'x') === 'nein', 'genaue Zahlen');
  }
  /* Mengen und Prozent */
  {
    const M = { byId: { X: { trap: '-' } }, types: [] }, S = A.neu(M, {}), P = (f, x) => !!S.pruefe({ t: { typ: 'X' }, d: 0, felder: [f] }, 0, [x]).ok, m = A.menge('', '{1;2;3}'), p = A.menge('', '{(1|2);(2|1)}'), l = A.menge('', '{}'), c = A.chance('', 0.3);
    for (const [f, x] of [[m, '{3; 1; 2}'], [m, '1,2,3'], [m, 'A={1;2;2;3}'], [p, '{(2|1);(1|2)}'], [p, '(1,2),(2,1)'], [p, '{(1;2);(2;1)}'], [l, '{ }'], [l, '∅'], [A.menge('', '{KZ;Z}'), 'kz; z'], [c, '30 %'], [c, '0,3'], [c, '3/10']]) ok(P(f, x), 'Menge oder Prozent: ' + x);
    for (const [f, x] of [[m, '{1;2}'], [m, '{1;2;3;4}'], [m, '{}'], [p, '{(1|2)}'], [p, '{(1|2);(2|2)}'], [l, '{0}'], [l, ''], [c, '30'], [c, '0,3 %'], [m, '{1;;2}']]) ok(!P(f, x), 'dürfte nicht zählen: ' + x);
    const e = A.etwa('', 0.04127), g = A.etwa('', 336.58, '', '', 3), K = (f, x) => !!S.pruefe({ t: { typ: 'X' }, d: 0, felder: [f] }, 0, [x]).hinweis;
    for (const [f, x] of [[e, '0,0413'], [e, '0,041'], [e, '4,13 %'], [e, '4,1%'], [e, '0,04127'], [g, '336,58'], [g, '336,584']]) ok(P(f, x), 'gerundet: ' + x);
    for (const [f, x] of [[e, '0,0433'], [e, '0,05'], [e, '0,040'], [e, '4,13'], [g, '336,4'], [g, '337']]) ok(!P(f, x), 'dürfte gerundet nicht zählen: ' + x);
    ok(K(e, '0,04') && K(e, '4%') && !K(e, '0,05') && !K(e, '0') && K(g, '336,6') && !K(g, '336,7'), 'zu stark gerundet');
  }
  return { name: 'Test zum Eintippen (gemeinsame Seite)', count, bad };
};
