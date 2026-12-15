/* mathe-tonak · Lineare und quadratische Funktionen: Bilder zu den Rechenaufgaben in der Hilfe
   (Nullstellen, Schnittpunkte, Scheitelpunkt, Punkte, Steigungsdreieck).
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

/* ---------- Parabeln (Q1–Q10): Scheitelpunkt, Nullstellen, y-Achsenabschnitt, gegebene Punkte, Schnittpunkte ---------- */
const GRAU = '#5b6475', TIEF = ['₁', '₂'];
const OFF = { ro: [25, -20], lo: [-25, -20], ru: [25, 22], lu: [-25, 22], r: [28, 0], l: [-28, 0], o: [0, -25], u: [0, 25] };   // Mitte der Beschriftung wie in koord.js
/* Beschriftungen dort, wo am meisten Platz ist: weit weg von Graphen, Achsen, Zahlen und voneinander */
function labels(P, G, x, y) {
  const ux = 100 / x.step, uy = 100 / y.step, samp = [], set = P.map(p => [p.x * ux, -p.y * uy]);
  G.forEach(g => { for (let i = 0; i <= 160; i++) { const v = Math.max(x.min, g.from === undefined ? x.min : g.from) + i / 160 * (x.max - x.min), w = g.f(v); if (w >= y.min && w <= y.max) samp.push([v * ux, -w * uy]); } });
  return P.map((p, i) => {
    let best = 'ro', top = -1; const X = p.x * ux, Y = -p.y * uy; if (!p.name) return 'ro';
    for (const k in OFF) {
      const a = X + OFF[k][0], b = Y + OFF[k][1], d = q => Math.hypot((q[0] - a) * .8, q[1] - b);
      if (a / ux < x.min || a / ux > x.max || -b / uy < y.min || -b / uy > y.max) continue;
      const s = Math.min(28, ...samp.map(d), ...set.filter((q, j) => j !== i).map(q => d(q) * .8), Math.abs(a) * .9, Math.abs(b), b > 0 && b < 45 ? 8 : 99, a < 0 && a > -40 ? 8 : 99);
      if (s > top + .5) { top = s; best = k; }
    }
    set.push([X + OFF[best][0], Y + OFF[best][1]]); return best;
  });
}
/* Platz für den Namen eines Graphen: im Bild, möglichst weit weg vom anderen Graphen und von den Achsen */
function nameAt(g, rest, x, y) {
  const ux = 100 / x.step, uy = 100 / y.step; let best = null, top = -1;
  for (let i = 4; i < 97; i++) {
    const v = x.min + i / 100 * (x.max - x.min), w = g(v), up = g(v + .01) > w; if (w < y.min + .1 * (y.max - y.min) || w > y.max - .12 * (y.max - y.min)) continue;
    const a = v * ux + (up ? -18 : 18), b = -w * uy - 12;                       // Mitte des Buchstabens
    const s = Math.min(60, Math.abs(a) * .9, Math.abs(b) * .9, b > 0 && b < 45 ? 5 : 99, ...rest.map(h => { let m = 99; for (let j = -8; j < 9; j++) { const q = v + j * 8 / ux; m = Math.min(m, Math.hypot(q * ux - a, -h(q) * uy - b)); } return m; }));
    if (s > top) { top = s; best = { at: [v + (up ? -10 : 10) / ux, w + 4 / uy], anchor: up ? 'end' : 'start' }; }
  }
  return best;
}
function parabel(t) {
  const g = t.giv, a = t.ans, P = [], G = [], V = [];
  const pt = (x, y, name, btn, say) => P.push({ x, y, name, btn, say });
  const fn = (A, B, C) => { const f = v => A * v * v + B * v + C; f.a = A; f.sx = A ? -B / (2 * A) : 0; f.sy = f(f.sx); return f; }, sp = (A, D, E) => fn(A, -2 * A * D, A * D * D + E);
  /* Stück der Parabel um den Scheitelpunkt, damit man die Form sieht */
  const zeig = (f, ext) => { G.push(Object.assign({ f }, ext)); if (!f.a) return; const k = Math.max(1, Math.round(Math.sqrt(4 / Math.abs(f.a)))); [-k, 0, k].forEach(o => V.push([f.sx + o, f(f.sx + o)])); };
  const S = (f, txt) => pt(f.sx, f.sy, 'S', 'Scheitelpunkt $S$', `Der Scheitelpunkt $S(${dez(f.sx)}|{${dez(f.sy)}})$ ist der ${f.a > 0 ? 'tiefste' : 'höchste'} Punkt der Parabel.${txt || ''}`);
  const sy = (f, txt) => { if (Math.abs(f.sx) > 1e-9) pt(0, f(0), '', 'y-Achsenabschnitt', `Bei $x = 0$ schneidet die Parabel die y-Achse: ${eq('y', f(0))}.${txt || ''}`); };
  const N = (xs, f) => xs.forEach((x, i) => pt(x, 0, 'N' + (xs.length > 1 ? TIEF[i] : ''), `Nullstelle $${xs.length > 1 ? 'x_' + (i + 1) : 'x'}$`,
    `An der Nullstelle ist $y = 0$. Die Parabel ${xs.length > 1 ? 'schneidet' : 'berührt'} die x-Achse bei ${eq('x', x)}.`));
  const auf = (p, nm) => pt(p[0], p[1], nm, `Punkt $${nm}$`, `Für ${eq('x', p[0])} ist ${eq('y', p[1])}. Der Punkt $${nm}$ liegt auf der Parabel.`);
  let f, xn, yn;
  switch (t.typ) {
    case 'Q1': zeig(f = sp(g.a, g.d, g.e)); S(f); break;
    case 'Q2': zeig(fn(1, 0, 0), { col: GRAU, dash: true }); zeig(f = sp(g.a, g.d, g.e)); S(f, ' Gestrichelt siehst du die Normalparabel mit dem Scheitelpunkt $(0|0)$.'); break;
    case 'Q4': f = sp(a.a, a.d, a.e); S(f); auf(g.P, 'P'); break;
    case 'Q5': f = fn(a.a, a.b, a.c); zeig(f); S(f, ' Du liest ihn in der Scheitelpunktform ab.'); sy(f, ' Das ist die Zahl ohne $x$ in der Normalform.'); break;
    case 'Q6': f = fn(g.a, g.b, g.c); zeig(f); S(f, ' Du liest ihn in der Scheitelpunktform ab.'); sy(f, ' Das ist die Zahl ohne $x$ in der Normalform.'); break;
    case 'Q7': f = fn(g.a, g.b, g.c); zeig(f); N(a.xs, f);
      S(f, a.xs.length === 2 ? ' Er liegt genau in der Mitte zwischen den Nullstellen.' : a.xs.length ? '' : ` Er liegt ${f.sy > 0 ? 'über' : 'unter'} der x-Achse und die Parabel ist nach ${f.a > 0 ? 'oben' : 'unten'} geöffnet. Darum gibt es keine Nullstelle.`); break;
    case 'Q8': f = sp(a.a, a.d, a.e); zeig(f); if (g.v) N(g.N, f); else S(f); auf(g.P, 'P'); break;
    case 'Q9': { const h = fn(...g.g); f = fn(...g.f); zeig(f, { label: 'f' }); zeig(h, { label: 'g', col: GRAU });
      a.S.forEach((p, i) => { const z = a.S.length > 1; pt(p[0], p[1], 'S' + (z ? TIEF[i] : ''), `${z ? 'Schnittpunkt' : 'Berührpunkt'} $S${z ? '_' + (i + 1) : ''}$`, `Hier haben beide Graphen denselben Wert: Bei ${eq('x', p[0])} ist ${eq('f(x) = g(x)', p[1])}.`); });
      if (!a.S.length) V.push([0, f(0)], [0, h(0)]); break; }
    case 'Q10': {
      if (g.v < 2) { f = fn(g.a, g.b, g.c); xn = 't'; yn = 'h'; const e = f.sx + Math.sqrt(-f.sy / g.a); G.push({ f, from: 0, to: e }); V.push([0, 0], [e, 0], [f.sx, f.sy]);
        if (g.v === 0) pt(f.sx, f.sy, 'S', 'Höchster Punkt $S$', `Nach ${eq('t', f.sx)} Sekunden ist der Ball am höchsten: ${eq('h', f.sy)} Meter.`);
        else pt(a.x, 0, 'N', 'Landung $N$', `Auf dem Boden ist die Höhe $0$. Das ist bei ${eq('t', a.x)} Sekunden.`);
        pt(0, g.c, '', 'Abwurf', `Zu Beginn ($t = 0$) ist der Ball ${eq('h', g.c)} Meter hoch.`); }
      else if (g.v === 2) { f = sp(a.a, 0, g.h); G.push({ f, from: -g.s, to: g.s }); V.push([-g.s, 0]); pt(0, g.h, 'S', 'Scheitelpunkt $S$', `In der Mitte ist der Bogen am höchsten: $${dez(g.h)}$ Meter.`);
        pt(g.s, 0, 'P', 'Ende des Bogens $P$', `Hier trifft der Bogen auf den Boden, $${dez(g.s)}$ Meter neben der Mitte.`); pt(g.x, a.y, 'Q', 'Gesuchte Höhe', `$${dez(g.x)}$ Meter neben der Mitte ist der Bogen ${eq('y', a.y)} Meter hoch.`); }
      else { f = fn(-2, g.U, 0); yn = 'A'; G.push({ f, from: 0, to: g.U / 2 }); V.push([0, 0], [g.U / 2, 0]); pt(a.x, a.y, 'S', 'Größte Fläche $S$', `Für ${eq('x', a.x)} Meter ist die Fläche am größten: ${eq('A', a.y)} Quadratmeter.`); }
      break;
    }
    default: return null;
  }
  const pack = (x, y) => ({ x, y, xs: P.map(p => p.x), ys: P.map(p => p.y), names: P.map(p => p.btn), say: i => P[i].say, lines: [] }), start = P.length ? { p: 0 } : null;
  if (t.typ === 'Q4') return { spec: t.ks.l, f: pack(t.ks.l.x, t.ks.l.y), start };
  const x = axis(P.map(p => p.x).concat(V.map(v => v[0]))), y = axis(P.map(p => p.y).concat(V.map(v => v[1])));
  if (xn) x.name = xn; if (yn) y.name = yn;
  if (t.typ === 'Q10' && g.v !== 2) { x.min = 0; y.min = 0; }
  const pos = labels(P, G, x, y);
  const graphs = G.map((q, i) => { if (!q.label) return q; const at = nameAt(q.f, G.filter((_, j) => j !== i).map(z => z.f), x, y); if (at) return Object.assign({}, q, at); const z = Object.assign({}, q); delete z.label; return z; });
  return { spec: { x, y, lsg: true, graphs, points: P.map((p, i) => ({ x: p.x, y: p.y, label: p.name, pos: pos[i] })) }, f: pack(x, y), start };
}

function bild(t) {
  if (t.typ.charAt(0) === 'Q') return t.typ === 'Q3' ? null : parabel(t);
  const g = t.giv, a = t.ans, L = [], P = [];
  const line = (m, n, name) => L.push({ m, n, name }), pt = (x, y, name, btn, say) => P.push({ x, y, name, btn, say });
  const sy = n => pt(0, n, '', 'y-Achsenabschnitt', `Bei $x = 0$ schneidet der Graph die y-Achse. Dort liest du ${eq('n', n)} ab.`);
  const auf = (p, nm) => pt(p[0], p[1], nm, `Punkt $${nm}$`, `Für ${eq('x', p[0])} ist ${eq('y', p[1])}. Der Punkt $${nm}$ liegt auf der Geraden.`);
  let start = { p: 0 }, same = false;
  switch (t.typ + (t.v || '')) {
    /* L13–L17: nur wo ein Bild beim Verstehen hilft; waagerechte und senkrechte Geraden ohne Steigungsdreieck */
    case 'L13wert': if (t.d === 2) return null; line(a.m, a.n, ''); pt(a.x, a.y, 'P', 'Punkt $P$', `Zur Stelle ${eq('x', a.x)} gehört der Funktionswert ${eq('y', a.y)}.`); break;
    case 'L14punkte': if (t.d === 2) return null; line(a.m, a.n, ''); auf(g.A, 'A'); auf(g.B, 'B'); start = { s: 0 }; break;
    case 'L14nP': line(a.m, a.n, ''); if (g.P) auf(g.P, 'P'); else pt(g.x0, 0, 'N', 'Nullstelle $N$', `An der Nullstelle ist $y = 0$: ${eq('x', g.x0)}.`); sy(a.n); break;
    case 'L14graph': line(a.m, a.n, ''); start = { s: 0 }; break;
    case 'L15nm': case 'L15punkte': case 'L15ursprung':
      if (a.m) line(a.m, a.n, ''); else start = null;
      if (t.v === 'punkte') { auf(g.A, 'A'); auf(g.B, 'B'); start = { p: 0 }; } else start = { s: 0 };
      if (a.n !== undefined && t.v !== 'ursprung') sy(a.n); break;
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
  if (t.typ === 'L3' || t.ks) {                               // Bild der Aufgabe behalten, das gedruckte Dreieck durch das bewegliche ersetzen
    const spec = Object.assign({}, t.ks.l, { points: [], lines: t.ks.l.lines.filter(l => l.x !== undefined), texts: [] }, t.v === 'punkte' ? { points: t.ks.l.points } : {});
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

/* ---------- L15 „Zeichnen ohne Wertetabelle“: Lösung in kleinen Schritten (Paul, 15.12.2026) ----------
   schritte(Aufgabe) -> [{ s: Satz, f: Formel (TeX) oder undefined, spec: Bild nach diesem Schritt oder undefined }] oder null.
   Jeder Schritt zeichnet höchstens eine Sache dazu: Punkt, nach rechts, nach oben oder unten, zweiter Punkt, Gerade. */
function schritte(t) {
  if (t.typ !== 'L15') return null;
  const g = t.giv, a = t.ans, l = t.ks.l, out = [], ein = n => n === 1 ? '$1$ Einheit' : '$' + dez(n) + '$ Einheiten';
  const P = (x, y) => '(' + dez(x) + '|' + (y < 0 ? '{' + dez(y) + '}' : dez(y)) + ')', zahl = v => (v < 0 ? '(' + dez(v) + ')' : dez(v));
  const da = { points: [], lines: [], texts: [], graphs: [] };
  const los = (s, f, neu) => {
    if (neu) Object.keys(neu).forEach(k => { da[k] = da[k].concat(neu[k]); });
    const leer = !da.points.length && !da.lines.length;
    out.push({ s, f, spec: leer ? undefined : Object.assign({}, t.ks.a, { lsg: true }, da) });
  };
  const zeile = r => r.t === 'row' ? r.l + ' = ' + r.r + (r.op ? ' \\quad | ' + r.op : '') : r.parts.map(p => p[0] === 'm' ? p[1] : '\\text{' + p[1] + '}').join('');
  const weg = (x, y) => (x ? ein(Math.abs(x)) + (x > 0 ? ' nach rechts' : ' nach links') : 'nicht zur Seite') + ', ' + (y ? ein(Math.abs(y)) + (y > 0 ? ' nach oben' : ' nach unten') : 'nicht nach oben oder unten');
  const ende = 'Lege das Lineal an beide Punkte. Zeichne eine lange Gerade, über die Punkte hinaus.';

  if (t.v === 'punkte') {
    const [A, B] = [g.A, g.B], pt = i => ({ points: [l.points[i]] });
    los('Trage $A$ ein. Vom Ursprung aus: ' + weg(A[0], A[1]) + '.', 'A' + P(A[0], A[1]), pt(0));
    los('Trage $B$ ein. Vom Ursprung aus: ' + weg(B[0], B[1]) + '.', 'B' + P(B[0], B[1]), pt(1));
    if (a.x !== undefined || a.m === 0) {
      const s = a.x !== undefined;
      los(ende, undefined, s ? { lines: l.lines } : { graphs: l.graphs });
      los(s ? 'Vergleiche die Koordinaten: $A$ und $B$ haben dieselbe x-Koordinate. Die Gerade ist senkrecht.' : 'Vergleiche die Koordinaten: $A$ und $B$ haben dieselbe y-Koordinate. Die Gerade ist waagerecht, also $m = 0$.');
      los(s ? 'Jeder Punkt der Geraden hat diese x-Koordinate. Das ist keine Funktion.' : 'Jeder Punkt der Geraden hat diese y-Koordinate.', s ? 'x = ' + dez(a.x) : 'y = f(x) = ' + dez(a.n));
      return out;
    }
    los(ende, undefined, { graphs: l.graphs });
    if (t.d < 2) {
      los('Suche die Stelle, an der die Gerade die y-Achse schneidet. Dort ist $x = 0$.', undefined, pt(2));
      los('Lies dort den y-Wert ab: $y = ' + dez(a.n) + '$.', 'S' + P(0, a.n));
      return out;
    }
    const mk = t.sol[0].r.split(' = '), mT = mk[mk.length - 1], nT = t.sol[1].r.split(' = ').pop();
    los('Den Schnittpunkt mit der y-Achse kannst du im Bild nicht sicher ablesen. Berechne deshalb zuerst die Steigung.', 'm = \\frac{y_2 - y_1}{x_2 - x_1}');
    los('Setze die Koordinaten von $A$ und $B$ ein.', 'm = ' + mk[0]);
    los('Rechne Zähler und Nenner aus und kürze, wenn es geht.', 'm = ' + mk.slice(1).join(' = '));
    los('Setze $m$ und den Punkt $B$ in $y = mx + n$ ein.', dez(B[1]) + ' = ' + mT + ' \\cdot ' + zahl(B[0]) + ' + n');
    los('Löse nach $n$ auf.', 'n = ' + t.sol[1].r);
    los('Schreibe die Gleichung auf. Prüfe am Bild: Die Gerade schneidet die y-Achse bei $' + nT + '$.', zeile(t.sol[2]));
    return out;
  }

  const [w, h] = l.lines, q = w.x2 - w.x1, p = h.y2 - h.y1, n = w.y1, [tq, tp] = l.texts;
  const bruch = (p < 0 ? '-' : '') + '\\frac{' + Math.abs(p) + '}{' + q + '}';
  if (t.d === 2) {                                            // erst zur Gleichung y = mx + n
    if (t.v === 'nm') {
      const r = t.sol;
      los('Bringe den Summanden mit $x$ auf die andere Seite.', zeile(r[0]));
      los('Teile beide Seiten durch die Zahl vor $y$.', zeile(r[1]));
      los('Jetzt steht die Gleichung in der Form $y = mx + n$ da.', zeile(r[2]));
    } else if (g.P) {
      los('Die Gerade geht durch den Ursprung, also ist $n = 0$.', 'y = mx');
      los('Setze den Punkt $P$ ein und teile durch die Zahl vor $m$.', zeile(t.sol[0]));
      los('So groß ist die Steigung. Schreibe die Gleichung auf.', zeile(t.sol[1]) + ', \\quad ' + zeile(t.sol[2]));
    } else {
      los('Parallele Geraden haben dieselbe Steigung. Lies $m$ bei $g$ ab.', zeile(t.sol[0]));
      los('Die Gerade geht durch den Ursprung, also ist $n = 0$.', zeile(t.sol[1]));
    }
  }
  const mZ = t.d < 2 ? t.sol[1].parts[0][1] : 'm = ' + (q === 1 ? p + ' = ' : '') + bruch;
  if (t.v === 'nm') los('Lies $n$ ab. Das ist die Zahl ohne $x$. Sie sagt, wo die Gerade die y-Achse schneidet.', 'n = ' + dez(n));
  else if (t.d < 2) los('In der Gleichung steht keine Zahl ohne $x$. Also ist $n = 0$.', 'n = 0');
  const start = l.points.filter(z => z.x === 0 && z.y === n), nenner = l.points.filter(z => z.label === 'P');
  los(n ? 'Markiere den Startpunkt auf der y-Achse.' : 'Markiere den Startpunkt. Das ist der Ursprung.', P(0, n), { points: start });
  los('Lies $m$ ab, das ist die Zahl vor dem $x$. Schreibe sie als Bruch.', mZ);
  los('Der Nenner heißt: ' + ein(q) + ' nach rechts. Der Zähler heißt: ' + ein(Math.abs(p)) + (p > 0 ? ' nach oben.' : ' nach unten, weil $m$ negativ ist.'));
  los('Gehe vom Startpunkt ' + ein(q) + ' nach rechts. Eine Einheit sind zwei Kästchen.', undefined, { lines: [w], texts: [tq] });
  los('Gehe von dort ' + ein(Math.abs(p)) + (p > 0 ? ' nach oben.' : ' nach unten.'), undefined, { lines: [h], texts: [tp] });
  los('Hier liegt der zweite Punkt. Markiere ihn.', P(q, n + p), { points: [l.points.find(z => z.x === q && z.y === n + p) || { x: q, y: n + p }] });
  los(ende, undefined, { graphs: l.graphs, points: nenner.filter(z => z.x !== q) });
  if (nenner.length) los('Kontrolle: $P$ muss auf der Geraden liegen.', 'P' + P(g.P[0], g.P[1]));
  return out;
}
return { bild, schritte };
})();
if (typeof module !== 'undefined') module.exports = MTB;
