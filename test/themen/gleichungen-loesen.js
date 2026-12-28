// Gleichungen lösen, Klasse 9 (#12): nur Umstellen, Ausklammern und pq-Formel. Die Rechenwege selbst prüfen test/themen/gleichungen.js und test/shared/eintippen.js,
// hier geht es darum, dass die abgespeckte Fassung überall nur drei Verfahren kennt und trotzdem alle Lösungen stimmen.
const MT = require('../../src/themen/gleichungen-loesen/gen.js'), ZEHN = require('../../src/themen/gleichungen/gen.js');
/* Eintippen und Verstehen lesen im Browser das MT der Seite. Hier genauso laden, ohne die Fassung für Klasse 10 zu verändern */
function mitMT(datei) {
  const wege = ['eintippen.js', 'antworten.js', 'verstehen.js'].map(f => require.resolve('../../src/themen/gleichungen/' + f)), alt = wege.map(w => require.cache[w]), vorher = global.MT;
  wege.forEach(w => delete require.cache[w]); global.MT = MT;
  const M = require('../../src/themen/gleichungen/' + datei);
  if (vorher === undefined) delete global.MT; else global.MT = vorher;
  wege.forEach((w, i) => { delete require.cache[w]; if (alt[i]) require.cache[w] = alt[i]; });
  return M;
}

module.exports = function () {
  let count = 0, bad = 0; const ok = (b, ...m) => { count++; if (!b && ++bad < 15) console.log('FEHLER Gleichungen Klasse 9:', ...m); };
  const A = mitMT('antworten.js'), V = mitMT('verstehen.js'), DREI = 'U,A,P', FREMD = /Frage [045]|Substitution|Nullprodukt|Horner|Polynomdivision|Fragen 1 bis 5/;
  ok(MT.VERF.join() === 'mix,' + DREI && ZEHN.VERF.join() === 'mix,N,U,A,P,S,I', 'Verfahren', MT.VERF, ZEHN.VERF);
  ok(V.PLAN.map(p => p.v).join() === DREI, 'Ablaufplan', V.PLAN.map(p => p.v));

  const hoch = { 2: 0, 3: 0, 4: 0 };
  for (let v = 0; v < 4; v++) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let c = 0; c < 4; c++) for (let fmt = 0; fmt < (v ? 1 : 3); fmt++) for (let k = 0; k < 40; k++) {
    const s = { v, d, tr, c, fmt, w: 0, seed: (k * 97) % MT.VAR }, wo = MT.encode(s), sh = MT.makeSheet(s);
    ok(JSON.stringify(MT.decode(wo)) === JSON.stringify(s), 'Blattnummer', wo);
    ok(sh.tasks.length === (fmt === 1 ? 0 : MT.CNT[c]) && (sh.recog.length > 0) === (fmt > 0), wo, 'Anzahl');
    if (!v && fmt !== 1) ok(new Set(sh.tasks.map(t => t.verf)).size === 3, wo, 'Gemischt ohne alle drei Verfahren');
    for (const t of sh.tasks) {
      const poly = MT.polyOf(t), e = Object.keys(poly).map(Number).sort((a, b) => a - b), sols = [...new Set(MT.solveTask(t, tr).sols.map(x => Math.round(x * 1e6) / 1e6))].sort((a, b) => a - b), roots = t.roots.slice().sort((a, b) => a - b);
      ok(roots.length === sols.length && roots.every((r, i) => Math.abs(r - sols[i]) < 1e-6 && Math.abs(MT.pval(poly, r)) < 1e-6 * (1 + Math.abs(r)) ** 5), wo, t.tex, sols, roots);
      ok(!t.factors && t.verf === (e[0] > 0 ? 'A' : e.length === 2 ? 'U' : 'P') && (t.verf !== 'P' || e[2] === 2), wo, t.tex, 'Verfahren', t.verf);
    }
    ok(new Set(sh.recog.map(r => r.tex)).size === sh.recog.length, wo, 'Gleichung doppelt in der Tabelle');
    /* Paul, 28.12.2026: bis Standard höchstens x², x³ und x⁴ nur in Experte und nur beim Ausklammern */
    for (const x of sh.tasks.concat(sh.recog)) { const h = Math.max(0, ...[...x.tex.matchAll(/x\^\{(\d)\}/g)].map(m => +m[1])); ok(h <= (d === 2 && x.verf === 'A' ? 4 : 2), wo, x.tex, 'Exponent zu hoch'); if (h > 2) hoch[h]++; else if (d === 2 && x.verf === 'A') hoch[2]++; }
    ok(new Set(sh.tasks.map(t => MT.ptex(MT.polyOf(t)))).size === sh.tasks.length, wo, 'Gleichung doppelt auf dem Blatt');
    for (const r of sh.recog) ok(DREI.includes(r.verf) && !FREMD.test(r.hint) && (/^Schritt 1/.test(r.hint) || r.hint.includes('Frage ' + (DREI.split(',').indexOf(r.verf) + 1))), wo, r.tex, r.hint);
  }
  ok(hoch[3] > hoch[4] * 3 && hoch[4] > 0, 'x³ und x⁴ in Experte', hoch);
  /* Nummern mit einem Verfahren, das es hier nicht gibt, öffnen kein Blatt */
  for (let n = 0; n < 1e6; n += 331) { const s = MT.decode(String(n).padStart(6, '0')); if (s) ok(s.v < 4 && s.w === 0, 'Nummer', n, s); }
  ok(MT.decode(ZEHN.encode({ v: 5, d: 1, tr: false, c: 1, fmt: 0, w: 0, seed: 3 })) === null && MT.decode(ZEHN.encode({ v: 0, d: 1, tr: false, c: 1, fmt: 0, w: 1, seed: 3 })) === null, 'fremde Verfahren');

  /* Testen und Verstehen */
  for (let d = 0; d < 3; d++) for (const tr of [false, true]) {
    for (const n of [1, 3, 5, 8]) for (let s = 0; s < 40; s++) { const L = A.testAufgaben('mix', d, tr, n, s * 6571); ok(L.length === n && new Set(L.map(t => t.verf)).size === Math.min(n, 3) && L.every(t => DREI.includes(t.verf)), 'Test', d, tr, n); }
    for (const v of DREI.split(',')) for (let s = 0; s < 200; s++) {
      const t = MT.oneTask(v, d, tr, s), soll = DREI.split(',').indexOf(v), S = V.schritte(t, MT.solveTask(t, tr).rows);
      ok(S.length && S.every(x => x.satz && !FREMD.test(x.satz)), t.tex, 'Sätze'); ok(MT.solveTask(t, tr).sols.length <= 3, t.tex, 'mehr als drei Lösungen');
      V.PLAN.forEach((p, i) => { const r = V.antwort(t, p.v); ok(r.ok === (i === soll) && !FREMD.test(r.text), t.tex, p.v, r.text); });
    }
  }
  return { name: 'Gleichungen lösen, Klasse 9', count, bad };
};
