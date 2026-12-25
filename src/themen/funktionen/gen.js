/* mathe-tonak · Lineare und quadratische Funktionen · Aufgabengeneratoren mit Lösungswegen
   Lineare Funktionen L1–L12 und quadratische Funktionen Q1–Q10 (Steckbrief, Festlegungen vom 11.12.2026),
   dazu L13–L21 (Schwerpunkt „Verstehen und Anwenden“, 15.12.2026).
   Läuft im Browser und in Node. Aufgaben werden rückwärts konstruiert: erst Steigung, y-Achsenabschnitt,
   Punkte wählen, dann die Aufgabe bauen. Notation: f(x) = mx + n, Punkte P(2|5), Dezimalkomma. */
var MT = (function () {
'use strict';

/* ---------- Zufall (reproduzierbar über die Blattnummer, wie bei Gleichungen) ---------- */
function makeRng(seed) {
  var a = (Math.imul(seed + 1, 2654435761) ^ 0x5bd1e995) >>> 0;
  function f() {
    a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  var R = {
    f: f,
    int: function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); },
    pick: function (arr) { return arr[Math.floor(f() * arr.length)]; },
    sign: function () { return f() < 0.5 ? -1 : 1; },
    nz: function (lo, hi) { var v; do { v = R.int(lo, hi); } while (v === 0); return v; },
    shuffle: function (arr) { var b = arr.slice(); for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
  };
  return R;
}

/* ---------- Brüche ---------- */
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
function F(n, d) {
  if (!(this instanceof F)) return new F(n, d);
  if (d === undefined) d = 1;
  if (d < 0) { n = -n; d = -d; }
  var g = gcd(n, d); this.n = n / g; this.d = d / g;
}
F.of = function (x) { return x instanceof F ? x : new F(x, 1); };
F.prototype.add = function (o) { o = F.of(o); return new F(this.n * o.d + o.n * this.d, this.d * o.d); };
F.prototype.sub = function (o) { return this.add(F.of(o).neg()); };
F.prototype.mul = function (o) { o = F.of(o); return new F(this.n * o.n, this.d * o.d); };
F.prototype.div = function (o) { o = F.of(o); return new F(this.n * o.d, this.d * o.n); };
F.prototype.neg = function () { return new F(-this.n, this.d); };
F.prototype.abs = function () { return new F(Math.abs(this.n), this.d); };
F.prototype.v = function () { return this.n / this.d; };
F.prototype.isInt = function () { return this.d === 1; };
F.prototype.isZero = function () { return this.n === 0; };
F.prototype.sgn = function () { return Math.sign(this.n); };
F.prototype.eq = function (o) { o = F.of(o); return this.n === o.n && this.d === o.d; };

/* ---------- Zahlen als LaTeX ---------- */
function terminating(f) { var d = f.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 && f.d <= 1000; }
function decStr(x, places) {
  var s = places === undefined ? String(Math.round(x * 1e6) / 1e6) : x.toFixed(places);
  if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
  return s.replace('.', '{,}');
}
/* st 'f': Bruch · st 'd': Dezimalzahl, wenn sie abbricht (sonst Bruch) */
function T(f, st) {
  f = F.of(f);
  if (f.isInt()) return String(f.n);
  if (st === 'd' && terminating(f)) return decStr(f.v());
  return (f.n < 0 ? '-' : '') + '\\frac{' + Math.abs(f.n) + '}{' + f.d + '}';
}
function PT(f, st) { var t = T(f, st); return t.charAt(0) !== '-' ? t : t.indexOf('frac') >= 0 ? '\\left(' + t + '\\right)' : '(' + t + ')'; }
/* Ergebnis: exakt, mit TR gerundet auf 2 Nachkommastellen, wenn die Zahl nicht abbricht */
function exact(f) { f = F.of(f); return f.isInt() || terminating(f); }
function res(f, tr, st) { f = F.of(f); return tr && !exact(f) ? decStr(f.v(), 2) : T(f, st || 'd'); }
function rel(f, tr) { return tr && !exact(f) ? '\\approx' : '='; }
/* Punkt; negatives y in {…}, damit KaTeX das Minus als Vorzeichen setzt (kein Abstand, kein Zeilenumbruch) */
function pt(name, x, y, tr, st) { var b = res(y, tr, st); return name + '(' + res(x, tr, st) + '|' + (b.charAt(0) === '-' ? '{' + b + '}' : b) + ')'; }

/* mx + n als LaTeX; nFirst: "4 - 0,5x" */
function mxTex(m, st) { m = F.of(m); return m.eq(1) ? 'x' : m.eq(-1) ? '-x' : T(m, st) + 'x'; }
function linTex(m, n, st, nFirst) {
  m = F.of(m); n = F.of(n);
  if (m.isZero()) return T(n, st);
  if (n.isZero()) return mxTex(m, st);
  if (nFirst) return T(n, st) + (m.sgn() > 0 ? ' + ' : ' - ') + mxTex(m.abs(), st);
  return mxTex(m, st) + (n.sgn() > 0 ? ' + ' : ' - ') + T(n.abs(), st);
}
function fnTex(name, m, n, st, nFirst) { return name + '(x) = ' + linTex(m, n, st, nFirst); }
/* m · x0 + n ausgeschrieben (zum Einsetzen) */
function substTex(m, n, x0, st) {
  m = F.of(m); n = F.of(n);
  var a = m.eq(1) ? PT(x0, st) : m.eq(-1) ? '-' + PT(x0, st) : T(m, st) + ' \\cdot ' + PT(x0, st);
  return n.isZero() ? a : a + (n.sgn() > 0 ? ' + ' : ' - ') + T(n.abs(), st);
}
/* Rechenzeichen rechts vom Strich */
function opSub(v, st) { v = F.of(v); return v.sgn() > 0 ? '-' + T(v, st) : '+' + T(v.neg(), st); }
function opSubX(m, st) { m = F.of(m); return m.sgn() > 0 ? '-' + mxTex(m, st) : '+' + mxTex(m.neg(), st); }
function divOp(a, st) {
  a = F.of(a);
  if (a.n === 1 && a.d > 1) return '\\cdot ' + a.d;
  if (a.n === -1 && a.d > 1) return '\\cdot (-' + a.d + ')';
  if (a.isInt()) return a.n < 0 ? '{:}\\,(' + a.n + ')' : '{:}\\,' + a.n;
  if (st === 'd' && terminating(a)) return '{:}\\,' + PT(a, 'd');
  return '\\cdot ' + PT(F(1).div(a), 'f');
}

/* ---------- Lösungsweg: Zeilen wie bei Gleichungen ---------- */
// {t:'row', l, r, op, rel} untereinander am = ausgerichtet · {t:'line', parts:[['m', tex] | ['t', text]]}
function Ctx() { this.rows = []; }
Ctx.prototype.row = function (l, r, op, rl) { this.rows.push({ t: 'row', l: l, r: r, op: op || '', rel: rl || '=' }); };
Ctx.prototype.line = function () { this.rows.push({ t: 'line', parts: Array.prototype.slice.call(arguments) }); };

/* y0 = m·x0 + n nach n auflösen (Punkt einsetzen) */
function insertN(c, m, x0, y0, st) {
  m = F.of(m); x0 = F.of(x0); y0 = F.of(y0);
  c.row('y', 'mx + n');
  if (x0.isZero()) { c.row(T(y0, st), T(m, st) + ' \\cdot 0 + n'); c.row('n', T(y0, st)); return y0; }
  c.row(T(y0, st), substTex(m, 0, x0, st) + ' + n');
  var mx = m.mul(x0);
  c.row(T(y0, st), T(mx, st) + ' + n', opSub(mx, st));
  var n = y0.sub(mx); c.row('n', T(n, st));
  return n;
}

/* ---------- Koordinatensystem passend zur Geraden (1 Einheit = 1 cm) ---------- */
var INK = '#111';
function yRange(fn, xmin, xmax, need) {
  var a = fn(xmin), b = fn(xmax), lo = Math.max(-3, Math.min(-1, Math.floor(Math.min(a, b)))), hi = Math.min(3, Math.max(1, Math.ceil(Math.max(a, b))));
  (need || []).forEach(function (y) { lo = Math.min(lo, Math.floor(y)); hi = Math.max(hi, Math.ceil(y)); });
  return [lo, hi];
}
/* Achsen: x immer −3,5 … 3,5 bei 1 cm je Einheit → jedes Bild ist genau 80 mm breit wie die Rechenfelder.
   Die Themenseite darf den y-Bereich vergrößern (a und b gleich hoch, freier Platz der Seite). */
var XR = [-3.5, 3.5];
function ksBase(xr, yr) { return { x: { min: xr[0], max: xr[1], box: 2 }, y: { min: yr[0], max: yr[1], box: 2 } }; }
/* Steigungsdreieck ab (x0|y0): q nach rechts, p nach oben/unten (blau, mit Zahlen) */
function triangle(x0, y0, m) {
  var p = m.n, q = m.d, x1 = x0 + q, y1 = y0 + p;
  return { lines: [{ x1: x0, y1: y0, x2: x1, y2: y0, w: 3 }, { x1: x1, y1: y0, x2: x1, y2: y1, w: 3 }],
    texts: [{ x: x0 + q / 2, y: p > 0 ? y0 - 0.42 : y0 + 0.14, t: String(q), anchor: 'middle' },
      { x: x1 + 0.14, y: y0 + p / 2 - 0.12, t: String(p).replace('-', '−'), anchor: 'start' }] };
}
/* Startpunkt fürs Steigungsdreieck: ganzzahlig auf der Geraden und ganz im Bild, (0|n) bevorzugt */
function triStart(m, n, xr, yr) {
  var c = [0, -1, 1, -2, 2, -3, 3];
  for (var i = 0; i < c.length; i++) {
    var x0 = c[i] * m.d, y0 = m.mul(x0).add(n);
    if (!y0.isInt()) continue;
    var x1 = x0 + m.d, y1 = y0.v() + m.n;
    if (x0 >= xr[0] && x1 <= xr[1] && Math.min(y0.v(), y1) >= yr[0] && Math.max(y0.v(), y1) <= yr[1]) return [x0, y0.v()];
  }
  return null;
}

/* ---------- Steigungen nach Schwierigkeit ---------- */
function fracSlope(R, dens, maxAbs) {
  var q, p;
  do { q = R.pick(dens); p = R.nz(-maxAbs * q, maxAbs * q); } while (gcd(p, q) !== 1 || p % q === 0);
  return F(p, q);
}

/* ---------- Aufgabentypen ---------- */
// kind: calc = Rechenfeld · draw = Wertetabelle + leeres Koordinatensystem · read = Koordinatensystem mit Graph + Rechenfeld
// tx: Aufgabe ist Text (darf umbrechen)
var TYPES = [
  { id: 'L1', name: 'Steigung und y-Achsenabschnitt', kind: 'calc', txt: 'Gib die Steigung $m$ und den y-Achsenabschnitt $n$ an.' },
  { id: 'L2', name: 'Graph zeichnen', kind: 'draw', txt: 'Lege eine Wertetabelle an und zeichne den Graphen.' },
  { id: 'L3', name: 'Funktionsgleichung ablesen', kind: 'read', txt: 'Gib die Funktionsgleichung der Geraden an.' },
  { id: 'L4', name: 'Gerade aus Punkt und Steigung', kind: 'calc', txt: 'Bestimme die Funktionsgleichung der Geraden mit der Steigung $m$ durch den Punkt $P$.' },
  { id: 'L5', name: 'Gerade durch zwei Punkte', kind: 'calc', txt: 'Bestimme die Funktionsgleichung der Geraden durch die Punkte $A$ und $B$.' },
  { id: 'L6', name: 'Nullstelle', kind: 'calc', txt: 'Berechne die Nullstelle der Funktion.' },
  { id: 'L7', name: 'Punktprobe', kind: 'calc', txt: 'Prüfe, ob der Punkt $P$ auf dem Graphen von $f$ liegt.' },
  { id: 'L8', name: 'Schnittpunkt zweier Geraden', kind: 'calc', txt: 'Berechne den Schnittpunkt der Geraden $f$ und $g$.', tx: true },
  { id: 'L9p', name: 'Parallele Gerade', kind: 'calc', txt: 'Bestimme die Gleichung der Geraden $g$, die parallel zu $f$ ist und durch den Punkt $P$ verläuft.', tx: true },
  { id: 'L9n', name: 'Normale', kind: 'calc', txt: 'Bestimme die Gleichung der Normalen $g$ zu $f$ durch den Punkt $P$. Die Normale steht senkrecht auf $f$: $m_f \\cdot m_g = -1$.', tx: true },
  { id: 'L10', name: 'Steigung in Prozent', kind: 'calc', txt: 'Rechne mit der Steigung in Prozent: $12\\,\\%$ Steigung heißt $m = 0{,}12$.', tx: true },
  { id: 'L11', name: 'Steigungswinkel', kind: 'calc', txt: 'Berechne den Steigungswinkel $\\alpha$ bzw. die Steigung $m$. Es gilt $\\tan \\alpha = m$.', tx: true },
  { id: 'L12', name: 'Anwendung', kind: 'calc', txt: 'Löse die Anwendungsaufgabe.', tx: true }
];
var TIDX = {}; TYPES.forEach(function (t, i) { TIDX[t.id] = i; });

var GEN = {};

GEN.L1 = function (R, d) {
  var m, n, st = 'f', nFirst = false;
  if (d === 0) { m = F(R.nz(-5, 5)); n = F(R.int(-9, 9)); }
  else if (d === 1) {
    if (R.f() < 0.6) { m = fracSlope(R, [2, 3, 4, 5], 2); n = F(R.int(-9, 9)); }
    else { m = F(R.nz(-5, 5)); n = F(R.nz(-9, 9)); nFirst = true; }
  } else { m = F(R.pick([-15, -5, -3, 3, 5, 15, 25, -25]), 10); n = F(R.nz(-19, 19), 2); st = 'd'; nFirst = R.f() < 0.5; }
  var c = new Ctx(); c.line(['m', 'm = ' + T(m, st) + ', \\quad n = ' + T(n, st)]);
  return { q: '$' + fnTex('f', m, n, st, nFirst) + '$', sol: c.rows, giv: { m: m.v(), n: n.v() }, ans: { m: m.v(), n: n.v() } };
};

GEN.L2 = function (R, d, tr) {
  var m, n, st = 'f', nFirst = false;
  if (d === 0) { m = F(R.nz(-2, 2)); n = F(R.int(-2, 2)); }
  else if (d === 1 || R.f() < 0.5) { var q = R.pick([2, 3]); m = F(R.pick(q === 2 ? [1, -1, 3, -3] : [1, -1, 2, -2]), q); n = F(R.int(-2, 2)); }
  else { m = F(R.pick([1, -1, 3, -3]), 2); n = F(R.nz(-2, 3)); st = 'd'; nFirst = true; }
  var fn = function (x) { return m.v() * x + n.v(); }, xr = XR;
  var all = m.d === 3 ? [-3, 0, 3] : [-3, -2, -1, 0, 1, 2, 3], inY = function (h) { return all.filter(function (x) { return Math.abs(fn(x)) <= h; }); };
  var xs = inY(3); if (xs.length < 3) xs = inY(4);                  // Bild bis ±3 reicht, wenn drei Punkte hineinpassen (zwei Zeilen je Seite)
  var ys = xs.map(function (x) { return m.mul(x).add(n); });
  var yr = yRange(fn, -3, 3, ys.map(function (y) { return y.v(); }));
  var base = ksBase(xr, yr), sl = Object.assign({}, base, { lsg: true, graphs: [Object.assign({ f: fn, label: 'f' }, labelAt(fn, xr, yr))],
    points: [], lines: [], texts: [] });
  xs.forEach(function (x, i) { var y = ys[i].v(); if (y >= yr[0] && y <= yr[1]) sl.points.push({ x: x, y: y }); });
  var s0 = triStart(m, n, xr, yr); if (s0) { var tri = triangle(s0[0], s0[1], m); sl.lines = tri.lines; sl.texts = tri.texts; }
  /* Nebenrechnung zur Wertetabelle (zwei Beispiele); das Feld dafür setzt die Themenseite nur, wenn auf der Seite Platz ist */
  var nb = new Ctx(); xs.filter(function (x) { return x !== 0; }).slice(0, 2).forEach(function (x) {
    var y = m.mul(x).add(n); nb.row('f(' + x + ')', substTex(m, n, x, st) + ' ' + rel(y, tr) + ' ' + res(y, tr, 'd')); });
  return { q: '$' + fnTex('f', m, n, st, nFirst) + '$', sol: [], nb: nb.rows, tab: { xs: xs.map(String), ys: ys.map(function (y) { return (rel(y, tr) === '=' ? '' : '\\approx ') + res(y, tr, 'd'); }) },
    ks: { a: base, l: sl }, giv: { m: m.v(), n: n.v(), xs: xs }, ans: { ys: ys.map(function (y) { return y.v(); }) } };
};
/* Platz für den Namen des Graphen: möglichst weit rechts, oberhalb der Geraden (steigend: links davon, fallend: rechts),
   nicht auf der x-Achse und ihren Zahlen; frei(x, y): zusätzliche Bedingung an die Stelle (L15) */
function labelAt(fn, xr, yr, frei) {
  var up = fn(1) > fn(0), o = up ? -0.12 : 0.12, anchor = up ? 'end' : 'start';
  for (var k = 0; k < 2; k++) for (var x = xr[1] - 0.25; x > xr[0] + 0.5; x -= 0.25) {
    var y = fn(x), b = y + 0.12;
    if (y > yr[0] + 0.3 && y < yr[1] - 0.3 && (k || (Math.abs(b) > 0.7 && Math.abs(x) > 0.6 && (!frei || frei(x + o, b))))) return { at: [x + o, b], anchor: anchor };
  }
  return { at: [xr[0] + 0.2, yr[1] - 0.4], anchor: 'start' };
}

GEN.L3 = function (R, d, tr) {
  var m, n, A, B, q, p;
  if (d < 2) {
    if (d === 0) m = F(R.pick([1, -1, 2, -2, 3, -3])); else { q = R.pick([2, 3]); m = F(R.pick(q === 2 ? [1, -1, 3, -3] : [1, -1, 2, -2]), q); }
    n = F(R.int(-2, 2)); A = [F(0), n]; B = [F(m.d), n.add(m.n)];
  } else {
    do { q = R.pick([2, 3]); p = R.pick(q === 2 ? [1, -1, 3, -3] : [1, -1, 2, -2]); m = F(p, q); var x1 = R.pick([-3, -2, -1, 1]); var y1 = F(R.int(-2, 2)); n = y1.sub(m.mul(x1)); A = [F(x1), y1]; B = [F(x1 + q), y1.add(p)]; }
    while (n.isInt() || B[0].v() > 3 || B[0].v() === 0 || Math.abs(n.v()) > 3.5 || Math.abs(B[1].v()) > 4);
  }
  var fn = function (x) { return m.v() * x + n.v(); }, xr = XR;
  var ys = [A[1].v(), B[1].v(), 0], yr = [Math.floor(Math.min.apply(null, ys)) - 1, Math.ceil(Math.max.apply(null, ys)) + 1];   // nur so hoch wie nötig
  var base = ksBase(xr, yr), ga = Object.assign({}, base, { graphs: [{ f: fn }] });
  var gl = Object.assign({}, base, { lsg: true, graphs: [{ f: fn, col: INK }], points: [{ x: A[0].v(), y: A[1].v() }, { x: B[0].v(), y: B[1].v() }] });
  var tri = triangle(A[0].v(), A[1].v(), m); gl.lines = tri.lines; gl.texts = tri.texts;
  var c = new Ctx(), dy = B[1].sub(A[1]), dx = B[0].sub(A[0]);
  if (d < 2) {
    c.line(['t', 'Schnittpunkt mit der y-Achse: '], ['m', 'n = ' + T(n)]);
    var fr = '\\frac{' + T(dy) + '}{' + T(dx) + '}';
    c.row('m', '\\frac{\\Delta y}{\\Delta x} = ' + fr + (T(m) !== fr ? ' = ' + T(m) : ''));
  } else {
    c.line(['t', 'Zwei Gitterpunkte ablesen: '], ['m', pt('A', A[0], A[1]) + ', \\; ' + pt('B', B[0], B[1])]);
    c.row('m', '\\frac{' + T(B[1]) + ' - ' + PT(A[1]) + '}{' + T(B[0]) + ' - ' + PT(A[0]) + '} = ' + T(m));
    insertN(c, m, A[0], A[1], 'f');
  }
  c.line(['m', fnTex('f', m, n, 'f')]);
  return { q: '', sol: c.rows, ks: { a: ga, l: gl }, giv: { A: [A[0].v(), A[1].v()], B: [B[0].v(), B[1].v()] }, ans: { m: m.v(), n: n.v() } };
};

GEN.L4 = function (R, d) {
  var m, x0, y0, st = 'f';
  if (d === 0) { m = F(R.nz(-5, 5)); x0 = F(R.nz(-4, 4)); y0 = m.mul(x0).add(R.int(-8, 8)); }
  else if (d === 1) { m = fracSlope(R, [2, 3, 4], 2); x0 = F(m.d * R.nz(-2, 2)); y0 = m.mul(x0).add(R.int(-6, 6)); }
  else if (R.f() < 0.5) { do { m = fracSlope(R, [2, 3, 4, 5], 2); x0 = F(R.nz(-4, 4)); } while (x0.n % m.d === 0); y0 = F(R.int(-5, 5)); }
  else { m = F(R.pick([-3, -1, 1, 3]), 2); x0 = F(R.pick([-7, -5, -3, -1, 1, 3, 5, 7]), 2); y0 = F(R.int(-5, 5)); st = 'd'; }
  var c = new Ctx(), n = insertN(c, m, x0, y0, st);
  c.line(['m', fnTex('f', m, n, st)]);
  return { q: '$m = ' + T(m, st) + ', \\; ' + pt('P', x0, y0, false, st) + '$', sol: c.rows, giv: { m: m.v(), P: [x0.v(), y0.v()] }, ans: { m: m.v(), n: n.v() } };
};

GEN.L5 = function (R, d) {
  var m, x1, x2, y1, y2, st = 'f', j;
  if (d === 0) { m = F(R.nz(-4, 4)); x1 = F(R.int(-4, 4)); do { x2 = x1.add(R.nz(-3, 3)); } while (Math.abs(x2.v()) > 6); var n0 = R.int(-6, 6); y1 = m.mul(x1).add(n0); y2 = m.mul(x2).add(n0); }
  else {
    m = fracSlope(R, d === 1 ? [2, 3, 4] : [2, 3, 4, 5], 2); j = R.pick([1, 2, -1]);
    x1 = d === 1 ? F(R.int(-4, 4)) : F(R.pick([-7, -5, -3, -1, 1, 3, 5]), 2); y1 = F(R.int(-5, 5));
    if (d === 2 && R.f() < 0.5) y1 = F(R.pick([-7, -5, -3, -1, 1, 3, 5, 7]), 2);
    x2 = x1.add(m.d * j); y2 = y1.add(m.n * j); if (d === 2) st = 'd';
  }
  var c = new Ctx(), dy = y2.sub(y1), dx = x2.sub(x1), steps = [];
  c.row('m', '\\frac{y_2 - y_1}{x_2 - x_1}');
  steps.push('\\frac{' + T(y2, st) + ' - ' + PT(y1, st) + '}{' + T(x2, st) + ' - ' + PT(x1, st) + '}');
  steps.push('\\frac{' + T(dy, st) + '}{' + T(dx, st) + '}');
  steps.push(T(m, st));
  steps.filter(function (s, i) { return i === 0 || s !== steps[i - 1]; }).forEach(function (s) { c.row('', s); });
  var n = insertN(c, m, x1, y1, st);
  c.line(['m', fnTex('f', m, n, st)]);
  return { q: '$' + pt('A', x1, y1, false, st) + ', \\; ' + pt('B', x2, y2, false, st) + '$', sol: c.rows, giv: { A: [x1.v(), y1.v()], B: [x2.v(), y2.v()] }, ans: { m: m.v(), n: n.v() } };
};

GEN.L6 = function (R, d, tr) {
  var m, x0, st = 'd';
  if (d === 0) { m = F(R.nz(-5, 5)); x0 = F(R.nz(-6, 6)); }
  else if (d === 1) {
    if (R.f() < 0.5) { m = F(R.pick([2, 4, -2, -4, 5, -5])); x0 = F(R.pick([-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]), 2); }
    else { m = fracSlope(R, [2, 3, 4], 2); x0 = F(m.d * R.nz(-3, 3)); st = 'f'; }
  } else { m = fracSlope(R, [2, 3, 4, 5], 2); do { x0 = F(R.nz(-9, 9), R.pick([2, 3, 4, 5])); } while (x0.isInt()); st = 'f'; }
  var n = m.mul(x0).neg(), c = new Ctx();
  if (st === 'd' && !(terminating(n) && terminating(m))) st = 'f';
  if (n.isZero()) { c.row('0', mxTex(m, st), divOp(m, st)); c.row('x', '0'); }
  else {
    c.row('0', linTex(m, n, st), opSub(n, st));
    if (m.eq(1)) c.row('x', T(n.neg(), st));
    else { c.row(T(n.neg(), st), mxTex(m, st), divOp(m, st)); c.row('x', res(x0, tr, st), '', rel(x0, tr)); }
  }
  c.line(['m', pt('N', x0, 0, tr, st)]);
  return { q: '$' + fnTex('f', m, n, st) + '$', sol: c.rows, giv: { m: m.v(), n: n.v() }, ans: { x0: x0.v() } };
};

GEN.L7 = function (R, d) {
  var m, n, x0, st = 'f';
  if (d === 0) { m = F(R.nz(-4, 4)); x0 = F(R.nz(-5, 5)); }
  else if (R.f() < 0.6) { m = fracSlope(R, [2, 3, 4], 2); x0 = F(m.d * R.nz(-2, 2)); }
  else { m = F(R.pick([-15, -5, 5, 15, 25]), 10); x0 = F(R.nz(-6, 6)); st = 'd'; }
  n = F(R.int(-6, 6));
  var on = R.f() < 0.5, fx = m.mul(x0).add(n), y0 = on ? fx : fx.add(R.nz(-3, 3)), c = new Ctx();
  c.row('f(' + T(x0, st) + ')', substTex(m, n, x0, st));
  c.row('', T(fx, st));
  if (on) c.line(['m', T(fx, st) + ' = ' + T(y0, st) + ' \\;\\Rightarrow'], ['t', ' P liegt auf dem Graphen.']);
  else c.line(['m', T(fx, st) + ' \\neq ' + T(y0, st) + ' \\;\\Rightarrow'], ['t', ' P liegt nicht auf dem Graphen.']);
  return { q: '$' + fnTex('f', m, n, st) + ', \\; ' + pt('P', x0, y0, false, st) + '$', sol: c.rows, giv: { m: m.v(), n: n.v(), P: [x0.v(), y0.v()] }, ans: { on: on } };
};

GEN.L8 = function (R, d, tr) {
  var m1, m2, n1, n2, xs, ys, st = 'f', par = false;
  if (d < 2) { xs = F(R.int(-4, 4)); ys = F(R.int(-5, 5)); m1 = F(R.nz(-4, 4)); do { m2 = F(R.nz(-4, 4)); } while (m2.eq(m1)); }
  else if (R.f() < 0.2) { par = true; m1 = m2 = fracSlope(R, [2, 3], 2); n1 = F(R.int(-6, 6)); do { n2 = F(R.int(-6, 6)); } while (n2.eq(n1)); }
  else { m1 = F(R.nz(-4, 4)); do { m2 = fracSlope(R, [2, 3, 4], 2); } while (m2.eq(m1)); xs = F(R.nz(-4, 4) * m2.d); if (R.f() < 0.4) xs = F(R.nz(-9, 9), 2); ys = F(R.int(-5, 5)); }
  if (!par) { n1 = ys.sub(m1.mul(xs)); n2 = ys.sub(m2.mul(xs)); }
  var c = new Ctx();
  c.line(['m', 'f(x) = g(x)']);
  c.row(linTex(m1, n1, st), linTex(m2, n2, st), opSubX(m2, st));
  var dm = m1.sub(m2);
  if (par) {
    c.row(T(n1, st), T(n2, st));
    c.line(['t', 'Widerspruch: gleiche Steigung, verschiedene y-Achsenabschnitte. Die Geraden sind parallel, es gibt keinen Schnittpunkt.']);
    return { q: '$f(x) = ' + linTex(m1, n1, st) + '$ und $g(x) = ' + linTex(m2, n2, st) + '$', sol: c.rows, giv: { m1: m1.v(), n1: n1.v(), m2: m2.v(), n2: n2.v() }, ans: { par: true } };
  }
  var rhs = n2.sub(n1);
  if (!n1.isZero()) c.row(linTex(dm, n1, st), T(n2, st), opSub(n1, st));
  if (!dm.eq(1)) c.row(mxTex(dm, st), T(rhs, st), divOp(dm, st));
  c.row('x', res(xs, tr), '', rel(xs, tr));
  c.row('f(' + res(xs, tr) + ')', substTex(m1, n1, xs, st));
  c.row('', res(ys, tr), '', rel(ys, tr));
  c.line(['m', pt('S', xs, ys, tr)]);
  return { q: '$f(x) = ' + linTex(m1, n1, st) + '$ und $g(x) = ' + linTex(m2, n2, st) + '$', sol: c.rows, giv: { m1: m1.v(), n1: n1.v(), m2: m2.v(), n2: n2.v() }, ans: { par: false, S: [xs.v(), ys.v()] } };
};

GEN.L9p = function (R, d) {
  var m = d === 0 ? F(R.nz(-4, 4)) : fracSlope(R, [2, 3, 4], 2), nf = F(R.int(-6, 6)), x0 = F(m.d * R.nz(-2, 2)), y0;
  do { y0 = m.mul(x0).add(R.int(-6, 6)); } while (y0.eq(m.mul(x0).add(nf)));
  var c = new Ctx();
  c.line(['t', 'parallel '], ['m', '\\Rightarrow m_g = m_f = ' + T(m)]);
  var n = insertN(c, m, x0, y0, 'f');
  c.line(['m', fnTex('g', m, n, 'f')]);
  return { q: '$' + fnTex('f', m, nf, 'f') + ', \\; ' + pt('P', x0, y0) + '$', sol: c.rows, giv: { mf: m.v(), nf: nf.v(), P: [x0.v(), y0.v()] }, ans: { m: m.v(), n: n.v() } };
};

GEN.L9n = function (R, d) {
  var mf = R.pick([F(2), F(-2), F(3), F(-3), F(4), F(-4), F(1, 2), F(-1, 2), F(1, 3), F(-1, 3), F(2, 3), F(-2, 3), F(3, 2), F(-3, 2), F(1), F(-1), F(1, 4), F(-3, 4)]);
  var mg = F(-1).div(mf), nf = F(R.int(-6, 6)), x0 = F(mg.d * R.nz(-2, 2)), y0 = mg.mul(x0).add(R.int(-5, 5));
  var c = new Ctx();
  c.row('m_f \\cdot m_g', '-1');
  c.row(T(mf) + ' \\cdot m_g', '-1', divOp(mf));
  c.row('m_g', T(mg));
  var n = insertN(c, mg, x0, y0, 'f');
  c.line(['m', fnTex('g', mg, n, 'f')]);
  return { q: '$' + fnTex('f', mf, nf, 'f') + ', \\; ' + pt('P', x0, y0) + '$', sol: c.rows, giv: { mf: mf.v(), nf: nf.v(), P: [x0.v(), y0.v()] }, ans: { m: mg.v(), n: n.v() } };
};

GEN.L10 = function (R, d) {
  var v = R.int(0, d === 2 ? 2 : 1), c = new Ctx(), p, L, h, m, q;
  if (v === 0) {
    p = R.pick([3, 4, 5, 6, 8, 10, 12, 15, 20]); L = R.pick([100, 200, 250, 300, 400, 500, 800, 1000, 1200, 1500]); m = F(p, 100); h = m.mul(L);
    q = 'Ein Verkehrsschild zeigt $' + p + '\\,\\%$ Steigung. Berechne den Höhenunterschied auf $' + L + '\\text{ m}$ waagerechter Strecke.';
    c.row('m', p + '\\,\\% = ' + T(m, 'd'));
    c.line(['t', 'Die Straße beginnt im Ursprung, also '], ['m', 'n = 0'], ['t', ':']);
    c.line(['m', fnTex('f', m, 0, 'd')]);
    c.row('f(' + L + ')', T(m, 'd') + ' \\cdot ' + L + ' = ' + T(h, 'd'));
    c.line(['t', 'Höhenunterschied: '], ['m', T(h, 'd') + '\\text{ m}']);
  } else if (v === 1) {
    if (R.f() < 0.5) { p = R.pick([4, 5, 6, 8, 10, 12, 15]); L = R.pick([200, 250, 400, 500, 800, 1000]); }
    else { p = R.pick([5, 6, 8, 10, 12]); L = R.pick([2, 4, 5, 8, 10]); }
    m = F(p, 100); h = m.mul(L);
    q = (L < 100 ? 'Eine Rampe' : 'Eine Straße') + ' steigt auf $' + L + '\\text{ m}$ waagerechter Strecke um $' + T(h, 'd') + '\\text{ m}$. Berechne die Steigung in Prozent.';
    c.line(['t', 'Die Straße beginnt im Ursprung: '], ['m', 'f(x) = m \\cdot x']);
    c.line(['t', 'Sie geht durch '], ['m', 'P(' + L + '|' + T(h, 'd') + ')'], ['t', ', also '], ['m', 'x = ' + L], ['t', ' und '], ['m', 'y = ' + T(h, 'd')], ['t', ':']);
    c.row(T(h, 'd'), 'm \\cdot ' + L, '{:}\\,' + L);
    c.row('m', '\\frac{' + T(h, 'd') + '}{' + L + '} = ' + T(m, 'd'));
    c.line(['t', 'Steigung: '], ['m', 'm = ' + T(m, 'd') + ' = ' + p + '\\,\\%']);
  } else {
    p = R.pick([4, 5, 8, 10, 12, 16, 20, 25]); m = F(p, 100); L = R.pick([50, 100, 150, 200, 250, 300, 400, 500, 600]); h = m.mul(L);
    q = 'Eine Straße hat $' + p + '\\,\\%$ Steigung und überwindet $' + T(h, 'd') + '\\text{ m}$ Höhe. Wie lang ist die waagerechte Strecke?';
    c.row('m', p + '\\,\\% = ' + T(m, 'd'));
    c.line(['t', 'Die Straße beginnt im Ursprung, also '], ['m', 'n = 0'], ['t', ':']);
    c.line(['m', fnTex('f', m, 0, 'd')]);
    c.line(['t', 'Gesucht ist das '], ['m', 'x'], ['t', ' mit '], ['m', 'y = ' + T(h, 'd')], ['t', ':']);
    c.row(T(h, 'd'), mxTex(m, 'd'), '{:}\\,' + T(m, 'd'));
    c.row('x', String(L));
    c.line(['t', 'Waagerechte Strecke: '], ['m', L + '\\text{ m}']);
  }
  return { q: q, sol: c.rows, giv: { v: v, p: p, L: L, h: h.v() }, ans: { v: v, p: p, L: L, h: h.v() } };
};

var DEG = Math.PI / 180;
GEN.L11 = function (R) {
  var v = R.int(0, 2), c = new Ctx(), q, giv, ans;
  if (v === 0) {
    var m = R.pick([F(1, 5), F(1, 4), F(2, 5), F(1, 2), F(3, 4), F(4, 5), F(6, 5), F(3, 2), F(2), F(5, 2), F(3)]), n = F(R.int(-5, 5));
    var a = Math.atan(m.v()) / DEG;
    q = '$' + fnTex('f', m, n, 'd') + '$';
    c.row('\\tan \\alpha', 'm = ' + T(m, 'd'));
    c.row('\\alpha', '\\tan^{-1}(' + T(m, 'd') + ') \\approx ' + decStr(a, 2) + '^\\circ');
    giv = { m: m.v() }; ans = { a: +a.toFixed(2) };
  } else if (v === 1) {
    var al = R.pick([10, 15, 20, 25, 30, 35, 40, 50, 55, 60, 70]), mv = Math.tan(al * DEG);
    q = 'Eine Gerade hat den Steigungswinkel $\\alpha = ' + al + '^\\circ$. Berechne die Steigung $m$.';
    c.row('m', '\\tan(' + al + '^\\circ) \\approx ' + decStr(mv, 2));
    giv = { a: al }; ans = { m: +mv.toFixed(2) };
  } else {
    var p = R.pick([5, 6, 8, 10, 12, 15, 20, 25]), a2 = Math.atan(p / 100) / DEG;
    q = 'Eine Straße hat $' + p + '\\,\\%$ Steigung. Berechne den Steigungswinkel $\\alpha$.';
    c.row('m', p + '\\,\\% = ' + T(F(p, 100), 'd'));
    c.row('\\alpha', '\\tan^{-1}(' + T(F(p, 100), 'd') + ') \\approx ' + decStr(a2, 2) + '^\\circ');
    giv = { p: p }; ans = { a: +a2.toFixed(2) };
  }
  giv.v = v;
  return { q: q, sol: c.rows, giv: giv, ans: ans };
};

GEN.L12 = function (R) {
  var v = R.int(0, 2), c = new Ctx(), q, giv, ans;
  if (v === 0) {
    var g = F(R.pick([499, 799, 999, 1299]), 100), k = F(R.pick([5, 7, 9, 12]), 100), x = R.pick([60, 90, 120, 150, 200]), y = k.mul(x).add(g);
    q = 'Ein Handytarif kostet $' + T(g, 'd') + '$ € im Monat und $' + T(k, 'd') + '$ € pro Minute. Stelle die Funktionsgleichung auf ($x$: Minuten, $y$: Kosten in €) und berechne die Kosten für $' + x + '$ Minuten.';
    c.line(['m', fnTex('f', k, g, 'd')]);
    c.row('f(' + x + ')', substTex(k, g, x, 'd') + ' = ' + T(y, 'd'));
    c.line(['t', 'Kosten: '], ['m', T(y, 'd')], ['t', ' €']);
    giv = { v: 0, g: g.v(), k: k.v(), x: x }; ans = { y: y.v() };
  } else if (v === 1) {
    var g1 = F(R.pick([35, 40, 45]), 10), k1 = F(R.pick([18, 20, 22, 25]), 10), km = R.int(5, 20), P = k1.mul(km).add(g1);
    q = 'Ein Taxi kostet $' + T(g1, 'd') + '$ € Grundpreis und $' + T(k1, 'd') + '$ € pro Kilometer. Stelle die Funktionsgleichung auf ($x$: Kilometer, $y$: Preis in €) und berechne, wie weit man für $' + T(P, 'd') + '$ € fahren kann.';
    c.line(['m', fnTex('f', k1, g1, 'd')]);
    c.row(T(P, 'd'), linTex(k1, g1, 'd'), opSub(g1, 'd'));
    c.row(T(P.sub(g1), 'd'), mxTex(k1, 'd'), divOp(k1, 'd'));
    c.row('x', String(km));
    c.line(['t', 'Strecke: '], ['m', String(km)], ['t', ' km']);
    giv = { v: 1, g: g1.v(), k: k1.v(), P: P.v() }; ans = { x: km };
  } else {
    var pr = R.pick([[24, 15], [30, 25], [20, 25], [24, 20], [30, 15], [20, 20], [18, 15], [27, 15]]), h0 = F(pr[0]), r = F(pr[1], 10), t = h0.div(r);
    q = 'Eine Kerze ist $' + pr[0] + '\\text{ cm}$ hoch und brennt pro Stunde $' + T(r, 'd') + '\\text{ cm}$ ab. Stelle die Funktionsgleichung auf ($x$: Stunden, $y$: Höhe in cm) und berechne, wann die Kerze abgebrannt ist.';
    c.line(['m', fnTex('f', r.neg(), h0, 'd')]);
    c.row('0', linTex(r.neg(), h0, 'd'), opSub(h0, 'd'));
    c.row(T(h0.neg(), 'd'), mxTex(r.neg(), 'd'), divOp(r.neg(), 'd'));
    c.row('x', T(t, 'd'));
    c.line(['t', 'Abgebrannt nach '], ['m', T(t, 'd')], ['t', ' Stunden']);
    giv = { v: 2, h0: h0.v(), r: r.v() }; ans = { x: t.v() };
  }
  return { q: q, sol: c.rows, giv: giv, ans: ans };
};

/* ==================== Quadratische Funktionen Q1–Q10 ====================
   Scheitelpunktform f(x) = a(x − d)² + e mit S(d|e), Normalform ax² + bx + c, Nullstellenform a(x − x₁)(x − x₂).
   Quadratische Gleichungen nur mit der pq-Formel (wie bei Gleichungen lösen), vorher durch die Zahl vor x² teilen. */
TYPES.push(
  { id: 'Q1', name: 'Scheitelpunkt und Öffnung', kind: 'calc', txt: 'Gib den Scheitelpunkt $S$ an. Ist die Parabel nach oben oder unten geöffnet, gestreckt oder gestaucht?' },
  { id: 'Q2', name: 'Verschiebung der Normalparabel', kind: 'calc', txt: 'Beschreibe, wie die Parabel aus der Normalparabel $y = x^2$ entsteht, bzw. gib die Funktionsgleichung an.', tx: true },
  { id: 'Q3', name: 'Parabel zeichnen', kind: 'draw', txt: 'Lege eine Wertetabelle an und zeichne den Graphen.' },
  { id: 'Q4', name: 'Funktionsgleichung der Parabel ablesen', kind: 'read', txt: 'Gib die Funktionsgleichung der Parabel an.' },
  { id: 'Q5', name: 'Scheitelpunktform in Normalform', kind: 'calc', txt: 'Forme in die Normalform um.' },
  { id: 'Q6', name: 'Quadratische Ergänzung', kind: 'calc', txt: 'Bestimme die Scheitelpunktform (quadratische Ergänzung) und gib den Scheitelpunkt $S$ an.' },
  { id: 'Q7', name: 'Nullstellen der Parabel', kind: 'calc', txt: 'Berechne die Nullstellen der Funktion.' },
  { id: 'Q8', name: 'Funktionsgleichung der Parabel aufstellen', kind: 'calc', txt: 'Bestimme die Funktionsgleichung der Parabel.', tx: true },
  { id: 'Q9', name: 'Schnittpunkte mit der Parabel', kind: 'calc', txt: 'Berechne die Schnittpunkte der Graphen von $f$ und $g$.', tx: true },
  { id: 'Q10', name: 'Anwendung (Parabel)', kind: 'calc', txt: 'Löse die Anwendungsaufgabe.', tx: true }
);
TYPES.forEach(function (t, i) { TIDX[t.id] = i; });

/* ---------- Terme ---------- */
function preTex(a, st) { a = F.of(a); return a.eq(1) ? '' : a.eq(-1) ? '-' : T(a, st); }
function addTex(v, st) { v = F.of(v); return v.isZero() ? '' : (v.sgn() > 0 ? ' + ' : ' - ') + T(v.abs(), st); }
function brTex(d, st, v) { return '(' + (v || 'x') + addTex(F.of(d).neg(), st) + ')'; }                       // (x − d)
function brSq(d, st, v) { return (F.of(d).isZero() ? v || 'x' : brTex(d, st, v)) + '^2'; }                     // (x − d)² bzw. x²
function spTex(a, d, e, st, v) { return preTex(a, st) + brSq(d, st, v) + addTex(e, st); }
function nfTex(a, b, c, st, v) {
  var o = '', vv = v || 'x'; a = F.of(a); b = F.of(b); c = F.of(c);
  if (!a.isZero()) o = preTex(a, st) + vv + '^2';
  if (!b.isZero()) o += o ? (b.sgn() > 0 ? ' + ' : ' - ') + preTex(b.abs(), st) + vv : preTex(b, st) + vv;
  return o ? o + addTex(c, st) : T(c, st);
}
function zfTex(a, x1, x2, st) { return preTex(a, st) + brTex(x1, st) + brTex(x2, st); }
function fq(tex, name) { return (name || 'f') + '(x) = ' + tex; }
/* Zahl für x einsetzen: a·(x0)² + b·x0 + c bzw. a·(x0 − d)² + e */
function times(a, t, st) { a = F.of(a); return a.eq(1) ? t : a.eq(-1) ? '-' + t : T(a, st) + ' \\cdot ' + t; }
function inNf(a, b, c, x0, st) {
  a = F.of(a); b = F.of(b); var o = a.isZero() ? '' : times(a, PT(x0, st) + '^2', st);
  if (!b.isZero()) o += o ? (b.sgn() > 0 ? ' + ' : ' - ') + times(b.abs(), PT(x0, st), st) : times(b, PT(x0, st), st);
  return o + addTex(c, st);
}
function inBr(x0, d, st) { return F.of(d).isZero() ? PT(x0, st) : '(' + T(x0, st) + addTex(F.of(d).neg(), st) + ')'; }
function inSp(a, d, e, x0, st) { return times(a, inBr(x0, d, st) + '^2', st) + addTex(e, st); }
function sq(f) { return f.mul(f); }
/* alles auf eine Seite: Rechenzeichen für − (ax² + bx + c) */
function opSubNf(a, b, c, st) { var t = nfTex(F.of(a).neg(), F.of(b).neg(), F.of(c).neg(), st); return t.charAt(0) === '-' ? t : '+' + t; }

/* Wurzel einer rationalen Zahl, wenn sie aufgeht */
function rootF(f) {
  if (f.n < 0) return null; var a = Math.round(Math.sqrt(f.n)), b = Math.round(Math.sqrt(f.d));
  return a * a === f.n && b * b === f.d ? F(a, b) : null;
}
/* pq-Formel zu 0 = v² + pv + q (Zeile steht schon da); liefert die Lösungen als [{ v: Zahl, tex, f }] */
function solvePQ(c, p, q, tr, v) {
  v = v || 'x'; var S = 'd', m = p.div(2).neg(), A = sq(p.div(2)), D = A.sub(q), V = v + '_{1;2}', M = T(m, S);
  c.line(['m', 'p = ' + T(p, S) + ', \\quad q = ' + T(q, S)]);
  c.row(V, '-\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}');
  c.row(V, '-\\frac{' + PT(p, S) + '}{2} \\pm \\sqrt{\\left(\\frac{' + T(p, S) + '}{2}\\right)^2 - ' + PT(q, S) + '}');
  c.row('', M + ' \\pm \\sqrt{' + T(A, S) + addTex(q.neg(), S) + '}');
  if (D.sgn() < 0) { c.row('', M + ' \\pm \\sqrt{' + T(D, S) + '}'); c.line(['t', 'Unter der Wurzel steht eine negative Zahl '], ['m', '\\Rightarrow'], ['t', ' keine Lösung']); return []; }
  var r = rootF(D);
  if (r) {
    c.row('', M + ' \\pm \\sqrt{' + T(D, S) + '}' + (r.isZero() ? '' : ' = ' + M + ' \\pm ' + T(r, S)));
    if (r.isZero()) { c.line(['m', v + ' = ' + M], ['t', '  (nur eine Lösung)']); return [{ v: m.v(), tex: M, f: m }]; }
    return [[1, r, '+'], [2, r.neg(), '-']].map(function (z) { var x = m.add(z[1]); c.line(['m', v + '_' + z[0] + ' = ' + M + ' ' + z[2] + ' ' + T(r, S) + ' = ' + T(x, S)]); return { v: x.v(), tex: T(x, S), f: x }; });
  }
  c.row('', M + ' \\pm \\sqrt{' + T(D, S) + '}');
  var w = Math.sqrt(D.v()), L = [[w, '+'], [-w, '-']].map(function (z) { var x = m.v() + z[0]; return { v: x, tex: tr ? decStr(x, 2) : M + ' ' + z[1] + ' \\sqrt{' + T(D, S) + '}' }; });
  c.line(['m', L.map(function (l, i) { return v + '_' + (i + 1) + (tr ? ' \\approx ' : ' = ') + l.tex; }).join(', \\quad ')]);
  return L;
}
/* 0 = ax² + bx + c: durch die Zahl vor x² teilen, dann pq-Formel */
function solveNf(c, a, b, cc, tr, v) {
  if (!a.eq(1)) { c.row('0', nfTex(a, b, cc, 'd', v), divOp(a, 'd')); b = b.div(a); cc = cc.div(a); }
  c.row('0', nfTex(1, b, cc, 'd', v));
  return solvePQ(c, b, cc, tr, v);
}
/* Quadratische Ergänzung, Zeile für Zeile; liefert [d, e] */
function complete(c, a, b, cc, lhs, v) {
  var S = 'd', vv = v || 'x', p = b.div(a), h = p.div(2), k = sq(h), d = h.neg(), e = cc.sub(a.mul(k)), br = vv + '^2' + (p.sgn() > 0 ? ' + ' : ' - ') + preTex(p.abs(), S) + vv;
  c.row(lhs, nfTex(a, b, cc, S, v));
  if (a.eq(1)) { c.row('', br + ' + ' + T(k, S) + ' - ' + T(k, S) + addTex(cc, S)); c.row('', brSq(d, S, v) + ' - ' + T(k, S) + addTex(cc, S)); }
  else {
    var A = preTex(a, S);
    c.row('', A + '(' + br + ')' + addTex(cc, S));
    c.row('', A + '(' + br + ' + ' + T(k, S) + ' - ' + T(k, S) + ')' + addTex(cc, S));
    c.row('', A + brSq(d, S, v) + addTex(a.mul(k).neg(), S) + addTex(cc, S));
  }
  if (!cc.isZero()) c.row('', spTex(a, d, e, S, v));
  return [d, e];
}
/* y0 = a · k + e nach a auflösen */
function solveA(c, y0, k, e, st) {
  var ka = k.eq(1) ? 'a' : k.eq(-1) ? '-a' : T(k, st) + 'a', a = y0.sub(e).div(k);
  if (!e.isZero()) c.row(T(y0, st), ka + addTex(e, st), opSub(e, st));
  if (!k.eq(1)) c.row(T(y0.sub(e), st), ka, divOp(k, st));
  c.row('a', T(a, st)); return a;
}
/* Scheitelpunkt und Punkt einsetzen */
function insertSP(c, d, e, x0, y0, st) {
  c.row('y', 'a' + brSq(d, st) + addTex(e, st));
  c.row(T(y0, st), 'a \\cdot ' + inBr(x0, d, st) + '^2' + addTex(e, st));
  return solveA(c, y0, sq(x0.sub(d)), e, st);
}

/* ---------- Bilder ---------- */
/* Fenster der x-Achse: immer 7 Einheiten (80 mm breit), zum Scheitelpunkt hin verschoben, die y-Achse bleibt im Bild */
function xWin(d) { var m = Math.max(-2, Math.min(2, d)); return [m - 3.5, m + 3.5]; }
/* Platz für den Namen der Parabel: außen neben einem Ast, nicht auf den Achsen */
function parLabel(fn, xr, yr, d) {
  for (var k = 0; k < 2; k++) for (var o = 3.5; o > 0.4; o -= 0.25) for (var s = 1; s > -2; s -= 2) {
    var x = d + s * o, y = fn(x), lx = x + s * 0.15;
    if (lx > xr[0] + 0.4 && lx < xr[1] - 0.4 && y > yr[0] + 0.3 && y < yr[1] - 0.4 && (k || (Math.abs(y) > 0.8 && Math.abs(lx) > 0.8))) return { at: [lx, y], anchor: s > 0 ? 'start' : 'end' };
  }
  return { at: [xr[0] + 0.2, yr[1] - 0.4], anchor: 'start' };
}
function sPoint(a, d, e) { return { x: d.v(), y: e.v(), label: 'S', pos: a.sgn() > 0 ? 'ru' : 'ro' }; }

/* ---------- Generatoren ---------- */
GEN.Q1 = function (R, d) {
  var a = d === 0 ? F(R.pick([1, -1, 2, -2, 3, -3])) : R.pick([F(1, 2), F(-1, 2), F(1, 4), F(-1, 4), F(3, 2), F(-3, 2), F(2), F(-2), F(-1), F(4), F(-3), F(3, 4)]);
  var dd = F(R.int(-6, 6)), e = F(R.int(-7, 7)), c = new Ctx(), st = d === 1 && R.f() < 0.5 ? 'd' : 'f', vorn = d === 1 && e.sgn() > 0 && R.f() < 0.35;
  if (dd.isZero() && e.isZero()) e = F(R.nz(-7, 7));
  c.line(['m', pt('S', dd, e, false, st)]);
  c.line(['m', 'a = ' + T(a, st) + (a.sgn() > 0 ? ' > 0' : ' < 0') + ' \\;\\Rightarrow'], ['t', a.sgn() > 0 ? ' nach oben geöffnet' : ' nach unten geöffnet']);
  var b = a.abs().v();
  if (b === 1) c.line(['t', 'weder gestreckt noch gestaucht (wie die Normalparabel)']);
  else c.line(['m', '|a| = ' + T(a.abs(), st) + (b > 1 ? ' > 1' : ' < 1') + ' \\;\\Rightarrow'], ['t', b > 1 ? ' gestreckt (schmaler)' : ' gestaucht (breiter)']);
  var q = vorn ? T(e, st) + (a.sgn() > 0 ? ' + ' : ' - ') + spTex(a.abs(), dd, 0, st) : spTex(a, dd, e, st);
  return { q: '$' + fq(q) + '$', sol: c.rows, giv: { a: a.v(), d: dd.v(), e: e.v() }, ans: { S: [dd.v(), e.v()], oben: a.sgn() > 0, form: b > 1 ? 1 : b < 1 ? -1 : 0 } };
};

/* k = Nummer der Teilaufgabe: a) beschreiben, b) Gleichung angeben */
GEN.Q2 = function (R, d, tr, k) {
  var v = k === undefined ? R.int(0, 1) : k % 2, a = d === 0 ? F(1) : R.pick([F(-1), F(2), F(-2), F(1, 2), F(-1, 2), F(3), F(1)]), dd = F(R.nz(-6, 6)), e = F(R.nz(-7, 7)), c = new Ctx(), st = 'd';
  if (d === 0 && R.f() < 0.25) { if (R.f() < 0.5) dd = F(0); else e = F(0); }
  var B = a.abs(), form = [], schieb = [], eh = function (f) { return f.eq(1) ? ' Einheit' : ' Einheiten'; };
  if (!B.eq(1)) form.push(['mit dem Faktor ', T(B, st), B.v() > 1 ? ' gestreckt' : ' gestaucht']);
  if (a.sgn() < 0) form.push(['an der x-Achse gespiegelt']);
  if (!dd.isZero()) schieb.push(['um ', T(dd.abs()), eh(dd.abs()) + (dd.sgn() > 0 ? ' nach rechts' : ' nach links')]);
  if (!e.isZero()) schieb.push(['um ', T(e.abs()), eh(e.abs()) + (e.sgn() > 0 ? ' nach oben' : ' nach unten')]);
  var q;
  if (v === 0) {
    q = '$' + fq(spTex(a, dd, e, st)) + '$';
    form.concat(schieb).forEach(function (s) { c.line.apply(c, s.map(function (t, i) { return [i === 1 ? 'm' : 't', t]; }).concat(schieb.indexOf(s) >= 0 ? [['t', ' verschoben']] : [])); });
  } else {
    var tx = function (l) { return l.map(function (s) { return s.length > 1 ? s[0] + '$' + s[1] + '$' + s[2] : s[0]; }).join(' und '); };
    q = 'Die Normalparabel wird ' + (form.length ? tx(form) + ', dann ' : '') + tx(schieb) + ' verschoben.';
    c.line(['m', fq(spTex(a, dd, e, st))]);
  }
  return { q: q, sol: c.rows, giv: { v: v, a: a.v(), d: dd.v(), e: e.v() }, ans: { S: [dd.v(), e.v()] } };
};

GEN.Q3 = function (R, d, tr) {
  var a, off, st = 'f';
  if (d === 0) { a = F(R.f() < 0.75 ? 1 : -1); off = [-2, -1, 0, 1, 2]; }
  else if (d === 1) { a = R.pick([F(2), F(-2), F(1, 2), F(-1, 2), F(-1)]); st = 'd'; off = a.d === 2 ? [-3, -2, -1, 0, 1, 2, 3] : a.eq(-1) ? [-2, -1, 0, 1, 2] : [-1.5, -1, 0, 1, 1.5]; }
  else { a = R.pick([F(1, 4), F(-1, 4), F(3, 4), F(-3, 4), F(1, 2), F(-1, 2)]); off = a.n * a.n === 9 ? [-2, -1, 0, 1, 2] : [-3, -2, -1, 0, 1, 2, 3]; }
  var lim = off.length === 7 ? 2 : 3, dd = F(R.int(-lim, lim)), top = a.abs().mul(sq(F(off[0] * 2, 2))).v();      // Höhe der Parabel über dem Scheitelpunkt
  var e = F(a.sgn() * -R.int(Math.max(0, Math.ceil(top - 4)), 4));
  var b = a.mul(dd).mul(-2), cc = a.mul(sq(dd)).add(e), nf = d === 2 && cc.d <= 2 && b.d <= 2 && R.f() < 0.45;       // Experte: auch in der Normalform
  var fn = function (x) { var u = x - dd.v(); return a.v() * u * u + e.v(); }, xr = xWin(dd.v());
  var xs = off.map(function (o) { return dd.add(F(o * 2, 2)); }), ys = xs.map(function (x) { return a.mul(sq(x.sub(dd))).add(e); }), yv = ys.map(function (y) { return y.v(); });
  var yr = [Math.min(-1, Math.floor(Math.min.apply(null, yv))), Math.max(1, Math.ceil(Math.max.apply(null, yv)))], base = ksBase(xr, yr);
  var sl = Object.assign({}, base, { lsg: true, graphs: [Object.assign({ f: fn, label: 'f' }, parLabel(fn, xr, yr, dd.v()))],
    points: xs.map(function (x, i) { return x.eq(dd) ? sPoint(a, dd, e) : { x: x.v(), y: yv[i] }; }), lines: [], texts: [] });
  var nb = new Ctx(); [0, 1].forEach(function (i) { nb.row('f(' + T(xs[i], 'd') + ')', (nf ? inNf(a, b, cc, xs[i], st) : inSp(a, dd, e, xs[i], st)) + ' = ' + T(ys[i], 'd')); });
  return { q: '$' + fq(nf ? nfTex(a, b, cc, st) : spTex(a, dd, e, st)) + '$', sol: [], nb: nb.rows, tab: { xs: xs.map(function (x) { return T(x, 'd'); }), ys: ys.map(function (y) { return T(y, 'd'); }) },
    ks: { a: base, l: sl }, giv: { a: a.v(), d: dd.v(), e: e.v(), xs: xs.map(function (x) { return x.v(); }) }, ans: { ys: yv } };
};

GEN.Q4 = function (R, d) {
  var z = d === 0 ? R.pick([[F(1), 1], [F(1), 2], [F(-1), 1], [F(-1), 2]]) : d === 1 ? R.pick([[F(2), 1], [F(-2), 1], [F(3), 1], [F(-3), 1], [F(-1), 2]])
    : R.pick([[F(1, 2), 2], [F(-1, 2), 2], [F(1, 4), 2], [F(-1, 4), 2], [F(3, 4), 2], [F(-3, 4), 2], [F(1, 3), 3], [F(-1, 3), 3]]);
  var a = z[0], o = z[1], dd = F(R.int(o === 3 ? -1 : -2, o === 3 ? 1 : 2)), e, y0, x0 = dd.add(o * R.sign());
  do { e = F(R.int(-3, 3)); y0 = a.mul(o * o).add(e); } while (Math.abs(y0.v()) > 4 || x0.isZero() && y0.isZero());
  var fn = function (x) { var u = x - dd.v(); return a.v() * u * u + e.v(); }, xr = xWin(dd.v());
  var yy = [e.v(), y0.v(), 0], yr = [Math.floor(Math.min.apply(null, yy)) - 1, Math.ceil(Math.max.apply(null, yy)) + 1], base = ksBase(xr, yr);
  var ga = Object.assign({}, base, { graphs: [{ f: fn }] }), gl = Object.assign({}, base, { lsg: true, graphs: [{ f: fn, col: INK }],
    points: [sPoint(a, dd, e), { x: x0.v(), y: y0.v(), label: 'P', pos: (x0.sub(dd).v() > 0 ? 'r' : 'l') + (a.sgn() > 0 ? 'u' : 'o') }], lines: [], texts: [] });
  var c = new Ctx();
  c.line(['m', pt('S', dd, e)], ['t', ', weiterer Punkt '], ['m', pt('P', x0, y0)]);
  insertSP(c, dd, e, x0, y0, 'f');
  c.line(['m', fq(spTex(a, dd, e, 'f'))]);
  return { q: '', sol: c.rows, ks: { a: ga, l: gl }, giv: { S: [dd.v(), e.v()], P: [x0.v(), y0.v()] }, ans: { a: a.v(), d: dd.v(), e: e.v() } };
};

GEN.Q5 = function (R, d) {
  var a, dd, st = 'd', e = F(R.nz(-9, 9)), c = new Ctx();
  if (d === 0) { a = F(1); dd = F(R.nz(-7, 7)); }
  else if (d === 1) { a = R.pick([F(2), F(-2), F(3), F(-3), F(-1), F(4), F(1, 2), F(-1, 2)]); dd = F(R.nz(-5, 5)); if (a.d === 2) dd = F(2 * R.nz(-3, 3)); }
  else if (R.f() < 0.5) { a = R.pick([F(1, 2), F(-1, 2), F(3, 2), F(-3, 2), F(1, 4), F(-1, 4)]); dd = F(a.d === 4 ? 2 * R.nz(-3, 3) : R.nz(-5, 5)); }
  else { a = F(R.pick([1, -1, 2, -2, 4, -4])); dd = F(R.pick([-7, -5, -3, -1, 1, 3, 5, 7]), 2); }
  var b = a.mul(dd).mul(-2), k = a.mul(sq(dd)), cc = k.add(e);
  c.row('y', spTex(a, dd, e, st));
  if (!a.eq(1)) c.row('', preTex(a, st) + '(' + nfTex(1, dd.mul(-2), sq(dd), st) + ')' + addTex(e, st));
  c.row('', nfTex(a, b, k, st) + addTex(e, st));
  c.line(['m', fq(nfTex(a, b, cc, st))]);
  return { q: '$' + fq(spTex(a, dd, e, st)) + '$', sol: c.rows, giv: { a: a.v(), d: dd.v(), e: e.v() }, ans: { a: a.v(), b: b.v(), c: cc.v() } };
};

GEN.Q6 = function (R, d) {
  var a = F(1), dd, e = F(R.int(-9, 9)), c = new Ctx();
  if (d < 2) dd = F(R.nz(-6, 6));
  else if (R.f() < 0.4) { dd = F(R.pick([-7, -5, -3, -1, 1, 3, 5, 7]), 2); e = F(R.int(-6, 6)).sub(sq(dd)); }         // p ungerade, Zahl am Ende ganz
  else { a = R.pick([F(2), F(-2), F(3), F(-3), F(-1), F(1, 2), F(-1, 2), F(4)]); dd = a.d === 2 ? F(2 * R.nz(-2, 2)) : F(R.nz(-4, 4)); }
  var b = a.mul(dd).mul(-2), cc = a.mul(sq(dd)).add(e);
  if (cc.isZero()) { e = e.add(1); cc = cc.add(1); }
  complete(c, a, b, cc, 'y');
  c.line(['m', pt('S', dd, e, false, 'd')]);
  return { q: '$' + fq(nfTex(a, b, cc, 'd')) + '$', sol: c.rows, giv: { a: a.v(), b: b.v(), c: cc.v() }, ans: { S: [dd.v(), e.v()] } };
};

/* zwei verschiedene ganze Nullstellen, ungleich 0 und nicht entgegengesetzt (sonst wäre die pq-Formel unnötig) */
function roots(R, max, even) { var x, y; do { x = R.nz(-max, max); y = R.nz(-max, max); } while (x === y || x === -y || (even && (x + y) % 2)); return [F(x), F(y)]; }
var HALB = [-7, -5, -3, -1, 1, 3, 5, 7];
/* eine Lösung mit ,5 und eine zweite: mit Taschenrechner ganz, ohne ebenfalls mit ,5 (dann ist p ganz und die Wurzel im Kopf zu ziehen) */
function halbRoots(R, tr) { var x; do { x = [F(R.pick(HALB), 2), tr ? F(R.nz(-4, 4)) : F(R.pick(HALB), 2)]; } while (x[0].add(x[1]).isZero() || x[0].eq(x[1])); return x; }
/* ohne Taschenrechner: Wurzel höchstens aus 20,25 = 4,5², wenn sie nicht ganz ist */
function kopf(x, tr) { var r = x[0].sub(x[1]).div(2).abs(); return tr || r.isInt() || (r.d === 2 && r.v() < 5); }
GEN.Q7 = function (R, d, tr) {
  var c = new Ctx(), z = R.f(), a = F(1), x, b, cc, st = 'd', zf = false, L;
  if (d === 0) { zf = z < 0.3; do x = roots(R, 7, !zf && z < 0.8); while (!zf && !kopf(x, tr)); }
  else if (d === 1) {
    a = R.pick([F(2), F(-2), F(3), F(-3), F(-1), F(1, 2), F(-1, 2), F(4)]); zf = z < 0.25;
    if (z > 0.9) { var s = F(R.nz(-5, 5)); x = [s, s]; } else x = roots(R, 6, !zf);
    if (!zf && z > 0.75 && z <= 0.9) { a = F(R.pick([2, -2, 4])); x = halbRoots(R, tr); }
  } else {
    a = R.pick([F(1), F(-1), F(2), F(-2), F(1, 2), F(-1, 2), F(3), F(1, 4)]);
    if (z < 0.15) { zf = true; x = [F(R.pick(HALB), 2), F(R.nz(-6, 6))]; }
    else if (z < 0.35) { var m0 = F(R.nz(-4, 4)); b = a.mul(m0).mul(-2); cc = a.mul(sq(m0).add(R.int(1, 6))); }          // keine Nullstelle
    else if (z < 0.75) {                                                                                                  // Wurzel geht nicht auf
      var m1, D; do { m1 = tr && R.f() < 0.4 ? F(R.pick(HALB), 2) : F(R.nz(-5, 5)); D = m1.d === 2 ? sq(m1).sub(R.nz(-6, 6)) : F(R.pick([2, 3, 5, 6, 7, 10, 11, 13, 15])); } while (D.sgn() <= 0 || rootF(D));
      b = a.mul(m1).mul(-2); cc = a.mul(sq(m1).sub(D));
    } else { a = F(R.pick([2, -2, 4, -4, 1])); x = halbRoots(R, tr); }
  }
  if (x) { b = a.mul(x[0].add(x[1])).neg(); cc = a.mul(x[0]).mul(x[1]); }
  var q = fq(zf ? zfTex(a, x[0], x[1], st) : nfTex(a, b, cc, st));
  if (zf) {
    c.row('0', zfTex(a, x[0], x[1], st)); c.line(['t', 'Ein Produkt ist 0, wenn ein Faktor 0 ist:']);
    x.forEach(function (w, i) { c.line(['m', 'x' + addTex(w.neg(), st) + ' = 0 \\;\\Rightarrow\\; x_' + (i + 1) + ' = ' + T(w, st)]); });
    L = x.map(function (w) { return { v: w.v(), tex: T(w, st) }; });
  } else L = solveNf(c, a, b, cc, tr);
  if (!L.length) c.line(['t', 'Die Funktion hat keine Nullstelle.']);
  return { q: '$' + q + '$', sol: c.rows, giv: { a: a.v(), b: b.v(), c: cc.v(), zf: zf }, ans: { xs: L.map(function (l) { return l.v; }) } };
};

GEN.Q8 = function (R, d, tr, k) {
  var v = k === undefined ? R.int(0, 1) : k % 2, st = 'f', c = new Ctx(), a, q, o, y0, x0;
  a = d < 2 ? F(R.pick([1, -1, 2, -2, 3, -3, 4])) : R.pick([F(1, 2), F(-1, 2), F(1, 4), F(-1, 4), F(3, 2), F(-3, 2), F(3, 4), F(2, 3), F(-1, 3)]);
  if (v === 0) {
    var dd = F(R.int(-4, 4)), e = F(R.int(-6, 6)); o = a.d === 3 ? 3 : a.d > 1 ? R.pick([2, 4]) : R.pick([1, 2, 3]);
    if (a.abs().v() * o * o > 18) o = 2;                                    // keine unnötig großen Zahlen
    x0 = dd.add(o * R.sign()); y0 = a.mul(o * o).add(e);
    q = (dd.isZero() ? 'Die Funktion hat die Form $f(x) = ax^2 + c$. Ihr Graph' : 'Die Parabel')
      + ' hat den Scheitelpunkt $' + pt('S', dd, e) + '$ und verläuft durch den Punkt $' + pt('P', x0, y0) + '$.';
    insertSP(c, dd, e, x0, y0, st);
    c.line(['m', fq(spTex(a, dd, e, st))]);
    return { q: q, sol: c.rows, giv: { v: 0, S: [dd.v(), e.v()], P: [x0.v(), y0.v()] }, ans: { a: a.v(), d: dd.v(), e: e.v() } };
  }
  var x, K; do { x = roots(R, 5); x0 = F(R.int(-5, 5)); K = x0.sub(x[0]).mul(x0.sub(x[1])); y0 = a.mul(K); } while (K.isZero() || !y0.isInt() || Math.abs(y0.v()) > 40);
  q = 'Nullstellen $x_1 = ' + T(x[0]) + '$ und $x_2 = ' + T(x[1]) + '$, Punkt $' + pt('P', x0, y0) + '$';
  q += '\nAnsatz: $f(x) = a(x - x_1)(x - x_2)$';
  c.row('y', 'a' + brTex(x[0]) + brTex(x[1]));
  c.row(T(y0), 'a \\cdot ' + inBr(x0, x[0]) + ' \\cdot ' + inBr(x0, x[1]));
  solveA(c, y0, K, F(0), st);
  c.line(['m', fq(zfTex(a, x[0], x[1], st))]);
  var s = x[0].add(x[1]).div(2), es = a.mul(s.sub(x[0])).mul(s.sub(x[1]));
  return { q: q, sol: c.rows, giv: { v: 1, N: [x[0].v(), x[1].v()], P: [x0.v(), y0.v()] }, ans: { a: a.v(), d: s.v(), e: es.v() } };
};

/* ungefähre Breite einer Formel (in Zeichenhöhen), damit die erste Zeile in das 80 mm breite Rechenfeld passt */
function breite(t) { return t.replace(/\{,\}/g, ',').replace(/\^2/g, '²').split('').reduce(function (s, z) { return s + ({ ' ': 0, '²': 0.45, ',': 0.28, '+': 1.22, '-': 1.22, '=': 1.33 }[z] || 0.53); }, 0); }
GEN.Q9 = function (R, d, tr) {
  var c = new Ctx(), st = 'd', z, A, x, p, q, g, f, ok;
  do {
    z = R.f(); x = null;
    A = d < 2 ? F(R.pick([1, 1, 1, 2, -1])) : R.pick([F(1), F(-1), F(2), F(-2), F(3), F(1, 2), F(-1, 2)]);
    if (d === 2 && z < 0.15) { var m0 = F(R.nz(-4, 4)); p = m0.mul(-2); q = sq(m0).add(R.int(1, 5)); }                    // kein Schnittpunkt
    else {
      if (d === 2 && z < 0.3) { x = F(R.nz(-4, 4)); x = [x, x]; }                                                       // Berührpunkt
      else if (d === 2 && z < 0.5) { A = F(R.pick([2, -2, 4])); x = halbRoots(R, tr); }
      else x = roots(R, 5, d < 2 && z < 0.7);
      p = x[0].add(x[1]).neg(); q = x[0].mul(x[1]);
    }
    var ga = d === 2 && R.f() < 0.6 ? F(R.pick([1, -1, 2])) : F(0);                                                     // Experte: auch Parabel – Parabel
    g = [ga, F(R.nz(-4, 4)), F(R.int(-6, 6))]; f = [A.add(ga), A.mul(p).add(g[1]), A.mul(q).add(g[2])];
    ok = !f[0].isZero() && breite(nfTex(f[0], f[1], f[2], st) + '=' + nfTex(g[0], g[1], g[2], st) + '=' + opSubNf(g[0], g[1], g[2], st)) < 20.5 && (!x || kopf(x, tr)) && !p.isZero() && Math.abs(f[1].v()) <= 12 && Math.abs(f[2].v()) <= 20;
  } while (!ok);
  c.row(nfTex(f[0], f[1], f[2], st), nfTex(g[0], g[1], g[2], st), opSubNf(g[0], g[1], g[2], st)); c.rows[0].brk = true;                  // nächste Zeile neu ausrichten, sonst wird es zu breit
  var L = solveNf(c, A, A.mul(p), A.mul(q), tr), S = [];
  L.forEach(function (l) { var y = g[0].mul(sq(l.f)).add(g[1].mul(l.f)).add(g[2]); c.row('g(' + T(l.f, st) + ')', inNf(g[0], g[1], g[2], l.f, st) + ' = ' + T(y, st)); S.push([l.f, y]); });
  if (!S.length) c.line(['t', 'Die Graphen schneiden sich nicht.']);
  else if (S.length === 1) c.line(['m', pt('S', S[0][0], S[0][1], false, st)], ['t', '  (die Graphen berühren sich)']);
  else c.line(['m', pt('S_1', S[0][0], S[0][1], false, st) + ', \\quad ' + pt('S_2', S[1][0], S[1][1], false, st)]);
  var V = function (o) { return o.map(function (w) { return w.v(); }); };
  return { q: '$f(x) = ' + nfTex(f[0], f[1], f[2], st) + '$ und $g(x) = ' + nfTex(g[0], g[1], g[2], st) + '$', sol: c.rows, giv: { f: V(f), g: V(g) }, ans: { S: S.map(V) } };
};

/* k: a) Wurf, b) Brücke oder Fläche */
GEN.Q10 = function (R, d, tr, k) {
  var v = k === undefined ? R.int(0, 3) : 2 * (k % 2) + R.int(0, 1), c = new Ctx(), q, giv, ans, a = F(-5), b, h0, r;
  if (v === 0) {
    b = F(R.pick([10, 15, 20, 25, 30])); h0 = F(R.pick([2, 3, 4]), 2);
    q = 'Ein Ball wird nach oben geworfen. Nach $t$ Sekunden ist er $h(t) = ' + nfTex(a, b, h0, 'd', 't') + '$ Meter hoch. Berechne, wann er am höchsten ist und wie hoch.';
    r = complete(c, a, b, h0, 'h(t)', 't');
    c.line(['t', 'Nach '], ['m', T(r[0], 'd') + '\\text{ s}'], ['t', ' ist er am höchsten: '], ['m', T(r[1], 'd') + '\\text{ m}']);
    giv = { v: 0, a: -5, b: b.v(), c: h0.v() }; ans = { x: r[0].v(), y: r[1].v() };
  } else if (v === 1) {
    if (tr) { b = F(R.pick([8, 10, 12, 14, 15, 18, 20])); h0 = F(R.pick([2, 3, 4]), 2); }
    else { var w = R.pick([[2, 1], [3, 1], [4, 1], [3, 2], [5, 1], [4, 2]]); b = F(5 * (w[0] - w[1])); h0 = F(5 * w[0] * w[1]); }
    q = (tr ? 'Ein Ball wird nach oben geworfen.' : 'Ein Ball wird von einem $' + T(h0) + '\\text{ m}$ hohen Turm nach oben geworfen.') + ' Nach $t$ Sekunden ist er $h(t) = ' + nfTex(a, b, h0, 'd', 't') + '$ Meter hoch. Berechne, wann er auf dem Boden landet.';
    var L = solveNf(c, a, b, h0, tr, 't');
    c.line(['t', 'Eine negative Zeit gibt es nicht, Landung nach '], ['m', L[0].tex + '\\text{ s}']);
    giv = { v: 1, a: -5, b: b.v(), c: h0.v() }; ans = { x: L[0].v };
  } else if (v === 2) {
    var z = R.pick([[20, 10, 10], [10, 5, 4], [10, 8, 5], [20, 8, 10], [5, 4, 2], [20, 12, 10], [10, 6, 5], [30, 18, 10], [25, 10, 5]]), s = F(z[0]), h = F(z[1]), x0 = F(z[2]);
    q = 'Ein parabelförmiger Brückenbogen ist am Boden $' + 2 * z[0] + '\\text{ m}$ breit und in der Mitte $' + z[1] + '\\text{ m}$ hoch, der Scheitelpunkt ist $' + pt('S', F(0), h) + '$. Bestimme die Gleichung $f(x) = ax^2 + c$. Wie hoch ist der Bogen $' + z[2] + '\\text{ m}$ neben der Mitte?';
    c.line(['t', 'Der Bogen endet im Punkt '], ['m', pt('P', s, F(0))]);
    var A = insertSP(c, F(0), h, s, F(0), 'd'), y = A.mul(sq(x0)).add(h);
    c.line(['m', fq(spTex(A, 0, h, 'd'))]);
    c.row('f(' + T(x0) + ')', inSp(A, 0, h, x0, 'd') + ' = ' + T(y, 'd'));
    c.line(['t', 'Höhe: '], ['m', T(y, 'd') + '\\text{ m}']);
    giv = { v: 2, s: z[0], h: z[1], x: z[2] }; ans = { a: A.v(), y: y.v() };
  } else {
    var U = R.pick([20, 24, 28, 32, 36, 40, 48, 60]);
    q = 'Die Garten-AG hat $' + U + '\\text{ m}$ Zaun für ein rechteckiges Beet. Es grenzt mit einer Seite an die Hauswand, dort kommt kein Zaun hin. Das Beet reicht $x$ Meter von der Wand weg. Wie muss $x$ gewählt werden, damit möglichst viel Platz zum Pflanzen ist? Wie viele Quadratmeter sind es dann?';
    c.row('A(x)', 'x \\cdot (' + U + ' - 2x)');
    r = complete(c, F(-2), F(U), F(0), '');
    c.line(['m', 'x = ' + T(r[0]) + '\\text{ m}'], ['t', ', größte Fläche: '], ['m', T(r[1]) + '\\text{ m}^2']);
    giv = { v: 3, U: U, a: -2, b: U, c: 0 }; ans = { x: r[0].v(), y: r[1].v() };
  }
  return { q: q, sol: c.rows, giv: giv, ans: ans };
};

/* ==================== L13–L17: Werte, Steigung, Zeichnen ohne Tabelle, Eigenschaften, Sachaufgaben (Paul, 15.12.2026) ====================
   Schwerpunkt Klasse 8. Jeder Typ hat Varianten (VARS): eine Aufgabe = zwei Teilaufgaben derselben Variante, k = 0/1 (a, b).
   Stufe 0: ganze Zahlen, ein Schritt · 1: negative Zahlen, Brüche, Dezimalzahlen · 2: mehrere Schritte, Sonderfälle, Begründung.
   L17: eine Situation mit den Teilen a) bis d) (k = 0 … 3), die Situation steht in t.kontext.
   Alle Aufgaben tragen v (Variante), k, txt (Aufgabenstellung, darf von der Stufe abhängen) und kind:
   calc, read wie oben · plot = leeres Koordinatensystem + Rechenfeld · tab = Tabelle mit Lücken + Rechenfeld */
var ALT = TYPES.length;                                        // bis hierher (L1–Q10) gelten die alten Blattnummern unverändert
TYPES.push(
  { id: 'L13', name: 'Funktionswert und Stelle', kind: 'calc', txt: 'Berechne Funktionswert und Stelle.', tx: true },
  { id: 'L14', name: 'Steigung bestimmen', kind: 'calc', txt: 'Bestimme die Steigung.', tx: true },
  { id: 'L15', name: 'Gerade zeichnen ohne Wertetabelle', kind: 'plot', txt: 'Zeichne die Gerade ohne Wertetabelle.', tx: true },
  { id: 'L16', name: 'Eigenschaften und Aussagen', kind: 'calc', txt: 'Untersuche die Funktion.', tx: true },
  { id: 'L17', name: 'Sachaufgabe in Teilschritten', kind: 'calc', txt: 'Löse die Sachaufgabe.', tx: true },
  { id: 'L18', name: 'Graphen und Gleichungen zuordnen', kind: 'read', txt: 'Ordne zu.', tx: true },
  { id: 'L19', name: 'Werte am Graphen ablesen', kind: 'read', txt: 'Lies am Graphen ab.', tx: true },
  { id: 'L20', name: 'Einfluss von m und n', kind: 'calc', txt: 'Wie wirken $m$ und $n$ auf den Graphen?', tx: true },
  { id: 'L21', name: 'Lage zweier Geraden', kind: 'calc', txt: 'Wie liegen die Geraden zueinander?', tx: true },
  { id: 'L22', name: 'Tabellen untersuchen', kind: 'tab', txt: 'Untersuche die Tabelle.', tx: true },
  { id: 'L23', name: 'Angebote vergleichen', kind: 'calc', txt: 'Vergleiche.', tx: true },
  { id: 'L24', name: 'Fehler finden', kind: 'calc', txt: 'Finde den Fehler.', tx: true }
);
TYPES.forEach(function (t, i) { TIDX[t.id] = i; });

/* Varianten: txt ein Text für alle Stufen oder drei (Basis, Standard, Experte) */
var VARS = {
  L13: [
    { v: 'wert', txt: ['Berechne den Funktionswert bzw. die Stelle $x$.', 'Berechne den Funktionswert bzw. die Stelle $x$.', 'Berechne in mehreren Schritten.'] },
    { v: 'tabelle', kind: 'tab', txt: 'Die Tabelle gehört zu einer linearen Funktion. Berechne zuerst $m$ und fülle dann die Lücken aus.' },
    { v: 'aenderung', txt: ['Wie hängen die Änderungen von $x$ und $f(x)$ zusammen?', 'Wie hängen die Änderungen von $x$ und $f(x)$ zusammen?', 'Die Funktion $f$ ist linear. Rechne mit den Änderungen von $x$ und $f(x)$.'] }
  ],
  L14: [
    { v: 'punkte', txt: ['Berechne die Steigung der Geraden durch die Punkte $A$ und $B$.', 'Berechne die Steigung der Geraden durch die Punkte $A$ und $B$.', 'Rechne mit der Steigung.'] },
    { v: 'graph', kind: 'read', txt: 'Zeichne ein Steigungsdreieck ein und gib die Steigung $m$ der Geraden an.' },
    { v: 'nP', txt: ['Bestimme die Funktionsgleichung aus dem y-Achsenabschnitt $n$ und dem Punkt $P$.', 'Bestimme die Funktionsgleichung aus dem y-Achsenabschnitt $n$ und dem Punkt $P$.', 'Bestimme die Funktionsgleichung der Geraden $f$.'] }
  ],
  L15: [
    { v: 'nm', kind: 'plot', txt: ['Zeichne den Graphen ohne Wertetabelle: mit $n$ und einem Steigungsdreieck.', 'Zeichne den Graphen ohne Wertetabelle: mit $n$ und einem Steigungsdreieck.', 'Stelle nach $y$ um und zeichne die Gerade ohne Wertetabelle.'] },
    { v: 'punkte', kind: 'plot', txt: ['Zeichne die Gerade durch $A$ und $B$. In welchem Punkt schneidet sie die y-Achse?', 'Zeichne die Gerade durch $A$ und $B$. In welchem Punkt schneidet sie die y-Achse?', 'Zeichne die Gerade durch $A$ und $B$ und gib ihre Gleichung an.'] },
    { v: 'ursprung', kind: 'plot', txt: ['Zeichne die Ursprungsgerade ohne Wertetabelle.', 'Zeichne die Ursprungsgerade ohne Wertetabelle.', 'Zeichne die Ursprungsgerade $f$ und gib ihre Gleichung an.'] }
  ],
  L16: [
    { v: 'verlauf', txt: ['Steigt oder fällt der Graph oder ist er konstant? Begründe mit $m$. Wo schneidet er die y-Achse?', 'Steigt oder fällt der Graph oder ist er konstant? Begründe mit $m$. Wo schneidet er die y-Achse?', 'Vereinfache zuerst. Steigt oder fällt der Graph oder ist er konstant? Wo schneidet er die y-Achse?'] },
    { v: 'steil', txt: 'Ordne die Geraden nach ihrer Steilheit. Beginne mit der flachsten.' },
    { v: 'linear', txt: ['Ist die Funktion linear? Ist sie proportional? Begründe.', 'Kann die Tabelle zu einer linearen Funktion gehören? Zu einer proportionalen? Begründe.', 'Stelle eine Gleichung auf. Ist die Funktion linear? Ist sie proportional? Begründe.'] },
    { v: 'nullst', txt: 'Wie viele Nullstellen hat die Funktion? Begründe ohne Zeichnung.' },
    { v: 'ws', txt: ['Gib die Gleichung der Geraden an.', 'Gib die Gleichung der Geraden durch $A$ und $B$ an. Gehört sie zu einer Funktion?', 'Gib die Gleichung der Geraden an. Gehört sie zu einer Funktion?'] },
    { v: 'aussage', txt: 'Richtig oder falsch? Begründe kurz und berichtige falsche Aussagen.' }
  ],
  L17: [{ v: 'sach', txt: '' }, { v: 'termwahl', txt: '', nurScan: true }],      // termwahl: in Basis a) „Welcher Term passt?“
  L18: [
    { v: 'zuordnen', kind: 'read', txt: ['Ordne jeder Gleichung ihre Gerade zu. Begründe mit $m$ und $n$.', 'Ordne jeder Gleichung ihre Gerade zu. Begründe mit $m$ und $n$.', 'Ordne jeder Geraden ihre Gleichung zu. Eine Gleichung bleibt übrig.'] },
    { v: 'passt', kind: 'read', nurScan: true, txt: 'Welcher Term gehört zum Graphen von $f$? Begründe.' }
  ],
  L19: [
    { v: 'wert', kind: 'read', txt: ['Lies am Graphen ab.', 'Lies am Graphen ab. Ein Kästchen ist $0{,}5$.', 'Lies am Graphen ab. Ein Kästchen ist $0{,}5$.'] },
    { v: 'achsen', kind: 'read', txt: ['In welchen Punkten schneidet der Graph die Achsen?', 'In welchen Punkten schneidet der Graph die Achsen? Ein Kästchen ist $0{,}5$.', 'Lies die Schnittpunkte mit den Achsen ab. Bestimme damit die Funktionsgleichung.'] }
  ],
  L20: [
    { v: 'verschieben', txt: 'Der Graph der Funktion $f$ wird verschoben.' },
    { v: 'wirkung', txt: ['Wie ändert sich der Graph? Wo schneidet er danach die y-Achse?', 'Wie ändert sich der Graph? Wo schneidet er danach die y-Achse?', 'Gib die Gleichung des gespiegelten Graphen $g$ an. Begründe.'] },
    { v: 'zeichen', kind: 'read', txt: ['Sind $m$ und $n$ positiv, negativ oder null? Begründe.', 'Vergleiche $m_f$ mit $m_g$ und $n_f$ mit $n_g$. Benutze $<$, $>$ oder $=$ und begründe.', 'Was gilt für $m$ und $n$ von $g$? Vergleiche mit $f$. Benutze $<$, $>$ oder $=$.'] }
  ],
  L21: [
    { v: 'lage', txt: 'Schneiden sich die Geraden, sind sie parallel oder gleich? Begründe mit $m$ und $n$.' },
    { v: 'gesucht', txt: 'Bestimme die fehlenden Zahlen aus der Lage der Geraden.' },
    { v: 'schnitt', kind: 'read', txt: ['Lies den Schnittpunkt ab und prüfe ihn durch Einsetzen.', 'Lies den Schnittpunkt ab und prüfe ihn durch Einsetzen.', 'Lies beide Gleichungen ab und berechne den Schnittpunkt.'] }
  ],
  L22: [
    { v: 'gleichung', kind: 'tab', txt: ['Die Tabelle gehört zu einer linearen Funktion. Gib die Funktionsgleichung an.', 'Die Tabelle gehört zu einer linearen Funktion. Gib die Funktionsgleichung an.', 'Die Tabelle gehört zu einer linearen Funktion. Gib die Funktionsgleichung an und berechne die Nullstelle.'] },
    { v: 'fehler', kind: 'tab', txt: 'Die Tabelle soll zu einer linearen Funktion gehören, aber ein $y$-Wert ist falsch. Finde und berichtige ihn.' },
    { v: 'weiter', kind: 'tab', txt: 'Die Tabelle gehört zu einer linearen Funktion $f$. Rechne mit den Änderungen.' }
  ],
  L23: [{ v: 'kleiner', txt: 'Vergleiche die Funktionswerte von $f$ und $g$.' }, { v: 'angebot', txt: '' }],
  L24: ['loesen', 'steigung', 'gleichung'].map(function (v) { return { v: v, txt: 'In der Rechnung ist genau ein Fehler. Finde und erkläre ihn. Rechne dann richtig.' }; })
};
/* nurScan: Varianten, die Paul nicht auf Übungsblättern möchte (15.12.2026). Sie bleiben für das spätere Einscannen, nur oneTask mit fester Variante liefert sie. */
function blattVars(id) { return VARS[id].filter(function (x) { return !x.nurScan; }); }
function varOf(id, v) { return VARS[id].filter(function (x) { return x.v === v; })[0]; }
var NEU = {};

/* a·m, z. B. 6m, m, −m */
function coef(a, name, st) { a = F.of(a); return a.eq(1) ? name : a.eq(-1) ? '-' + name : T(a, st) + name; }
/* Zeilen ohne Wiederholung untereinander: l = s1 = s2 … (gleiche Schritte nur einmal) */
function kette(c, l, steps) { steps.filter(function (s, i) { return i === 0 || s !== steps[i - 1]; }).forEach(function (s, i) { c.row(i ? '' : l, s); }); }
/* Wert, der danach auf eine ganze Zahl gerundet wird: ohne Taschenrechner genügt eine Nachkommastelle */
function grob(x, tr) { return x.mul(100).isInt() ? ['=', T(x, 'd')] : ['\\approx', decStr(x.v(), tr ? 2 : 1)]; }
/* y0 = m·x + n nach x auflösen; rund: x wird danach auf eine ganze Zahl gerundet */
function nachX(c, m, n, y0, st, tr, rund) {
  m = F.of(m); n = F.of(n); y0 = F.of(y0); var x = y0.sub(n).div(m);
  if (n.isZero()) c.row(T(y0, st), mxTex(m, st), divOp(m, st));
  else { c.row(T(y0, st), linTex(m, n, st), opSub(n, st)); if (!m.eq(1)) c.row(T(y0.sub(n), st), mxTex(m, st), divOp(m, st)); }
  var g = rund ? grob(x, tr) : [rel(x, tr), res(x, tr, st)]; c.row('x', g[1], '', g[0]);
  return x;
}
/* Steigung aus zwei Punkten, ausgeschrieben */
function steigung(c, A, B, st, name) {
  var dy = B[1].sub(A[1]), dx = B[0].sub(A[0]), m = dy.div(dx);
  kette(c, name || 'm', ['\\frac{' + T(B[1], st) + ' - ' + PT(A[1], st) + '}{' + T(B[0], st) + ' - ' + PT(A[0], st) + '}', '\\frac{' + T(dy, st) + '}{' + T(dx, st) + '}', T(m, st)]);
  return m;
}
function groesser(v) { return F.of(v).sgn() > 0 ? 'größer' : 'kleiner'; }
/* Steigung für Stufe 1 und 2: Bruch oder Dezimalzahl */
function mStufe(R) { return R.f() < 0.5 ? { m: fracSlope(R, [2, 3, 4], 2), st: 'f' } : { m: F(R.pick([-25, -15, -5, 5, 15, 25]), 10), st: 'd' }; }

/* ---------- L13 ---------- */
NEU.L13wert = function (R, d, tr, k) {
  var c = new Ctx(), m, n, x, y, st = 'f', o;
  if (d === 2) {
    if (k === 0) {                                             // m aus einem Wert, dann ein zweiter Wert
      var x2; do { m = fracSlope(R, [2, 3, 4], 2); x = F(m.d * R.nz(-2, 3)); x2 = F(m.d * R.nz(-4, 5)); } while (x2.eq(x)); n = F(R.nz(-7, 7)); y = m.mul(x).add(n);
      c.row(T(y), coef(x, 'm') + addTex(n), opSub(n)); c.row(T(y.sub(n)), coef(x, 'm'), divOp(x)); c.row('m', T(m));
      var y2 = m.mul(x2).add(n); kette(c, 'f(' + T(x2) + ')', [substTex(m, n, x2, st), T(y2)]);
      return { q: 'Es ist $f(x) = mx' + addTex(n) + '$ und $f(' + T(x) + ') = ' + T(y) + '$. Berechne $f(' + T(x2) + ')$.', sol: c.rows, giv: { n: n.v(), P: [x.v(), y.v()], x: x2.v() }, ans: { m: m.v(), n: n.v(), y: y2.v() } };
    }
    var y1; do { m = fracSlope(R, [2, 3, 4], 2); n = F(m.n * R.pick([1, -1, 2, -2])); x = F(m.d * R.nz(-3, 3)); y1 = m.mul(x).add(n); } while (y1.isZero() || Math.abs(y1.v()) > 12 || Math.abs(n.v()) > 12);
    kette(c, 'f(' + T(x) + ')', [substTex(m, n, x, st), T(y1)]); c.line(['t', 'Das Doppelte: '], ['m', '2 \\cdot ' + PT(y1) + ' = ' + T(y1.mul(2))]);
    o = nachX(c, m, n, y1.mul(2), st);
    return { q: '$' + fnTex('f', m, n, st) + '$. An welcher Stelle ist der Funktionswert doppelt so groß wie an der Stelle $x = ' + T(x) + '$?', sol: c.rows, giv: { m: m.v(), n: n.v(), x: x.v() }, ans: { m: m.v(), n: n.v(), x: o.v() } };
  }
  if (d === 0) { m = F(R.int(2, 6)); n = F(R.nz(-6, 9)); x = F(R.int(2, 8)); }
  else { o = mStufe(R); m = o.m; st = o.st; n = F(R.nz(-7, 7)); x = F(st === 'f' ? m.d * R.nz(-3, 3) : R.nz(-6, 6)); }
  y = m.mul(x).add(n);
  if (k === 0) kette(c, 'f(' + T(x, st) + ')', [substTex(m, n, x, st), T(y, st)]); else nachX(c, m, n, y, st);
  return { q: '$' + fnTex('f', m, n, st) + '$. ' + (k === 0 ? 'Berechne $f(' + T(x, st) + ')$.' : 'Für welches $x$ ist $f(x) = ' + T(y, st) + '$?'), sol: c.rows,
    giv: { m: m.v(), n: n.v() }, ans: { m: m.v(), n: n.v(), x: x.v(), y: y.v() } };
};
NEU.L13tabelle = function (R, d) {
  var m, n, xs, gx = [1, 1, 1, 1, 1], gy = [0, 0, 0, 0, 0], st = 'd', i, j, c = new Ctx();
  if (d === 0) { m = F(R.int(2, 6)); n = F(R.int(0, 8)); var s0 = R.int(0, 2); xs = [0, 1, 2, 3, 4].map(function (x) { return x + s0; }); i = R.int(0, 3); j = i + 1; }
  else {
    m = d === 1 ? R.pick([F(-2), F(-3), F(-4), F(3, 2), F(-3, 2), F(1, 2), F(-1, 2), F(5, 2)]) : R.pick([F(3, 2), F(-3, 2), F(1, 2), F(-5, 2), F(-1, 2), F(5, 2), F(-3), F(4)]); n = F(R.nz(-6, 9));
    do { xs = [R.int(-5, -1)]; while (xs.length < 5) xs.push(xs[xs.length - 1] + R.int(1, 4)); } while ((d === 2 && xs.indexOf(0) >= 0) || xs.every(function (x, q) { return !q || x - xs[q - 1] === xs[1] - xs[0]; }));   // ungleiche Abstände
    if (d === 1) { i = R.int(0, 3); j = i + 1; } else { i = R.int(0, 2); j = i + 2; }
  }
  var ys = xs.map(function (x) { return m.mul(x).add(n); }); gy[i] = gy[j] = 1;
  if (d === 2) R.shuffle([0, 1, 2, 3, 4].filter(function (q) { return q !== i && q !== j; })).slice(0, 2).forEach(function (q) { gx[q] = 0; gy[q] = 1; });   // Experte: auch x gesucht
  steigung(c, [F(xs[i]), ys[i]], [F(xs[j]), ys[j]], st);
  xs.forEach(function (x, q) {                                 // jede Lücke von der nächsten vollständigen Spalte aus
    if (gx[q] && gy[q]) return; var a = Math.abs(q - i) <= Math.abs(q - j) ? i : j;
    if (gx[q]) c.line(['m', 'x = ' + x + '{:}\\;\\; y = ' + T(ys[a], st) + ' + ' + PT(m, st) + ' \\cdot ' + PT(x - xs[a]) + ' = ' + T(ys[q], st)]);
    else c.line(['m', 'y = ' + T(ys[q], st) + '{:}\\;\\; x = ' + xs[a] + ' + \\frac{' + T(ys[q], st) + ' - ' + PT(ys[a], st) + '}{' + T(m, st) + '} = ' + x]);
  });
  return { q: '', sol: c.rows, tab: { xs: xs.map(String), ys: ys.map(function (y) { return T(y, st); }), gx: gx, gy: gy }, giv: { xs: xs, ys: ys.map(function (y) { return y.v(); }), gx: gx, gy: gy }, ans: { m: m.v(), n: n.v() } };
};
NEU.L13aenderung = function (R, d, tr, k) {
  var c = new Ctx(), m, n, dx, dy, st = 'f', o;
  if (d === 2) {
    m = fracSlope(R, [2, 3, 4], 2);
    var x1 = F(R.int(-4, 4)), y1 = F(R.int(-6, 6)), h = R.pick([1, 1, 2]), a; do { a = R.nz(-4, 5); } while (Math.abs(a) === h); dx = F(m.d * a); dy = m.mul(dx);
    var s = 'Wird $x$ um $' + m.d * h + '$ größer, wird $f(x)$ um $' + Math.abs(m.n * h) + '$ ' + groesser(m) + '. Es ist $f(' + T(x1) + ') = ' + T(y1) + '$. ';
    kette(c, 'm', ['\\frac{' + m.n * h + '}{' + m.d * h + '}', T(m)]);
    if (k === 0) { c.row('\\Delta x', T(x1.add(dx)) + ' - ' + PT(x1) + ' = ' + T(dx)); c.row('f(' + T(x1.add(dx)) + ')', T(y1) + ' + ' + PT(m) + ' \\cdot ' + PT(dx)); c.row('', T(y1.add(dy))); }
    else { c.row('\\Delta y', T(y1.add(dy)) + ' - ' + PT(y1) + ' = ' + T(dy)); c.row('\\Delta x', T(dy) + ' : ' + PT(m) + ' = ' + T(dx)); c.row('x', T(x1) + ' + ' + PT(dx) + ' = ' + T(x1.add(dx))); }
    return { q: s + (k === 0 ? 'Berechne $f(' + T(x1.add(dx)) + ')$.' : 'Für welches $x$ ist $f(x) = ' + T(y1.add(dy)) + '$?'), sol: c.rows, giv: { h: m.d * h, w: m.n * h, P: [x1.v(), y1.v()] }, ans: k === 0 ? { y: y1.add(dy).v() } : { x: x1.add(dx).v() } };
  }
  if (d === 0) { m = F(R.int(2, 7)); n = F(R.nz(-6, 9)); dx = F(R.int(2, 6)); }
  else { o = mStufe(R); m = o.m; st = o.st; n = F(R.nz(-7, 7)); dx = F(st === 'f' ? m.d * R.nz(-2, 2) : 2 * R.nz(-3, 3)); }
  dy = m.mul(dx); var f = '$' + fnTex('f', m, n, st) + '$. ';
  if (k === 0) {
    c.row('\\Delta y', 'm \\cdot \\Delta x = ' + T(m, st) + ' \\cdot ' + PT(dx, st) + ' = ' + T(dy, st));
    c.line(['m', 'f(x)'], ['t', ' wird um '], ['m', T(dy.abs(), st)], ['t', ' ' + groesser(dy) + '.']);
    return { q: f + '$x$ wird um $' + T(dx.abs(), st) + '$ ' + groesser(dx) + '. Wie ändert sich $f(x)$?', sol: c.rows, giv: { m: m.v(), n: n.v(), dx: dx.v() }, ans: { dy: dy.v() } };
  }
  c.row('\\Delta y', 'm \\cdot \\Delta x'); c.row(T(dy, st), T(m, st) + ' \\cdot \\Delta x', divOp(m, st)); c.row('\\Delta x', T(dx, st));
  c.line(['m', 'x'], ['t', ' muss um '], ['m', T(dx.abs(), st)], ['t', ' ' + groesser(dx) + ' werden.']);
  return { q: f + '$f(x)$ soll um $' + T(dy.abs(), st) + '$ ' + groesser(dy) + ' werden. Wie muss sich $x$ ändern?', sol: c.rows, giv: { m: m.v(), n: n.v(), dy: dy.v() }, ans: { dx: dx.v() } };
};

/* ---------- L14 ---------- */
function werte(Q) { return [Q[0].v(), Q[1].v()]; }
NEU.L14punkte = function (R, d, tr, k) {
  var c = new Ctx(), m, A, B, j, st = 'f', P = function (n, Q) { return pt(n, Q[0], Q[1], false, st); };
  if (d === 0) {
    do { m = F(R.nz(-4, 5)); A = [F(R.int(0, 5)), F(R.int(0, 12))]; j = R.int(2, 4); B = [A[0].add(j), A[1].add(m.mul(j))]; } while (B[1].sgn() < 0 || B[1].v() > 20);
  } else {
    m = fracSlope(R, d === 1 ? [2, 3, 4, 5] : [2, 3, 4], 2); j = R.pick([1, 2, -1, 2]); A = [F(R.int(-5, 5)), F(R.int(-6, 6))];
    if (d === 1 && R.f() < 0.4) { st = 'd'; m = F(R.pick([-15, -5, 5, 15, 25, -25]), 10); A[0] = F(R.pick([-7, -5, -3, 3, 5, 7]), 2); }
    B = [A[0].add(m.d * j), A[1].add(m.n * j)];
  }
  if (d < 2) { steigung(c, A, B, st); return { q: '$' + P('A', A) + ', \\; ' + P('B', B) + '$', sol: c.rows, giv: { A: werte(A), B: werte(B) }, ans: { m: m.v(), n: A[1].sub(m.mul(A[0])).v() } }; }
  if (k === 0) {
    var auf = R.f() < 0.5, i; do { i = R.nz(-3, 4); } while (i === j); var C = [A[0].add(m.d * i), A[1].add(m.n * i + (auf ? 0 : R.pick([1, -1, 2])))];
    var m1 = steigung(c, A, B, st, 'm_{AB}'), m2 = steigung(c, A, C, st, 'm_{AC}');
    c.line(['m', 'm_{AB} ' + (m1.eq(m2) ? '=' : '\\neq') + ' m_{AC}'], ['t', auf ? ': Die Punkte liegen auf einer Geraden.' : ': Die Punkte liegen nicht auf einer Geraden.']);
    return { q: 'Liegen $' + P('A', A) + '$, $' + P('B', B) + '$ und $' + P('C', C) + '$ auf einer Geraden? Begründe.', sol: c.rows, giv: { A: werte(A), B: werte(B), C: werte(C) }, ans: { auf: auf } };
  }
  var dx = B[0].sub(A[0]), zb = 'b' + addTex(A[1].neg());
  c.row('m', '\\frac{y_2 - y_1}{x_2 - x_1}'); c.row(T(m), '\\frac{' + zb + '}{' + T(B[0]) + ' - ' + PT(A[0]) + '}'); c.row(T(m), '\\frac{' + zb + '}{' + T(dx) + '}', '\\cdot ' + PT(dx));
  if (!A[1].isZero()) c.row(T(m.mul(dx)), zb, opSub(A[1].neg())); c.row('b', T(B[1]));
  return { q: 'Die Gerade durch $' + P('A', A) + '$ und $B(' + T(B[0]) + '|b)$ hat die Steigung $m = ' + T(m) + '$. Berechne $b$.', sol: c.rows, giv: { A: werte(A), x: B[0].v(), m: m.v() }, ans: { b: B[1].v() } };
};
NEU.L14graph = function (R, d) {
  var t = GEN.L3(R, d), c = new Ctx(), g = t.giv, dy = g.B[1] - g.A[1], dx = g.B[0] - g.A[0], m = F(dy, dx);
  c.line(['t', dx + ' nach rechts, ' + Math.abs(dy) + ' nach ' + (dy > 0 ? 'oben' : 'unten')]);
  c.row('m', '\\frac{\\Delta y}{\\Delta x} = \\frac{' + dy + '}{' + dx + '}' + (m.isInt() || dy < 0 ? ' = ' + T(m) : ''));
  t.sol = c.rows; t.ans = { m: m.v(), n: t.ans.n };
  if (d === 2) {
    var s = m.d * R.pick([4, 5, 6, 10]), w = m.mul(s); t.q = 'Um wie viel ändert sich $y$, wenn $x$ um $' + s + '$ größer wird?'; t.giv.dx = s; t.ans.dy = w.v();
    c.row('\\Delta y', T(m) + ' \\cdot ' + s + ' = ' + T(w));
    c.line(['m', 'y'], ['t', ' wird um '], ['m', T(w.abs())], ['t', ' ' + groesser(w) + '.']);
  }
  return t;
};
NEU.L14nP = function (R, d, tr, k) {
  var c = new Ctx(), m, n, x, y, st = 'f', q, giv, o;
  if (d === 0) { m = F(R.nz(-5, 6)); n = F(R.nz(-6, 9)); x = F(R.int(2, 5)); }
  else if (d === 1) { o = mStufe(R); m = o.m; st = o.st; n = F(R.nz(-7, 7)); x = F(st === 'f' ? m.d * R.nz(-2, 2) : 2 * R.nz(-3, 3)); }
  else { m = fracSlope(R, [2, 3, 4, 5], 2); n = F(k === 0 ? m.n * R.pick([1, -1, 2, -2]) : R.nz(-7, 7)); x = F(m.d * R.nz(-2, 2)); }
  if (d === 2 && k === 0) { x = n.div(m).neg(); y = F(0); q = 'Die Gerade schneidet die y-Achse in $' + pt('S', F(0), n) + '$ und hat die Nullstelle $x = ' + T(x) + '$.'; giv = { S: n.v(), x0: x.v() }; c.line(['m', 'n = ' + T(n) + ', \\quad ' + pt('N', x, 0)]); }
  else {
    y = m.mul(x).add(n); giv = { n: n.v(), P: [x.v(), y.v()] };
    if (d === 2) { var mg; do { mg = F(R.nz(-4, 4)); } while (mg.eq(m)); giv.mg = mg.v(); q = '$f$ hat denselben y-Achsenabschnitt wie $g(x) = ' + linTex(mg, n) + '$ und geht durch $' + pt('P', x, y) + '$.'; c.line(['m', 'n_f = n_g = ' + T(n)]); }
    else q = '$n = ' + T(n, st) + ', \\; ' + pt('P', x, y, false, st) + '$';
  }
  c.row('y', 'mx + n'); c.row(T(y, st), coef(x, 'm', st) + addTex(n, st), opSub(n, st)); c.row(T(y.sub(n), st), coef(x, 'm', st), divOp(x, st));
  c.row('m', T(m, st)); c.line(['m', fnTex('f', m, n, st)]);
  return { q: q, sol: c.rows, giv: giv, ans: { m: m.v(), n: n.v() } };
};

/* ---------- L15: leeres Koordinatensystem, Lösung mit Graph, Punkten und Steigungsdreieck ----------
   m = null: senkrechte Gerade x = x0. pts: markierte Punkte [x, y, Name, Platz des Namens], tri: Startpunkt des Dreiecks oder null */
function plot(m, n, pts, tri, x0) {
  var fn = m ? function (x) { return m.v() * x + n.v(); } : null, need = pts.map(function (p) { return p[1]; });
  if (tri) need.push(tri[1], tri[1] + m.n);
  var yr = yRange(fn || function () { return 0; }, -3, 3, fn ? need : need.concat([-2, 2]));
  var base = ksBase(XR, yr), dr = tri ? triangle(tri[0], tri[1], m) : { lines: [], texts: [] };
  /* Name f nicht an einen Punktnamen und nicht in das Steigungsdreieck: es liegt bei steigenden Geraden darunter
     (f steht wie immer darüber), bei fallenden darüber – dann kommt f links unter die Gerade */
  var frei = function (x, y) { return pts.every(function (p) { return !p[2] || Math.abs(x - p[0]) > 0.8 || Math.abs(y - p[1]) > 0.8; }); };
  var name = fn ? labelAt(fn, XR, yr, frei) : null;
  if (tri && m.n < 0) for (var x = 3; x > -3; x -= 0.25) {
    var b = fn(x) - 0.5;
    if (b > yr[0] + 0.2 && b < yr[1] - 0.5 && (b < -0.95 || b > 0.15) && Math.abs(x) > 0.6 && frei(x - 0.12, b)) { name = { at: [x - 0.12, b], anchor: 'end' }; break; }
  }
  if (tri && tri[1] === 0 && m.n > 0) dr.texts[0].y = -0.85;       // Dreieck auf der x-Achse: Zahl unter die Achsenzahlen
  var l = Object.assign({}, base, { lsg: true, graphs: fn ? [Object.assign({ f: fn, label: 'f' }, name)] : [], lines: dr.lines.concat(fn ? [] : [{ x: x0, w: 4 }]), texts: dr.texts,
    points: pts.map(function (p) { return { x: p[0], y: p[1], label: p[2], pos: p[3] }; }) });
  return { a: base, l: l };
}
/* Lösungszeile zum Dreieck: „m = 2/3: 3 nach rechts, 2 nach oben“ */
function gehe(c, m, st) {
  m = F.of(m); var b = (m.n < 0 ? '-' : '') + '\\frac{' + Math.abs(m.n) + '}{' + m.d + '}', s = T(m, st);
  c.line(['m', 'm = ' + s + (s === b ? '' : ' = ' + b)], ['t', ':  ' + m.d + ' nach rechts, ' + Math.abs(m.n) + ' nach ' + (m.n > 0 ? 'oben' : 'unten')]);
}
/* Experte: alles in einer Zeile („Start (0|2), 3 nach rechts, 1 nach unten“), m und n stehen schon darüber */
function geheKurz(c, m, n) { c.line(['t', 'Start '], ['m', pt('', 0, n)], ['t', ', ' + m.d + ' nach rechts, ' + Math.abs(m.n) + ' nach ' + (m.n > 0 ? 'oben' : 'unten')]); }
/* Punktname neben der Geraden: steigend rechts unten, fallend rechts oben; an der x-Achse auf der anderen Seite, dort stehen die Zahlen */
function seite(m, y) { y = F.of(y).v(); return m.sgn() > 0 ? (y >= 0 && y < 1 ? 'lo' : 'ru') : y < 0 && y > -1 ? 'lu' : 'ro'; }
function zeichenM(R, d) { if (d === 0) return F(R.pick([1, -1, 2, -2, 3, -3])); var q = R.pick([2, 3]); return F(R.pick(q === 2 ? [1, -1, 3, -3] : [1, -1, 2, -2]), q); }
NEU.L15nm = function (R, d) {
  var c = new Ctx(), m, n, q, st = 'f', giv;
  do { m = zeichenM(R, d); n = F(R.nz(-3, 3)); } while (Math.abs(n.v() + m.n) > 3 || (n.v() === -3 && m.n > 0));   // Bild mit allen Zahlen nur bis ±3, dann passen zwei Paare auf eine Seite
  giv = { m: m.v(), n: n.v() };
  if (d === 1 && m.d === 2 && R.f() < 0.5) st = 'd';
  if (d < 2) q = '$' + fnTex('f', m, n, st, d === 1 && R.f() < 0.3) + '$';
  else {                                                       // a·x + b·y = e, der Summand mit x steht positiv vorne
    var s = m.n < 0 ? 1 : -1, a = F(Math.abs(m.n)), b = F(s * m.d), e = n.mul(b), lhs = mxTex(a) + (s > 0 ? ' + ' : ' - ') + coef(m.d, 'y');
    q = '$' + lhs + ' = ' + T(e) + '$'; giv = { a: a.v(), b: b.v(), e: e.v() };
    c.row(lhs, T(e), opSubX(a)); c.row(coef(b, 'y'), linTex(a.neg(), e), divOp(b)); c.row('y', linTex(m, n));
  }
  if (d === 2) geheKurz(c, m, n); else { c.line(['m', 'n = ' + T(n)], ['t', ':  Start im Punkt '], ['m', pt('', 0, n)]); gehe(c, m, st); }
  return { q: q, sol: c.rows, ks: plot(m, n, [[0, n.v()], [m.d, n.v() + m.n]], [0, n.v()]), giv: giv, ans: { m: m.v(), n: n.v() } };
};
NEU.L15punkte = function (R, d, tr, k) {
  var c = new Ctx(), m, n, A, B, st = 'f';
  var name = function () { return '$' + pt('A', A[0], A[1], false, 'd') + ', \\; ' + pt('B', B[0], B[1], false, 'd') + '$'; };
  if (d === 2 && k === 0) {                                    // Sonderfall: waagerecht oder senkrecht
    var w = R.f() < 0.5, p = R.nz(-3, 3), u = R.int(-3, 0), v = R.int(1, 3); A = w ? [F(u), F(p)] : [F(p), F(u)]; B = w ? [F(v), F(p)] : [F(p), F(v)];
    if (w) { c.line(['t', 'Gleiche y-Koordinate: waagerechte Gerade, '], ['m', 'm = 0'], ['t', '.']); c.line(['m', 'f(x) = ' + p]); }
    else { c.line(['t', 'Gleiche x-Koordinate: senkrechte Gerade.']); c.line(['m', 'x = ' + p], ['t', '  (keine Funktion)']); }
    return { q: name(), sol: c.rows, ks: plot(w ? F(0) : null, F(p), [werte(A).concat(['A', 'ro']), werte(B).concat(['B', 'ro'])], null, p), giv: { A: werte(A), B: werte(B) }, ans: w ? { m: 0, n: p } : { x: p } };
  }
  do {
    if (d === 0) { A = [F(R.int(-3, 1)), F(R.int(-3, 3))]; B = [F(R.int(0, 3)), F(R.int(-3, 3))]; }
    else if (d === 1) { A = [F(R.int(-6, 1), 2), F(R.int(-6, 6), 2)]; B = [F(R.int(1, 6), 2), F(R.int(-6, 6), 2)]; }
    else { A = [F(R.int(-3, 0)), F(R.int(-3, 3))]; B = [F(R.int(1, 3)), F(R.int(-3, 3))]; }
    m = B[0].sub(A[0]).v() >= 2 ? B[1].sub(A[1]).div(B[0].sub(A[0])) : F(0); n = A[1].sub(m.mul(A[0]));
  } while (m.isZero() || m.d > 3 || Math.abs(m.v()) > 3 || Math.abs(n.v()) > 3 || n.isZero() || (d === 2 ? n.isInt() || m.isInt() : !n.isInt()) || A[0].isZero() || B[0].isZero() || (d === 1 && A.concat(B).every(function (z) { return z.isInt(); })));
  if (d === 2) {                                               // kurz: Steigung in einer Zeile, sonst passt nur ein Paar auf die Seite
    var h = new Ctx(); steigung(h, A, B, st); c.row('m', h.rows.map(function (r) { return r.r; }).join(' = '));
    c.row('n', T(B[1], st) + ' - ' + (m.sgn() < 0 ? '\\left(' + substTex(m, 0, B[0], st) + '\\right)' : substTex(m, 0, B[0], st)) + ' = ' + T(n, st)); c.line(['m', fnTex('f', m, n, st)]);
  }
  else { c.line(['t', 'A und B eintragen, mit dem Lineal verbinden.']); c.line(['t', 'Schnittpunkt mit der y-Achse: '], ['m', pt('S', 0, n)]); }
  var P = [werte(A).concat(['A', seite(m, A[1])]), werte(B).concat(['B', seite(m, B[1])])]; if (d < 2) P.push([0, n.v(), 'S', seite(m, n)]);
  return { q: name(), sol: c.rows, ks: plot(m, n, P, null), giv: { A: werte(A), B: werte(B) }, ans: { m: m.v(), n: n.v() } };
};
NEU.L15ursprung = function (R, d, tr, k) {
  var c = new Ctx(), m = zeichenM(R, d), n = F(0), st = 'f', q, giv = { m: m.v() }, pts = [[0, 0], [m.d, m.n]];
  if (d === 1 && m.d === 2 && R.f() < 0.5) st = 'd';
  if (d < 2) q = '$' + fnTex('f', m, n, st) + '$';
  else if (k === 0) {
    var s = R.sign(), P = [F(s * m.d), F(s * m.n)]; q = '$f$ geht durch $' + pt('P', P[0], P[1]) + '$.'; giv = { P: werte(P) };
    c.row(T(P[1]), coef(P[0], 'm'), divOp(P[0])); c.row('m', T(m)); c.line(['m', fnTex('f', m, n)]);
    pts[s > 0 ? 1 : 2] = werte(P).concat(['P', seite(m, P[1])]);
  } else { var ng = F(R.nz(-5, 5)); q = '$f$ ist parallel zu $g(x) = ' + linTex(m, ng) + '$.'; giv = { mg: m.v(), ng: ng.v() }; c.line(['m', 'm_f = m_g = ' + T(m)]); c.line(['m', fnTex('f', m, n)]); }
  if (d === 2) geheKurz(c, m, n); else { c.line(['m', 'n = 0'], ['t', ':  Start im Ursprung '], ['m', '(0|0)']); gehe(c, m, st); }
  return { q: q, sol: c.rows, ks: plot(m, n, pts, [0, 0]), giv: giv, ans: { m: m.v(), n: 0 } };
};

/* ---------- L16 ---------- */
/* Term, der erst nach dem Vereinfachen mx + n zeigt. art: 'lin', 'const' (n ≠ 0) oder 'null' */
function versteckt(R, art) {
  var a, b, k, n;
  if (art === 'lin') {
    do { a = F(R.nz(-6, 8)); b = F(R.pick([-5, -4, -3, -2, 2, 3, 4])); k = F(R.nz(-4, 4)); n = a.add(b.mul(k)); } while (n.isZero());
    return { tex: T(a) + addTex(b) + '(x' + addTex(k) + ')', mid: T(a) + addTex(b) + 'x' + addTex(b.mul(k)), m: b, n: n };
  }
  b = F(R.pick([2, 3, 4, 5])); k = F(R.nz(-4, 4)); var bk = b.mul(k);
  do { a = art === 'null' ? bk.neg() : F(R.int(-5, 5)); n = bk.add(a); } while (art === 'const' && n.isZero());
  return { tex: T(b) + '(x' + addTex(k) + ') - ' + T(b) + 'x' + addTex(a), mid: T(b) + 'x' + addTex(bk) + ' - ' + T(b) + 'x' + addTex(a), m: F(0), n: n };
}
function konst(R, d) { return d === 0 ? F(R.nz(-8, 8)) : F(R.pick([-9, -7, -5, -3, 3, 5, 7, 9]), 2); }
NEU.L16verlauf = function (R, d) {
  var c = new Ctx(), m, n, q, st = 'f', o, z = R.f() < 0.25;
  if (d === 2) { o = versteckt(R, R.f() < 0.35 ? 'const' : 'lin'); m = o.m; n = o.n; q = 'f(x) = ' + o.tex; c.row('f(x)', o.mid); c.row('', linTex(m, n)); }
  else {
    if (d === 0) m = F(R.nz(-6, 6)); else { o = mStufe(R); m = o.m; st = o.st; }
    n = F(R.int(-8, 8)); if (z) { m = F(0); n = konst(R, d); st = 'd'; }
    q = fnTex('f', m, n, st, d === 1 && R.f() < 0.5);
  }
  c.line(['m', 'm = ' + T(m, st) + (m.isZero() ? '' : m.sgn() > 0 ? ' > 0' : ' < 0')], ['t', m.isZero() ? ': Der Graph ist konstant (waagerecht).' : m.sgn() > 0 ? ': Der Graph steigt.' : ': Der Graph fällt.']);
  c.line(['t', 'Schnittpunkt mit der y-Achse: '], ['m', pt('S', 0, n, false, st)]);
  return { q: '$' + q + '$', sol: c.rows, giv: { m: m.v(), n: n.v() }, ans: { lauf: m.sgn(), n: n.v() } };
};
NEU.L16steil = function (R, d) {
  var c = new Ctx(), N = ['f', 'g', 'h', 'k'], z = d === 2 ? 4 : 3, pool, L;
  if (d === 0) pool = [1, 2, 3, 4, 5, 6, 7].map(function (x) { return [F(x), 'f']; });
  else if (d === 1) pool = [F(1, 2), F(2, 3), F(3, 4), F(3, 2), F(5, 2), F(1), F(2), F(3), F(4), F(5)].map(function (x) { return [x, x.d === 2 && R.f() < 0.5 ? 'd' : 'f']; });
  else pool = [[F(0), 'f'], [F(1, 3), 'f'], [F(2, 5), 'd'], [F(1, 2), 'f'], [F(3, 5), 'd'], [F(2, 3), 'f'], [F(7, 10), 'd'], [F(3, 4), 'f'], [F(4, 5), 'd'], [F(1), 'f'], [F(5, 4), 'f'], [F(13, 10), 'd'], [F(4, 3), 'f'], [F(3, 2), 'd']];   // Brüche und Dezimalzahlen vergleichen
  L = R.shuffle(pool).slice(0, z).map(function (p) { return { m: d && R.f() < 0.5 ? p[0].neg() : p[0], n: F(R.int(-6, 6)), st: p[1] }; });
  var S = L.slice().sort(function (a, b) { return a.m.abs().v() - b.m.abs().v(); });
  if (d && L.every(function (l) { return l.m.sgn() >= 0; })) S[z - 1].m = S[z - 1].m.neg();      // ab Standard mindestens eine fallende Gerade
  L.forEach(function (l, i) { l.name = N[i]; if (l.m.isZero() && l.n.isZero()) l.n = F(2); });
  var abs = function (l) { var b = l.m.abs(); return (d ? '|m_' + l.name + '|' : 'm_' + l.name) + ' = ' + T(b, l.st) + (d < 2 || b.isInt() || l.st === 'd' ? '' : b.d === 3 ? ' \\approx ' + decStr(b.v(), 2) : ' = ' + T(b, 'd')); };
  if (d) c.line(['t', 'Das Vorzeichen zählt nicht, nur der Betrag von m:']);
  for (var i = 0; i < z; i += 2) c.line(['m', L.slice(i, i + 2).map(abs).join(', \\quad ')]);
  c.line(['t', 'Reihenfolge: '], ['m', S.map(function (l) { return l.name; }).join(', \\; ')]);
  return { q: L.map(function (l) { return '$' + l.name + '(x) = ' + linTex(l.m, l.n, l.st) + '$'; }).join(', '), sol: c.rows, giv: { m: L.map(function (l) { return l.m.v(); }) }, ans: { ord: S.map(function (l) { return l.name; }).join('') } };
};
/* Alltag und Geometrie: Text, Gleichung; art p = proportional, l = linear, n = nicht linear; a wird aus w gezogen */
var ZUORD = [
  { w: [0], art: 'n', q: function () { return 'Ein Quadrat hat die Seitenlänge $x$ (in cm). $y$ ist sein Flächeninhalt (in cm²).'; }, y: function () { return 'x^2'; }, g: 'x steht im Quadrat' },
  { w: [0], art: 'n', q: function () { return 'Ein Würfel hat die Kantenlänge $x$ (in cm). $y$ ist sein Volumen (in cm³).'; }, y: function () { return 'x^3'; }, g: 'x hat den Exponenten 3' },
  { w: [12, 18, 24, 30], art: 'n', q: function (a) { return '$' + a + '$ Bonbons werden gerecht an $x$ Kinder verteilt. $y$ ist die Anzahl für jedes Kind.'; }, y: function (a) { return '\\frac{' + a + '}{x}'; }, g: 'x steht im Nenner' },
  { w: [20, 36, 48], art: 'n', q: function (a) { return 'Ein Rechteck hat den Flächeninhalt $' + a + '$ cm² und die Länge $x$ (in cm). $y$ ist seine Breite (in cm).'; }, y: function (a) { return '\\frac{' + a + '}{x}'; }, g: 'x steht im Nenner' },
  { w: [3, 5, 6, 8], art: 'p', q: function (a) { return 'Ein regelmäßiges ' + { 3: 'Dreieck', 5: 'Fünfeck', 6: 'Sechseck', 8: 'Achteck' }[a] + ' hat die Seitenlänge $x$ (in cm). $y$ ist sein Umfang (in cm).'; }, y: function (a) { return a + 'x'; }, m: function (a) { return F(a); }, n: function () { return F(0); } },
  { w: [4, 5, 6, 7], art: 'p', q: function (a) { return 'Eine Dose Farbe reicht für $' + a + '$ m² Wand. $y$ ist die Fläche (in m²), für die $x$ Dosen reichen.'; }, y: function (a) { return a + 'x'; }, m: function (a) { return F(a); }, n: function () { return F(0); } },
  { w: [3, 4, 5, 7], art: 'l', q: function (a) { return 'Ein Rechteck ist $' + a + '$ cm breit und $x$ cm lang. $y$ ist sein Umfang (in cm).'; }, y: function (a) { return '2x + ' + 2 * a; }, m: function () { return F(2); }, n: function (a) { return F(2 * a); } },
  { w: [10, 15, 20, 25], art: 'l', q: function (a) { return 'Von einem $' + a + '$ m langen Seil werden $x$ m abgeschnitten. $y$ ist die Länge des Rests (in m).'; }, y: function (a) { return '-x + ' + a; }, m: function () { return F(-1); }, n: function (a) { return F(a); } },
  { w: [200, 300, 400], art: 'l', q: function (a) { return 'Ein leerer Rucksack wiegt $900$ g, jedes Buch darin $' + a + '$ g. $y$ ist das Gesamtgewicht (in g) mit $x$ Büchern.'; }, y: function (a) { return a + 'x + 900'; }, m: function (a) { return F(a); }, n: function () { return F(900); } }
];
NEU.L16linear = function (R, d, tr, k) {
  var c = new Ctx(), m, n, st = 'd', art = k === 0 ? R.pick(['p', 'l']) : R.pick(['n', 'n', 'l', 'p']);
  if (d === 1) {                                               // Tabelle mit ungleichen Abständen
    var xs = [R.int(1, 2)], ys, i; while (xs.length < 4) xs.push(xs[xs.length - 1] + R.int(1, 3)); if (xs[3] - xs[0] === 3) xs[3]++;
    m = R.pick([F(2), F(3), F(-2), F(-3), F(3, 2), F(1, 2), F(5, 2), F(-3, 2)]); n = art === 'p' ? F(0) : F(R.nz(-6, 8));
    ys = xs.map(function (x) { return m.mul(x).add(n); });
    if (art === 'n') { if (R.f() < 0.5) ys = xs.map(function (x) { return F(x * x).add(n); }); else { i = R.int(1, 2); ys[i] = ys[i].add(R.sign() * R.int(1, 2)); } }
    c.line(['t', 'Steigung von Spalte zu Spalte:']);
    c.line(['m', xs.slice(1).map(function (x, q) { var dy = ys[q + 1].sub(ys[q]), s = dy.div(x - xs[q]), b = '\\frac{' + T(dy, st) + '}{' + (x - xs[q]) + '}'; return b + ' ' + rel(s, true) + ' ' + res(s, true); }).join(', \\;\\; ')]);
    if (art === 'n') c.line(['t', 'Nicht immer gleich: nicht linear, also auch nicht proportional.']);
    else {
      c.line(['t', 'Immer gleich: linear.']);
      if (art === 'p') c.line(['m', 'y : x'], ['t', ' ist immer '], ['m', T(m, st)], ['t', ': auch proportional.']);
      else c.line(['m', '\\frac{' + T(ys[0], st) + '}{' + xs[0] + '} \\neq \\frac{' + T(ys[3], st) + '}{' + xs[3] + '}'], ['t', ': nicht proportional.']);
    }
    return { q: '', kind: 'tab', sol: c.rows, tab: { xs: xs.map(String), ys: ys.map(function (y) { return T(y, st); }), gx: [1, 1, 1, 1], gy: [1, 1, 1, 1] }, giv: { xs: xs, ys: ys.map(function (y) { return y.v(); }), gx: [1, 1, 1, 1], gy: [1, 1, 1, 1] }, ans: { art: art } };
  }
  var tex, grund, q;
  if (d === 0) {
    m = F(R.nz(-6, 6)); n = art === 'l' ? F(R.nz(-8, 8)) : F(0); tex = linTex(m, n);
    if (art === 'n') { if (R.f() < 0.6) { tex = nfTex(R.pick([1, 1, 2, 3]), 0, R.int(-5, 5)); grund = 'x steht im Quadrat'; } else { tex = '\\frac{' + R.pick([6, 8, 10, 12]) + '}{x}'; grund = 'x steht im Nenner'; } }
    q = '$f(x) = ' + tex + '$';
  } else {
    var o = R.pick(ZUORD.filter(function (z) { return z.art === art; })), a = R.pick(o.w); tex = o.y(a); grund = o.g; q = o.q(a); if (art !== 'n') { m = o.m(a); n = o.n(a); }
    c.line(['m', 'f(x) = ' + tex]);
  }
  if (art === 'n') c.line(['t', grund + ': nicht linear, also auch nicht proportional.']);
  else {
    c.line(['t', 'Form '], ['m', 'mx + n'], ['t', ' mit '], ['m', 'm = ' + T(m)], ['t', ' und '], ['m', 'n = ' + T(n)], ['t', ': linear.']);
    c.line(['m', n.isZero() ? 'n = 0' : 'n \\neq 0'], ['t', n.isZero() ? ': auch proportional.' : ': nicht proportional.']);
  }
  return { q: q, sol: c.rows, giv: { tex: tex }, ans: { art: art } };
};
NEU.L16nullst = function (R, d, tr, k) {
  var c = new Ctx(), m = F(0), n, q, st = 'd', o, a = (d === 0 ? ['eins', 'keine'] : d === 1 ? [R.pick(['eins', 'eins', 'alle']), 'keine'] : [R.pick(['eins', 'alle']), R.pick(['keine', 'eins'])])[k];
  if (d === 2) { o = versteckt(R, { eins: 'lin', keine: 'const', alle: 'null' }[a]); m = o.m; n = o.n; q = '$f(x) = ' + o.tex + '$'; c.row('f(x)', o.mid); c.row('', linTex(m, n)); }
  else {
    if (a === 'eins') { if (d === 0) m = F(R.nz(-6, 6)); else { o = mStufe(R); m = o.m; st = o.st; } n = F(R.int(-8, 8)); } else n = a === 'keine' ? konst(R, d) : F(0);
    q = '$' + fnTex('f', m, n, st, d === 1 && R.f() < 0.4) + '$';
  }
  if (a === 'eins') c.line(['m', 'm = ' + T(m, st) + ' \\neq 0'], ['t', ': Die Gerade schneidet die x-Achse genau einmal. Genau eine Nullstelle.']);
  else if (a === 'keine') c.line(['m', 'm = 0'], ['t', ': waagerechte Gerade, überall ist '], ['m', 'y = ' + T(n, st)], ['t', '. Keine Nullstelle.']);
  else c.line(['t', 'Überall ist '], ['m', 'y = 0'], ['t', '. Der Graph ist die x-Achse: unendlich viele Nullstellen.']);
  return { q: q, sol: c.rows, giv: { m: m.v(), n: n.v() }, ans: { zahl: a } };
};
NEU.L16ws = function (R, d, tr, k) {
  var c = new Ctx(), w = k === 0, x = F(R.nz(-7, 7)), y = F(R.nz(-7, 7)), q, giv, st = 'd', f = 'Ja, jedes x hat genau einen y-Wert.', g = 'Nein, zu einem x gehören viele y-Werte.';
  var aus = function () { return { q: q, sol: c.rows, giv: giv, ans: w ? { y: y.v() } : { x: x.v() } }; };
  if (d === 0) {
    q = 'Die Gerade ist ' + (w ? 'waagerecht' : 'senkrecht') + ' und geht durch $' + pt('P', x, y) + '$.'; giv = { P: [x.v(), y.v()], w: w };
    c.line(['t', w ? 'Alle Punkte haben dieselbe y-Koordinate: ' : 'Alle Punkte haben dieselbe x-Koordinate: '], ['m', w ? 'y = ' + T(y) : 'x = ' + T(x)]);
    return aus();
  }
  if (d === 1) {
    var H = [-7, -5, -3, 3, 5, 7]; if (R.f() < 0.5) x = F(R.pick(H), 2); if (R.f() < 0.5) y = F(R.pick(H), 2);
    var s = R.int(2, 8) * R.sign(), B = w ? [x.add(s), y] : [x, y.add(s)]; q = '$' + pt('A', x, y, false, st) + ', \\; ' + pt('B', B[0], B[1], false, st) + '$';
    giv = { A: [x.v(), y.v()], B: werte(B) };
    c.line(['t', w ? 'Gleiche y-Koordinate, waagerecht: ' : 'Gleiche x-Koordinate, senkrecht: '], ['m', w ? 'y = ' + T(y, st) : 'x = ' + T(x, st)]); c.line(['t', w ? f : g]);
    return aus();
  }
  var m = fracSlope(R, [2, 3], 2), n;
  if (w) {
    x = F(m.d * R.nz(-3, 3)); do { n = F(R.nz(-6, 6)); y = m.mul(x).add(n); } while (y.isZero());
    q = 'Die Gerade ist parallel zur x-Achse und schneidet den Graphen von $f(x) = ' + linTex(m, n) + '$ an der Stelle $x = ' + T(x) + '$.'; giv = { m: m.v(), n: n.v(), x: x.v() };
    kette(c, 'f(' + T(x) + ')', [substTex(m, n, x), T(y)]); c.line(['t', 'Waagerechte Gerade: '], ['m', 'y = ' + T(y)]); c.line(['t', f]); return aus();
  }
  n = F(m.n * R.nz(-2, 2)); q = 'Die Gerade ist parallel zur y-Achse und geht durch die Nullstelle von $f(x) = ' + linTex(m, n) + '$.'; giv = { m: m.v(), n: n.v() };
  x = nachX(c, m, n, 0, 'f'); c.line(['t', 'Senkrechte Gerade: '], ['m', 'x = ' + T(x)]); c.line(['t', g]); return aus();
};
/* Aussagen zu einer Geraden: [Aussage, Begründung bzw. Berichtigung]; w = soll sie stimmen? */
var AUSS = {
  lauf: function (R, m, n, w) { var up = (m.sgn() > 0) === w; return ['Der Graph ' + (up ? 'steigt.' : 'fällt.'), (w ? '' : 'Der Graph ' + (up ? 'fällt, ' : 'steigt, ')) + '$m = ' + T(m) + (m.sgn() > 0 ? ' > 0' : ' < 0') + '$.']; },
  yachse: function (R, m, n, w) { var z = w ? n : R.pick([n.neg(), m].filter(function (o) { return !o.eq(n); })); return ['Der Graph schneidet die y-Achse in $' + pt('', 0, z) + '$.', (w ? '' : 'Der Schnittpunkt ist $' + pt('', 0, n) + '$, ') + '$n = ' + T(n) + '$.']; },
  punkt: function (R, m, n, w) { var x = F(m.d * R.nz(m.isInt() ? 1 : -2, 3)), y = m.mul(x).add(n), z = w ? y : y.add(R.pick([-2, -1, 1, 2])); return ['Der Punkt $' + pt('P', x, z) + '$ liegt auf dem Graphen.', '$f(' + T(x) + ') = ' + T(y) + (w ? '$.' : ' \\neq ' + T(z) + '$, P liegt nicht auf dem Graphen.')]; },
  null0: function (R, m, n, w) { var x = n.div(m).neg(); return ['Die Nullstelle ist $x = ' + T(w ? x : x.neg()) + '$.', (w ? '' : 'Die Nullstelle ist $x = ' + T(x) + '$, denn ') + '$f(' + T(x) + ') = 0$.']; },
  schritt: function (R, m, n, w) { var s = m.d * R.pick([1, 2, 3]), y = m.mul(s), z = w ? y : y.neg(); return ['Wird $x$ um $' + s + '$ größer, wird $f(x)$ um $' + T(z.abs()) + '$ ' + groesser(z) + '.', (w ? '' : '$f(x)$ wird um $' + T(y.abs()) + '$ ' + groesser(y) + ', ') + '$' + T(m) + ' \\cdot ' + s + ' = ' + T(y) + '$.']; },
  prop: function (R, m, n) { return ['Die Funktion ist proportional.', n.isZero() ? '$n = 0$.' : 'Sie ist nur linear, denn $n \\neq 0$.']; },
  par: function (R, m, n, w) { var g = w ? m : R.pick([m.neg(), F(m.d, m.n)]), k; do { k = F(R.nz(-6, 6)); } while (k.eq(n)); return ['Der Graph ist parallel zu dem von $g(x) = ' + linTex(g, k) + '$.', w ? 'Gleiche Steigung $' + T(m) + '$.' : 'Nicht parallel, denn $' + T(m) + ' \\neq ' + T(g) + '$.']; },
  steiler: function (R, m, n, w) { var g; do { g = F(R.sign() * R.pick([1, 2, 3, 5, 10, 15, 20]), 5); } while (g.abs().eq(m.abs()) || (m.abs().v() > g.abs().v()) !== w); return ['Der Graph ist steiler als der von $g(x) = ' + linTex(g, F(R.nz(-5, 5))) + '$.', (w ? '' : 'Er ist flacher, ') + '$|m_f| = ' + T(m.abs()) + (w ? ' > ' : ' < ') + T(g.abs()) + ' = |m_g|$.']; },
  positiv: function (R, m, n, w) { var x = n.div(m).neg(), gr = (m.sgn() > 0) === w; return ['Für alle $x ' + (gr ? '>' : '<') + ' ' + T(x) + '$ ist $f(x)$ positiv.', (w ? '' : 'Positiv ist $f(x)$ für $x ' + (gr ? '<' : '>') + ' ' + T(x) + '$. ') + 'Nullstelle $' + T(x) + '$, der Graph ' + (m.sgn() > 0 ? 'steigt.' : 'fällt.')]; }
};
NEU.L16aussage = function (R, d) {
  var m, n, w, L = [], c = new Ctx(), arten = R.shuffle(d === 0 ? ['lauf', 'yachse', 'punkt'] : d === 1 ? ['lauf', 'yachse', 'punkt', 'null0', 'prop', 'schritt'] : ['null0', 'schritt', 'par', 'steiler', 'positiv']).slice(0, d === 0 ? 2 : 3), p = arten.indexOf('prop');
  do { m = d === 0 ? F(R.nz(-5, 5)) : fracSlope(R, [2, 3, 4], 2); n = F(d === 0 ? R.nz(-8, 8) : m.n * R.nz(-2, 2)); } while (n.eq(m));
  if (p >= 0 && arten.indexOf('null0') < 0 && arten.indexOf('yachse') < 0 && R.f() < 0.5) n = F(0);
  do { w = arten.map(function (a, i) { return i === p ? n.isZero() : R.f() < 0.5; }); } while (w.every(Boolean) || !w.some(Boolean));      // mindestens eine richtig und eine falsch
  arten.forEach(function (a, i) {
    var o = AUSS[a](R, m, n, w[i]); L.push('(' + (i + 1) + ') ' + o[0]); c.line(['t', '(' + (i + 1) + ') ' + (w[i] ? 'richtig: ' : 'falsch: ')]);
    o[1].split('$').forEach(function (s, j) { if (s) c.rows[i].parts.push([j % 2 ? 'm' : 't', s]); });
  });
  return { q: '$' + fnTex('f', m, n) + '$\n' + L.join('\n'), sol: c.rows, giv: { m: m.v(), n: n.v() }, ans: { w: w } };
};

/* ---------- L17: Sachaufgaben a) bis d) ----------
   a) Term wählen (Basis) oder aufstellen (Standard aus Anfangswert und Änderung, Experte aus zwei Werten) · b) Steigung und Anfangswert deuten
   c), d) Basis: Wert vorhersagen, Zielgröße bzw. Endzeit · Standard: Wert vorhersagen, Mindest- oder Höchstzahl mit Runden
   Experte steigend: Mindest- oder Höchstzahl, Vergleich mit einem zweiten Angebot · Experte fallend: Zielgröße, Endzeit (Nullstelle) mit Begründung
   up: steigend · ye: Einheit von f(x) · was: wofür f(x) steht · x1: eine Einheit von x · nx: „nach 3 …“
   P: [Steigung, Anfangswert] je Stufe · X: Bereich für x · Z: Zielwerte sind Vielfache davon · D: um so viel steigt das zweite Angebot (ohne Anfangswert) schneller
   mode floor = höchstens (abrunden), ceil = mindestens bzw. zum ersten Mal (aufrunden) · # wird durch die Zahl ersetzt */
var SACH = [
  { id: 'klettern', up: true, ye: '€', x: 'Stunden', x1: 'Stunde', y: 'Kosten', was: 'die Kosten in €', mode: 'floor', P: [[[3, 4], [4, 5], [5, 4], [6, 4], [4, 6]], [[3.5, 4.5], [4.5, 3.5], [5.5, 4], [4.5, 6]], [[4, 5], [5, 6], [4.5, 5], [3.5, 4]]], X: [2, 6], Z: 5, D: [1, 1.5, 2, 2.5],
    i: function (n, m) { return 'In einer Kletterhalle leihst du Schuhe für einmalig ' + n + '. Jede Stunde Klettern kostet ' + m + '.'; },
    j: function (a, b, c, d) { return 'In einer Kletterhalle bezahlst du die Leihschuhe einmal und dazu jede Stunde Klettern. ' + a + ' Stunden kosten zusammen ' + b + ', ' + c + ' Stunden ' + d + '.'; },
    dm: 'Jede Stunde kostet ', dn: 'Die Schuhe kosten einmalig ', w: 'Berechne die Kosten für # Stunden.', z: 'Jemand bezahlt #. Wie viele Stunden wurde geklettert?',
    r: 'Für wie viele ganze Stunden reichen # höchstens?', v: 'In einer anderen Halle sind die Schuhe kostenlos, aber jede Stunde kostet #. Ab wie vielen ganzen Stunden ist die erste Halle günstiger?' },
  { id: 'fotobuch', up: true, ye: '€', x: 'Seiten', x1: 'Seite', y: 'Preis', was: 'den Preis in €', mode: 'floor', P: [[[2, 9], [2, 12], [3, 10], [3, 8]], [[0.8, 9.5], [1.2, 8], [1.5, 9.5], [1.25, 8]], [[1.5, 9], [1.2, 6], [0.8, 10]]], X: [10, 30], Z: 5, D: [0.4, 0.5, 0.8],
    i: function (n, m) { return 'Ein Fotobuch kostet ' + n + ' für den Einband und ' + m + ' für jede Seite.'; },
    j: function (a, b, c, d) { return 'Bei einem Fotobuch bezahlst du einen festen Preis für den Einband und dazu jede Seite. ' + a + ' Seiten kosten zusammen ' + b + ', ' + c + ' Seiten ' + d + '.'; },
    dm: 'Jede Seite kostet ', dn: 'Der Einband kostet ', w: 'Berechne den Preis für # Seiten.', z: 'Ein Fotobuch kostet #. Wie viele Seiten hat es?',
    r: 'Das Buch soll nicht mehr als # kosten. Wie viele Seiten darf es höchstens haben?', v: 'Ein anderer Anbieter berechnet den Einband nicht, aber # für jede Seite. Ab wie vielen Seiten ist der erste Anbieter günstiger?' },
  { id: 'shirts', up: true, ye: '€', x: 'T-Shirts', x1: 'T-Shirt', y: 'Preis', was: 'den Preis in €', mode: 'floor', P: [[[9, 30], [8, 40], [11, 35], [12, 45]], [[8.5, 32], [9.5, 45], [7.5, 28.5]], [[9, 40], [8, 50], [10.5, 36]]], X: [8, 30], Z: 25, D: [1.5, 2.5, 3, 3.5, 4],
    i: function (n, m) { return 'Eine Klasse lässt T-Shirts bedrucken. Die Druckvorlage kostet einmalig ' + n + ', jedes T-Shirt ' + m + '.'; },
    j: function (a, b, c, d) { return 'Eine Druckerei berechnet die Druckvorlage einmal und dazu jedes T-Shirt. ' + a + ' T-Shirts kosten zusammen ' + b + ', ' + c + ' T-Shirts ' + d + '.'; },
    dm: 'Jedes T-Shirt kostet ', dn: 'Die Druckvorlage kostet einmalig ', w: 'Berechne den Preis für # T-Shirts.', z: 'Die Rechnung beträgt #. Wie viele T-Shirts wurden bestellt?',
    r: 'In der Klassenkasse sind #. Wie viele T-Shirts sind höchstens möglich?', v: 'Eine andere Druckerei verlangt nichts für die Vorlage, aber # für jedes T-Shirt. Ab wie vielen T-Shirts ist die erste Druckerei günstiger?' },
  { id: 'regentonne', up: true, ye: 'l', x: 'Stunden', x1: 'Stunde', y: 'Wassermenge', was: 'die Wassermenge in Litern', mode: 'ceil', P: [[[15, 20], [12, 30], [20, 40], [25, 50]], [[12.5, 30], [7.5, 45], [17.5, 20]], [[15, 25], [18, 40], [24, 35]]], X: [2, 9], Z: 20, D: [4, 6, 8, 10],
    i: function (n, m) { return 'In einer Regentonne sind ' + n + ' Wasser. Bei gleichmäßigem Regen kommen in jeder Stunde ' + m + ' dazu.'; },
    j: function (a, b, c, d) { return 'Eine Regentonne füllt sich bei gleichmäßigem Regen. Nach ' + a + ' Stunden sind ' + b + ' Wasser darin, nach ' + c + ' Stunden ' + d + '.'; },
    dm: 'In jeder Stunde dazu: ', dn: 'Zu Beginn in der Tonne: ', w: 'Berechne die Wassermenge nach # Stunden.', z: 'Nach wie vielen Stunden sind # in der Tonne?',
    r: 'Nach wie vielen vollen Stunden sind mindestens # in der Tonne?', v: 'Eine zweite Tonne ist zu Beginn leer, bekommt aber in jeder Stunde # Wasser. Nach wie vielen vollen Stunden ist in ihr zum ersten Mal mehr Wasser?' },
  { id: 'sparen', up: true, ye: '€', x: 'Wochen', x1: 'Woche', y: 'Erspartes', was: 'das Geld in €', mode: 'ceil', P: [[[5, 20], [6, 30], [8, 25], [10, 45]], [[4.5, 27], [7.5, 36], [6.5, 18.5]], [[6, 22], [7.5, 30], [8, 34]]], X: [3, 14], Z: 10, D: [1.5, 2, 2.5, 4],
    i: function (n, m) { return 'Jona hat ' + n + ' in der Spardose und legt jede Woche ' + m + ' dazu.'; },
    j: function (a, b, c, d) { return 'Jona spart jede Woche gleich viel Geld. Nach ' + a + ' Wochen sind ' + b + ' in der Spardose, nach ' + c + ' Wochen ' + d + '.'; },
    dm: 'Jede Woche dazu: ', dn: 'Zu Beginn in der Spardose: ', w: 'Wie viel Geld ist nach # Wochen in der Spardose?', z: 'Nach wie vielen Wochen sind # in der Spardose?',
    r: 'Ein Skateboard kostet #. Nach wie vielen Wochen reicht das Geld zum ersten Mal?', v: 'Alma beginnt ohne Geld, spart aber jede Woche #. Nach wie vielen Wochen hat Alma zum ersten Mal mehr?' },
  { id: 'bambus', up: true, ye: 'cm', x: 'Tage', x1: 'Tag', nx: 'Tagen', y: 'Höhe', was: 'die Höhe in cm', mode: 'ceil', P: [[[6, 30], [8, 25], [12, 40], [9, 50]], [[4.5, 32], [7.5, 28], [10.5, 45.5]], [[6, 28], [8, 35], [7.5, 40]]], X: [3, 14], Z: 10, D: [2, 3, 4],
    i: function (n, m) { return 'Ein Bambustrieb ist ' + n + ' hoch und wächst jeden Tag ' + m + '.'; },
    j: function (a, b, c, d) { return 'Ein Bambustrieb wächst gleichmäßig. Nach ' + a + ' Tagen ist er ' + b + ' hoch, nach ' + c + ' Tagen ' + d + '.'; },
    dm: 'Er wächst jeden Tag ', dn: 'Höhe zu Beginn: ', w: 'Berechne die Höhe nach # Tagen.', z: 'Nach wie vielen Tagen ist der Trieb # hoch?',
    r: 'Nach wie vielen vollen Tagen ist der Trieb mindestens # hoch?', v: 'Ein zweiter Trieb kommt gerade erst aus der Erde und wächst jeden Tag #. Nach wie vielen vollen Tagen ist er zum ersten Mal höher?' },
  { id: 'akku', up: false, ye: '%', x: 'Stunden', x1: 'Stunde', y: 'Ladung', was: 'die Ladung in %', mode: 'ceil', P: [[[10, 90], [8, 80], [20, 100], [5, 60], [12, 96]], [[7.5, 90], [12.5, 95], [4.5, 72]], [[8, 92], [12.5, 100], [16, 100], [7.5, 84]]], X: [2, 16], Z: 5,
    i: function (n, m) { return 'Der Akku einer Musikbox ist zu ' + n + ' geladen. In jeder Stunde sinkt die Anzeige um ' + m + '.'; },
    j: function (a, b, c, d) { return 'Der Akku einer Musikbox wird gleichmäßig leer. Nach ' + a + ' Stunden zeigt sie ' + b + ' an, nach ' + c + ' Stunden ' + d + '.'; },
    dm: 'In jeder Stunde weniger: ', dn: 'Ladung zu Beginn: ', w: 'Berechne die Ladung nach # Stunden.', z: 'Nach wie vielen Stunden zeigt die Box # an?',
    r: 'Nach wie vielen vollen Stunden zeigt die Box zum ersten Mal weniger als # an?', e: 'Nach wie vielen Stunden ist der Akku leer?', ae: 'Leer nach', nie: 'Eine negative Ladung gibt es nicht.' },
  { id: 'becken', up: false, ye: 'l', x: 'Minuten', x1: 'Minute', y: 'Wassermenge', was: 'die Wassermenge in Litern', mode: 'ceil', P: [[[40, 600], [50, 900], [60, 720], [30, 450]], [[22.5, 540], [37.5, 800], [42.5, 680]], [[40, 700], [48, 600], [37.5, 900]]], X: [3, 22], Z: 50,
    i: function (n, m) { return 'In einem Planschbecken sind ' + n + ' Wasser. Eine Pumpe holt in jeder Minute ' + m + ' heraus.'; },
    j: function (a, b, c, d) { return 'Ein Planschbecken wird gleichmäßig leer gepumpt. Nach ' + a + ' Minuten sind noch ' + b + ' Wasser darin, nach ' + c + ' Minuten noch ' + d + '.'; },
    dm: 'In jeder Minute weniger: ', dn: 'Wassermenge zu Beginn: ', w: 'Berechne die Wassermenge nach # Minuten.', z: 'Nach wie vielen Minuten sind noch # im Becken?',
    r: 'Nach wie vielen vollen Minuten sind zum ersten Mal weniger als # im Becken?', e: 'Nach wie vielen Minuten ist das Becken leer?', ae: 'Leer nach', nie: 'Weniger als 0 Liter gibt es nicht.' },
  { id: 'zug', up: false, ye: 'km', x: 'Minuten', x1: 'Minute', y: 'Entfernung', was: 'die Entfernung zum Ziel in km', mode: 'ceil', P: [[[2, 120], [3, 180], [2, 90], [3, 240]], [[1.5, 84], [2.4, 160], [3.5, 210]], [[2.5, 180], [1.5, 102], [3.2, 200]]], X: [8, 60], Z: 10,
    i: function (n, m) { return 'Ein Zug ist noch ' + n + ' vom Ziel entfernt. Er fährt ohne Halt in jeder Minute ' + m + '.'; },
    j: function (a, b, c, d) { return 'Ein Zug fährt gleichmäßig und ohne Halt. Nach ' + a + ' Minuten ist er noch ' + b + ' vom Ziel entfernt, nach ' + c + ' Minuten noch ' + d + '.'; },
    dm: 'In jeder Minute näher am Ziel: ', dn: 'Entfernung zu Beginn: ', w: 'Wie weit ist der Zug nach # Minuten noch vom Ziel entfernt?', z: 'Nach wie vielen Minuten sind es noch # bis zum Ziel?',
    r: 'Nach wie vielen vollen Minuten sind es zum ersten Mal weniger als # bis zum Ziel?', e: 'Nach wie vielen Minuten ist der Zug am Ziel?', ae: 'Am Ziel nach', nie: 'Am Ziel ist die Fahrt zu Ende.' },
  { id: 'futter', up: false, ye: 'kg', x: 'Tage', x1: 'Tag', nx: 'Tagen', y: 'Vorrat', was: 'den Vorrat in kg', mode: 'ceil', P: [[[5, 60], [4, 48], [6, 90], [3, 45]], [[2.4, 40], [3.5, 50], [4.5, 75]], [[2.5, 45], [3.2, 48], [4.5, 72]]], X: [2, 16], Z: 5,
    i: function (n, m) { return 'Ein Tierheim hat ' + n + ' Hundefutter. Jeden Tag werden ' + m + ' gefüttert.'; },
    j: function (a, b, c, d) { return 'Ein Tierheim füttert jeden Tag gleich viel Hundefutter. Nach ' + a + ' Tagen sind noch ' + b + ' da, nach ' + c + ' Tagen noch ' + d + '.'; },
    dm: 'Verbrauch an jedem Tag: ', dn: 'Vorrat zu Beginn: ', w: 'Wie viel Futter ist nach # Tagen noch da?', z: 'Nach wie vielen Tagen sind noch # da?',
    r: 'Nach wie vielen Tagen sind es zum ersten Mal weniger als #?', e: 'Nach wie vielen Tagen ist der Vorrat aufgebraucht?', ae: 'Aufgebraucht nach', nie: 'Weniger als 0 kg Futter gibt es nicht.' },
  { id: 'ballon', up: false, ye: 'm', x: 'Sekunden', x1: 'Sekunde', y: 'Höhe', was: 'die Höhe in m', mode: 'ceil', P: [[[2, 120], [3, 240], [4, 300], [2, 90]], [[1.5, 84], [1.8, 150], [3.5, 280]], [[2.5, 220], [1.5, 114], [3.2, 256]]], X: [8, 70], Z: 20,
    i: function (n, m) { return 'Ein Heißluftballon fährt in ' + n + ' Höhe. Zur Landung sinkt er in jeder Sekunde um ' + m + '.'; },
    j: function (a, b, c, d) { return 'Ein Heißluftballon sinkt gleichmäßig. Nach ' + a + ' Sekunden ist er noch ' + b + ' hoch, nach ' + c + ' Sekunden noch ' + d + '.'; },
    dm: 'Er sinkt in jeder Sekunde um ', dn: 'Höhe zu Beginn: ', w: 'Berechne die Höhe nach # Sekunden.', z: 'Nach wie vielen Sekunden ist der Ballon noch # hoch?',
    r: 'Nach wie vielen vollen Sekunden ist der Ballon zum ersten Mal niedriger als #?', e: 'Nach wie vielen Sekunden landet der Ballon?', ae: 'Landung nach', nie: 'Nach der Landung sinkt der Ballon nicht weiter.' },
  { id: 'mensa', up: false, ye: '€', x: 'Essen', x1: 'Essen', y: 'Guthaben', was: 'das Guthaben in €', mode: 'floor', P: [[[4, 60], [5, 75], [4, 48], [3, 45]], [[4.5, 60], [3.5, 45], [4.8, 60], [4.5, 50]], [[4.5, 63], [3.5, 49], [4.8, 72], [4.5, 54]]], X: [2, 13], Z: 5,
    i: function (n, m) { return 'Auf einer Mensakarte sind ' + n + '. Jedes Essen kostet ' + m + '.'; },
    j: function (a, b, c, d) { return 'Mit einer Mensakarte werden gleich teure Essen bezahlt. Nach ' + a + ' Essen sind noch ' + b + ' auf der Karte, nach ' + c + ' Essen noch ' + d + '.'; },
    dm: 'Jedes Essen kostet ', dn: 'Guthaben zu Beginn: ', w: 'Wie viel Geld ist nach # Essen noch auf der Karte?', z: 'Nach wie vielen Essen sind noch # auf der Karte?',
    r: 'Auf der Karte sollen mindestens # bleiben. Wie viele Essen sind höchstens möglich?', e: 'Nach wie vielen Essen ist die Karte leer?', ae: 'Leer nach', nie: 'Das Guthaben wird nicht negativ.' }
];
/* Alle vier Teile einer Sachaufgabe; nr: Nummer in SACH (sonst zufällig) · wahl: in Basis a) drei Terme zur Auswahl, nie auf Blättern */
function sachaufgabe(R, d, tr, nr, wahl) {
  wahl = wahl && d === 0;
  var S = SACH[nr === undefined ? R.int(0, SACH.length - 1) : nr], dz = function (v) { return F(Math.round(v * 100), 100); }, st = 'd';
  var p = R.pick(S.P[d]), ma = dz(p[0]), m = S.up ? ma : ma.neg(), n = dz(p[1]), ende = n.div(ma), hi = S.up ? S.X[1] : Math.min(S.X[1], Math.ceil(ende.v()) - 2);
  var out = [], c, x, y, x1, x2, kontext, nx = S.nx || S.x, fx = 'f(x) = ' + linTex(m, n, st), gleich = S.ye === '%' ? '%-Punkte' : S.ye === 'l' ? 'Liter' : S.ye;
  var f = function (x) { return m.mul(x).add(n); }, zufX = function () { return F(R.int(S.X[0], hi)); }, alt = function (z) { return d === 2 && (z.eq(x1) || z.eq(x2)); };
  /* Größe mit Einheit; Geld mit zwei Nachkommastellen, wenn es nicht glatt ist */
  var Y = function (v) { var z = S.ye === '€' && !v.isInt() ? decStr(v.v(), 2) : T(v, st); return '$' + z + (S.ye === '€' ? '$ €' : S.ye === '%' ? '\\,\\%$' : '\\text{ ' + S.ye + '}$'); };
  var fuer = function (s, w) { return s.replace('#', function () { return w; }); };
  var satz = function (s) { c.line.apply(c, s.split('$').map(function (z, i) { return [i % 2 ? 'm' : 't', z]; }).filter(function (z) { return z[1]; })); };
  var teil = function (q, giv, ans) { out.push({ q: q, sol: c.rows, giv: Object.assign({ ctx: S.id, up: S.up, m: m.v(), n: n.v() }, giv), ans: ans || {} }); };
  /* nie ganz und nie so knapp, dass schon das Ergebnis gerundet wie eine ganze Zahl aussieht */
  var krumm = function (z) { var r = z.v() - Math.floor(z.v()); return r > 0.06 && r < 0.94; };

  /* a) Term aufstellen (oder wählen, siehe wahl) */
  c = new Ctx(); var xy = '$x$ steht für die ' + (S.x === 'Essen' ? 'Anzahl der Essen' : S.x) + ', $f(x)$ für ' + S.was + '.';
  if (d < 2) { kontext = S.i(Y(n), Y(ma)); satz(S.dn + Y(n) + ', also $n = ' + T(n, st) + '$.'); satz(S.dm + Y(ma) + ', also $m = ' + T(m, st) + '$.'); }
  if (wahl) {
    var W = R.shuffle([[m, n], [S.up ? n : n.neg(), ma], [m.neg(), n]]), AB = 'ABC', i = W.findIndex(function (w) { return w[0].eq(m) && w[1].eq(n); });
    satz('Es passt ' + AB[i] + ': $' + fx + '$');
    teil(xy + ' Welcher Term passt?\n' + W.map(function (w, j) { return AB[j] + ': $f(x) = ' + linTex(w[0], w[1], st) + '$'; }).join('\n'), {}, { w: AB[i] });
  } else {
    var giv = {};
    if (d === 2) {
      do { x1 = zufX(); x2 = zufX(); } while (x2.v() - x1.v() < 2); var A = [x1, f(x1)], B = [x2, f(x2)]; giv = { A: werte(A), B: werte(B) };
      kontext = S.j('$' + T(x1) + '$', Y(A[1]), '$' + T(x2) + '$', Y(B[1]));
      c.line(['t', 'Zwei Punkte: '], ['m', pt('A', A[0], A[1], false, st) + ', \\; ' + pt('B', B[0], B[1], false, st)]); steigung(c, A, B, st); insertN(c, m, A[0], A[1], st);
    }
    satz('$' + fx + '$'); teil(xy + ' Stelle die Funktionsgleichung auf.', giv);
  }
  /* b) Steigung und Anfangswert deuten */
  c = new Ctx(); satz('$m = ' + T(m, st) + '$ ' + gleich + ' pro ' + S.x1 + '. ' + S.dm + Y(ma) + '.'); satz('$n = ' + T(n, st) + '$ ' + (S.ye === '%' ? '%' : gleich) + '. ' + S.dn + Y(n) + '.');
  teil(wahl ? 'Was bedeuten die Zahlen $' + T(m, st) + '$ und $' + T(n, st) + '$ in deinem Term? Gib auch die Einheiten an.' : 'Gib die Steigung $m$ und den Anfangswert $n$ mit Einheit an. Was bedeuten sie hier?', {});
  /* c), d) */
  var wert = function () { x = zufX(); y = f(x); c = new Ctx(); kette(c, 'f(' + T(x) + ')', [substTex(m, n, x, st), T(y, st)]); satz(S.y + ': ' + Y(y)); teil(fuer(S.w, '$' + T(x) + '$'), { x: x.v() }, { y: y.v() }); };
  var ziel = function () { var v = x; do { x = zufX(); } while ((v && x.eq(v)) || alt(x)); y = f(x); c = new Ctx(); nachX(c, m, n, y, st, tr); satz('Ergebnis: $' + T(x) + '$ ' + S.x); teil(fuer(S.z, Y(y)), { y: y.v() }, { x: x.v() }); };
  var runden = function () {
    var L = [], z, t, max = S.up ? hi + 6 : ende.v(); for (t = S.Z; t < (S.up ? f(max).v() : n.v()); t += S.Z) { z = F(t).sub(n).div(m); if (z.v() > S.X[0] && z.v() < max && krumm(z)) L.push(F(t)); }
    y = R.pick(L); c = new Ctx(); z = nachX(c, m, n, y, st, tr, true); x = S.mode === 'floor' ? Math.floor(z.v()) : Math.ceil(z.v());
    satz(S.mode === 'floor' ? 'Abrunden, für mehr reicht es nicht: höchstens $' + x + '$ ' + S.x : 'Aufrunden, vorher ist es noch nicht so weit: nach $' + x + '$ ' + nx);
    teil(fuer(S.r, Y(y)), { y: y.v(), mode: S.mode }, { x: x });
  };
  var vergleich = function () {
    var D = R.pick(S.D.map(dz).filter(function (D) { var z = n.div(D); return krumm(z) && z.v() > 1.5 && z.v() < 2 * S.X[1]; })), g = m.add(D), z = n.div(D);
    c = new Ctx(); satz('Gleichsetzen:'); c.row(linTex(m, n, st), mxTex(g, st), opSubX(m, st)); c.row(T(n, st), mxTex(D, st), D.eq(1) ? '' : divOp(D, st)); if (!D.eq(1)) c.row('x', grob(z, tr)[1], '', grob(z, tr)[0]);
    satz('Aufrunden: ' + (S.mode === 'floor' ? 'ab' : 'nach') + ' $' + Math.ceil(z.v()) + '$ ' + nx); teil(fuer(S.v, Y(g)), { m2: g.v() }, { x: Math.ceil(z.v()) });
  };
  var endzeit = function () { c = new Ctx(); x = nachX(c, m, n, 0, st, tr); satz(S.ae + ' $' + res(x, tr, st) + '$ ' + nx); if (d === 2) satz('Danach passt der Term nicht mehr: ' + S.nie); teil(S.e + (d === 2 ? ' Passt der Term auch danach noch? Begründe.' : ''), {}, { x: x.v() }); };
  if (d === 0) { wert(); (S.up ? ziel : endzeit)(); } else if (d === 1) { wert(); runden(); } else if (S.up) { runden(); vergleich(); } else { ziel(); endzeit(); }
  out.forEach(function (t) { t.kontext = kontext; });
  return out;
}

/* ==================== L18–L21: Graphen verstehen (Paul, 15.12.2026) ====================
   Zuordnen, Ablesen, Einfluss von m und n, Lage zweier Geraden. Stufen wie bei L13–L17.
   Geraden werden hier als { m, n, name } mit Brüchen geführt. */

/* Platz für die Namen mehrerer Geraden: neben der eigenen Geraden, weit weg von den anderen, von Punkten, Achsenzahlen und Rand */
function namen(L, yr, P) {
  var W = [], gut = 9;
  L.forEach(function (g, i) {
    var m = g.m.v(), n = g.n.v(), k = Math.sqrt(1 + m * m), best = null, top = -9, w = 0.08 * g.name.length;
    for (var x = -3.2; x <= 3.21; x += 0.1) for (var s = -1; s < 2; s += 2) {
      var cx = x - s * m / k * 0.36, cy = m * x + n + s / k * 0.36;
      var z = [Math.min(3.45 - Math.abs(cx) - w, yr[1] - cy, cy - yr[0]) * 1.5];
      z.push(cy > -0.3 ? cy + 0.05 : -cy - 0.75);                                                        // Zahlen unter der x-Achse
      z.push(cx > -0.3 ? cx - w : -cx - 0.65 - w);                                                       // Zahlen links der y-Achse
      L.forEach(function (h, j) { if (j !== i) { var e = Math.abs(h.m.v() * cx + h.n.v() - cy) / Math.sqrt(1 + h.m.v() * h.m.v()); z.push(e < 0.45 ? e - 2 : e - w - 0.05); } });   // klar näher an der eigenen Geraden
      W.concat(P).forEach(function (p) { z.push(Math.sqrt((p[0] - cx) * (p[0] - cx) + (p[1] - cy) * (p[1] - cy)) - 0.15 - w); });
      var q = Math.min(0.4, Math.min.apply(null, z)) + 0.01 * Math.abs(x); if (q > top) { top = q; best = [cx, cy]; }
    }
    W.push(best); gut = Math.min(gut, top);
  });
  if (gut < 0.05 && (yr[0] > -3 || yr[1] < 3)) { if (yr[1] < 3) yr[1]++; else yr[0]--; return namen(L, yr, P); }      // zu eng: Bild etwas höher
  return W.map(function (b) { return [b[0], b[1] - 0.11]; });
}
/* Bild mit den Geraden L (schwarz), in der Lösung dazu ext = { points, lines } in Blau. need: y-Werte, die ins Bild müssen · leer: Achsen ohne Zahlen */
function geraden(L, need, ext, leer) {
  var yr = [Math.min.apply(null, [-2].concat(need.map(Math.floor))), Math.max.apply(null, [2].concat(need.map(Math.ceil)))];
  var N = namen(L, yr, ext.points.map(function (p) { return [p.x, p.y]; })), base = ksBase(XR, yr), rom = /^I/.test(L[0].name);
  if (leer) { base.x.labels = false; base.y.labels = false; }
  var G = L.map(function (g, i) {
    var m = g.m.v(), n = g.n.v(), o = { f: function (x) { return m * x + n; }, col: INK };
    return rom ? o : Object.assign(o, { label: g.name, at: N[i], anchor: 'middle' });
  });
  var tx = rom ? L.map(function (g, i) { return { x: N[i][0], y: N[i][1], t: g.name, anchor: 'middle', col: INK }; }) : [];
  return { a: Object.assign({}, base, { graphs: G, texts: tx }), l: Object.assign({}, base, { lsg: true, graphs: G, texts: tx, points: ext.points, lines: ext.lines || [] }) };
}
function wertL(L) { return L.map(function (g) { return [g.m.v(), g.n.v()]; }); }
/* zweiter Gitterpunkt einer Geraden, der ins Bild passt: vom y-Achsenabschnitt nach rechts, sonst nach links */
function zweiter(m, n) { var r = [m.d, n.v() + m.n], l = [-m.d, n.v() - m.n]; return Math.abs(r[1]) <= Math.max(3, Math.abs(l[1])) ? r : l; }
/* Term auch in anderer Form: 3 − 2x, in Experte 2(x − 1) + 3 */
function form(R, m, n, d, st) {
  if (d === 2 && m.isInt() && Math.abs(m.n) > 1 && R.f() < 0.6) { var k = R.sign(), r = n.sub(m.mul(k)); return T(m) + '(x' + addTex(k) + ')' + (r.isZero() ? '' : addTex(r)); }
  return linTex(m, n, st, d > 0 && !n.isZero() && R.f() < 0.35);
}

/* ---------- L18: Graphen und Gleichungen zuordnen ---------- */
function m18(R, d) { return d === 0 ? F(R.pick([1, -1, 2, -2, 3, -3])) : R.pick([F(1, 2), F(-1, 2), F(3, 2), F(-3, 2), F(1, 3), F(-1, 3), F(2, 3), F(-2, 3), F(1), F(-1), F(2), F(-2)]); }
function halb(R, m, d) { return d && m.d === 2 && R.f() < 0.5 ? 'd' : 'f'; }
function kehr(m) { return F(m.d * m.sgn(), Math.abs(m.n)); }      // Kehrwert: Δx und Δy vertauscht
NEU.L18zuordnen = function (R, d) {
  var c = new Ctx(), L, ok, N = ['f', 'g', 'h', 'k'], P = [], need = [], rest = null;
  var nah = function (a, b) { return a.n.eq(b.n) && Math.abs(Math.atan(a.m.v()) - Math.atan(b.m.v())) < 0.3; };
  do {
    L = [0, 1, 2].map(function () { return { m: m18(R, d), n: F(R.int(-2, 2)) }; });
    if (d) { L[1].n = L[0].n; L[2].m = L[0].m; }                // gleicher Schnittpunkt mit der y-Achse bzw. gleiche Steigung
    ok = !L.every(function (g) { return g.m.sgn() === L[0].m.sgn(); }) && L.every(function (g, i) { return L.every(function (h, j) { return i === j || !(g.m.eq(h.m) && g.n.eq(h.n)) && !nah(g, h) && (d || !g.n.eq(h.n)); }); });
  } while (!ok);
  L = R.shuffle(L); L.forEach(function (g, i) { g.name = ['I', 'II', 'III'][i]; });
  var G = L.slice();
  if (d === 2) {                                               // eine Gleichung bleibt übrig: Vorzeichen falsch oder Δx und Δy vertauscht
    do { var o = R.pick(L); rest = R.pick([{ m: o.m.neg(), n: o.n }, { m: o.m, n: o.n.neg() }, { m: kehr(o.m), n: o.n }]); } while (L.some(function (g) { return g.m.eq(rest.m) && g.n.eq(rest.n); }));
    G.push(rest);
  }
  G = R.shuffle(G);
  L.forEach(function (g) { need.push(g.n.v(), zweiter(g.m, g.n)[1]); if (!P.some(function (p) { return p.y === g.n.v(); })) P.push({ x: 0, y: g.n.v() }); });
  var q = G.map(function (g, i) { g.st = halb(R, g.m, d); return '$' + N[i] + '(x) = ' + form(R, g.m, g.n, d, g.st) + '$'; });
  G.forEach(function (g, i) { c.line(['m', N[i] + '{:}\\;\\; n = ' + T(g.n) + ', \\; m = ' + T(g.m, g.st)], ['t', g === rest ? ' → bleibt übrig' : ' → Gerade ' + g.name]); });
  return { q: q.join(', '), sol: c.rows, ks: geraden(L, need, { points: P }), giv: { L: wertL(L), G: wertL(G) }, ans: { zu: G.map(function (g) { return g.name || '-'; }).join(' ') } };
};
NEU.L18passt = function (R, d) {
  var c = new Ctx(), m, n, AB = 'ABCD', z = d === 2 ? 4 : 3, W;
  do { m = m18(R, d); n = F(R.nz(-2, 2)); } while (m.abs().eq(1) && n.abs().eq(1));
  var g = { m: m, n: n, name: 'f' }, p = zweiter(m, n); W = [[m, n]];
  R.shuffle([[m.neg(), n], [m, n.neg()], [n, m], [m.neg(), n.neg()], [kehr(m), n], [m, n.add(1)]]).forEach(function (w) {
    if (W.length < z && !w[1].isZero() && !W.some(function (v) { return v[0].eq(w[0]) && v[1].eq(w[1]); })) W.push(w); });
  W = R.shuffle(W); var i = W.findIndex(function (w) { return w[0].eq(m) && w[1].eq(n); });
  c.line(['t', 'Schnittpunkt mit der y-Achse: '], ['m', 'n = ' + T(n)]);
  c.line(['t', m.d + ' nach ' + (p[0] > 0 ? 'rechts' : 'links') + ', ' + Math.abs(m.n) + ' nach ' + (p[1] > n.v() ? 'oben' : 'unten') + ': '], ['m', 'm = ' + T(m)]);
  c.line(['t', 'Es passt ' + AB[i] + '.']);
  return { q: W.map(function (w, j) { return AB[j] + ': $' + form(R, w[0], w[1], d, halb(R, w[0], d)) + '$'; }).join(', '), sol: c.rows, giv: { L: wertL([g]), W: wertL(W.map(function (w) { return { m: w[0], n: w[1] }; })) }, ans: { w: AB[i] },
    ks: geraden([g], [n.v(), p[1]], { points: [{ x: 0, y: n.v() }, { x: p[0], y: p[1] }], lines: [{ x1: 0, y1: n.v(), x2: p[0], y2: n.v(), w: 3 }, { x1: p[0], y1: n.v(), x2: p[0], y2: p[1], w: 3 }] }) };
};

/* ---------- L19: Werte am Graphen ablesen ---------- */
NEU.L19wert = function (R, d, tr, k) {
  var c = new Ctx(), m, n, C, i, j, e = d === 0 ? 1 : 2, ganz = function (p) { return p[0].isInt() && p[1].isInt(); }, D = function (z) { return T(z, 'd'); };
  do {
    m = R.pick(d === 0 ? [F(1), F(-1), F(2), F(-2), F(1, 2), F(-1, 2)] : [F(1), F(-1), F(2), F(-2), F(1, 2), F(-1, 2), F(3, 2), F(-3, 2), F(1, 3), F(2, 3), F(-2, 3)]); n = F(R.int(-2 * e, 2 * e), e); C = [];
    for (i = -3 * e; i <= 3 * e; i++) { var x = F(i, e), y = m.mul(x).add(n); if (i && y.mul(e).isInt() && Math.abs(y.v()) <= 3 && (d === 2 || !y.isZero())) C.push([x, y]); }
    if (n.v() > 0 || (n.isZero() && R.f() < 0.5)) C = C.filter(function (p) { return p[1].v() >= -2; }); else C = C.filter(function (p) { return p[1].v() <= 2; });      // Bild höchstens fünf Einheiten hoch
  } while (C.length < 2 || (d === 1 && C.filter(ganz).length > C.length - 1));
  var g = { m: m, n: n, name: 'f' }, A, B, q;
  if (d === 2) {
    A = R.pick(C); var gr = R.f() < 0.5, rechts = gr === (m.sgn() > 0);
    c.line(['m', 'f(x) = ' + D(A[1])], ['t', ' bei '], ['m', 'x = ' + D(A[0])]);
    c.line(['t', 'Der Graph ' + (m.sgn() > 0 ? 'steigt' : 'fällt') + ': ' + (rechts ? 'Rechts' : 'Links') + ' davon liegt er ' + (gr ? 'höher' : 'tiefer') + '.']);
    c.line(['m', 'f(x) ' + (gr ? '>' : '<') + ' ' + D(A[1])], ['t', ' für '], ['m', 'x ' + (rechts ? '>' : '<') + ' ' + D(A[0])]);
    return { q: 'Für welche $x$ gilt $f(x) ' + (gr ? '>' : '<') + ' ' + D(A[1]) + '$?', sol: c.rows, giv: { L: wertL([g]), c: A[1].v(), gr: gr }, ans: { x: A[0].v(), rechts: rechts },
      ks: geraden([g], [A[1].v(), n.v()], { points: [{ x: A[0].v(), y: A[1].v() }], lines: A[1].isZero() ? [] : [{ y: A[1].v(), dash: true }, { x1: A[0].v(), y1: 0, x2: A[0].v(), y2: A[1].v(), dash: true }] }) };
  }
  do { i = R.int(0, C.length - 1); j = R.int(0, C.length - 1); } while (i === j || (d === 1 && ganz(C[i]) && ganz(C[j])));
  A = C[i]; B = C[j];
  if (k === 0) {
    q = 'Lies $f(' + D(A[0]) + ')$ und $f(' + D(B[0]) + ')$ ab.';
    [A, B].forEach(function (p) { c.row('f(' + D(p[0]) + ')', D(p[1])); });
  } else {
    q = 'Für welches $x$ ist $f(x) = ' + D(A[1]) + '$? Für welches $x$ ist $f(x) = ' + D(B[1]) + '$?';
    [A, B].forEach(function (p) { c.line(['m', 'f(x) = ' + D(p[1])], ['t', ' bei '], ['m', 'x = ' + D(p[0])]); });
  }
  var li = []; [A, B].forEach(function (p) { li.push({ x1: p[0].v(), y1: 0, x2: p[0].v(), y2: p[1].v(), dash: true }, { x1: 0, y1: p[1].v(), x2: p[0].v(), y2: p[1].v(), dash: true }); });
  return { q: q, sol: c.rows, giv: { L: wertL([g]) }, ans: { P: [werte(A), werte(B)] }, ks: geraden([g], [A[1].v(), B[1].v(), n.v()], { points: [A, B].map(function (p) { return { x: p[0].v(), y: p[1].v() }; }), lines: li }) };
};
NEU.L19achsen = function (R, d) {
  var c = new Ctx(), m, n, x0, e = d === 1 ? 2 : 1;
  do { n = F(R.nz(-3 * e, 3 * e), e); x0 = F(R.nz(-3 * e, 3 * e), e); m = n.div(x0).neg(); }
  while (Math.abs(m.v()) > 3 || Math.abs(m.v()) < 0.4 || (d === 1 && n.isInt() && x0.isInt()) || (d === 2 && m.isInt()) || Math.abs(x0.v()) < 1 || Math.abs(n.v()) < 1);
  c.line(['t', 'y-Achse: '], ['m', pt('S', 0, n)]); c.line(['t', 'x-Achse: '], ['m', pt('N', x0, 0)]);
  if (d === 2) { c.row('m', '\\frac{0 - ' + PT(n) + '}{' + T(x0) + ' - 0} = ' + T(m)); c.line(['m', fnTex('f', m, n)]); }
  return { q: '', sol: c.rows, giv: { L: wertL([{ m: m, n: n }]) }, ans: { n: n.v(), x0: x0.v(), m: m.v() },
    ks: geraden([{ m: m, n: n, name: 'f' }], [n.v()], { points: [{ x: 0, y: n.v(), label: 'S', pos: m.sgn() > 0 ? 'ru' : 'ro' }, { x: x0.v(), y: 0, label: 'N', pos: m.sgn() > 0 ? 'lo' : 'ro' }] }) };
};

/* ---------- L20: Einfluss von m und n ---------- */
function m20(R, d) { return d === 0 ? { m: F(R.nz(-5, 5)), st: 'f' } : d === 1 ? mStufe(R) : { m: fracSlope(R, [2, 3, 4], 2), st: 'f' }; }
NEU.L20verschieben = function (R, d, tr, k) {
  var c = new Ctx(), o = m20(R, d), m = o.m, st = o.st, n, s, ng, q, x, y, giv;
  do {
    n = F(R.nz(-7, 7)); s = F(R.nz(-6, 6)); ng = n.add(s); x = F(m.d * R.nz(-2, 2));
    if (d === 2 && k === 1) { ng = m.mul(x).neg(); s = ng.sub(n); }                                      // neue Nullstelle x
  } while (ng.isZero() || s.isZero() || ng.eq(n.neg()) || Math.abs(s.v()) > 9);
  var f = '$f(x) = ' + linTex(m, n, st) + '$', g = 'g(x) = ' + linTex(m, ng, st);
  var satz = function () { c.line(['t', 'Um '], ['m', T(s.abs())], ['t', ' nach ' + (s.sgn() > 0 ? 'oben' : 'unten') + ' verschoben.']); };
  giv = { m: m.v(), n: n.v() };
  if (d < 2 && k === 0) {
    giv.s = s.v(); q = f + ' wird um $' + T(s.abs()) + '$ nach ' + (s.sgn() > 0 ? 'oben' : 'unten') + ' verschoben. Gib die neue Gleichung $g(x)$ an.';
    c.line(['t', 'Die Steigung bleibt gleich, nur n ändert sich.']); c.row('n_g', T(n) + addTex(s) + ' = ' + T(ng)); c.line(['m', g]);
  } else if (d < 2) {
    giv.ng = ng.v(); q = 'Wie entsteht der Graph von $' + g + '$ aus dem Graphen von ' + f + '?';
    c.line(['t', 'Gleiche Steigung, nur n ändert sich.']); c.row('n_g - n_f', T(ng) + ' - ' + PT(n) + ' = ' + T(s)); satz();
  } else {
    y = k === 0 ? m.mul(x).add(ng) : F(0); giv.P = [x.v(), y.v()];
    q = f + ' wird nach oben oder unten verschoben. Danach ' + (k ? 'hat der Graph die Nullstelle $x = ' + T(x) + '$.' : 'geht der Graph durch $' + pt('P', x, y) + '$.') + ' Um wie viel? Gib $g(x)$ an.';
    c.line(['t', 'Gleiche Steigung, '], ['m', pt(k ? 'N' : 'P', x, y)], ['t', ' einsetzen:']); c.row(T(y), substTex(m, 0, x) + ' + n_g'); c.row('n_g', T(y) + ' - ' + PT(m.mul(x)) + ' = ' + T(ng)); c.line(['m', g]);
    c.row('n_g - n_f', T(ng) + ' - ' + PT(n) + ' = ' + T(s)); satz();
  }
  return { q: q, sol: c.rows, giv: giv, ans: { m: m.v(), n: ng.v(), s: s.v() } };
};
NEU.L20wirkung = function (R, d, tr, k) {
  var c = new Ctx(), o = m20(R, d), m = o.m, st = o.st, n = F(R.nz(-7, 7)), z, zs = st, f, s;
  if (d === 2) {
    var g = k === 0 ? [m.neg(), n] : [m.neg(), n.neg()];
    if (k === 0) { c.line(['t', 'Der Schnittpunkt mit der y-Achse bleibt gleich: n bleibt.']); c.line(['t', 'Aus ' + (m.sgn() > 0 ? 'steigend wird fallend' : 'fallend wird steigend') + ': m wechselt das Vorzeichen.']); }
    else c.line(['t', 'Oben und unten werden vertauscht: m und n wechseln das Vorzeichen.']);
    c.line(['m', 'g(x) = ' + linTex(g[0], g[1], st)]);
    return { q: 'Spiegele den Graphen von $f(x) = ' + linTex(m, n, st) + '$ an der ' + (k === 0 ? 'y-Achse' : 'x-Achse') + '.', sol: c.rows, giv: { m: m.v(), n: n.v(), achse: k === 0 ? 'y' : 'x' }, ans: { m: g[0].v(), n: g[1].v() } };
  }
  f = 'Bei $f(x) = ' + linTex(m, n, st) + '$ wird $';
  if (k === 1) {
    do { z = F(R.nz(-7, 7)); s = z.sub(n); } while (s.isZero());
    c.line(['t', 'm bleibt gleich: gleich steil, parallel.']); c.row(T(z) + ' - ' + PT(n), T(s));
    c.line(['t', 'Um '], ['m', T(s.abs())], ['t', ' nach ' + (s.sgn() > 0 ? 'oben' : 'unten') + ' verschoben: '], ['m', pt('S', 0, z)]);
    return { q: f + 'n = ' + T(n) + '$ durch $n = ' + T(z) + '$ ersetzt.', sol: c.rows, giv: { m: m.v(), n: n.v(), nn: z.v() }, ans: { m: m.v(), n: z.v() } };
  }
  if (R.f() < 0.25) z = m.neg();
  else do { o = d === 0 ? { m: F(R.int(1, 6) * m.sgn()), st: 'f' } : mStufe(R); z = o.m; zs = o.st; } while (Math.abs(z.abs().v() - m.abs().v()) < 0.25);
  var a = z.abs().v() > m.abs().v(), dreht = z.sgn() !== m.sgn(), B = function (v, t) { return v.sgn() < 0 || dreht ? '|{' + T(v, t) + '}|' : T(v, t); };
  if (z.eq(m.neg())) c.line(['t', 'Gleicher Betrag: gleich steil.']); else c.line(['m', B(z, zs) + (a ? ' > ' : ' < ') + B(m, st)], ['t', ': Der Graph wird ' + (a ? 'steiler' : 'flacher') + '.']);
  if (dreht) c.line(['t', 'Das Vorzeichen ändert sich: Er ' + (z.sgn() > 0 ? 'steigt' : 'fällt') + ' jetzt.']);
  c.line(['t', 'n bleibt gleich: '], ['m', pt('S', 0, n)]);
  return { q: f + 'm = ' + T(m, st) + '$ durch $m = ' + T(z, zs) + '$ ersetzt.', sol: c.rows, giv: { m: m.v(), n: n.v(), mn: z.v() }, ans: { m: z.v(), n: n.v() } };
};
/* Bild ohne Zahlen an den Achsen; −1, 0, 1 → <, =, > */
NEU.L20zeichen = function (R, d) {
  var c = new Ctx(), f, g, Z = function (s) { return ' ' + '<=>'.charAt(s + 1) + ' '; }, lauf = function (h) { return h.m.sgn() > 0 ? 'steigt' : 'fällt'; };
  var wahl = function (name) { return { m: R.pick([F(1, 2), F(1), F(2), F(3)]).mul(R.sign()), n: F(R.int(-2, 2)), name: name }; };
  f = wahl('f');
  if (d === 0) {
    if (R.f() < 0.15) { f.m = F(0); if (f.n.isZero()) f.n = F(R.sign() * 2); }
    c.line(['t', 'Der Graph ' + (f.m.isZero() ? 'ist waagerecht' : lauf(f)) + ': '], ['m', 'm' + Z(f.m.sgn()) + '0']);
    c.line(['t', 'Er schneidet die y-Achse ' + ['unter dem', 'im', 'über dem'][f.n.sgn() + 1] + ' Ursprung: '], ['m', 'n' + Z(f.n.sgn()) + '0']);
    return { q: '', sol: c.rows, giv: { L: wertL([f]) }, ans: { m: f.m.sgn(), n: f.n.sgn() }, ks: geraden([f], [f.n.v()], { points: [{ x: 0, y: f.n.v() }] }, true) };
  }
  do { g = wahl('g'); if (R.f() < 0.2) g.m = f.m; if (R.f() < 0.2) g.n = f.n; } while (g.m.eq(f.m) && g.n.eq(f.n));
  var vm = g.m.sub(f.m).sgn(), vn = g.n.sub(f.n).sgn(), steil = g.m.abs().v() > f.m.abs().v(), dreht = f.m.sgn() !== g.m.sgn();
  if (d === 1) {
    c.line(['m', 'm_f' + Z(-vm) + 'm_g'], ['t', !vm ? ': Die Geraden sind parallel.' : dreht ? ': f ' + lauf(f) + ', g ' + lauf(g) + '.' : ': Beide ' + (f.m.sgn() > 0 ? 'steigen' : 'fallen') + ', ' + (steil ? 'g' : 'f') + ' ist steiler.']);
    c.line(['m', 'n_f' + Z(-vn) + 'n_g'], ['t', !vn ? ': gleicher Schnittpunkt mit der y-Achse.' : ': f schneidet die y-Achse weiter ' + (vn < 0 ? 'oben' : 'unten') + '.']);
  } else {
    c.line(['m', dreht ? 'm' + Z(g.m.sgn()) + '0' : 'm' + Z(vm) + T(f.m)], ['t', !vm ? ': g ist parallel zu f.' : ': g ' + lauf(g) + (dreht ? '.' : (steil ? ' steiler' : ' flacher') + ' als f.')]);
    c.line(['m', 'n' + Z(vn) + T(f.n)], ['t', !vn ? ': gleicher Schnittpunkt mit der y-Achse.' : ': g schneidet die y-Achse weiter ' + (vn > 0 ? 'oben' : 'unten') + '.']);
  }
  return { q: d === 2 ? '$f(x) = ' + linTex(f.m, f.n) + '$, $\\; g(x) = mx + n$' : '', sol: c.rows, giv: { L: wertL([f, g]) }, ans: { vm: vm, vn: vn },
    ks: geraden([f, g], [f.n.v(), g.n.v()], { points: [{ x: 0, y: f.n.v() }].concat(vn ? [{ x: 0, y: g.n.v() }] : []) }, true) };
};

/* ---------- L21: Lage zweier Geraden ---------- */
/* lhs = rhs für y = mx + n als a·x + b·y = e, der Summand mit x steht positiv vorne; schreibt auch das Umstellen nach y */
function umstellen(c, m, n) {
  var s = m.n < 0 ? 1 : -1, a = F(Math.abs(m.n)), b = F(s * m.d), e = n.mul(b), lhs = mxTex(a) + (s > 0 ? ' + ' : ' - ') + coef(m.d, 'y');
  c.row(lhs, T(e), opSubX(a)); if (!b.eq(1)) c.row(coef(b, 'y'), linTex(a.neg(), e), divOp(b)); c.row('y', linTex(m, n));
  return lhs + ' = ' + T(e);
}
NEU.L21lage = function (R, d, tr, k) {
  var c = new Ctx(), art = k === 0 ? 'par' : R.f() < 0.35 ? 'gleich' : 'sch', o = m20(R, d), m = o.m, n = F(R.nz(-7, 7)), m2 = m, n2 = n, st = 'f', s2 = 'f', tg;
  if (d === 1 && R.f() < 0.6) m = m2 = F(R.pick([-5, -3, -1, 1, 3, 5]), 2);
  if (art === 'par') do { n2 = F(R.nz(-7, 7)); } while (n2.eq(n));
  if (art === 'sch') {
    m2 = R.pick([m.neg(), kehr(m), m.add(1), m.sub(1)].filter(function (z) { return !z.eq(m) && !z.isZero() && (d || z.isInt()) && z.d < 6; })); if (R.f() < 0.6) n2 = F(R.nz(-7, 7));
  }
  if (d === 1 && m.d === 2) st = 'd';                            // 0,5x und 1/2 x: gleich oder verschieden?
  if (d < 2) tg = 'g(x) = ' + linTex(m2, n2, s2, d === 1 || art === 'gleich'); else tg = 'g{:}\\; ' + umstellen(c, m2, n2);
  var gm = m.eq(m2), gn = n.eq(n2);
  if (!gm) { c.line(['m', 'm_f = ' + T(m, st) + ', \\; m_g = ' + T(m2, s2)], ['t', ': verschieden, genau ein Schnittpunkt.']); if (gn) c.line(['m', 'n_f = n_g = ' + T(n)], ['t', ': Er liegt auf der y-Achse.']); }
  else { c.line(['m', 'm_f = m_g = ' + T(m, st)], ['t', ': gleiche Steigung.']); c.line(['m', 'n_f ' + (gn ? '=' : '\\neq') + ' n_g'], ['t', gn ? ': Es ist dieselbe Gerade.' : ': parallel, kein Schnittpunkt.']); }
  return { q: '$f(x) = ' + linTex(m, n, st) + '$, $\\; ' + tg + '$', sol: c.rows, giv: { f: [m.v(), n.v()], g: [m2.v(), n2.v()] }, ans: { art: art } };
};
NEU.L21gesucht = function (R, d, tr, k) {
  var c = new Ctx(), m, mg, n, n2, z, r, t, w, x, y, q, giv, ans, aus = function () { return { q: q, sol: c.rows, giv: giv, ans: ans }; };
  do { m = F(R.nz(-6, 6)); mg = F(R.nz(-6, 6)); n = F(R.nz(-7, 7)); n2 = F(R.nz(-7, 7)); z = F(R.nz(-6, 6)); r = F(R.nz(-6, 6)); t = F(R.pick([2, 3, 4, -2, -3])); w = t.mul(z).add(r); }
  while (n.eq(n2) || mg.eq(m) || z.add(r).isZero() || w.isZero());
  if (d === 0) {
    giv = { m: m.v(), n: n.v(), n2: n2.v() }; ans = { m: m.v() };
    if (k === 0) { q = '$g$ ist parallel zu $f(x) = ' + linTex(m, n) + '$ und schneidet die y-Achse in $' + pt('S', 0, n2) + '$. Gib $g(x)$ an.'; c.line(['t', 'Parallel: '], ['m', 'm_g = m_f = ' + T(m)]); c.line(['t', 'Schnittpunkt mit der y-Achse: '], ['m', 'n_g = ' + T(n2)]); c.line(['m', 'g(x) = ' + linTex(m, n2)]); }
    else { q = 'Für welches $m$ ist $g(x) = mx' + addTex(n2) + '$ parallel zu $f(x) = ' + linTex(m, n) + '$? Was gilt für alle anderen $m$?'; c.line(['t', 'Parallel für '], ['m', 'm = ' + T(m)]); c.line(['t', 'Sonst schneiden sich die Geraden in genau einem Punkt.']); }
    return aus();
  }
  if (d === 1 && k === 0) {
    m = z.add(r); q = '$f(x) = (a' + addTex(r) + ')x' + addTex(n) + '$ und $g(x) = ' + linTex(m, n2) + '$. Für welches $a$ sind die Geraden parallel?'; giv = { r: r.v(), m: m.v() }; ans = { a: z.v() };
    c.line(['t', 'Parallel heißt gleiche Steigung:']); c.row('a' + addTex(r), T(m), opSub(r)); c.row('a', T(z)); return aus();
  }
  if (d === 1) {
    n = z.add(r); q = '$f(x) = ' + mxTex(m) + ' + b' + addTex(r) + '$ und $g(x) = ' + linTex(mg, n) + '$. Für welches $b$ schneiden sich die Geraden auf der y-Achse?'; giv = { r: r.v(), n: n.v() }; ans = { b: z.v() };
    c.line(['t', 'Auf der y-Achse heißt gleiches n:']); c.row('b' + addTex(r), T(n), opSub(r)); c.row('b', T(z)); return aus();
  }
  if (k === 0) {
    q = '$f(x) = (' + coef(t, 'a') + addTex(r) + ')x' + addTex(n) + '$ und $g(x) = ' + mxTex(w) + ' + b$. Wann sind die Geraden parallel, wann sind sie gleich?'; giv = { t: t.v(), r: r.v(), w: w.v(), n: n.v() }; ans = { a: z.v(), b: n.v() };
    c.line(['t', 'Beide Male ist die Steigung gleich:']); c.row(coef(t, 'a') + addTex(r), T(w), opSub(r)); c.row(coef(t, 'a'), T(w.sub(r)), divOp(t)); c.row('a', T(z));
    c.line(['t', 'Parallel: '], ['m', 'a = ' + T(z) + ', \\; b \\neq ' + T(n)]); c.line(['t', 'Dieselbe Gerade: '], ['m', 'a = ' + T(z) + ', \\; b = ' + T(n)]); return aus();
  }
  do { m = F(R.nz(-4, 4)); x = F(R.pick([-4, -3, -2, 2, 3, 4])); z = F(R.nz(-5, 5)); n2 = F(R.nz(-7, 7)); y = m.mul(x).add(n2); n = y.sub(z.mul(x)); } while (z.eq(m) || n.isZero() || Math.abs(n.v()) > 15);
  q = '$f(x) = ax' + addTex(n) + '$ und $g(x) = ' + linTex(m, n2) + '$ schneiden sich an der Stelle $x = ' + T(x) + '$. Berechne $a$.'; giv = { n: n.v(), m: m.v(), n2: n2.v(), x: x.v() }; ans = { a: z.v() };
  kette(c, 'g(' + T(x) + ')', [substTex(m, n2, x), T(y)]); c.line(['t', 'Auch f hat dort diesen Wert:']); c.row(T(y), coef(x, 'a') + addTex(n), opSub(n)); c.row(T(y.sub(n)), coef(x, 'a'), divOp(x)); c.row('a', T(z));
  return aus();
};
NEU.L21schnitt = function (R, d) {
  var c = new Ctx(), f, g, x, y, q = '', MM = [[F(1), F(2), F(3)], [F(1, 2), F(1), F(3, 2), F(2), F(1, 3), F(2, 3)], [F(1, 2), F(1), F(3, 2), F(2)]][d];
  var los = function (name) { var m = R.pick(MM).mul(R.sign()); return { m: m, n: y.sub(m.mul(x)), name: name }; };
  do { x = d === 2 ? F(R.pick([-5, -3, 1, 3, 5]), 2) : F(R.nz(-2, 2)); y = d === 2 ? F(R.nz(-4, 4), 2) : F(R.nz(-2, 2)); f = los('f'); g = los('g'); }
  while (Math.abs(Math.atan(f.m.v()) - Math.atan(g.m.v())) < 0.45 || !f.n.isInt() || !g.n.isInt() || Math.abs(f.n.v()) > 3 || Math.abs(g.n.v()) > 3 || (d === 1 && f.m.isInt() && g.m.isInt()));
  /* Name S in den breitesten Winkel zwischen den Geraden */
  var pos = [['r', 0.25, 0], ['l', -0.25, 0], ['o', 0, 0.25], ['u', 0, -0.25]].map(function (o) { return [o[0], Math.min.apply(null, [f, g].map(function (h) { var m = h.m.v(); return Math.abs(m * o[1] - o[2]) / Math.sqrt(1 + m * m); }))]; }).sort(function (a, b) { return b[1] - a[1]; })[0][0];
  var S = pt('S', x, y, false, 'd'), L = function (h) { return linTex(h.m, h.n, d === 2 ? 'd' : 'f'); };
  if (d < 2) { q = '$f(x) = ' + L(f) + '$, $\\; g(x) = ' + L(g) + '$'; c.line(['t', 'Abgelesen: '], ['m', S]); [f, g].forEach(function (h) { c.row(h.name + '(' + T(x) + ')', substTex(h.m, h.n, x) + ' = ' + T(y)); }); }
  else {
    c.line(['m', 'f(x) = ' + L(f) + ', \\;\\; g(x) = ' + L(g)]); c.row(L(g), L(f), opSubX(g.m, 'd'));
    nachX(c, f.m.sub(g.m), f.n, g.n, 'd'); c.row('y', substTex(f.m, f.n, x, 'd') + ' = ' + T(y, 'd')); c.line(['m', S]);
  }
  return { q: q, sol: c.rows, giv: { L: wertL([f, g]) }, ans: { S: [x.v(), y.v()] }, ks: geraden([f, g], [y.v(), f.n.v(), g.n.v()], { points: [{ x: x.v(), y: y.v(), label: 'S', pos: pos }] }) };
};

/* ==================== L22–L24: Tabellen untersuchen, Angebote vergleichen, Fehler finden (Paul, 15.12.2026) ====================
   Nur über die eigene Aufgabenart, nicht in „Gemischt“: Sonst würden sich bestehende Blätter ändern. */

/* Zeile aus Text mit Formeln zwischen $…$ */
function satz(c, s) { c.line.apply(c, s.split('$').map(function (z, i) { return [i % 2 ? 'm' : 't', z]; }).filter(function (z) { return z[1]; })); }
/* Aufgabe mit vollständig ausgefüllter Tabelle */
function tabAufg(c, q, xs, ys, st, ans) {
  var e = xs.map(function () { return 1; });
  return { q: q, kind: 'tab', sol: c.rows, tab: { xs: xs.map(String), ys: ys.map(function (y) { return T(y, st); }), gx: e, gy: e }, giv: { xs: xs, ys: ys.map(function (y) { return F.of(y).v(); }), gx: e, gy: e }, ans: ans };
}
/* x-Werte mit verschiedenen Abständen aus ab (ohne 0) */
function ungleich(R, anz, ab, von, bis) {
  var xs; do { xs = [R.int(von, bis)]; while (xs.length < anz) xs.push(xs[xs.length - 1] + R.pick(ab)); } while (xs.indexOf(0) >= 0 || xs.every(function (x, q) { return !q || x - xs[q - 1] === xs[1] - xs[0]; }));
  return xs;
}
function halbe(R) { return F(R.pick([-5, -3, -1, 1, 3, 5]), 2); }

/* ---------- L22 ---------- */
NEU.L22gleichung = function (R, d, tr, k) {
  var c = new Ctx(), m, n, xs, ys, st = 'd', x0;
  if (d === 0) { m = F(R.nz(-5, 6)); n = F(R.nz(-8, 9)); xs = k ? [-2, -1, 0, 1, 2] : [0, 1, 2, 3, 4]; }
  else if (d === 1) do { m = R.f() < 0.5 ? F(R.nz(-4, 5)) : halbe(R); n = F(R.nz(-7, 8)); var s = m.isInt() ? R.pick([2, 3]) : 2, a = m.isInt() ? R.pick([-11, 1, 2, 4]) : R.pick([-10, 2, 4]); xs = [a, a + s, a + 2 * s, a + 3 * s]; } while (Math.abs(m.mul(a).add(n).v()) > 40 || Math.abs(m.mul(xs[3]).add(n).v()) > 40);
  else do { m = halbe(R); xs = ungleich(R, 4, [1, 2, 3, 4], -5, 2); x0 = F(R.nz(-9, 9)); n = m.mul(x0).neg(); } while (!n.isInt() || xs.indexOf(x0.v()) >= 0);
  ys = xs.map(function (x) { return m.mul(x).add(n); });
  if (d === 0) { satz(c, 'Bei $x = 0$ ist $y = ' + T(n) + '$, also $n = ' + T(n) + '$.'); satz(c, 'Wird $x$ um $1$ größer, ändert sich $y$ um $' + T(m) + '$, also $m = ' + T(m) + '$.'); }
  else { steigung(c, [F(xs[0]), ys[0]], [F(xs[1]), ys[1]], st); insertN(c, m, xs[0], ys[0], st); }
  satz(c, '$' + fnTex('f', m, n, st) + '$');
  if (d === 2) { satz(c, 'Nullstelle: $f(x) = 0$'); nachX(c, m, n, 0, st); }
  return tabAufg(c, '', xs, ys, st, { m: m.v(), n: n.v() });
};
NEU.L22fehler = function (R, d) {
  var c = new Ctx(), m, n, xs, ys, st = 'd', i, j, w, s = 1, a;
  if (d === 0) { m = F(R.nz(-5, 6)); a = R.int(0, 2); }
  else if (d === 1) { m = R.f() < 0.5 ? F(R.nz(-4, 5)) : halbe(R); s = 2; a = R.int(-6, 1); }
  else m = halbe(R);
  n = F(d === 0 ? R.int(-6, 9) : R.nz(-7, 8)); xs = d === 2 ? ungleich(R, 5, [1, 2, 4], -6, 1) : [0, 1, 2, 3, 4].map(function (q) { return a + q * s; });
  ys = xs.map(function (x) { return m.mul(x).add(n); }); i = R.int(0, 4); w = ys[i].add(R.nz(-3, 3)); j = i ? i - 1 : 1;
  var richtig = ys[i]; ys[i] = w;
  var D = xs.slice(1).map(function (x, q) { return { dx: x - xs[q], dy: ys[q + 1].sub(ys[q]) }; }), plus = function (v) { return (v.sgn() > 0 ? '+' : '') + T(v, st); };
  if (d < 2) { satz(c, 'Änderung von $y$ von Spalte zu Spalte:'); satz(c, '$' + D.map(function (z) { return plus(z.dy); }).join(', \\;\\; ') + '$'); }
  else { satz(c, 'Steigung von Spalte zu Spalte:'); [[0, 2], [2, 4]].forEach(function (p) { satz(c, '$' + D.slice(p[0], p[1]).map(function (z) { return '\\frac{' + T(z.dy, st) + '}{' + z.dx + '} = ' + T(z.dy.div(z.dx), st); }).join(', \\;\\; ') + '$'); }); }
  satz(c, 'Richtig ist immer $' + (d < 2 ? plus(m.mul(s)) : 'm = ' + T(m, st)) + '$. Bei $x = ' + xs[i] + '$ passt es nicht.');
  c.row('y', T(ys[j], st) + ' + ' + PT(m, st) + ' \\cdot ' + PT(xs[i] - xs[j]) + ' = ' + T(richtig, st));
  satz(c, 'Richtig ist $y = ' + T(richtig, st) + '$ statt $y = ' + T(w, st) + '$.');
  return tabAufg(c, '', xs, ys, st, { i: i, y: richtig.v(), m: m.v(), n: n.v() });
};
NEU.L22weiter = function (R, d, tr, k) {
  var c = new Ctx(), m, n, xs, ys, st = 'd', x, y, i, a, q, vorw = d === 0 || k === 0;
  if (d === 0) { m = F(R.nz(-5, 6)); n = F(R.nz(-8, 9)); xs = [1, 2, 3, 4]; x = k ? R.int(9, 20) : 0; }
  else if (d === 1) {
    do { m = R.f() < 0.5 ? F(R.nz(-4, 4)) : halbe(R); a = R.pick([-8, -7, 1, 2, 4]); x = 0; if (k) do { x = R.nz(-12, 12); } while (x >= a && x <= a + 6); n = k ? m.mul(x).neg() : F(R.nz(-8, 8)); } while (!n.isInt() || Math.abs(m.mul(a).add(n).v()) > 30 || Math.abs(m.mul(a + 6).add(n).v()) > 30);
    xs = a < 0 ? [a, a + 2, a + 4] : [a, a + 2, a + 4, a + 6];
  } else { m = halbe(R); n = F(R.nz(-7, 7)); xs = ungleich(R, 4, [1, 2, 3, 4], -5, 3); x = R.pick([-40, -20, 30, 50, 80, 100]); }
  ys = xs.map(function (z) { return m.mul(z).add(n); }); y = m.mul(x).add(n); i = x > xs[0] ? xs.length - 1 : 0;
  var A = F(xs[i]), B = ys[i], dx = F(x).sub(A);
  if (d === 0) satz(c, 'Von Spalte zu Spalte ändert sich $y$ um $m = ' + T(m) + '$.'); else steigung(c, [F(xs[0]), ys[0]], [F(xs[1]), ys[1]], st);
  if (vorw) { c.row('\\Delta x', x + ' - ' + PT(A) + ' = ' + T(dx)); c.row('f(' + x + ')', T(B, st) + ' + ' + PT(m, st) + ' \\cdot ' + PT(dx)); c.row('', T(y, st)); }
  else {
    if (d === 1) satz(c, 'An der Nullstelle ist $y = 0$.');
    c.row('\\Delta y', T(y, st) + ' - ' + PT(B, st) + ' = ' + T(y.sub(B), st)); c.row('\\Delta x', T(y.sub(B), st) + ' : ' + PT(m, st) + ' = ' + T(dx)); c.row('x', T(A) + ' + ' + PT(dx) + ' = ' + x);
  }
  if (d === 1 && !k) satz(c, 'Schnittpunkt: $' + pt('S', F(0), n, false, st) + '$');
  q = d === 1 ? (k ? 'Berechne die Nullstelle.' : 'Wo schneidet der Graph die y-Achse?') : vorw ? 'Berechne $f(' + x + ')$.' : 'Für welches $x$ ist $f(x) = ' + T(y, st) + '$?';
  return tabAufg(c, q, xs, ys, st, { m: m.v(), n: n.v(), x: x, y: y.v() });
};

/* ---------- L24: nummerierte Rechnung, genau eine Zeile ist falsch, danach wird folgerichtig weitergerechnet ----------
   geg: Aufgabe der Rechnung · Z: gedruckte Zeilen · i: falsche Zeile · grund: Erklärung · r(c): richtige Rechnung */
function fehlerAufg(geg, Z, i, art, grund, r) {
  var c = new Ctx(); satz(c, 'Zeile $(' + (i + 1) + ')$ ist falsch.'); satz(c, grund + ' Richtig:'); r(c);
  return { q: geg + '\n' + Z.map(function (z, j) { return '(' + (j + 1) + ') $' + z + '$'; }).join('\n'), sol: c.rows, giv: { Z: Z }, ans: { i: i, art: art } };
}
function wegfall(v, seite, op, st) { return 'Damit $' + v + '$ ' + seite + ' wegfällt, muss man auf beiden Seiten $' + op + '$ rechnen.'; }
function vorz(v) { v = F.of(v); return (v.sgn() > 0 ? '+' : '') + T(v); }
NEU.L24loesen = function (R, d, tr, k) {
  var m, n, x, y, w, art;
  if (d === 2) {
    var p, q, s; art = k ? 'vz' : 'xvz';
    do {
      m = F(R.nz(-6, 7)); p = F(R.nz(-5, 5)); x = F(R.nz(-6, 6)); n = F(R.nz(-9, 9)); q = m.sub(p).mul(x).add(n); s = k ? m.sub(p) : m.add(p); w = s.isZero() ? x : (k ? q.add(n) : q.sub(n)).div(s);
    } while (s.isZero() || m.eq(p) || q.isZero() || Math.abs(q.v()) > 25 || w.eq(x) || w.isZero() || w.d > 9 || s.abs().eq(1) || m.sub(p).abs().eq(1));
    return fehlerAufg('Wo ist $f(x) = ' + linTex(m, n) + '$ gleich $g(x) = ' + linTex(p, q) + '$?', [linTex(m, n) + ' = ' + linTex(p, q), linTex(s, n) + ' = ' + T(q), mxTex(s) + ' = ' + T(k ? q.add(n) : q.sub(n)), 'x = ' + T(w)], k ? 2 : 1, art,
      k ? wegfall(vorz(n), 'links', opSub(n)) : wegfall(mxTex(p), 'rechts', opSubX(p)),
      function (c) { c.row(linTex(m, n), linTex(p, q), opSubX(p)); c.row(linTex(m.sub(p), n), T(q), opSub(n)); c.row(mxTex(m.sub(p)), T(q.sub(n)), divOp(m.sub(p))); c.row('x', T(x)); });
  }
  art = k === 0 ? 'vz' : d === 1 ? R.pick(['minus', 'zeichen']) : 'minus';
  do {
    m = d === 0 ? F(R.int(2, 7)) : art === 'zeichen' ? F(R.int(-7, -2)) : F(R.nz(-7, 7)); n = F(R.nz(-9, 9)); x = F(d === 0 ? R.int(1, 9) : R.nz(-8, 8)); y = m.mul(x).add(n);
    w = art === 'vz' ? y.add(n).div(m) : art === 'minus' ? y.sub(n).sub(m) : x.neg();
  } while (m.abs().eq(1) || y.isZero() || w.eq(x) || w.isZero() || (d === 0 ? !w.isInt() : w.d > 9));
  return fehlerAufg('$f(x) = ' + linTex(m, n) + '$. Für welches $x$ ist $f(x) = ' + T(y) + '$?', [T(y) + ' = ' + linTex(m, n), T(art === 'vz' ? y.add(n) : y.sub(n)) + ' = ' + mxTex(m), 'x = ' + T(w)], art === 'vz' ? 1 : 2, art,
    art === 'vz' ? wegfall(vorz(n), 'rechts', opSub(n)) : art === 'minus' ? '$' + mxTex(m) + '$ heißt $' + T(m) + ' \\cdot x$. Also durch $' + T(m) + '$ teilen, nicht $' + T(m) + '$ abziehen.' : 'Beim Teilen durch $' + T(m) + '$ stimmt das Vorzeichen nicht.',
    function (c) { nachX(c, m, n, y, 'f'); });
};
NEU.L24steigung = function (R, d, tr, k) {
  var x1, y1, x2, y2, dx, dy, a, b, Z, i, ex = d === 2 ? 9 : 6, art = k === 0 ? (d === 0 ? 'kehr' : R.pick(['kehr', 'misch'])) : d === 0 ? 'minusy' : R.pick(['minusy', 'minusx']);
  do {
    x1 = R.int(d === 0 ? 0 : -ex, ex); y1 = R.int(-ex, ex); x2 = R.int(d === 0 ? 0 : -ex, ex); y2 = R.int(-ex, ex);
    if (art === 'minusy') y1 = -Math.abs(y1); if (art === 'minusx') x1 = -Math.abs(x1);
    dx = x2 - x1; dy = y2 - y1; a = art === 'kehr' ? dx : art === 'minusy' ? y2 + y1 : dy; b = art === 'kehr' ? dy : art === 'misch' ? -dx : art === 'minusx' ? x2 + x1 : dx;
  } while (!dx || !dy || !a || !b || Math.abs(dx) === Math.abs(dy) || (art === 'minusy' && !y1) || (art === 'minusx' && !x1) || F(a, b).eq(F(dy, dx)) || F(a, b).d > 9 || F(dy, dx).d > [1, 4, 7][d]);
  var g = function (p, q) { return p + ' - ' + PT(q); }, fr = function (p, q) { return '\\frac{' + p + '}{' + q + '}'; }, wert = T(F(a, b));
  Z = ['m = ' + (art === 'kehr' ? fr(g(x2, x1), g(y2, y1)) : art === 'misch' ? fr(g(y2, y1), g(x1, x2)) : fr(g(y2, y1), g(x2, x1))), 'm = ' + fr(a, b)]; if (Z[1] !== 'm = ' + wert) Z.push('m = ' + wert); i = art === 'kehr' || art === 'misch' ? 0 : 1;
  return fehlerAufg('Steigung durch $' + pt('A', x1, y1) + '$ und $' + pt('B', x2, y2) + '$:', Z, i, art,
    art === 'kehr' ? 'Oben muss der Unterschied der y-Werte stehen, unten der Unterschied der x-Werte.' : art === 'misch' ? 'Oben und unten muss man in derselben Reihenfolge subtrahieren: erst B, dann A.' : 'Minus eine negative Zahl heißt plus: $' + (art === 'minusy' ? g(y2, y1) + ' = ' + dy : g(x2, x1) + ' = ' + dx) + '$.',
    function (c) { steigung(c, [F(x1), F(y1)], [F(x2), F(y2)]); });
};
NEU.L24gleichung = function (R, d, tr, k) {
  var m, n, x, y, w, P, st = 'f', art = d === 0 ? (k ? 'nvz' : 'tausch') : d === 1 ? (k ? 'mn' : 'prod') : k ? R.pick(['nvz', 'mn']) : R.pick(['tausch', 'prod']);
  do {
    m = d === 0 ? F(R.int(2, 6)) : d === 1 ? F(R.nz(-6, 6)) : fracSlope(R, [2, 3, 4], 2); x = F(d === 2 ? m.d * R.nz(-3, 3) : d === 0 ? R.int(1, 6) : R.nz(-6, 6)); n = F(R.nz(-9, 9)); if (art === 'prod') { m = m.abs().neg(); x = x.abs().neg(); }
    P = m.mul(x); y = P.add(n); w = art === 'tausch' ? x.sub(m.mul(y)) : art === 'mn' ? n : y.add(P);
  } while (m.abs().eq(1) || y.isZero() || y.eq(x) || (art !== 'mn' && w.eq(n)) || n.eq(m) || w.isZero() || Math.abs(w.v()) > 60 || w.d > 4);
  var X = art === 'tausch' ? y : x, Yw = art === 'tausch' ? x : y, pr = art === 'tausch' ? m.mul(y) : art === 'prod' ? P.neg() : P, Q = '$' + pt('P', x, y, false, st) + '$';
  return fehlerAufg('Gerade mit $m = ' + T(m) + '$ durch ' + Q + ':', [T(Yw) + ' = ' + substTex(m, 0, X, st) + ' + n', T(Yw) + ' = ' + T(pr) + ' + n', 'n = ' + T(w), 'f(x) = ' + (art === 'mn' ? linTex(n, m) : linTex(m, w))], { tausch: 0, prod: 1, nvz: 2, mn: 3 }[art], art,
    art === 'tausch' ? 'In ' + Q + ' steht zuerst $x = ' + T(x) + '$, dann $y = ' + T(y) + '$.' : art === 'prod' ? 'Minus mal minus ist plus.' : art === 'nvz' ? wegfall(vorz(P), 'rechts', opSub(P)) : 'm und n sind vertauscht. Vor dem $x$ steht die Steigung $m = ' + T(m) + '$.',
    function (c) { insertN(c, m, x, y, st); satz(c, '$f(x) = ' + linTex(m, n) + '$'); });
};

/* ---------- L23 ---------- */
/* f(x) = g(x) nach x auflösen, g steht links */
function gleichsetzen(c, mf, nf, mg, ng, st, tr, rund) { c.row(linTex(mg, ng, st), linTex(mf, nf, st), opSubX(mg, st)); return nachX(c, mf.sub(mg), nf, ng, st, tr, rund); }
NEU.L23kleiner = function (R, d) {
  var c = new Ctx(), mf, mg, nf, ng, x, z, kl = R.f() < 0.5;
  do {
    if (d === 0) { mf = F(R.int(1, 6)); mg = F(R.int(1, 6)); x = F(R.int(1, 6)); } else if (d === 1) { mf = F(R.nz(-5, 5)); mg = F(R.nz(-5, 5)); x = F(R.nz(-6, 6)); }
    else { mf = fracSlope(R, [2, 3, 4], 2); mg = R.f() < 0.5 ? F(R.nz(-3, 3)) : F(R.nz(-5, 5), mf.d); x = F(mf.d * R.nz(-3, 3)); }
    nf = F(R.nz(-9, 9)); ng = mf.sub(mg).mul(x).add(nf);
  } while (mf.eq(mg) || !ng.isInt() || ng.isZero() || Math.abs(ng.v()) > 15);
  gleichsetzen(c, mf, nf, mg, ng, 'f');
  var q = '$f(x) = ' + linTex(mf, nf) + '$ und $g(x) = ' + linTex(mg, ng) + '$. ', mehr = mf.v() > mg.v(), giv = { mf: mf.v(), nf: nf.v(), mg: mg.v(), ng: ng.v() };
  if (d === 0) {
    do { z = F(R.int(0, 10)); } while (z.eq(x)); var a = mf.mul(z).add(nf), b = mg.mul(z).add(ng);
    c.row('f(' + T(z) + ')', substTex(mf, nf, z) + ' = ' + T(a)); c.row('g(' + T(z) + ')', substTex(mg, ng, z) + ' = ' + T(b)); satz(c, 'Bei $x = ' + T(z) + '$ hat $' + (a.v() > b.v() ? 'f' : 'g') + '$ den größeren Wert.');
    return { q: q + 'Für welches $x$ sind beide Werte gleich? Welche Funktion hat bei $x = ' + T(z) + '$ den größeren Wert?', sol: c.rows, giv: giv, ans: { x: x.v() } };
  }
  satz(c, '$' + T(mf) + (mehr ? ' > ' : ' < ') + T(mg) + '$: Rechts davon ist $f$ ' + (mehr ? 'größer' : 'kleiner') + ' als $g$, links davon ' + (mehr ? 'kleiner' : 'größer') + '.');
  satz(c, '$f(x) ' + (kl ? '<' : '>') + ' g(x)$ für $x ' + (mehr === kl ? '<' : '>') + ' ' + T(x) + '$');
  return { q: q + 'Für welche $x$ ist $f(x) ' + (kl ? '<' : '>') + ' g(x)$?', sol: c.rows, giv: giv, ans: { x: x.v() } };
};
/* Situationen: wo Einleitung · g/kein fester Betrag · x, x1, nx Einheit · vx für „ab wie vielen …“ · m Preise bei B · D Unterschied der Preise · X Bereich, in dem beide gleich teuer sind */
var ANG = [
  { id: 'boot', wo: 'Zwei Verleihe am See vermieten Tretboote.', g: 'Grundpreis', kein: 'kein Grundpreis', x: 'Stunden', x1: 'Stunde', nx: 'Stunden', vx: 'vollen Stunden', m: [3, 8], D: [2, 3, 4], X: [3, 9] },
  { id: 'rad', wo: 'Familie Sander leiht im Urlaub Fahrräder. Zwei Läden machen ein Angebot.', g: 'Grundgebühr', kein: 'keine Grundgebühr', x: 'Tage', x1: 'Tag', nx: 'Tagen', vx: 'vollen Tagen', m: [5, 9], D: [2, 3, 4], X: [4, 12] },
  { id: 'klettern', wo: 'Eine Kletterhalle hat zwei Angebote für ein Jahr.', g: 'Jahresbeitrag', kein: 'kein Jahresbeitrag', x: 'Besuche', x1: 'Besuch', nx: 'Besuchen', vx: 'Besuchen', m: [3, 6], D: [3, 4, 5], X: [5, 15] },
  { id: 'druck', wo: 'Eine Klasse lässt T-Shirts bedrucken und holt zwei Angebote ein.', g: 'für die Vorlage', kein: 'Vorlage kostenlos', x: 'T-Shirts', x1: 'T-Shirt', nx: 'T-Shirts', vx: 'T-Shirts', m: [7, 10], D: [2, 3, 4], X: [6, 18] },
  { id: 'musik', wo: 'Eine Band sucht einen Proberaum. Zwei Vermieter nennen ihre Preise.', g: 'Anmeldegebühr', kein: 'keine Anmeldegebühr', x: 'Stunden', x1: 'Stunde', nx: 'Stunden', vx: 'vollen Stunden', m: [4, 8], D: [2, 3, 4], X: [8, 20] },
  { id: 'obst', wo: 'Zwei Höfe liefern Obstkisten nach Hause.', g: 'Liefergebühr', kein: 'keine Liefergebühr', x: 'Kisten', x1: 'Kiste', nx: 'Kisten', vx: 'Kisten', m: [6, 9], D: [1, 2, 3], X: [3, 9] },
  { id: 'foto', wo: 'Für ein Schulfest wird eine Fotobox gemietet. Es gibt zwei Angebote.', g: 'für den Aufbau', kein: 'Aufbau kostenlos', x: 'Stunden', x1: 'Stunde', nx: 'Stunden', vx: 'vollen Stunden', m: [10, 15], D: [4, 5, 6], X: [3, 8] },
  { id: 'hund', wo: 'Hund Bruno braucht in den Ferien eine Betreuung. Zwei Hundepensionen schicken ein Angebot.', g: 'Aufnahmegebühr', kein: 'keine Aufnahmegebühr', x: 'Tage', x1: 'Tag', nx: 'Tagen', vx: 'vollen Tagen', m: [9, 14], D: [2, 3, 4], X: [5, 14] }
];
/* Alle vier Teile; A hat den kleineren festen Betrag und den höheren Preis je Einheit, f gehört zu A, g zu B */
function angebot(R, d, tr, nr) {
  var S = ANG[nr === undefined ? R.int(0, ANG.length - 1) : nr], st = 'd', c, out, mA, mB, nA, nB, D, xs, x0, f, g, i, j, P, Q, L, z, a, b, m2, kontext;
  var Y = function (v) { v = F.of(v); return '$' + (v.isInt() ? T(v) : decStr(v.v(), 2)) + '$ €'; };
  var teil = function (q, giv, ans) { out.push({ q: q, sol: c.rows, giv: Object.assign({ ctx: S.id, mA: mA.v(), nA: nA.v(), mB: mB.v(), nB: nB.v() }, giv), ans: ans || {} }); };
  var krumm = function (z) { var r = z.v() - Math.floor(z.v()); return r > 0.06 && r < 0.94; };
  f = function (x) { return mA.mul(x).add(nA); }; g = function (x) { return mB.mul(x).add(nB); };
  do {                                                         // Basis: glatter Schnittpunkt, sonst nie ganz und nie knapp; halbe Euro nur mit Taschenrechner; L: mögliche Zahlen für Teil d)
    mB = F(R.int(S.m[0], S.m[1])); D = F(R.pick(S.D)); if (d && tr) { if (R.f() < 0.5) mB = mB.add(F(1, 2)); if (R.f() < 0.5) D = D.add(F(1, 2)); }
    mA = mB.add(D); nA = F(R.pick([[0, 0, 4, 5, 6, 8, 10], [0, 5, 8, 10, 12], [5, 8, 10, 12]][d])); nB = nA.add(d === 0 ? D.mul(R.int(S.X[0], S.X[1])) : R.int(Math.ceil(D.v() * S.X[0]), Math.floor(D.v() * S.X[1])));
    xs = nB.sub(nA).div(D); L = [];
    if (d === 1) for (z = 20; z <= 400; z += 5) { a = F(z).sub(nA).div(mA); b = F(z).sub(nB).div(mB); if (b.v() > 1 && krumm(a) && krumm(b) && Math.floor(a.v()) !== Math.floor(b.v()) && a.v() < 3 * S.X[1]) L.push(z); }
    if (d === 2) for (z = 2; z <= 2 * S.X[1]; z++) { m2 = g(z).sub(nA).div(z); if (m2.mul(tr ? 100 : 2).isInt() && !m2.eq(mA) && m2.v() > mB.v() && m2.v() < 1.5 * mA.v() && Math.abs(z - xs.v()) > 1) L.push(z); }
  } while (d && (!krumm(xs) || !L.length));
  out = []; kontext = S.wo + '\nAngebot A: ' + (nA.isZero() ? S.kein + ', ' : Y(nA) + ' ' + S.g + ' und ') + Y(mA) + ' pro ' + S.x1 + '.\nAngebot B: ';
  if (d < 2) kontext += Y(nB) + ' ' + S.g + ' und ' + Y(mB) + ' pro ' + S.x1 + '.';
  else { i = R.int(2, 4); j = i + R.int(2, 6); P = [F(i), g(i)]; Q = [F(j), g(j)]; kontext += Y(P[1]) + ' für $' + i + '$ ' + S.x + ', ' + Y(Q[1]) + ' für $' + j + '$ ' + S.x + '. Auch hier gibt es einen festen Betrag und einen Preis pro ' + S.x1 + '.'; }

  /* a) beide Gleichungen */
  c = new Ctx(); satz(c, 'A: $f(x) = ' + linTex(mA, nA, st) + '$');
  if (d === 2) { satz(c, 'B: $' + pt('P', P[0], P[1], false, st) + ', \\; ' + pt('Q', Q[0], Q[1], false, st) + '$'); steigung(c, P, Q, st); insertN(c, mB, P[0], P[1], st); }
  satz(c, 'B: $g(x) = ' + linTex(mB, nB, st) + '$');
  teil('$x$ ist die Anzahl der ' + S.x + '. Stelle für den Preis in € die Gleichungen auf: $f(x)$ für A, $g(x)$ für B.', d === 2 ? { P: werte(P), Q: werte(Q) } : {});
  /* b) beide Preise */
  do { x0 = F(R.int(2, 2 * S.X[1] - 2)); } while (!tr && x0.v() > 12 && x0.v() % 5 || Math.abs(x0.v() - xs.v()) < 1.2 || (d === 2 && (x0.eq(i) || x0.eq(j))));
  c = new Ctx(); c.row('f(' + T(x0) + ')', substTex(mA, nA, x0, st) + ' = ' + T(f(x0), st)); c.row('g(' + T(x0) + ')', substTex(mB, nB, x0, st) + ' = ' + T(g(x0), st));
  a = f(x0).v() < g(x0).v() ? 'A' : 'B'; satz(c, 'Angebot ' + a + ' ist um ' + Y(f(x0).sub(g(x0)).abs()) + ' günstiger.');
  teil('Berechne beide Preise für $' + T(x0) + '$ ' + S.x + '. Welches Angebot ist günstiger und um wie viel?', { x: x0.v() }, { w: a });
  /* c) gleich teuer bzw. ab wann ist B günstiger */
  c = new Ctx(); satz(c, 'Gleichsetzen:'); gleichsetzen(c, mA, nA, mB, nB, st, tr, d > 0);
  if (d === 0) { satz(c, 'Gleich teuer bei $' + T(xs) + '$ ' + S.nx + '.'); teil('Bei wie vielen ' + S.nx + ' sind beide Angebote gleich teuer?', {}, { x: xs.v() }); }
  else { i = Math.ceil(xs.v()); satz(c, 'Aufrunden: ab $' + i + '$ ' + S.nx); teil('Ab wie vielen ' + S.vx + ' ist Angebot B günstiger?', {}, { x: i }); }
  /* d) Empfehlung, Budget oder neuer Preis */
  c = new Ctx();
  if (d === 0) {
    satz(c, 'Weniger als $' + T(xs) + '$ ' + S.x + ': Angebot A. ' + (nA.isZero() ? 'Es gibt keinen festen Betrag.' : 'Der feste Betrag ist kleiner.')); satz(c, 'Mehr als $' + T(xs) + '$ ' + S.x + ': Angebot B. Der Preis pro ' + S.x1 + ' ist kleiner.');
    teil('Wann lohnt sich Angebot A, wann Angebot B? Begründe.', {}, { x: xs.v() });
  } else if (d === 1) {
    z = R.pick(L); satz(c, 'Angebot A:'); a = Math.floor(nachX(c, mA, nA, z, st, tr, true).v()); satz(c, 'Angebot B:'); b = Math.floor(nachX(c, mB, nB, z, st, tr, true).v());
    satz(c, 'Abrunden: $' + a + '$ bei A, $' + b + '$ bei B. Mehr gibt es bei Angebot ' + (a > b ? 'A' : 'B') + '.'); teil('Du hast ' + Y(z) + '. Für wie viele ganze ' + S.x + ' reicht das bei A, für wie viele bei B?', { y: z }, { a: a, b: b });
  } else {
    z = R.pick(L); m2 = g(z).sub(nA).div(z); c.row('g(' + z + ')', substTex(mB, nB, z, st) + ' = ' + T(g(z), st)); satz(c, 'So viel soll auch A kosten:'); c.row(T(g(z), st), z + 'm' + addTex(nA, st), opSub(nA, st)); c.row(T(g(z).sub(nA), st), z + 'm', divOp(z)); c.row('m', T(m2, st));
    satz(c, 'Neuer Preis bei A: ' + Y(m2) + ' pro ' + S.x1); teil('A ändert nur den Preis pro ' + S.x1 + '. Beide Angebote sollen bei $' + z + '$ ' + S.nx + ' gleich teuer sein. Wie hoch ist der neue Preis?', { x: z }, { m: m2.v() });
  }
  out.forEach(function (t) { t.kontext = kontext; });
  return out;
}

/* Eine Teilaufgabe von L13–L24; ohne v und k zufällig */
function makeNeu(R, id, d, tr, v, k) {
  var o = v === undefined ? R.pick(blattVars(id)) : varOf(id, v); if (k === undefined) k = R.int(0, id === 'L17' || o.v === 'angebot' ? 3 : 1);
  return fertig(o.v === 'angebot' ? angebot(R, d, tr)[k] : id === 'L17' ? sachaufgabe(R, d, tr, undefined, o.nurScan)[k] : NEU[id + o.v](R, d, tr, k), id, o, d, k);
}
function fertig(t, id, o, d, k) { t.q = TT.gegeben(t.q); t.typ = id; t.d = d; t.v = o.v; t.k = k; t.kind = t.kind || o.kind || 'calc'; t.txt = typeof o.txt === 'string' ? o.txt : o.txt[d]; return t; }

/* Gemischt: abwechselnd aus L13–L16 (rechnen, zeichnen) und L18–L21 (Graphen verstehen) */
function mischen(R) { var A = R.shuffle(['L13', 'L14', 'L15', 'L16']), B = R.shuffle(['L18', 'L19', 'L20', 'L21']), v = R.f() < 0.5, L = []; A.forEach(function (a, i) { L.push(v ? a : B[i], v ? B[i] : a); }); return L; }
/* Aufgaben eines Blatts mit Schwerpunkt „Verstehen und Anwenden“ (pairs = halbe Anzahl der Teilaufgaben, eine Sachaufgabe zählt doppelt).
   Gemischt: 4 Teilaufgaben ohne, sonst mit einer Sachaufgabe. Nur Sachaufgaben mit 6 Teilaufgaben: dazu eine Aufgabe „Funktionswert und Stelle“. */
function neuGroups(R, s, pairs) {
  var id = s.ty ? TYPES[s.ty - 1].id : null, plan = [], out = [], seen = {}, ang = id === 'L23', sach = id === 'L17' || ang ? Math.floor(pairs / 2) : id || pairs < 3 ? 0 : 1, rest = pairs - 2 * sach;
  if (id && id !== 'L17' && !ang) { while (plan.length < rest) plan = plan.concat(R.shuffle(blattVars(id)).map(function (o) { return [id, o]; })); plan = plan.slice(0, rest); }
  else (ang ? ['L23'] : id ? ['L13'] : mischen(R)).slice(0, rest).forEach(function (t) { plan.push([t, id ? VARS[t][0] : R.pick(blattVars(t))]); });
  /* Reihenfolge wie in VARS; in Experte das hohe Bild zum Ablesen (L14) zuletzt, sonst stünde Aufgabe 1 allein auf der ersten Seite */
  var platz = function (p) { return 10 * TIDX[p[0]] + (s.d === 2 && p[1].v === 'graph' ? 9 : VARS[p[0]].indexOf(p[1])); };
  plan.sort(function (a, b) { return platz(a) - platz(b); });
  plan.forEach(function (p) {
    var g = { typ: p[0], v: p[1].v, txt: '', items: [] };
    for (var k = 0; k < 2; k++) { var t, key, i = 0; do { t = makeNeu(R, p[0], s.d, s.tr, p[1].v, k); key = p[1].v + (t.tab && t.ans.n !== undefined ? t.tab.xs + '|' + t.tab.ys : p[1].v === 'graph' ? t.ans.m : t.q + JSON.stringify(t.giv)); } while (seen[key] && i++ < 30); seen[key] = 1; g.items.push(t); }
    if (/^(linear|nullst|ws|lage|loesen|steigung|gleichung)$/.test(g.v) && R.f() < 0.5) g.items.reverse();      // sonst wäre die Antwort an a) und b) zu erkennen
    g.txt = g.items[0].txt; out.push(g);
  });
  if (ang) R.shuffle(ANG.map(function (_, j) { return j; })).slice(0, sach).forEach(function (j) {
    var L = angebot(R, s.d, s.tr, j); out.push({ typ: 'L23', v: 'angebot', txt: L[0].kontext, items: L.map(function (t, k) { return fertig(t, 'L23', VARS.L23[1], s.d, k); }) });
  });
  else R.shuffle(SACH.map(function (_, j) { return j; })).slice(0, sach).forEach(function (j) {
    var L = sachaufgabe(R, s.d, s.tr, j); out.push({ typ: 'L17', v: 'sach', txt: L[0].kontext, items: L.map(function (t, k) { return fertig(t, 'L17', VARS.L17[0], s.d, k); }) });
  });
  return out;
}

/* ---------- Grundlagen-Training (erst für quadratische, dann für lineare Funktionen) ---------- */
function D(t) { return t.replace(/\\frac/g, '\\dfrac'); }   // große Brüche
function bruchItem(R, d) {
  if (d === 0) { var a = R.nz(-6, 6), b = R.int(2, 9), k = R.int(2, 4); if (gcd(a, b) !== 1) return null; return { q: '\\dfrac{' + a * k + '}{' + b * k + '}', s: ['= ' + D(T(F(a, b)))] }; }
  var x1 = R.int(-6, 6), x2 = R.int(-6, 6), y1 = R.int(-9, 9), y2 = R.int(-9, 9);
  if (x1 === x2 || y1 === y2) return null;
  var st = 'f';
  if (d === 2) { x1 = F(x1, 2); x2 = F(x2, 2); y1 = F(y1); y2 = F(y2); st = 'd'; } else { x1 = F(x1); x2 = F(x2); y1 = F(y1); y2 = F(y2); }
  var dy = y2.sub(y1), dx = x2.sub(x1), s = ['= \\dfrac{' + T(dy, st) + '}{' + T(dx, st) + '}', '= ' + D(T(dy.div(dx)))];
  if (s[0] === s[1]) s = [s[1]];
  return { q: '\\dfrac{' + T(y2, st) + ' - ' + PT(y1, st) + '}{' + T(x2, st) + ' - ' + PT(x1, st) + '}', s: s };
}
function gleichungItem(R, d) {
  var x = F(R.int(-9, 9)), a, b, c, e;
  if (d === 0) { a = F(R.int(2, 9)); b = F(R.nz(-9, 9)); c = a.mul(x).add(b); return { q: linTex(a, b) + ' = ' + T(c), s: [mxTex(a) + ' = ' + T(c.sub(b)), 'x = ' + T(x)] }; }
  if (d === 1) { a = F(R.nz(-6, 6)); do { c = F(R.nz(-6, 6)); } while (c.eq(a)); b = F(R.nz(-9, 9)); e = a.sub(c).mul(x).add(b);
    return { q: linTex(a, b) + ' = ' + linTex(c, e), s: [linTex(a.sub(c), b) + ' = ' + T(e), mxTex(a.sub(c)) + ' = ' + T(e.sub(b)), 'x = ' + T(x)].filter(function (l, i, arr) { return i === 0 || l !== arr[i - 1]; }) }; }
  a = fracSlope(R, [2, 3, 4], 2); b = F(R.nz(-9, 9)); x = F(a.d * R.nz(-3, 3)); c = a.mul(x).add(b);
  return { q: linTex(a, b) + ' = ' + T(c), s: [mxTex(a) + ' = ' + T(c.sub(b)), 'x = ' + T(x)] };
}
function einsetzenItem(R, d) {
  var m = d === 0 ? F(R.nz(-5, 5)) : d === 1 ? fracSlope(R, [2, 3, 4], 2) : F(R.pick([-15, -5, 5, 15, 25]), 10), n = F(R.int(-9, 9)), st = d === 2 ? 'd' : 'f';
  var x0 = d === 1 ? F(m.d * R.nz(-3, 3)) : F(R.nz(-6, 6)), y = m.mul(x0).add(n);
  return { q: 'f(x) = ' + linTex(m, n, st) + ';\\; f(' + T(x0) + ')', s: ['= ' + substTex(m, n, x0, st), '= ' + T(y, st)] };
}
/* Funktionswert einer quadratischen Funktion, negative Zahlen in Klammern */
function quadwertItem(R, d) {
  var a = d === 0 ? F(R.pick([1, 1, 2, -1])) : d === 1 ? F(R.pick([2, -2, 3, -1, -3])) : R.pick([F(1, 2), F(-1, 2), F(3, 2), F(1, 4)]), b = F(d === 0 && R.f() < 0.4 ? 0 : R.nz(-5, 5)), c = F(R.nz(-9, 9)), x = F(a.d > 1 ? 2 * R.nz(-3, 3) : R.nz(-5, 5));
  return { q: 'f(x) = ' + nfTex(a, b, c, 'd') + ';\\; f(' + T(x) + ')', s: ['= ' + inNf(a, b, c, x, 'd'), '= ' + T(a.mul(sq(x)).add(b.mul(x)).add(c), 'd')] };
}
/* Wurzel in der pq-Formel ausrechnen */
function wurzelItem(R, d) {
  var h, r, q; do { h = d === 2 ? F(R.pick([-9, -7, -5, -3, 3, 5, 7, 9]), 2) : F(R.nz(-7, 7)); r = d === 2 ? F(R.pick([1, 3, 5, 7, 9]), 2) : F(R.int(1, 8)); q = sq(h).sub(sq(r)); } while (q.isZero() || (d === 0 && q.sgn() < 0));
  return { q: '\\sqrt{\\left(\\frac{' + T(h.mul(2)) + '}{2}\\right)^2 - ' + PT(q) + '}', s: ['= \\sqrt{' + T(sq(h), 'd') + addTex(q.neg()) + '}', '= \\sqrt{' + T(sq(r), 'd') + '} = ' + T(r, 'd')] };
}
var GRUND = {
  binom: {},                                   // kommt aus shared/terme.js (T6, Experte T7)
  quadwert: { title: 'Berechne den Funktionswert.', f: quadwertItem, wide: true },
  wurzel: { title: 'Berechne die Wurzel (wie in der pq-Formel).', f: wurzelItem },
  bruch: { title: 'Berechne und kürze.', f: bruchItem },
  gleichung: { title: 'Löse die Gleichung.', f: gleichungItem, wide: true, min: 35 },   // breit, damit die Gleichung in eine Zeile passt und Platz zum Rechnen bleibt
  einsetzen: { title: 'Berechne den Funktionswert.', f: einsetzenItem, wide: true }   // Aufgabe ist breit: zwei nebeneinander
};
var TT = typeof MTT !== 'undefined' ? MTT : require('../../shared/terme.js');
function makeGrund(R, type, d) {
  if (type === 'binom') { var g = TT.grund(R, d === 2 ? 'T7' : 'T6', d, { v: 'x', noGap: true }); g.min = 20; return g; }   // gemeinsamer Baustein Terme
  var items = [], seen = {};
  for (var i = 0; items.length < 4 && i < 80; i++) { var it = GRUND[type].f(R, d); if (it && !seen[it.q]) { seen[it.q] = 1; items.push(it); } }
  return { type: type, title: d === 2 && GRUND[type].title2 || GRUND[type].title, wide: !!GRUND[type].wide, min: GRUND[type].min || 20, items: items };
}

/* ---------- Welche Typen bei welcher Einstellung ---------- */
// art: 0 gemischt · 1 linear · 2 quadratisch    sp: 0 alles · 1 Zeichnen und Ablesen · 2 Rechnen
var BY_D = [
  ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'],
  ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9p', 'L10'],
  ['L2', 'L3', 'L4', 'L5', 'L6', 'L8', 'L9n', 'L10', 'L11']
], BY_Q = [
  ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q7'],
  ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9'],
  ['Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9']
];
/* Klasse 8 (Seite „Lineare Funktionen“): ohne Normale und Steigungswinkel, in Experte dafür Parallele */
var OHNE8 = { L9n: 1, L11: 1 }, BY_8 = [BY_D[0], BY_D[1], ['L2', 'L3', 'L4', 'L5', 'L6', 'L8', 'L9p', 'L10']];
var DRAW = { L1: 1, L2: 1, L3: 1, Q1: 1, Q2: 1, Q3: 1, Q4: 1 };
function available(art, sp, d, tr, k8) {
  return (k8 ? BY_8 : art === 2 ? BY_Q : BY_D)[d].filter(function (id) { return (sp === 0 || (sp === 1) === !!DRAW[id]) && (id !== 'L11' || tr); });
}

/* Gibt es den Aufgabentyp in dieser Stufe? Anwendungen nur in Experte, L13 bis L24 immer */
function gibt(id, d) { return TIDX[id] >= ALT || (id === 'L12' || id === 'Q10' ? d === 2 : BY_D[d].concat(BY_Q[d]).indexOf(id) >= 0); }

/* ---------- Blattnummer: 6 Stellen = Einstellungen + Variante ----------
   art: 0 gemischt, 1 linear, 2 quadratisch · sp: Schwerpunkt · d · tr · c: Index in CNT
   ty: 0 = nach Einstellungen, 1 … 24 = nur ein Aufgabentyp (Hilfe: „Ganzes Arbeitsblatt“)
   cfg = ty ? 216 + ((ty-1)*3 + d)*2 + tr)*4 + c : (((art*3 + sp)*3 + d)*2 + tr)*4 + c   →   792 Einstellungen
   code = cfg * VAR + seed (sechsstellig)
   Ab L13 (15.12.2026) im Bereich des nie vergebenen ty = 24 (ab 969216), alle anderen Nummern bleiben unverändert:
   sp = 3 „Verstehen und Anwenden“ (immer linear) · w: 0 gemischt, 1 … 12 = nur L13 … L24 (ty = ALT + w)
   code = NEU0 + (((w*3 + d)*2 + tr)*4 + c) * NVAR + seed   →   312 Einstellungen mit je 98 Varianten */
var CNT = [4, 6, 8, 12], MAXTY = 24, NCFG = 216 + MAXTY * 24, VAR = Math.floor(1000000 / NCFG);
var NEU0 = (216 + ALT * 24) * VAR, NW = 13, NVAR = Math.floor((1000000 - NEU0) / (NW * 24));
function istNeu(s) { return s.ty ? s.ty > ALT : s.sp === 3; }
function varCount(s) { return istNeu(s) ? NVAR : VAR; }        // so viele Varianten (seed) gibt es zu diesen Einstellungen
function cfgOf(s) {
  var tr = s.tr ? 1 : 0;
  return s.ty ? 216 + (((s.ty - 1) * 3 + s.d) * 2 + tr) * 4 + s.c : (((s.art * 3 + s.sp) * 3 + s.d) * 2 + tr) * 4 + s.c;
}
function encode(s) {
  if (istNeu(s)) return String(NEU0 + ((((s.ty ? s.ty - ALT : 0) * 3 + s.d) * 2 + (s.tr ? 1 : 0)) * 4 + s.c) * NVAR + s.seed % NVAR);
  return String(cfgOf(s) * VAR + s.seed).padStart(6, '0');
}
function artOf(ty) { return TYPES[ty - 1].id.charAt(0) === 'Q' ? 2 : 1; }
function decode(code) {
  var n = parseInt(String(code).replace(/\D/g, ''), 10); if (isNaN(n) || n < 0 || n > 999999) return null;
  if (n >= NEU0) {
    var e = Math.floor((n - NEU0) / NVAR), w = Math.floor(e / 24); if (w > TYPES.length - ALT) return null;
    return { art: 1, sp: 3, d: Math.floor(e / 8) % 3, tr: Math.floor(e / 4) % 2 === 1, c: e % 4, ty: w ? ALT + w : 0, seed: (n - NEU0) % NVAR };
  }
  var cfg = Math.floor(n / VAR), seed = n % VAR; if (cfg >= NCFG) return null;
  var s = { art: 1, sp: 0, d: 0, tr: false, c: 0, ty: 0, seed: seed };
  if (cfg >= 216) { var r = cfg - 216; s.c = r % 4; r = Math.floor(r / 4); s.tr = r % 2 === 1; r = Math.floor(r / 2); s.d = r % 3; s.ty = Math.floor(r / 3) + 1; if (s.ty > TYPES.length) return null; s.art = artOf(s.ty); }
  else { s.c = cfg % 4; cfg = Math.floor(cfg / 4); s.tr = cfg % 2 === 1; cfg = Math.floor(cfg / 2); s.d = cfg % 3; cfg = Math.floor(cfg / 3); s.sp = cfg % 3; s.art = Math.floor(cfg / 3); }
  return s;
}

/* ---------- Ein ganzes Blatt ---------- */
function makeTask(R, id, d, tr, k) { var t = GEN[id](R, d, tr, k); t.typ = id; t.d = d; return t; }
function makeSheet(s, k8) {
  var code = encode(s), R = makeRng(s.seed * 7919 + parseInt(code, 10)), n = CNT[s.c], pairs = n / 2, i;
  var sheet = { code: code, s: s, groups: [], grund: [] };
  var list = [];
  if (istNeu(s)) sheet.groups = neuGroups(R, s, pairs);
  else if (s.ty) { for (i = 0; i < pairs; i++) list.push(TYPES[s.ty - 1].id); }
  else {
    var fill = function (art, m) { var av = available(art, s.sp, s.d, s.tr, k8), pool = []; while (pool.length < m + (art === 2 ? 2 : 0)) pool = pool.concat(R.shuffle(av)); var L = pool.slice(0, m);
      if (art === 2 && m < 4 && L.indexOf('Q1') >= 0 && L.indexOf('Q2') >= 0) L[Math.max(L.indexOf('Q1'), L.indexOf('Q2'))] = pool.slice(m).filter(function (q) { return L.indexOf(q) < 0; })[0] || 'Q3';   // nicht zwei kurze Aufgaben auf einem kleinen Blatt
      list = list.concat(L); };
    var withApp = s.d === 2 && s.sp !== 1 && pairs >= 3 && R.f() < 0.5;      // Anwendung selten: nur Experte, nicht auf jedem Blatt
    if (withApp) { pairs--; list.push(s.art === 1 || (s.art === 0 && R.f() < 0.5) ? 'L12' : 'Q10'); }
    if (s.art) fill(s.art, pairs);
    else { var m = Math.floor(pairs / 2) + (pairs % 2 ? R.int(0, 1) : 0); fill(1, m); fill(2, pairs - m); }        // gemischt: halb linear, halb quadratisch
  }
  var ord = function (id) { return id === 'Q3' ? TIDX.Q2 - 0.5 : TIDX[id]; };              // Q1, Q3, Q2, Q4: kurze und große Aufgaben im Wechsel
  list.sort(function (a, b) { return ord(a) - ord(b); });
  /* quadratisch: Nach einer kurzen Aufgabe passt die große Ableseaufgabe Q4 nicht mehr auf die erste Seite, dann kommt sie zuerst */
  if (list.length && /^Q[12]$/.test(list[0]) && list.filter(function (q) { return q !== list[0]; })[0] === 'Q4') list = list.filter(function (q) { return q === 'Q4'; }).concat(list.filter(function (q) { return q !== 'Q4'; }));
  var seen = {};
  list.forEach(function (id) {
    var g = sheet.groups.length && sheet.groups[sheet.groups.length - 1].typ === id ? sheet.groups[sheet.groups.length - 1] : null;
    if (!g) { g = { typ: id, txt: TYPES[TIDX[id]].txt, items: [] }; sheet.groups.push(g); }
    for (var k = 0; k < 2; k++) {
      var t, key, tries = 0;
      do { t = makeTask(R, id, s.d, s.tr || id === 'L11', k); key = t.q + JSON.stringify(t.giv); tries++; } while (seen[key] && tries < 30);
      seen[key] = 1; g.items.push(t);
    }
  });
  var gn = { 4: 1, 6: 2, 8: 2, 12: 3 }[n], art = s.ty ? artOf(s.ty) : s.art, types = R.shuffle(art === 2 ? ['binom', 'quadwert', 'wurzel'] : ['bruch', 'gleichung', 'einsetzen']);
  if (art === 0) { var tq = R.shuffle(['binom', 'wurzel', 'quadwert']); types = [tq[0], types[0], tq[1]]; }
  for (i = 0; i < gn; i++) sheet.grund.push(makeGrund(R, types[i], s.d));
  sheet.mehr = [0, 1, 2].map(function (j) { return makeGrund(R, types[(gn + j) % 3], s.d); });      // Reserve: nur gedruckt, wenn sonst eine Seite halb leer bliebe
  return sheet;
}

/* Ein einzelnes Beispiel desselben Typs (Hilfe); v, k: Variante und Teilaufgabe ab L13 */
function oneTask(id, d, tr, seed, v, k) { if (TIDX[id] >= ALT) return makeNeu(makeRng(seed), id, d, tr, v, k); return makeTask(makeRng(seed), id, d, tr || id === 'L11'); }

/* Ableger für Klasse 8: dieselben Aufgaben und dieselbe Kodierung der 6 Stellen, aber nur lineare Funktionen.
   Nummern mit anderen Einstellungen (gemischt, quadratisch, L9n, L11) gibt es dort nicht. Wird von themen/lineare-funktionen/gen.js benutzt. */
function klasse8() {
  return Object.assign({}, API, { nurLinear: true,
    makeSheet: function (s) { return makeSheet(s, true); },
    available: function (art, sp, d, tr) { return available(1, sp, d, tr, true); },
    decode: function (code) { var s = decode(code); return s && s.art === 1 && !(s.ty && OHNE8[TYPES[s.ty - 1].id]) ? s : null; } });
}

var API = { klasse8: klasse8, makeSheet: makeSheet, encode: encode, decode: decode, oneTask: oneTask, available: available, gibt: gibt,
  TYPES: TYPES, TIDX: TIDX, CNT: CNT, VAR: VAR, NCFG: NCFG, ALT: ALT, NVAR: NVAR, varCount: varCount, VARS: VARS, SACH: SACH, sachaufgabe: sachaufgabe, ANG: ANG, angebot: angebot, F: F, makeRng: makeRng };
return API;
})();
if (typeof module !== 'undefined') module.exports = MT;
