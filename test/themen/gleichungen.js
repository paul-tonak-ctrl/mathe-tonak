// Prüft die Aufgabengeneratoren: jede Lösung wird eingesetzt, keine Lösung darf fehlen,
// und jede Blattnummer muss sich wieder in dieselben Einstellungen zurückrechnen lassen.
// Wird von test/test.js aufgerufen.
const MT = require('../../src/themen/gleichungen/gen.js');

module.exports = function () {

let bad = 0, count = 0;
const dump = c => c.rows.map(r => r.t === 'row' ? `  ${r.l} ${r.rel} ${r.r}   | ${r.op}` : r.t === 'pd' ? '  [Polynomdivision ' + r.rows.map(x => x.map(y => y.tex).join(' ')).join(' / ') + r.tail + ']' : '  ' + r.parts.map(p => p[1]).join('')).join('\n');

/* TeX eines Terms an der Stelle x ausrechnen */
const wert = (tex, x) => {
  const js = tex.replace(/\\(phantom|checkmark|;|quad).*$/, '').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\{\}/g, '').replace(/x\^\{(\d)\}/g, (m, e) => 'X'.repeat(0) + '(x**' + e + ')')
    .replace(/(\d)\s*(?=\(x|x)/g, '$1*').replace(/\\cdot/g, '*').replace(/ : /g, '/');
  return Function('x', 'return ' + js)(x);
};
/* Reine Division: Ergebnis, jede Zeile des Rasters, Horner-Zahlen und Probe an drei Stellen nachrechnen */
function divFehler(t, w) {
  const cx = MT.solveTask(t), eq = (a, b) => Math.abs(a - b) < 1e-6 * (1 + Math.abs(b)), pd = cx.rows.find(r => r.t === 'pd');
  if (!!pd !== (w === 2)) return 'falsches Verfahren';
  if (cx.res.rest.v() !== t.rest || (t.typ === 'rest') !== (t.rest !== 0)) return 'Rest';
  for (const x of [7, 11, -13]) {
    const soll = MT.pval(t.poly, x), z = r => wert(r.map(c => c.tex).join(' '), x);
    if (!eq(MT.pval(t.q, x) * (x - t.r) + t.rest, soll) || !eq(MT.pval(cx.res.q, x), MT.pval(t.q, x))) return 'Ergebnis';
    if (!eq(wert(t.tex, x), soll / (x - t.r))) return 'Aufgabentext';
    const prob = cx.rows.filter(r => r.t === 'row');
    if (prob.length !== 2 || !prob.every(r => eq(wert(r.r, x), soll))) return 'Probe';
    if (pd) {
      if (!eq(wert(pd.tail.split(' = ')[1], x), soll / (x - t.r))) return 'Ergebnis der Division';
      let rest = z(pd.rows[0]), n = pd.cols - 1;
      for (let i = 1; i < pd.rows.length; i += 2) {
        rest += z(pd.rows[i]);
        const k = (i + 1) / 2 + 2;            // noch nicht heruntergeholte Summanden
        const offen = pd.rows[0].slice(k).map(c => wert(c.tex.replace(')', ''), x)).reduce((a, b) => a + b, 0);
        if (!eq(z(pd.rows[i + 1]) + offen, rest)) return 'Zeile ' + (i + 1);
      }
      if (cx.steps.length !== n + 1) return 'Schritte';
    } else {
      const erg = cx.rows.find(r => r.parts && r.parts[0][1] === 'Ergebnis: ');
      if (!erg || !eq(wert(erg.parts[1][1], x), soll / (x - t.r))) return 'Ergebniszeile';
      const A = cx.rows.map(r => r.parts ? r.parts.map(p => p[1]).join('') : '').find(s => s.includes('array')).split('\\\\').map(l => (l.replace(/\\(begin|end)\{array\}(\{[^}]*\})?/g, '').replace(/\\boxed\{([^}]*)\}/, '$1').match(/-?\d+/g) || []).map(Number));
      const [a, b, q] = A;
      if (b[0] !== t.r || q[0] !== a[0] || a.some((v, i) => i && (b[i] !== q[i - 1] * t.r || q[i] !== v + b[i]))) return 'Horner-Schema';
    }
  }
  return '';
}

for (let v = 0; v < MT.VERF.length; v++) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let c = 0; c < 4; c++) for (let fmt = 0; fmt < 3; fmt++) for (let w = 0; w < 3; w++) {
  if (v > 0 && fmt > 0 && !(v === 6 && fmt === 1)) continue;
  if (w && v !== 0 && v !== 6) continue;
  if (!w && v === 6) continue;
  for (let k = 0; k < 25; k++) {
    const s = { v, d, tr, c, fmt, w, seed: (k * 97) % MT.VAR };
    const back = MT.decode(MT.encode(s));
    if (JSON.stringify(back) !== JSON.stringify(s)) { console.log('Blattnummer falsch', s, back); bad++; }
    let sh;
    try { sh = MT.makeSheet(s); } catch (e) { console.log('Fehler beim Erzeugen', JSON.stringify(s), e.message); bad++; continue; }
    if (!w && sh.tasks.concat(sh.recog).some(t => t.verf === 'I')) { console.log('indirekt trotz aus', JSON.stringify(s)); bad++; }
    if (v === 6 && fmt === 1) {              // nur Division
      const arten = new Set(sh.tasks.map(t => t.typ));
      if (sh.tasks.length !== MT.CNT[c] || arten.size !== [1, 2, 4][d] || (d < 2 && sh.tasks.some(t => t.rest))) { console.log('Division: falsche Mischung', JSON.stringify(s)); bad++; }
      for (const t of sh.tasks) { count++; const f = divFehler(t, w); if (f) { bad++; if (bad < 15) console.log('FALSCH Division', t.tex, f); } }
      continue;
    }
    for (const t of sh.tasks) {
      count++;
      let cx;
      try { cx = MT.solveTask(t, tr); } catch (e) { console.log('Fehler beim Lösen', t.tex, e.message); bad++; continue; }
      if (/_\{\d,\d\}/.test(dump(cx))) { console.log('Schreibweise: x_{1;2}', t.tex); bad++; }
      const poly = MT.polyOf(t);
      const roots = t.roots.slice().sort((a, b) => a - b);
      const got = [...new Set(cx.sols.map(x => Math.round(x * 1e6) / 1e6))].sort((a, b) => a - b);
      const sameRoots = roots.length === got.length && roots.every((r, i) => Math.abs(r - got[i]) < 1e-6);
      const probe = cx.sols.every(x => Math.abs(MT.pval(poly, x)) < 1e-6 * (1 + Math.abs(x)) ** 6);
      const div = t.verf !== 'I' || (cx.rows.some(r => r.t === 'pd') === (w === 2) && (t.given === undefined) === (d === 2));   // gewähltes Verfahren, Lösung gegeben bis Standard
      if (!sameRoots || !probe || !div) { bad++; if (bad < 15) console.log('FALSCH', t.verf, t.d, t.tex, 'erwartet', roots, 'gefunden', got, '\n' + dump(cx)); }
    }
    for (const g of sh.grund) if (g.items.length < 4) { console.log('Grundlagen zu kurz', g.type, d); bad++; }
  }
}
  return { name: 'Gleichungen lösen', count, bad };
};
