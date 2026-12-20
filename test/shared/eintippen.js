// Prüft „Antwort eintippen“: Lesen der Eingaben, Bewertung bei der pq-Formel und die Erkennung typischer Fehler.
// Die richtigen Lösungen werden hier unabhängig vom Prüfer aus der Gleichung bestimmt (Nullstellen von L − R).
const fs = require('fs'), path = require('path');
const I = require('../../src/shared/eintippen.js'), MT = require('../../src/themen/gleichungen/gen.js'), PQ = require('../../src/themen/gleichungen/eintippen.js');
const V = require('../../src/themen/gleichungen/verstehen.js');
const katex = require('../../docs/katex/katex.min.js');

module.exports = function () {
  let count = 0, bad = 0; const gesehen = {};
  const ok = (b, ...m) => { count++; if (!b) { bad++; if (bad < 20) console.log('FEHLER Eintippen', ...m); } };
  [['3', 3], ['-2,5', -2.5], ['−4', -4], ['3/2', 1.5], ['-3/4', -0.75], ['2+√3', 2 + Math.sqrt(3)], ['2 - wurzel(5)', 2 - Math.sqrt(5)], ['-1-2√3', -1 - 2 * Math.sqrt(3)],
    ['x=4', 4], ['x₁ = -7', -7], ['x2=5', 5], ['√(4+5)', 3], ['(4+2)/2', 3], ['+6', 6], ['0', 0], ['6:4', 1.5], ['2.5', 2.5]]
    .forEach(([t, v]) => { const e = I.lies(t); ok(e && Math.abs(e.v - v) < 1e-12, 'liest', t, e); });
  ['', ' ', 'abc', '3±1', '1 1/2', '3/0', '√-4', '2,', '3;4', '--3', '(3', '3)', '4x', '1,2,3', 'alert(1)'].forEach(t => ok(I.lies(t) === null, 'dürfte nicht lesbar sein', t, I.lies(t)));

  const komma = (v, n) => v.toFixed(n).replace('.', ',');
  const tex = s => s.split('\n').forEach(z => { const p = z.split('$'); ok(p.length % 2 === 1, 'ungerade $', z); p.forEach((x, i) => { if (i % 2) try { katex.renderToString(x, { throwOnError: true }); } catch (e) { ok(false, e.message, z); } }); ok(!/undefined|NaN|null/.test(z), z); });
  const hilfen = (d, wo) => { tex(d.text); tex(d.tipp); tex(d.erkl); };
  for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let s = 0; s < 1500; s++) {
    const t = MT.oneTask('P', d, tr, s), wo = t.tex;
    const f = x => t.kind === 'eq' ? MT.pval(t.L.poly, x) - MT.pval(t.R.poly, x) : MT.pval(t.poly, x);
    const c = f(0), a = (f(1) + f(-1)) / 2 - c, b = f(1) - a - c, D = b * b - 4 * a * c;
    const L = D < -1e-9 ? [] : D < 1e-9 ? [-b / 2 / a] : [(-b + Math.sqrt(D)) / 2 / a, (-b - Math.sqrt(D)) / 2 / a], n = L.length;
    const ganz = L.every(x => Math.abs(x - Math.round(x)) < 1e-9);
    const P = (k, e) => { const r = PQ.pruefe(t, tr, k, e); if (r.art) { gesehen[r.art] = (gesehen[r.art] || 0) + 1; hilfen(r, wo); } return r; };
    const m = -b / 2 / a, w2 = Math.round(m * m - c / a), genau = (x, i) => ganz ? String(Math.round(x)) : tr ? komma(x, 2) : `${m}${i ? '-' : '+'}√${w2}`;
    const E = L.map(genau);
    ok(P(n, E).ok, wo, 'richtige Lösung abgelehnt', E); ok(P(n, E.slice().reverse()).ok, wo, 'Reihenfolge');
    ok(P(null, []).art === 'start', wo, 'Start');
    /* falsche Anzahl und falsche Zahlen dürfen nie als richtig gelten */
    if (n !== 0) ok(P(0, []).art === 'anzahl', wo, 'keine Lösung');
    if (n === 0) { ok(P(1, ['3']).art === 'anzahl', wo); ok(!P(2, ['3', '5']).ok, wo); }
    if (n === 1) { ok(P(2, [E[0], E[0]]).ok, wo, 'doppelt'); ok(P(2, [E[0], '99']).art === 'anzahl', wo, 'eine zu viel'); }
    if (n === 2) {
      ok(P(1, [E[1]]).art === 'zweite', wo, 'nur eine'); ok(P(2, [E[0], E[0]]).art === 'zweite', wo, 'gleiche Zahl doppelt'); ok(P(2, ['99', E[1]]).art === 'zweite', wo, 'eine richtig');
      if (ganz) ok(P(2, [E[0] + '+0', E[1]]).hinweis, wo, 'nicht ausgerechnet');
      else ok(P(2, L.map(x => komma(x, tr ? 1 : 2))).hinweis || L.every(x => tr && Math.abs(x * 10 - Math.round(x * 10)) < 0.05), wo, 'Rundung');
    }
    for (let k = 0; k < 4; k++) { const u = [(s * 7 + k * 5) % 23 - 11, (s * 3 + k * 11) % 19 - 9], r = P(2, u.map(String));
      if (r.ok) ok(u.every(x => Math.abs(f(x)) < 1e-9) && new Set(u).size === n, wo, 'falsche Lösung akzeptiert', u); else count++; }
    /* typische Fehler nachrechnen: Vorzeichen von q, Vorzeichen von p, nicht geteilt */
    const p = b / a, q = c / a, feh = (mi, r) => r > 0 ? [mi + Math.sqrt(r), mi - Math.sqrt(r)] : null, voll = l => l && l.every(x => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9);
    const erw = (l, art) => { if (voll(l) && !l.some(x => L.some(y => Math.abs(x - y) < 0.06))) { const r = P(2, l.map(x => String(Math.round(x * 100) / 100))); ok(r.art === art || ['teilen', 'q', 'p'].includes(r.art), wo, art, r.art, l); if (Math.abs(a - 1) < 1e-9 && art === 'q') ok(r.art === 'q', wo, 'q nicht erkannt'); } };
    erw(feh(-p / 2, p * p / 4 + q), 'q'); erw(feh(p / 2, p * p / 4 - q), 'p'); if (Math.abs(a - 1) > 1e-9) erw(feh(-b / 2, b * b / 4 - c), 'teilen');
  }
  for (const a of ['start', 'q', 'p', 'teilen', 'wurzel', 'halb', 'quadrat', 'zweite', 'anzahl', 'sonst']) if (!['wurzel', 'halb', 'quadrat'].includes(a)) ok(gesehen[a], 'Fehlerart nie vorgekommen', a);
  /* Pauls Beispiel und die übrigen Fehlerarten gezielt */
  const x8 = { kind: 'z', poly: MT.P([[2, 1], [1, -6], [0, 8]]) }, art = (t, ...e) => PQ.pruefe(t, false, e.length, e).art;
  ok(PQ.pruefe(x8, false, 2, ['2', '4']).ok, 'x² − 6x + 8'); ok(art(x8, '-2', '-4') === 'p', 'Vorzeichen p'); ok(art(x8, '3+√17', '3-√17') === 'q', 'Vorzeichen q'); ok(art(x8, '5', '7') === 'halb', 'halb');
  const x5 = { kind: 'z', poly: MT.P([[2, 1], [1, -6], [0, 5]]) };
  ok(art(x5, '-1', '7') === 'wurzel', 'Wurzel'); ok(art(x8, '3+√28', '3-√28') === 'quadrat', 'Quadrat'); ok(/minus \$q\$/.test(PQ.pruefe(x8, false, 2, ['3+√17', '3-√17']).erkl), 'Erklärung q');
  for (const [t, e] of [[x5, ['-1', '7']], [x8, ['5', '7']], [x8, ['3+√28', '3-√28']]]) hilfen(PQ.pruefe(t, false, 2, e));
  /* Test: richtige Anzahl, keine Aufgabe doppelt, mehrere Arten; Bewertung von leer, richtig, fast richtig, falsch */
  for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (const n of [3, 5, 8]) for (let s = 0; s < 150; s++) {
    const L = PQ.testAufgaben(d, tr, n, s * 6571); ok(L.length === n && new Set(L.map(t => t.tex)).size === n, 'Test', d, tr, n, L.length);
    if (d) ok(new Set(L.map(PQ.art)).size === 3, 'Test zu einseitig', L.map(t => t.tex));
  }
  Object.values(PQ.UEBEN).forEach(tex); for (const a of Object.keys(gesehen)) if (a !== 'start') ok(PQ.UEBEN[a], 'ohne Übungshinweis', a);
  const pr = (t, n, e) => PQ.pruefe(t, false, n, e), st = (n, ...w) => I.werte(pr, x8, n === null ? undefined : { n, w }).stand;
  ok(st(null) === 'leer' && st(2, '', '') === 'leer' && st(2, ' ', '') === 'leer', 'Test leer'); ok(st(2, '4', '2') === 'ok', 'Test richtig'); ok(st(2, '3+1', '2') === 'fast', 'Test fast');
  ok(st(0, '4', '2') === 'falsch' && st(1, '4', '2') === 'falsch' && st(2, '4', '') === 'falsch' && st(2, '', '5') === 'falsch', 'Test falsch');
  /* Verstehen: zu jeder Zeile jedes Lösungswegs ein Satz, am Ende ist alles zu sehen */
  const saetze = new Set();
  for (const v of ['N', 'U', 'A', 'P', 'S', 'I']) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (const w of v === 'I' ? [0, 1] : [0]) for (let s = 0; s < 400; s++) {
    const t = MT.oneTask(v, d, tr, s, w), rows = MT.solveTask(t, tr).rows, S = V.schritte(t, rows);
    ok(S[S.length - 1].bis === rows.length && S.every((x, i) => x.satz && (!i || x.bis > S[i - 1].bis)), t.tex, 'Schritte'); S.forEach(x => saetze.add(x.satz));
    if (v === 'I') continue;
    /* Frage des Ablaufplans unabhängig bestimmen und mit der Rückmeldung vergleichen */
    const P = MT.polyOf(t), e = Object.keys(P).map(Number).sort((a, b) => a - b), soll = t.factors ? 0 : e.length === 2 && e[0] === 0 ? 1 : e[0] > 0 ? 2 : e[e.length - 1] === 2 ? 3 : 4;
    ok(V.PLAN[soll].v === v, t.tex, 'Frage', soll);
    V.PLAN.forEach((p, i) => { const r = V.antwort(t, p.v); tex(r.text); ok(r.ok === (i === soll), t.tex, p.v); if (r.ok) ok((r.text.match(/ Ja\./g) || []).length === 1 && (r.text.match(/ Nein\./g) || []).length === soll, t.tex, r.text); });
  }
  saetze.forEach(tex);
  return { name: 'Antwort eintippen, Testen und Verstehen', count, bad };
};
