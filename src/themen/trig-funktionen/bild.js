/* mathe-tonak · Trigonometrische Funktionen: Bilder für die Hilfe.
   MTB.bild(Aufgabe)   Sinusgleichung: Sinuskurve, waagerechte Gerade und die Lösungen als anklickbare Punkte (sonst null)
   MTB.punkte(Aufgabe) Graph zeichnen: die markanten Punkte in der Reihenfolge, in der man sie einträgt
   Läuft auch in Node (Test). */
var MTB = (function () {
'use strict';
const dez = v => String(+v.toFixed(2)).replace('.', '{,}');
const eq = (l, v) => `${l} ${Math.abs(v - +v.toFixed(2)) < 1e-9 ? '=' : '\\approx'} ${dez(v)}`;
/* x-Wert als Vielfaches von π, sonst gerundet: [Zeichen, Wert] */
function xt(v, pi) {
  if (Math.abs(v) < 1e-9) return '= 0';
  if (pi) for (let d = 1; d <= 24; d++) { const n = v / Math.PI * d, r = Math.round(n);
    if (Math.abs(n - r) < 1e-7) { const z = (Math.abs(r) === 1 ? '' : Math.abs(r)) + '\\pi'; return '= ' + (r < 0 ? '-' : '') + (d === 1 ? z : `\\frac{${z}}{${d}}`); } }
  return eq('', v).trim();
}

function bild(t) {
  if (t.typ !== 'S3' && t.typ !== 'S4') return null;
  const g = t.giv, a = t.ans, b = g.b || 1, s = t.typ === 'S3' ? g.s : (g.c - g.d) / g.a, big = Math.min(3, Math.max(1, Math.ceil(Math.abs(s) * 2) / 2));
  const lo = g.iv ? g.iv[0] * Math.PI : -Math.PI, hi = g.iv ? g.iv[1] * Math.PI : 2 * Math.PI, P = [];
  if (a.xs) a.xs.forEach((x, i) => P.push({ x, i }));
  else if (a.base) a.base.forEach((x0, i) => { for (let k = -6; k <= 6; k++) { const x = x0 + k * a.per; if (x >= lo - 1e-9 && x <= hi + 1e-9) P.push({ x, i, k }); } });
  P.sort((p, q) => (p.k || 0) ** 2 - (q.k || 0) ** 2 || p.x - q.x);                       // erst x₁ und x₂, dann die anderen
  const lang = hi - lo > 3.5 * Math.PI, x = { min: lo, max: hi, pi: 2, box: lang ? 2 : 3 }, y = { min: -big, max: big, step: .5, box: 2, every: 2 };
  const nr = i => a.xs && a.xs.length > 2 ? 'x' : `x_${i + 1}`;
  const f = { x, y, noX: true, xs: P.map(p => p.x), ys: P.map(() => s), names: P.map((p, j) => j < 2 && !p.k ? `$${nr(p.i)}$` : ''), lines: [],
    say: j => P[j].k ? `${Math.abs(P[j].k) === 1 && Math.abs(a.per * b - 2 * Math.PI) < 1e-9 ? `Eine Periode weiter ${P[j].k > 0 ? 'rechts' : 'links'} liegt die nächste Lösung` : 'Auch hier liegt eine Lösung'}: $x ${xt(P[j].x, true)}$.` : `Bei $${nr(P[j].i)} ${xt(P[j].x, true)}$ hat die Sinuskurve den Wert $${dez(s)}$.` };
  if (f.names.length && f.names[0] === '$x$') f.names = f.names.map(() => '');
  const rand = Math.abs(s) > big ? Math.sign(s) * big : s;
  return { f, start: P.length ? { p: 0 } : null, hint: P.length ? '' : 'Die gestrichelte Gerade trifft die Sinuskurve nie. Es gibt keine Lösung.',
    spec: { x, y, lsg: true, graphs: [{ f: v => Math.sin(b * v) }], lines: [{ y: rand, dash: true, col: '#5b6475' }], points: P.map(p => ({ x: p.x, y: s })) } };
}

function punkte(t) {
  const a = t.ans, d = t.giv.d, L = t.ks.l, x = L.x, all = L.points.map(p => ({ x: p.x, y: p.y })), on = (u, v) => Math.abs(u - v) < 1e-6;
  const st = all.some(p => on(p.x, a.x0)), P = st ? all.filter(p => p.x > a.x0 - 1e-6).concat(all.filter(p => p.x < a.x0 - 1e-6).reverse()) : all;
  return { x, y: L.y, noX: !!x.pi, xs: P.map(p => p.x), ys: P.map(p => p.y), lines: [],
    say: i => { const p = P[i], w = `$x ${xt(p.x, x.pi)}$ und $${eq('y', p.y)}$`;
      return on(p.x, a.x0) ? `Startpunkt auf der Mittellinie: ${w}.` : `${on(p.y, a.max) ? 'Hochpunkt' : on(p.y, a.min) ? 'Tiefpunkt' : 'Punkt auf der Mittellinie'} bei ${w}. Von Punkt zu Punkt ist es immer $\\frac{p}{4}$.`; } };
}
return { bild, punkte };
})();
if (typeof module !== 'undefined') module.exports = MTB;
