// Prüft den Baustein Terme und Rechenregeln (src/shared/terme.js): Jede Lösungszeile jedes Typs und jeder Stufe wird an
// Zufallsstellen nachgerechnet, „Fehler finden“ hat genau eine falsche Zeile, jede Formel lässt sich mit KaTeX setzen.
const MTT = require('../../src/shared/terme.js');
const katex = require('../../docs/katex/katex.min.js');

module.exports = function () {
  let bad = 0, count = 0;
  const fail = (m) => { bad++; if (bad < 25) console.log('FEHLER Terme', m); };
  const kx = (t, w) => { try { katex.renderToString(t, { throwOnError: true }); } catch (e) { fail(`${w}: KaTeX „${t}“: ${e.message}`); } };
  for (const T of MTT.TYPES) for (let d = 0; d < 3; d++) for (let seed = 0; seed < 150; seed++) {
    const R = MTT.makeRng(seed * 31 + d * 7 + T.id.length), w = `${T.id} Stufe ${d} Variante ${seed}`;
    let g;
    try { g = MTT.grund(R, T.id, d, seed % 5 === 0 ? { v: 'x' } : {}); } catch (e) { fail(`${w}: ${e.message}`); continue; }
    if (g.items.length < 4) fail(`${w}: nur ${g.items.length} Teilaufgaben`);
    for (const it of g.items) {
      count++;
      const err = MTT.check(it); if (err) fail(`${w}: ${err} | ${it.qs} → ${it.ss.join(' → ')}`);
      if (!it.ss.length) fail(`${w}: keine Lösungszeile für ${it.qs}`);
      if (seed < 20) { kx(it.q, w); it.s.forEach(l => kx(l, w)); }
    }
  }
  for (let b = 1; b <= 5; b++) for (let d = 0; d < 3; d++) for (let seed = 0; seed < 150; seed++) {
    const R = MTT.makeRng(seed * 17 + b), w = `Fehler finden Bereich ${b} Stufe ${d} Variante ${seed}`;
    let g; try { g = MTT.fehler(R, b, d); } catch (e) { fail(`${w}: ${e.message}`); continue; }
    if (g.items.length < 2) fail(`${w}: zu wenige Rechnungen`);
    for (const it of g.items) { count++; const err = MTT.check(it); if (err) fail(`${w}: ${err} | ${it.qs} → ${it.ws.join(' → ')}`); if (seed < 10) { kx(it.q, w); it.wrong.concat(it.right).forEach(l => kx(l, w)); } }
  }
  return { name: 'Baustein Terme (T1–T13, Fehler finden)', count, bad };
};
