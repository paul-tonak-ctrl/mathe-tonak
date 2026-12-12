/* mathe-tonak · Lineare Funktionen: Bilder zu den Rechenaufgaben in der Hilfe (Nullstelle, Schnittpunkt, Punkte, Steigungsdreieck).
   MTB.bild(Aufgabe) -> { spec für MTK.draw, f für MTH.bind, start } oder null, wenn es zur Aufgabe kein Bild gibt.
   Läuft auch in Node (Test). */
var MTB = (function () {
'use strict';
const dez = v => String(+v.toFixed(2)).replace('.', '{,}');
const rel = v => Math.abs(v - +v.toFixed(2)) < 1e-9 ? '=' : '\\approx';
const eq = (l, v) => `$${l} ${rel(v)} ${dez(v)}$`;

/* Achse: ganze Schritte (1, 2, 5, 10 …), höchstens 8, die 0 ist immer dabei, außen bleibt etwas Luft */
function axis(vals, st) {
  let lo = Math.min(-1, ...vals), hi = Math.max(1, ...vals); while (hi - lo < 4) { hi++; if (hi - lo < 4) lo--; }
  const s = Math.max(st || 1, [1, 2, 5, 10, 20, 50, 100].find(s => (hi - lo) / s <= 6) || 200);
  return { min: Math.floor(lo / s - .2) * s, max: Math.ceil(hi / s + .2) * s, step: s, box: 2 };
}

function bild(t) {
  const g = t.giv, a = t.ans, L = [], P = [];
  const line = (m, n, name) => L.push({ m, n, name }), pt = (x, y, name, btn, say) => P.push({ x, y, name, btn, say });
  const sy = n => pt(0, n, '', 'y-Achsenabschnitt', `Bei $x = 0$ schneidet der Graph die y-Achse. Dort liest du ${eq('n', n)} ab.`);
  const auf = (p, nm) => pt(p[0], p[1], nm, `Punkt $${nm}$`, `Für ${eq('x', p[0])} ist ${eq('y', p[1])}. Der Punkt $${nm}$ liegt auf der Geraden.`);
  let start = { p: 0 }, same = false;
  switch (t.typ) {
    case 'L1': case 'L3': line(a.m, a.n, ''); if (t.typ === 'L1' || a.n >= t.ks.l.y.min && a.n <= t.ks.l.y.max) sy(a.n); start = { s: 0 }; break;
    case 'L4': line(a.m, a.n, ''); auf(g.P, 'P'); sy(a.n); break;
    case 'L5': line(a.m, a.n, ''); auf(g.A, 'A'); auf(g.B, 'B'); sy(a.n); start = { s: 0 }; break;
    case 'L6': line(g.m, g.n, ''); pt(a.x0, 0, 'N', 'Nullstelle $N$', `An der Nullstelle ist $y = 0$. Der Graph schneidet die x-Achse bei ${eq('x', a.x0)}.`); sy(g.n); break;
    case 'L7': { line(g.m, g.n, ''); const y = g.m * g.P[0] + g.n;
      if (a.on) auf(g.P, 'P');
      else { pt(g.P[0], g.P[1], 'P', 'Punkt $P$', `$P$ hat die y-Koordinate $${dez(g.P[1])}$, der Graph aber bei ${eq('x', g.P[0])} den Wert $${dez(y)}$. $P$ liegt nicht auf dem Graphen.`);
        pt(g.P[0], y, '', 'Wert des Graphen', `Bei ${eq('x', g.P[0])} hat der Graph den Wert ${eq('y', y)}. Das ist nicht die y-Koordinate von $P$.`); }
      break; }
    case 'L8': line(g.m1, g.n1, 'f'); line(g.m2, g.n2, 'g');
      if (a.par) start = { s: 0 };
      else pt(a.S[0], a.S[1], 'S', 'Schnittpunkt $S$', `Im Schnittpunkt haben beide Geraden denselben Wert: Bei ${eq('x', a.S[0])} ist ${eq('f(x) = g(x)', a.S[1])}.`);
      break;
    case 'L9p': case 'L9n': same = true; line(g.mf, g.nf, 'f'); line(a.m, a.n, 'g');
      pt(g.P[0], g.P[1], 'P', 'Punkt $P$', `Die Gerade $g$ geht durch $P$: Für ${eq('x', g.P[0])} ist ${eq('y', g.P[1])}.`); break;
    default: return null;
  }
  const say = i => P[i].say, pack = (x, y) => ({ x, y, xs: P.map(p => p.x), ys: P.map(p => p.y), names: P.map(p => p.btn), say, lines: L });
  if (t.typ === 'L3') {                                       // Bild der Aufgabe behalten, das gedruckte Dreieck durch das bewegliche ersetzen
    const spec = Object.assign({}, t.ks.l, { points: [], lines: [], texts: [] });
    return { spec, f: pack(spec.x, spec.y), start };
  }
  const xs = P.map(p => p.x), ys = P.map(p => p.y).concat(same ? [g.nf] : []), big = Math.max(4, ...ys.map(Math.abs));
  L.forEach(l => { for (const x of [-2, 0, 1, 2, 3]) if (Math.abs(l.m * x + l.n) <= 1.3 * big) { xs.push(x); ys.push(l.m * x + l.n); } });   // Stück der Geraden, an dem das Steigungsdreieck Platz hat
  let x = axis(xs), y = axis(ys);
  if (same && x.step !== y.step) { const s = Math.max(x.step, y.step); x = axis(xs, s); y = axis(ys, s); }    // gleiche Teilung, damit die Normale senkrecht aussieht
  const pos = L.every(l => l.m > 0) ? 'ru' : L.every(l => l.m < 0) ? 'ro' : 'r';
  const graphs = L.map((l, j) => {                            // Name der Geraden am Rand: f rechts, g links, immer über der Linie
    const e = [(y.min - l.n) / l.m, (y.max - l.n) / l.m].sort((p, q) => p - q), xa = Math.max(x.min, e[0]), xb = Math.min(x.max, e[1]), at = j ? xa + .1 * (xb - xa) : xb - .1 * (xb - xa);
    return Object.assign({ f: v => l.m * v + l.n }, j ? { col: '#5b6475' } : {}, l.name ? { label: l.name, at: [at, l.m * at + l.n + .3 * y.step], anchor: l.m > 0 ? 'end' : 'start' } : {});
  });
  return { spec: { x, y, lsg: true, graphs, points: P.map(p => ({ x: p.x, y: p.y, label: p.name, pos })) }, f: pack(x, y), start };
}
return { bild };
})();
if (typeof module !== 'undefined') module.exports = MTB;
