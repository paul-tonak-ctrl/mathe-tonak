// Prüft das Thema Terme und Rechenregeln: Jede Blattnummer lässt sich zurückrechnen, jedes Blatt hat die richtige
// Zahl von Aufgaben, und jede Teilaufgabe (auch „Fehler finden“) wird mit MTT.check nachgerechnet.
// Wird von test/test.js aufgerufen. Die Generatoren selbst prüft test/shared/terme.js ausführlicher.
const MT = require('../../src/themen/terme/gen.js');

module.exports = function () {
  let bad = 0, count = 0;
  const fail = m => { bad++; if (bad < 20) console.log('FEHLER Terme-Blatt', m); };
  const sheets = [];
  for (let b = 0; b < 6; b++) for (let d = 0; d < 3; d++) for (let c = 0; c < 4; c++) for (let fmt = 0; fmt < 3; fmt++) for (let tp = 0; tp < 2; tp++) sheets.push({ b, d, c, fmt, tp, ty: 0 });
  for (let ty = 1; ty <= MT.TT.TYPES.length; ty++) for (let d = 0; d < 3; d++) for (let c = 0; c < 4; c++) for (let tp = 0; tp < 2; tp++) sheets.push({ b: MT.TT.TYPES[ty - 1].b, d, c, fmt: 0, tp, ty });
  for (const base of sheets) for (let k = 0; k < 6; k++) {
    const s = Object.assign({}, base, { seed: (k * 211 + 5) % MT.VAR }), back = MT.decode(MT.encode(s));
    if (JSON.stringify(back) !== JSON.stringify(s)) fail(`Blattnummer ${MT.encode(s)}: ${JSON.stringify(s)} ≠ ${JSON.stringify(back)}`);
    let sh; try { sh = MT.makeSheet(s); } catch (e) { fail(`${JSON.stringify(s)}: ${e.message}`); continue; }
    const n = MT.CNT[s.c], nf = s.ty ? 0 : s.fmt === 1 ? n : s.fmt === 2 ? 2 : 0;
    if (sh.tasks.length !== n) fail(`${JSON.stringify(s)}: ${sh.tasks.length} statt ${n} Aufgaben`);
    if (sh.tasks.filter(t => t.fehler).length !== nf) fail(`${JSON.stringify(s)}: falsche Zahl „Fehler finden“`);
    for (const g of sh.tasks) {
      if (g.items.length !== (g.fehler || !s.tp ? 2 : 4)) fail(`${JSON.stringify(s)} ${g.type}: ${g.items.length} Teilaufgaben`);
      for (const it of g.items) { count++; const e = MT.TT.check(it); if (e) fail(`${JSON.stringify(s)} ${g.type}: ${e}`); }
    }
  }
  for (let n = 0; n < 1e6; n += 4999) { const s = MT.decode(String(n).padStart(6, '0')); if (s && MT.encode(s) !== String(n).padStart(6, '0')) fail(`Nummer ${n} nicht eindeutig`); }
  return { name: 'Terme und Rechenregeln', count, bad };
};
