/* mathe-tonak · Lineare und quadratische Funktionen · Aufgabengeneratoren mit Lösungswegen
   Lineare Funktionen L1–L12 und quadratische Funktionen Q1–Q10 (Steckbrief, Festlegungen vom 11.12.2026).
   Läuft im Browser und in Node. Aufgaben werden rückwärts konstruiert: erst Steigung, Achsenabschnitt,
   Punkte wählen, dann die Aufgabe bauen. Notation: y = f(x) = mx + n, Punkte P(2|5), Dezimalkomma. */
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
function fnTex(name, m, n, st, nFirst) { return 'y = ' + name + '(x) = ' + linTex(m, n, st, nFirst); }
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
   nicht auf der x-Achse und ihren Zahlen */
function labelAt(fn, xr, yr) {
  var up = fn(1) > fn(0), o = up ? -0.12 : 0.12, anchor = up ? 'end' : 'start';
  for (var k = 0; k < 2; k++) for (var x = xr[1] - 0.25; x > xr[0] + 0.5; x -= 0.25) {
    var y = fn(x), b = y + 0.12;
    if (y > yr[0] + 0.3 && y < yr[1] - 0.3 && (k || (Math.abs(b) > 0.7 && Math.abs(x) > 0.6))) return { at: [x + o, b], anchor: anchor };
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
    c.line(['t', 'Die Straße beginnt im Ursprung: '], ['m', 'y = f(x) = m \\cdot x']);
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
   Scheitelpunktform y = f(x) = a(x − d)² + e mit S(d|e), Normalform ax² + bx + c, Nullstellenform a(x − x₁)(x − x₂).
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
function fq(tex, name) { return 'y = ' + (name || 'f') + '(x) = ' + tex; }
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
  v = v || 'x'; var S = 'd', m = p.div(2).neg(), A = sq(p.div(2)), D = A.sub(q), V = v + '_{1,2}', M = T(m, S);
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
    q = 'Scheitelpunkt $' + pt('S', dd, e) + '$, Punkt $' + pt('P', x0, y0) + '$';
    insertSP(c, dd, e, x0, y0, st);
    c.line(['m', fq(spTex(a, dd, e, st))]);
    return { q: q, sol: c.rows, giv: { v: 0, S: [dd.v(), e.v()], P: [x0.v(), y0.v()] }, ans: { a: a.v(), d: dd.v(), e: e.v() } };
  }
  var x, K; do { x = roots(R, 5); x0 = F(R.int(-5, 5)); K = x0.sub(x[0]).mul(x0.sub(x[1])); y0 = a.mul(K); } while (K.isZero() || !y0.isInt() || Math.abs(y0.v()) > 40);
  q = 'Nullstellen $x_1 = ' + T(x[0]) + '$ und $x_2 = ' + T(x[1]) + '$, Punkt $' + pt('P', x0, y0) + '$';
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
    q = 'Ein Brückenbogen ist am Boden $' + 2 * z[0] + '\\text{ m}$ breit und in der Mitte $' + z[1] + '\\text{ m}$ hoch, der Scheitelpunkt ist $' + pt('S', F(0), h) + '$. Stelle die Funktionsgleichung auf. Wie hoch ist der Bogen $' + z[2] + '\\text{ m}$ neben der Mitte?';
    c.line(['t', 'Der Bogen endet im Punkt '], ['m', pt('P', s, F(0))]);
    var A = insertSP(c, F(0), h, s, F(0), 'd'), y = A.mul(sq(x0)).add(h);
    c.line(['m', fq(spTex(A, 0, h, 'd'))]);
    c.row('f(' + T(x0) + ')', inSp(A, 0, h, x0, 'd') + ' = ' + T(y, 'd'));
    c.line(['t', 'Höhe: '], ['m', T(y, 'd') + '\\text{ m}']);
    giv = { v: 2, s: z[0], h: z[1], x: z[2] }; ans = { a: A.v(), y: y.v() };
  } else {
    var U = R.pick([20, 24, 28, 32, 36, 40, 48, 60]);
    q = 'Mit $' + U + '\\text{ m}$ Zaun wird ein rechteckiges Beet an einer Hauswand eingezäunt, an der Wand ist kein Zaun nötig. $x$ ist die Länge der beiden Seiten, die von der Wand weggehen. Für welches $x$ ist die Fläche am größten? Wie groß ist sie dann?';
    c.row('A(x)', 'x \\cdot (' + U + ' - 2x)');
    r = complete(c, F(-2), F(U), F(0), '');
    c.line(['m', 'x = ' + T(r[0]) + '\\text{ m}'], ['t', ', größte Fläche: '], ['m', T(r[1]) + '\\text{ m}^2']);
    giv = { v: 3, U: U, a: -2, b: U, c: 0 }; ans = { x: r[0].v(), y: r[1].v() };
  }
  return { q: q, sol: c.rows, giv: giv, ans: ans };
};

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
var DRAW = { L1: 1, L2: 1, L3: 1, Q1: 1, Q2: 1, Q3: 1, Q4: 1 };
function available(art, sp, d, tr) {
  return (art === 2 ? BY_Q : BY_D)[d].filter(function (id) { return (sp === 0 || (sp === 1) === !!DRAW[id]) && (id !== 'L11' || tr); });
}

/* ---------- Blattnummer: 6 Stellen = Einstellungen + Variante ----------
   art: 0 gemischt, 1 linear, 2 quadratisch · sp: Schwerpunkt · d · tr · c: Index in CNT
   ty: 0 = nach Einstellungen, 1 … 24 = nur ein Aufgabentyp (Hilfe: „Ganzes Arbeitsblatt“)
   cfg = ty ? 216 + ((ty-1)*3 + d)*2 + tr)*4 + c : (((art*3 + sp)*3 + d)*2 + tr)*4 + c   →   792 Einstellungen
   code = cfg * VAR + seed (sechsstellig) */
var CNT = [4, 6, 8, 12], MAXTY = 24, NCFG = 216 + MAXTY * 24, VAR = Math.floor(1000000 / NCFG);
function cfgOf(s) {
  var tr = s.tr ? 1 : 0;
  return s.ty ? 216 + (((s.ty - 1) * 3 + s.d) * 2 + tr) * 4 + s.c : (((s.art * 3 + s.sp) * 3 + s.d) * 2 + tr) * 4 + s.c;
}
function encode(s) { return String(cfgOf(s) * VAR + s.seed).padStart(6, '0'); }
function artOf(ty) { return TYPES[ty - 1].id.charAt(0) === 'Q' ? 2 : 1; }
function decode(code) {
  var n = parseInt(String(code).replace(/\D/g, ''), 10); if (isNaN(n) || n < 0 || n > 999999) return null;
  var cfg = Math.floor(n / VAR), seed = n % VAR; if (cfg >= NCFG) return null;
  var s = { art: 1, sp: 0, d: 0, tr: false, c: 0, ty: 0, seed: seed };
  if (cfg >= 216) { var r = cfg - 216; s.c = r % 4; r = Math.floor(r / 4); s.tr = r % 2 === 1; r = Math.floor(r / 2); s.d = r % 3; s.ty = Math.floor(r / 3) + 1; if (s.ty > TYPES.length) return null; s.art = artOf(s.ty); }
  else { s.c = cfg % 4; cfg = Math.floor(cfg / 4); s.tr = cfg % 2 === 1; cfg = Math.floor(cfg / 2); s.d = cfg % 3; cfg = Math.floor(cfg / 3); s.sp = cfg % 3; s.art = Math.floor(cfg / 3); }
  return s;
}

/* ---------- Ein ganzes Blatt ---------- */
function makeTask(R, id, d, tr, k) { var t = GEN[id](R, d, tr, k); t.typ = id; t.d = d; return t; }
function makeSheet(s) {
  var code = encode(s), R = makeRng(s.seed * 7919 + parseInt(code, 10)), n = CNT[s.c], pairs = n / 2, i;
  var sheet = { code: code, s: s, groups: [], grund: [] };
  var list = [];
  if (s.ty) { for (i = 0; i < pairs; i++) list.push(TYPES[s.ty - 1].id); }
  else {
    var fill = function (art, m) { var av = available(art, s.sp, s.d, s.tr), pool = []; while (pool.length < m + (art === 2 ? 2 : 0)) pool = pool.concat(R.shuffle(av)); var L = pool.slice(0, m);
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
  if (/^Q[12]$/.test(list[0]) && list.filter(function (q) { return q !== list[0]; })[0] === 'Q4') list = list.filter(function (q) { return q === 'Q4'; }).concat(list.filter(function (q) { return q !== 'Q4'; }));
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

/* Ein einzelnes Beispiel desselben Typs (Hilfe) */
function oneTask(id, d, tr, seed) { return makeTask(makeRng(seed), id, d, tr || id === 'L11'); }

return { makeSheet: makeSheet, encode: encode, decode: decode, oneTask: oneTask, available: available,
  TYPES: TYPES, TIDX: TIDX, CNT: CNT, VAR: VAR, NCFG: NCFG, F: F, makeRng: makeRng };
})();
if (typeof module !== 'undefined') module.exports = MT;
