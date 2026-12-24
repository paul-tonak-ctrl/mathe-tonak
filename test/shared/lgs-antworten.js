// Prüft Lineare Gleichungssysteme am Bildschirm: die Beispiele und den Überblick im Bereich „Verstehen“.
const M = require('../../src/themen/lgs/gen.js'), V = require('../../src/themen/lgs/verstehen.js');
const katex = require('../../docs/katex/katex.min.js');
module.exports = function () {
  let count = 0, bad = 0;
  const ok = (b, ...m) => { count++; if (!b) { bad++; if (bad < 25) console.log('FEHLER Gleichungssysteme am Bildschirm', ...m); } };
  const gut = new Set, tex = s => String(s).split('\n').forEach(z => {
    if (gut.has(z)) return; gut.add(z); const p = z.split('$'); ok(p.length % 2 === 1, 'ungerade $', z);
    p.forEach((x, i) => { if (i % 2) try { katex.renderToString(x, { throwOnError: true }); } catch (e) { ok(false, e.message, z); } });
    ok(z.trim() && !/undefined|NaN|\[object|beseitig/.test(z), 'Text', z);
  });

  /* Verstehen: jede Zeile der Lösung hat einen Satz, das Ende ist erreichbar */
  const kern = [];
  for (let b = 1; b < 6; b++) for (const id of V.typen(b)) {
    kern.push(id); ok(M.byId[id].block === b, id, 'Bereich');
    for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let s = 0; s < 300; s++) {
      const t = V.eine(id, d, tr, s), L = V.schritte(t);
      ok(t.typ === id && L.length && L[L.length - 1].bis === t.sol.length && L.every((x, i) => x.satz && x.bis > (i ? L[i - 1].bis : 0)), id, d, 'Zeile ohne Satz', t.sol, L);
      L.forEach(x => tex(x.satz));
      if (id === 'B1') ok(L.at(-1).bild === 2 || L.at(-1).bild === undefined, id, 'Bild', L);
    }
  }
  ok(kern.join() === M.KERN.join(), 'Verstehen: alle Kerntypen', kern);
  V.PLAN.forEach(p => { [p.f, p.s, p.k].forEach(tex); ok(M.byId[p.typ].kern, p.typ); });
  /* Überblick: Das kürzeste Verfahren wird hier aus dem gedruckten System neu bestimmt */
  let z = 1; const rnd = () => (z = z * 48271 % 2147483647) / 2147483647, da = new Set();
  const kurz = q => {
    const g = q.split('\n').map(x => /^II? \$(.*)\$$/.exec(x)).filter(Boolean).map(m => m[1]), auf = g.map(e => (/^([xy])=/.exec(e) || [])[1]);
    if (auf[0] && auf[0] === auf[1]) return 0;
    if (auf[0] || auf[1]) return 1;
    const zahl = (e, v) => { const m = new RegExp('([+-]?\\d*)' + v).exec(e.split('=')[0]); return m ? /\d/.test(m[1]) ? +m[1] : m[1] === '-' ? -1 : 1 : 0; };
    const p = ['x', 'y'].map(v => g.map(e => zahl(e, v)));
    return p.some(([a, b]) => a && a === -b) ? 2 : p.some(([a, b]) => a && a === b) ? 3 : 4;
  };
  for (let i = 0; i < 900; i++) {
    const x = V.frage(i % 3, rnd); da.add(x.r); tex(x.q); ok(kurz(x.q) === x.r, 'Überblick: kürzestes Verfahren', x.q, x.r);
    V.PLAN.forEach((p, g) => { const a = V.antwort(x, g); ok(a.ok === (g === x.r), 'Überblick'); tex(a.text); });
  }
  ok(da.size === V.PLAN.length, 'Überblick: ein Verfahren kommt nie vor', [...da]);
  return { name: 'Gleichungssysteme am Bildschirm', count, bad };
};
