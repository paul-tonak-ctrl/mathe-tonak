// Prüft Quadratische Funktionen am Bildschirm: Antworten, Tipps, Testzusammenstellung und die Beispiele im Bereich Verstehen.
// Die richtigen Antworten werden hier neu berechnet: aus dem gedruckten Aufgabentext, beim Ablesen aus der gezeichneten Parabel.
const I = require('../../src/shared/eintippen.js'), Q = require('../../src/themen/quadratische-funktionen/antworten.js'), V = require('../../src/themen/quadratische-funktionen/verstehen.js');
const katex = require('../../docs/katex/katex.min.js');
module.exports = function () {
  let count = 0, bad = 0; const arten = new Set();
  const ok = (b, ...m) => { count++; if (!b) { bad++; if (bad < 25) console.log('FEHLER Quadratisch am Bildschirm', ...m); } };
  const gut = new Set, tex = s => s.split('\n').forEach(z => { if (gut.has(z)) return; gut.add(z); const p = z.split('$'); ok(p.length % 2 === 1, 'ungerade $', z); p.forEach((x, i) => { if (i % 2) try { katex.renderToString(x, { throwOnError: true }); } catch (e) { ok(false, e.message, z); } }); ok(!/undefined|NaN/.test(z), z); });
  /* Terme lesen */
  [['-2(x+3)^2-1', [-2, -12, -19]], ['1/2x²+4x', [0.5, 4, 0]], ['0,5(x-2)^2', [0.5, -2, 2]], ['f(x) = x^2', [1, 0, 0]], ['(x-1)(x+3)', [1, 2, -3]], ['-x^2-5', [-1, 0, -5]], ['y=3x²', [3, 0, 0]], ['-1/4·(x+2)²+3', [-0.25, -1, 2]]]
    .forEach(([s, k]) => { const r = I.liesTerm(s); ok(r && r.k.every((v, i) => Math.abs(v - k[i]) < 1e-9), 'Term', s, r); });
  ['', 'x^3', '(x+1', '2x^22', 'abc', 'x^', 'alert(1)', '1/x', 'x^2^2'].forEach(s => ok(I.liesTerm(s) === null, 'dürfte kein Term sein', s, I.liesTerm(s)));
  ok(I.liesTerm('1/2x^2+4x-1').fertig && !I.liesTerm('x^2+x+x').fertig && !I.liesTerm('2(x+1)').fertig, 'zusammengefasst');

  const zahl = s => { s = s.replace(/\{,\}/g, '.'); const b = /^(-?)\\frac\{(-?[\d.]+)\}\{([\d.]+)\}$/.exec(s); return b ? (b[1] ? -1 : 1) * b[2] / b[3] : parseFloat(s); };
  const glied = s => I.liesTerm(s.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/\{,\}/g, ',').replace(/\\cdot/g, '*').replace(/\\left|\\right/g, ''));
  const funktionen = q => [...q.matchAll(/\$([fgh])\([xt]\)=([^$]*[xt][^$]*|-?[\d{},]+)\$/g)].filter(m => m[1] === 'g' || /[xt]/.test(m[2])).map(m => { if (!/[xt]/.test(m[2])) return [0, 0, zahl(m[2])]; const r = glied(m[2]); if (r) return r.k; const g = /^(-?[\d{},]*)x([+-][\d{},]+)?$/.exec(m[2]); return g && [0, g[1] === '' ? 1 : g[1] === '-' ? -1 : zahl(g[1]), g[2] ? zahl(g[2]) : 0]; });
  const punkte = q => [...q.matchAll(/([PQS])\(([^|)]+)\|([^)]+)\)/g)].map(m => [zahl(m[2]), zahl(m[3])]);
  const f = (k, x) => (k[0] * x + k[1]) * x + k[2], S = k => [-k[1] / 2 / k[0], f(k, -k[1] / 2 / k[0])], aus = (a, d, e) => [a, -2 * a * d, a * d * d + e];
  const nullst = (k, y = 0) => { const D = k[1] ** 2 - 4 * k[0] * (k[2] - y); return D < -1e-9 ? [] : D < 1e-9 ? [-k[1] / 2 / k[0]] : [(-k[1] + Math.sqrt(D)) / 2 / k[0], (-k[1] - Math.sqrt(D)) / 2 / k[0]]; };
  const lage = (x, p, m) => [Math.abs(x), x > 0 ? p : m], drauf = (k, [x, y]) => Math.abs(f(k, x) - y) < 1e-9, darauf = b => b ? 'liegt darauf' : 'liegt nicht darauf';
  /* erwartet(t, k): feste Felder und, wenn vorhanden, die Menge. k: Koeffizienten aus dem Text oder aus der gezeichneten Parabel */
  const E = {
    C01: (t, k) => [[...S(k), f(k, 0)], nullst(k).map(x => [x])], A10: (t, k) => [t.table.xs.map(x => f(k, x))], B01: (t, k, g) => [lage(g[2] - k[2], 'oben', 'unten')], B02: (t, k) => [lage(S(k)[0], 'rechts', 'links')],
    B05: (t, k) => { const s = S(k), b = Math.abs(k[0]), l = [...lage(s[0], 'rechts', 'links'), ...lage(s[1], 'oben', 'unten')]; return [k[0] === 1 ? l : [...l, k[0] < 0 ? 'Ja' : 'Nein', b > 1 ? 'schmaler' : b < 1 ? 'breiter' : 'gleich breit']]; },
    B06: t => { let a = 1, d = 0, e = 0; for (const z of t.q.split(/\. |\.$| und /)) { const n = /\$(-?[\d{},]+)\$/.exec(z), v = n && zahl(n[1]); if (/rechts/.test(z)) d += v; else if (/links/.test(z)) d -= v; else if (/oben/.test(z)) e += v; else if (/unten/.test(z)) e -= v; else if (/Höhen mit/.test(z)) { a *= v; e *= v; } if (/[Ss]piegle/.test(z)) { a = -a; e = -e; } } return [[aus(a, d, e)]]; },
    A08: (t, k) => [[f(k, zahl(/\$f\((-?[^x$]+)\)\$/.exec(t.q)[1]))]], A09: (t, k, g) => [punkte(t.q).flatMap(p => g ? [darauf(drauf(k, p)), darauf(drauf(g, p))] : [darauf(drauf(k, p))])],
    B07: (t, k) => [[...S(k), S(k)[0]]], C03: t => { const T = t.table, i = T && T.ys.findIndex((y, i) => T.ys.indexOf(y, i + 1) >= 0), p = T ? [[T.xs[i]], [T.xs[T.ys.indexOf(T.ys[i], i + 1)]]] : punkte(t.q); return [[(p[0][0] + p[1][0]) / 2]]; },
    C06: (t, k) => { if (k) return [[k[0] > 0 ? 'Minimum' : 'Maximum', S(k)[1], S(k)[0]]]; const m = /imum \$([^$]+)\$ bei \$x=([^$]+)\$/.exec(t.q), [p] = punkte(t.q), d = zahl(m[2]), e = zahl(m[1]); return [[aus((p[1] - e) / (p[0] - d) ** 2, d, e)]]; }, C08: (t, k) => [[f(k, 0)]],
    H05: (t, k) => { const z = r => { const m = r.exec(t.q); return m ? zahl(m[1]) : null; }, w = z(/ist \$([\d{},]+)\$ m breit/), vor = z(/\$([\d{},]+)\$ m vor dem/), mitte = z(/\$([\d{},]+)\$ m (?:rechts|links) von/), bahn = z(/liegt \$([\d{},]+)\$ m über/), h = f(k, vor === null ? mitte : w / 2 - vor); return [[bahn === null ? h : (h - bahn) * 100]]; },
    H08: (t, k) => [/beim Start/.test(t.q) ? [...S(k), S(k)[1] - f(k, 0)] : S(k)], H09: (t, k) => { const m = /noch \$([\d{},]+)\$ m/.exec(t.q); return [[Math.max(...nullst(k, m ? zahl(m[1]) : 0))]]; },
    E07: (t, k) => [[], nullst(k).map(x => [x])], C09: (t, k) => { const m = /zu \$f\(x\)=([^$]+)\$(?:.*x\\([lg])e ([^$]+)\$)?/.exec(t.q); return [[], nullst(k, zahl(m[1])).filter(x => !m[2] || (m[2] === 'g' ? x >= zahl(m[3]) - 1e-9 : x <= zahl(m[3]) + 1e-9)).map(x => [x])]; },
    E13: (t, k) => [[], nullst(k, zahl(/f\(x\)=(-?[\d{},]+)\$/.exec(Q.aufgabe(t).q)[1])).map(x => [x])], E01: (t, k) => [[['keine', 'eine', 'zwei'][nullst(k).length]]],
    F01: (t, k) => [[k]], F06: (t, k) => [[k]], F05: t => { const [[d, e], [x, y]] = punkte(t.q); return [[aus((y - e) / (x - d) ** 2, d, e)]]; }, F02: t => { const [[x, y]] = punkte(t.q); return [[y / x / x]]; }, D02: (t, k) => [[k]],
    G01: (t, k) => [[], nullst([k[0], k[1] - t.graph.m, k[2] - t.graph.n]).map(x => [x, f(k, x)])], G02: (t, k, g) => [[...(t.l === 2 ? [f(k, punkte(t.q)[0][0]), f(g, punkte(t.q)[0][0])] : []), drauf(k, punkte(t.q)[0]) && drauf(g, punkte(t.q)[0]) ? 'Ja' : 'Nein']],
    G03: (t, k, g) => [[], nullst([k[0], k[1] - g[1], k[2] - g[2]]).map(x => [x, f(g, x)])], G04: (t, k, g) => [[['Passante', 'Tangente', 'Sekante'][nullst([k[0], k[1] - (g ? g[1] : t.graph.m), k[2] - (g ? g[2] : t.graph.n)]).length]]]
  };
  const glatt = v => Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-6, komma = v => String(v).replace('.', ',');
  const schreib = (v, tr) => { if (typeof v === 'string') return v; if (Array.isArray(v)) return `${komma(+v[0].toFixed(9))}x^2${v[1] < 0 ? '-' : '+'}${komma(+Math.abs(v[1]).toFixed(9))}x${v[2] < 0 ? '-' : '+'}${komma(+Math.abs(v[2]).toFixed(9))}`; if (glatt(v)) return komma(+v.toFixed(4)); if (tr) return komma(v.toFixed(2));
    for (let h = 0; h <= 60; h++) for (const u of [h / 4, -h / 4]) { const r = (v - u) ** 2; if (Math.abs(r * 16 - Math.round(r * 16)) < 1e-7) return `${komma(u)}${v > u ? '+' : '-'}√(${Math.round(r * 16)}/16)`; } return null; };
  const anders = { 'liegt darauf': 'liegt nicht darauf', 'liegt nicht darauf': 'liegt darauf', Ja: 'Nein', Nein: 'Ja', links: 'rechts', rechts: 'links', oben: 'unten', unten: 'oben', Minimum: 'Maximum', Maximum: 'Minimum', schmaler: 'breiter', breiter: 'schmaler', 'gleich breit': 'breiter', keine: 'eine', eine: 'zwei', zwei: 'keine', Sekante: 'Tangente', Tangente: 'Passante', Passante: 'Sekante' };
  ok(Object.keys(E).sort().join() === Object.keys(Q.TYP).sort().join(), 'Typ ohne Prüfung', Object.keys(Q.TYP).filter(x => !E[x]));
  for (const id of Object.keys(Q.TYP)) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let s = 0; s < 438; s += 2) {
    const t = Q.eine(id, d, tr, s), dd = V.stufe(id, d), A = Q.aufgabe(t), wo = id + ' ' + dd + ' ' + t.q, K = funktionen(t.q), G = t.giv;
    tex(A.q); ok(!/Begründe|Kennst du auch|Gib ggf/.test(A.q), wo, 'Zusatzfrage steht noch da');
    ok(K.length || t.graph || ['B06', 'C03', 'C06', 'F05', 'F02'].includes(id), wo, 'weder Term noch Bild');
    let soll, menge; try { [soll, menge] = E[id](t, K[0] || (t.graph && aus(G.a, G.d, G.e)), K[1]); } catch (e) { ok(false, wo, e.message); continue; }
    const n = menge ? menge.length : 0, W = [...soll, ...(menge || []).flat()].map(v => schreib(v, tr)), zu = W.length;
    const P = (k, w) => { const r = Q.pruefe(t, dd, tr, k, w); if (r.art) { arten.add(r.art); [r.text, r.tipp, r.erkl, Q.ueben(t, dd, r.art)].forEach(tex);
      for (const x of soll) if (Array.isArray(x)) for (const y of [r.tipp, r.erkl]) for (const m of y.matchAll(/\$([^$]*x[^$]*)\$/g)) { const g = glied(m[1]); ok(!g || g.k.some((v, i) => Math.abs(v - x[i]) > 1e-9) || /^x\^2$/.test(m[1]), wo, 'Tipp verrät den Term', y); } } return r; };
    if (W.some(x => x === null)) { ok(false, wo, 'nicht schreibbar', soll, menge); continue; }
    ok(zu === A.felder.filter(x => !x.ab || x.ab <= n).length, wo, 'Feldzahl', zu); ok(P(n, W).ok, wo, 'richtige Antwort abgelehnt', W, P(n, W)); { const r = P(null, []); ok(!r.ok && !Object.values(Q.HILFE).some(h => h[0] === r.tipp) && (id !== 'G02' || punkte(t.q)[0].every(v => r.tipp.includes('$' + String(v).replace('.', '{,}')) || r.tipp.includes('=' + String(v).replace('.', '{,}') + '$'))), wo, 'erster Tipp passt nicht', r.tipp); }
    ok(!P(n, W.map(() => '')).ok || !zu, wo, 'leer'); ok(I.antwortText(A, n, W).length > 1, wo, 'Antworttext');
    for (let i = 0; i < zu; i++) { const w = W.slice(), v = [...soll, ...(menge || []).flat()][i]; w[i] = typeof v === 'string' ? anders[v] : Array.isArray(v) ? W[i] + '+1' : komma(+(v + 1).toFixed(2)); const r = P(n, w); ok(!r.ok && !r.hinweis, wo, 'falsche Antwort akzeptiert', w, r); if (zu > 1 && !menge) ok(/Ein Teil stimmt/.test(r.text), wo, 'Teil richtig', r.text); if (typeof v === 'string') { w[i] = ''; ok(!P(n, w).ok, wo, 'leeres Feld'); } }
    if (Array.isArray(soll[0])) { const [a, b, c] = soll[0], D = -b / 2 / a, e = c - a * D * D, z = `${komma(+a.toFixed(9))}(x${D > 0 ? '-' : '+'}${komma(Math.abs(+D.toFixed(9)))})^2${e < 0 ? '-' : '+'}${komma(Math.abs(+e.toFixed(9)))}`, r = P(0, [z]); ok(id === 'D02' ? r.hinweis : r.ok, wo, 'Scheitelpunktform', z, r); }
    if (menge) {
      const g = menge.map(m => m.map(v => schreib(v, tr))), k = soll.length, vorn = W.slice(0, k);
      if (n === 2) { ok(P(2, [...vorn, ...g[1], ...g[0]]).ok, wo, 'Reihenfolge'); ok(P(2, [...vorn, ...g[0], ...g[0]]).art === 'fehltm', wo, 'doppelt'); ok(P(1, [...vorn, ...g[1]]).art === 'fehltm', wo, 'eine fehlt'); }
      if (n === 1) ok(!P(2, [...vorn, ...g[0], ...g[0].map(() => '77')]).ok, wo, 'eine zu viel');
      if (n) ok(!P(0, vorn).ok, wo, 'keine'); else ok(!P(1, [...vorn, ...A.felder.filter(x => x.ab === 1).map(() => '3')]).ok, wo, 'eine statt keine');
      if (n === 2 && id.startsWith('G')) ok(P(2, [g[0][0], '88', g[1][0], '99']).art === 'ywert', wo, 'Höhe falsch');
    } else if (typeof soll[0] === 'number' && glatt(soll[0])) ok(P(0, [W[0] + '+0', ...W.slice(1)]).hinweis, wo, 'nicht ausgerechnet');
  }
  Object.keys(Q.HILFE).forEach(a => { ok(Q.HILFE[a].length === 3, 'Hilfe unvollständig', a); Q.HILFE[a].forEach(tex); });
  /* gezielte Fehler */
  const such = (id, d, wenn) => { for (let s = 0; s < 438; s++) { const t = Q.eine(id, d, false, s); if (wenn(t)) return t; } };
  const art = (t, d, w) => Q.pruefe(t, d, false, w.length === 2 && Q.TYP[t.typ].menge ? 2 : 0, w.map(x => typeof x === 'number' ? komma(x) : x)).art;
  let t = such('B07', 1, t => t.ans.d === -3); ok(art(t, 1, [3, t.ans.e, -3]) === 'dvorz', 'Vorzeichen d');
  t = such('E07', 0, t => Math.max(...t.ans.xs) === 1 && Math.min(...t.ans.xs) === -3); ok(art(t, 0, [-1, 3]) === 'p', 'Vorzeichen p'); ok(/Eine Angabe stimmt/.test(Q.pruefe(t, 0, false, 2, ['1', '9']).text), 'eine falsch');
  t = such('D02', 0, t => t.giv.d === 2); ok(art(t, 0, ['x^2+' + (4 + t.giv.e)]) === 'mitte', 'Mitte fehlt'); ok(Q.pruefe(t, 0, false, 0, ['(x-2)^2+0' + (t.giv.e < 0 ? t.giv.e : '+' + t.giv.e)]).hinweis, 'nicht ausmultipliziert');
  t = such('C03', 0, () => true); ok(art(t, 0, [t.giv.u + t.giv.v]) === 'summe' || t.giv.u + t.giv.v === 0, 'Summe'); t = such('H08', 1, t => t.giv.d === 1); ok(art(t, 1, [1, t.ans.e, t.ans.e]) === 'unterschied', 'Unterschied');
  t = such('A08', 1, t => t.giv.x - t.giv.d < -2.5 && t.giv.e); ok(art(t, 1, [-t.giv.a * (t.giv.x - t.giv.d) ** 2 + t.giv.e]) === 'minusquadrat', 'Minus quadriert');
  for (const a of ['dvorz', 'evorz', 'tausch', 'avorz', 'q', 'p', 'fehltm', 'anzahl', 'ywert', 'sonst']) if (!['q', 'evorz', 'tausch', 'avorz', 'p'].includes(a)) ok(arten.has(a), 'Fehlerart nie vorgekommen', a);
  /* Test: richtige Anzahl, gut gemischt, nichts doppelt, wiederholbar */
  for (let d = 0; d < 3; d++) for (const n of [3, 5, 8]) for (let s = 0; s < 60; s++) {
    const L = Q.testAufgaben(0, d, false, n, s), B = L.map(t => Q.TYP[t.typ].block); ok(L.length === n && new Set(B).size === Math.min(n, 6), 'Bereiche gemischt', B);
    ok(new Set(L.map(t => t.q + JSON.stringify(t.giv))).size === n, 'doppelte Aufgabe'); ok(JSON.stringify(L) === JSON.stringify(Q.testAufgaben(0, d, false, n, s)), 'wiederholbar');
    for (let b = 1; b < 7; b++) { const l = Q.testAufgaben(b, d, false, n, s), T = Q.typen(b, true); ok(T.length > 1 && l.length === n && l.every(t => T.includes(t.typ)) && new Set(l.map(t => t.typ)).size === Math.min(n, T.length), 'Typen gemischt', b); }
    const m = Q.testAufgaben(['B02', 'E07'], d, false, n, s); ok(m.length === n && new Set(m.map(t => t.typ)).size === 2 && m.every(t => ['B02', 'E07'].includes(t.typ)), '„Das übst du noch“', d, n);
    const e = Q.testAufgaben('E07', d, false, n, s); ok(e.every(t => t.typ === 'E07') && new Set(e.map(t => t.q)).size === n, 'ein Typ');
  }
  /* Verstehen: jede Zeile der Lösung hat einen Satz, das Ende ist erreichbar */
  for (let b = 1; b < 7; b++) for (const id of V.typen(b)) { ok(V.BLOCK(id) === b, id, 'Bereich'); for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let s = 0; s < 438; s++) {
    const t = V.eine(id, V.stufe(id, d), tr, s), L = V.schritte(t); ok(L.length && L[L.length - 1].bis === t.sol.length && L.every((x, i) => x.satz && (!i || x.bis > L[i - 1].bis)), id, 'Zeile ohne Satz', t.sol, L); L.forEach(x => tex(x.satz)); } }
  { const M = require('../../src/themen/quadratische-funktionen/gen.js'); M.UEBERSICHT.forEach(id => ok(V.BLOCK(id) === M.byId[id].block, id, 'steht in „Meine Übersicht“, hat aber keine Erklärung unter „Verstehen“')); }
  V.PLAN.forEach(p => { [p.f, p.s, p.k, p.fund].forEach(tex); ok(V.BLOCK(p.typ), p.typ); });
  let z = 1; const rnd = () => (z = z * 48271 % 2147483647) / 2147483647, da = new Set();
  for (let i = 0; i < 600; i++) { const x = V.frage(i % 3, rnd); da.add(x.t.typ); tex(x.q); V.PLAN.forEach((p, g) => { const a = V.antwort(x, g); ok(a.ok === (g === x.r), 'Überblick'); tex(a.text); }); }
  ok(V.PLAN.every(p => p.quiz.every(q => da.has(q))), 'Überblick: Aufgabe kommt nie vor');
  return { name: 'Quadratische Funktionen am Bildschirm', count, bad };
};
