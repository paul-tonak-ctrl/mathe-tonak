// Prüft „Antwort eintippen“: Lesen der Eingaben, Bewertung bei der pq-Formel und die Erkennung typischer Fehler.
// Die richtigen Lösungen werden hier unabhängig vom Prüfer aus der Gleichung bestimmt (Nullstellen von L − R).
const fs = require('fs'), path = require('path');
const I = require('../../src/shared/eintippen.js'), MT = require('../../src/themen/gleichungen/gen.js'), PQ = require('../../src/themen/gleichungen/eintippen.js');
const VIER = require('../../src/themen/gleichungen/antworten.js'), V = require('../../src/themen/gleichungen/verstehen.js');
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
  Object.values(PQ.UEBEN).forEach(tex); for (const a of Object.keys(gesehen)) if (a !== 'start') ok(PQ.UEBEN[a], 'ohne Übungshinweis', a);
  /* Die vier anderen Verfahren: Lösungen unabhängig als Nullstellen von L − R suchen (zwischen den Extremstellen halbieren) */
  const null_ = c => {                                       // c[i] gehört zu x^i
    while (c.length > 1 && Math.abs(c[c.length - 1]) < 1e-12) c = c.slice(0, -1);
    if (c.length < 2) return []; if (c.length === 2) return [-c[0] / c[1]];
    const f = x => c.reduceRight((r, k) => r * x + k, 0), g = Math.max(...c.map(Math.abs)), R = 1 + g / Math.abs(c[c.length - 1]), E = null_(c.slice(1).map((k, i) => k * (i + 1))), st = [-R, ...E, R].sort((x, y) => x - y), N = [];
    for (const e of E) if (Math.abs(f(e)) < 1e-7 * g) N.push(e);
    for (let i = 0; i + 1 < st.length; i++) { let [l, r] = [st[i], st[i + 1]]; if (Math.abs(f(l)) < 1e-7 * g || Math.abs(f(r)) < 1e-7 * g || f(l) * f(r) > 0) continue; for (let k = 0; k < 200; k++) { const m = (l + r) / 2; if (f(l) * f(m) <= 0) r = m; else l = m; } N.push((l + r) / 2); }
    return N.sort((x, y) => x - y).filter((x, i, A) => !i || x - A[i - 1] > 1e-5);
  };
  const arr = p => { const r = Array(Math.max(...Object.keys(p).map(Number)) + 1).fill(0); for (const e in p) r[e] = p[e].v(); return r; };
  const kuerz = x => { for (let n = 1; n <= 60; n++) if (Math.abs(x * n - Math.round(x * n)) < 1e-6) return [Math.round(x * n), n]; return null; };
  const schreib = (x, tr) => { const b = kuerz(x); if (b) return b[1] === 1 ? String(b[0]) : b[0] + '/' + b[1]; if (tr) return komma(x, 2);
    for (let h = 0; h <= 60; h++) for (const u of h ? [h / 4, -h / 4] : [0]) { const b2 = kuerz((x - u) ** 2); if (b2) return `${u}${x > u ? '+' : '-'}√(${b2[0]}/${b2[1]})`; } return null; };
  const artS = {}, anzS = {};
  for (const v of ['N', 'U', 'A', 'S']) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let s = 0; s < 1200; s++) {
    const t = MT.oneTask(v, d, tr, s), wo = v + ' ' + t.tex;
    const L = t.factors ? t.factors.flatMap(p => null_(arr(p))).map(x => x || 0).filter((x, i, A) => A.findIndex(y => Math.abs(x - y) < 1e-6) === i) : null_(arr(MT.polyOf(t)));
    const n = L.length, E = L.map(x => schreib(x, tr));
    anzS[v + n] = 1; ok(n <= VIER.MAX[v], wo, 'mehr Lösungen als Felder', L); ok(E.every(Boolean), wo, 'nicht schreibbar', L);
    if (!E.every(Boolean)) continue;
    const P = (k, e) => { const r = VIER.pruefe(t, tr, k, e); if (r.art) { (artS[v] = artS[v] || {})[r.art] = 1; hilfen(r, wo); ok(VIER.ueben(v, r.art), 'ohne Übungshinweis', r.art); tex(VIER.ueben(v, r.art));
      for (const x of [r.tipp, r.erkl]) ok(!/\$x(_\d)? = [^$]*\$/.test(x.replace(/Setzt du \$x = [^$]*\$ ein/, '').replace('$x = 0$', '')) && !/= x\$/.test(x.replace('$0 = x$', '')), wo, 'Tipp verrät die Lösung', x); } return r; };
    ok(P(n, E).ok, wo, 'richtige Lösung abgelehnt', E); ok(P(n, E.slice().reverse()).ok, wo, 'Reihenfolge'); ok(!P(null, []).ok, wo, 'Start');
    if (n) { ok(!P(0, []).ok, wo, 'keine Lösung'); ok(P(n + 1, [...E, E[0]]).ok, wo, 'doppelt'); ok(!P(n, [...E.slice(1), '99']).ok, wo); if (kuerz(L[0])) ok(P(n, [E[0] + '+0', ...E.slice(1)]).hinweis, wo, 'nicht ausgerechnet'); }
    ok(!P(n + 1, [...E, '99']).ok, wo, 'eine zu viel');
    for (let i = 0; i < n && n > 1; i++) { const r = P(n - 1, E.filter((_, j) => j !== i)); ok(r.art && /stimm/.test(r.text), wo, 'eine fehlt', E[i], r); if (v === 'A' && L[i] === 0) ok(r.art === 'null', wo, 'x = 0 vergessen', r.art); }
    for (let k = 0; k < 4; k++) { const u = [...new Set([(s * 7 + k * 5) % 13 - 6, (s * 3 + k * 11) % 9 - 4])], r = P(u.length, u.map(String)); if (r.ok) ok(u.length === n && u.every(x => L.some(y => Math.abs(x - y) < 1e-5)), wo, 'falsche Lösung akzeptiert', u); else count++; }
    if (v === 'N' && n && L.every(x => Number.isInteger(x) && x) && t.factors.every(p => Object.keys(p).length === 2 && p[1])) { const u = L.map(x => -x); if (!u.some(x => L.includes(x))) ok(P(n, u.map(String)).art === 'vorz', wo, 'Vorzeichen', u); }
  }
  for (const [v, l] of [['N', ['vorz', 'teilen', 'sonst', 'fehlt']], ['U', ['vorz', 'teilen', 'wurzel', 'plusminus', 'sonst']], ['A', ['null', 'fehlt', 'sonst', 'plusminus']], ['S', ['plusminus', 'fehlt', 'zurueck', 'sonst']]]) for (const a of l) ok(artS[v][a], v, 'Fehlerart nie vorgekommen', a);
  /* gezielt */
  const u1 = { kind: 'z', verf: 'U', poly: MT.P([[2, 2], [0, -32]]) }, vier = (t, ...e) => VIER.pruefe(t, false, e.length, e);
  ok(vier(u1, '4', '-4').ok, '2x² − 32'); ok(vier(u1, '4').art === 'plusminus', 'nur plus'); ok(vier(u1, '16').art === 'wurzel', 'ohne Wurzel'); ok(vier(u1, '√32', '-√32').art === 'teilen', 'nicht geteilt');
  ok(vier(u1, '4', '-4', '4').ok, 'doppelt'); ok(/stimmen schon/.test(vier(u1, '4', '-4', '5').text), 'eine zu viel');
  const u0 = { kind: 'z', verf: 'U', poly: MT.P([[2, 1], [0, 4]]) }, s2 = { kind: 'z', verf: 'S', poly: MT.P([[4, 1], [2, -5], [0, -36]]) };      // x² = −4 und u = 9, u = −4
  ok(vier(u0).ok && vier(u0, '2', '-2').art === 'negativ' && vier(s2, '3', '-3').ok && vier(s2, '3', '-3', '2', '-2').art === 'negativ' && vier(s2, '9', '-4').art === 'zurueck', 'keine Lösung'); hilfen(vier(u0, '2', '-2')); hilfen(vier(s2, '3', '-3', '2', '-2'));
  const pqt = { kind: 'z', verf: 'P', poly: MT.P([[2, 1], [1, -6], [0, 8]]) };
  ok(vier(pqt, '2', '4').ok && vier(pqt, '2', '4', '2').ok && vier(pqt, '2', '4', '5').art === 'anzahl' && vier(pqt, '1', '2', '4', '5').art === 'anzahl', 'pq mit mehr Feldern'); hilfen(vier(pqt, '2', '4', '5'));
  /* Test: richtige Anzahl, keine Aufgabe doppelt, mehrere Bauarten, bei „Gemischt“ alle Verfahren */
  for (const v of ['mix', 'N', 'U', 'A', 'P', 'S']) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (const n of [1, 3, 5, 8]) for (let s = 0; s < 40; s++) {
    const L = VIER.testAufgaben(v, d, tr, n, s * 6571); ok(L.length === n && new Set(L.map(t => t.tex)).size === n, 'Test', v, d, tr, n, L.length);
    if (v === 'mix') ok(new Set(L.map(t => t.verf)).size === Math.min(n, 5), 'Gemischt', L.map(t => t.verf)); else { ok(L.every(t => t.verf === v), 'Verfahren', v); if (d && n > 2) ok(new Set(L.map(VIER.art)).size > 1, 'Test zu einseitig', v, d, L.map(t => t.tex)); }
  }
  const pr = (t, n, e) => PQ.pruefe(t, false, n, e), st = (n, ...w) => I.werte(pr, x8, n === null ? undefined : { n, w }).stand;
  ok(st(null) === 'leer' && st(2, '', '') === 'leer' && st(2, ' ', '') === 'leer', 'Test leer'); ok(st(2, '4', '2') === 'ok', 'Test richtig'); ok(st(2, '3+1', '2') === 'fast', 'Test fast');
  ok(st(0, '4', '2') === 'falsch' && st(1, '4', '2') === 'falsch' && st(2, '4', '') === 'falsch' && st(2, '', '5') === 'falsch', 'Test falsch');
  ok(I.lies('y=-3').v === -3 && I.lies('m = 1/2').v === .5 && I.lies('1 1/2') === null, 'y = … und gemischte Zahl');
  const halb = (n, ...w) => I.werte(pr, x8, { n, w }).halb; ok(halb(2, '4', '') && !halb(2, '4', '5') && !halb(2, '4', '2') && !halb(2, '', ''), 'Test halb ausgefüllt');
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
