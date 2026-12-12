// Prüft die Animationen der Hilfe (src/themen/trig-funktionen/anim.js): Jede Aufgabe muss sich mit den Reglern genau
// einstellen lassen, und der Punkt muss genau bei den Lösungen des Lösungsblatts anhalten.
const katex = require('../../docs/katex/katex.min.js');
const T = require('../../src/themen/trig-funktionen/gen.js'), A = require('../../src/themen/trig-funktionen/anim.js');

module.exports = function () {
  let count = 0, bad = 0;
  const near = (a, b) => Math.abs(a - b) < 1e-6, err = (t, msg) => { if (++bad < 15) console.log('FALSCH Animation', t.typ, 'Stufe', t.d, msg, t.q); };
  for (const id of ['S1', 'S2']) for (const d of [0, 1, 2]) for (let s = 0; s < 400; s++) {
    const t = T.oneTask(id, d, s), f = A.form(t), z = f.ziel; count++;
    for (const k of 'abcd') if (!f.R[k].some(v => near(v, z[k]))) err(t, `${k} = ${z[k]} lässt sich nicht einstellen`);
    if (!f.R.a.includes(1) || !f.R.b.includes(1) || !f.R.c.some(v => near(v, 0)) || !f.R.d.includes(0)) err(t, 'sin(x) lässt sich nicht einstellen');
    if (Math.abs(z.a) + Math.abs(z.d) > f.y.max) err(t, 'Graph ragt aus dem Bild');
    const p = t.ks.l.points[0]; if (!near(A.val(z, p.x), p.y)) err(t, 'anderer Graph als auf dem Blatt');
    if (id === 'S1' && t.ans.c2 !== null && !A.same(z, { a: -z.a, b: z.b, c: t.ans.c2, d: z.d })) err(t, 'zweite Gleichung wird nicht als richtig erkannt');
    if (A.same(z, { a: z.a, b: z.b, c: z.c, d: z.d + 1 }) || A.same(z, { a: -z.a, b: z.b, c: z.c, d: z.d })) err(t, 'falscher Graph gilt als richtig');
    try { katex.renderToString(A.fTex(z), { throwOnError: true }); } catch (e) { err(t, 'Formel'); }
  }
  for (const id of ['S3', 'S4']) for (const d of [0, 1, 2]) for (let s = 0; s < 400; s++) {
    const t = T.oneTask(id, d, s), g = A.gleich(t), L = A.sols(g.s, g.b, g.lo, g.hi), a = t.ans, soll = []; count++;
    if (a.xs) soll.push(...a.xs);
    else if (a.base) for (const x of a.base) for (let k = -12; k <= 12; k++) { const v = x + k * a.per; if (v >= g.lo - 1e-9 && v <= g.hi + 1e-9) soll.push(v); }
    soll.sort((p, q) => p - q);
    if (soll.length !== L.length || soll.some((x, i) => !near(x, L[i].x))) err(t, `Lösungen ${L.map(p => p.x)} statt ${soll}`);
    if (!a.none && !a.xs && !L.some(p => p.i === 0 && p.k === 0)) err(t, 'x₁ ist nicht zu sehen');
  }
  /* Rätsel ohne Aufgabe: immer lösbar, im Bild und nie schon gelöst */
  const R = A.form(A.frei.form).R, rnd = T.makeRng(7).f;
  for (let i = 0; i < 2000; i++) { const z = A.raetsel(rnd); count++;
    if (!'abcd'.split('').every(k => R[k].some(v => near(v, z[k]))) || Math.abs(z.a) + Math.abs(z.d) > 5 || A.same(z, { a: 1, b: 1, c: 0, d: 0 })) err({ typ: 'Rätsel', d: '-', q: JSON.stringify(z) }, 'nicht lösbar'); }
  return { name: 'Animationen', count, bad };
};
