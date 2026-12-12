// Prüft die Bilder der Hilfe (src/themen/<slug>/bild.js): Jeder anklickbare Punkt muss mathematisch stimmen
// (auf der Geraden bzw. der Sinuskurve liegen), im Bild liegen, und jeder Satz muss sich mit KaTeX setzen lassen.
const MTK = require('../../src/shared/koord.js'), katex = require('../../docs/katex/katex.min.js');

module.exports = function () {
  let count = 0, bad = 0;
  const near = (a, b) => Math.abs(a - b) < 1e-6 * (1 + Math.abs(b));
  const err = (t, msg) => { if (++bad < 15) console.log('FALSCH Bild', t.typ, 'Stufe', t.d, msg, t.q); };
  const text = (t, s) => { if (/undefined|NaN|Infinity/.test(s)) err(t, 'Text: ' + s); s.split(/\$([^$]+)\$/).forEach((p, i) => { if (i % 2) try { katex.renderToString(p, { throwOnError: true }); } catch (e) { err(t, 'Formel: ' + p); } }); };
  const check = (t, f, spec) => {
    count++;
    if (f.xs.length !== f.ys.length) err(t, 'xs und ys verschieden lang');
    f.xs.forEach((x, i) => { if (x < f.x.min - 1e-9 || x > f.x.max + 1e-9 || f.ys[i] < f.y.min - 1e-9 || f.ys[i] > f.y.max + 1e-9) err(t, `Punkt (${x}|${f.ys[i]}) außerhalb des Bildes`); text(t, f.say(i)); });
    if (spec) { const b = MTK.draw(spec); if (/NaN|undefined/.test(b.svg)) err(t, 'SVG'); if (b.w > 170 || b.h > 170) err(t, `zu groß: ${b.w} x ${b.h} mm`); }
  };

  const L = require('../../src/themen/funktionen/gen.js'), LB = require('../../src/themen/funktionen/bild.js');
  for (const ty of L.TYPES) for (const d of [0, 1, 2]) for (let s = 0; s < 150; s++) {
    const t = L.oneTask(ty.id, d, s % 2 === 1, s), b = LB.bild(t); if (!b) continue;
    check(t, b.f, b.spec);
    const on = (l, i) => near(l.m * b.f.xs[i] + l.n, b.f.ys[i]);
    b.f.xs.forEach((_, i) => {
      if (t.typ === 'L7' && !t.ans.on && i === 0) { if (on(b.f.lines[0], 0)) err(t, 'P dürfte nicht auf der Geraden liegen'); return; }
      const l = t.typ === 'L8' ? b.f.lines : [b.f.lines[b.f.lines.length - 1]];      // Schnittpunkt auf beiden, sonst auf der gesuchten Geraden
      if (!l.every(g => on(g, i))) err(t, `Punkt ${i} nicht auf der Geraden`);
    });
    b.f.lines.forEach(l => { const e = [(b.f.y.min - l.n) / l.m, (b.f.y.max - l.n) / l.m].sort((p, q) => p - q), w = Math.min(e[1], b.f.x.max) - Math.max(e[0], b.f.x.min); if (!(w > .05 * (b.f.x.max - b.f.x.min))) err(t, 'Gerade kaum zu sehen'); });
    if (t.typ === 'L6' && b.f.ys[0] !== 0) err(t, 'Nullstelle');
  }

  const T = require('../../src/themen/trig-funktionen/gen.js'), TB = require('../../src/themen/trig-funktionen/bild.js');
  for (const id of ['S2', 'S3', 'S4']) for (const d of [0, 1, 2]) for (let s = 0; s < 200; s++) {
    const t = T.oneTask(id, d, s), g = t.giv;
    if (id === 'S2') { const f = TB.punkte(t); check(t, f); f.xs.forEach((x, i) => { if (!near(g.a * Math.sin(g.b * (x + g.c)) + g.d, f.ys[i])) err(t, 'Punkt nicht auf der Kurve'); }); continue; }
    const b = TB.bild(t); check(t, b.f, b.spec);
    if (!t.ans.none && !b.f.xs.length) err(t, 'keine Lösung im Bild');
    b.f.xs.forEach(x => { if (!near((id === 'S4' ? g.a : 1) * Math.sin((g.b || 1) * x) + (id === 'S4' ? g.d : 0), id === 'S4' ? g.c : g.s)) err(t, `x = ${x} ist keine Lösung`); });
  }
  return { name: 'Bilder der Hilfe', count, bad };
};
