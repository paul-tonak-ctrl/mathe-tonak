/* mathe-tonak · Trigonometrische Funktionen · Aufgabengeneratoren mit Lösungswegen
   Typen S1–S5: Ablesen, Zeichnen, sin(x) = c, a·sin(x) + d = c, Modellieren.
   Läuft im Browser und in Node. Aufgaben werden rückwärts konstruiert. Notation: f(x) = a·sin(b·(x + c)) + d mit b > 0,
   Startpunkt x₀ = −c (dort geht der Graph durch die Mittellinie), π im Zähler, Dezimalkomma.
   Der Taschenrechner (RAD) ist immer erlaubt, deshalb gibt es keine Einstellung dafür.
   Vielfache von π werden als Bruch F gespeichert: F(5, 6) steht für 5π/6. */
var MT = (function () {
'use strict';
var PI = Math.PI;

/* ---------- Zufall (reproduzierbar über die Blattnummer, wie bei den anderen Themen) ---------- */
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
  var g = gcd(n, d); this.n = n / g || 0; this.d = d / g;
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
function r2(x) { return Math.round(x * 100) / 100; }
function decStr(x, places) {
  var s = places === undefined ? String(Math.round(x * 1e6) / 1e6) : x.toFixed(places);
  if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
  return s.replace('.', '{,}');
}
function dec2(x) { return decStr(r2(x), 2); }
/* st 'f': Bruch · sonst Dezimalzahl, wenn sie abbricht */
function T(f, st) {
  f = F.of(f);
  if (f.isInt()) return String(f.n);
  if (st !== 'f' && terminating(f)) return decStr(f.v());
  return (f.n < 0 ? '-' : '') + '\\frac{' + Math.abs(f.n) + '}{' + f.d + '}';
}
function par(t) { return t.charAt(0) !== '-' ? t : t.indexOf('frac') >= 0 ? '\\left(' + t + '\\right)' : '(' + t + ')'; }
/* Vielfaches von π, π immer im Zähler */
function piT(f) {
  f = F.of(f); if (f.isZero()) return '0';
  var top = (Math.abs(f.n) === 1 ? '' : Math.abs(f.n)) + '\\pi';
  return (f.n < 0 ? '-' : '') + (f.d === 1 ? top : '\\frac{' + top + '}{' + f.d + '}');
}
function brk(inner) { return inner.indexOf('frac') >= 0 ? '\\left(' + inner + '\\right)' : '(' + inner + ')'; }
function plus(f, tex) { f = F.of(f); return f.isZero() ? '' : (f.sgn() > 0 ? ' + ' : ' - ') + (tex || T)(f.abs()); }
function opSub(v, st) { v = F.of(v); return v.sgn() > 0 ? '-' + T(v, st) : '+' + T(v.neg(), st); }
function divOp(a) {
  a = F.of(a);
  if (a.isInt()) return a.n < 0 ? '{:}\\,(' + a.n + ')' : '{:}\\,' + a.n;
  var k = F(1).div(a); return '\\cdot ' + par(T(k, 'f'));
}

/* a · sin(b(x + c)) + d; c in Vielfachen von π. out: b ausmultipliziert, z. B. sin(2x + π/2) */
function sinTex(a, b, c, d, out) {
  a = F.of(a); b = F.of(b); c = F.of(c); d = F.of(d);
  var bx = b.eq(1) ? 'x' : T(b) + 'x', s;
  if (c.isZero()) s = '(' + bx + ')';
  else if (b.eq(1) || out) s = brk(bx + plus(c.mul(b), piT));
  else s = brk(T(b) + brk('x' + plus(c, piT)));
  return (a.eq(1) ? '' : a.eq(-1) ? '-' : T(a) + ' \\cdot ') + '\\sin' + s + plus(d);
}
function sinFn(a, b, c, d) { a = F.of(a).v(); b = F.of(b).v(); c = F.of(c).v() * PI; d = F.of(d).v(); return function (x) { return a * Math.sin(b * (x + c)) + d; }; }

/* ---------- Lösungsweg: Zeilen wie bei den anderen Themen ---------- */
// {t:'row', l, r, op, rel} untereinander am = ausgerichtet · {t:'line', parts:[['m', tex] | ['t', text]]}
function Ctx() { this.rows = []; }
Ctx.prototype.row = function (l, r, op, rl) { this.rows.push({ t: 'row', l: l, r: r, op: op || '', rel: rl || '=' }); };
Ctx.prototype.line = function () { this.rows.push({ t: 'line', parts: Array.prototype.slice.call(arguments) }); };

/* ---------- Aufgabentypen ---------- */
// kind: read = Koordinatensystem mit Graph · draw = leeres Koordinatensystem · calc = Rechenfeld · model = Sachaufgabe mit Teilaufgaben
var TYPES = [
  { id: 'S1', name: 'Funktionsgleichung ablesen', kind: 'read' },
  { id: 'S2', name: 'Graph zeichnen', kind: 'draw' },
  { id: 'S3', name: 'Gleichung sin(x) = c', kind: 'calc' },
  { id: 'S4', name: 'Gleichung a·sin(x) + d = c', kind: 'calc' },
  { id: 'S5', name: 'Modellieren', kind: 'model' }
];
var TIDX = {}; TYPES.forEach(function (t, i) { TIDX[t.id] = i; });
function taskText(id, d) {
  if (id === 'S1') return 'Bestimme die Funktionsgleichung.' + (d ? ' Wähle den Startpunkt $x_0$ möglichst nah an $0$.' : '');
  if (id === 'S2') return 'Zeichne den Graphen für $0 \\le x \\le 2\\pi$.';
  if (id === 'S5') return 'Modelliere mit einer Sinusfunktion.';
  return (d === 0 ? 'Löse die Gleichung für $0 \\le x \\le 2\\pi$.' : 'Löse die Gleichung. Gib alle Lösungen an' + (d === 2 ? ' oder, wenn ein Bereich dabeisteht, alle Lösungen in diesem Bereich.' : '.')) +
    ' Runde auf zwei Nachkommastellen, wenn kein Vielfaches von $\\pi$ herauskommt.';
}
var GEN = {}, INK = '#111', HILF = '#8497c9';

/* Auswahl der Zahlen: Nicht jede Kombination wird gezogen, geprüft wird das mit einem Skript in material/ (nicht im Git). */
function mod(x, m) { return ((x % m) + m) % m; }
function okF(a, b, k, d) {                                                  // k: Startpunkt in Vielfachen von π/4; gleichwertige Formen werden gleich behandelt
  var P = b === 1 ? 8 : 4; if (a < 0) { a = -a; k += P / 2; }
  return [-2, -1, 1, 2].every(function (m) { return mod(m - k, P) !== 0 || [0, 1, 5].indexOf(mod(2 * a + 2 * b + 4 * m + 5 * d, 6)) < 0; });
}
function ok4(a, c) { var h = mod(a + 2 * c, 7); return h !== 0 && h !== 3 && h !== 6; }

/* ---------- S1, S2: Zahlen und Koordinatensystem ---------- */
function pickD(R, a) { var m = Math.min(2, Math.floor(4 - Math.abs(F.of(a).v()))); return R.int(-m, m); }
/* Parameter je Stufe (Paul, 14.12.2026): Basis genau zwei von a, b, d (kein c) · Standard zwei oder drei, c und d nie zusammen · Experte alle */
function nPar(a, b, c, dd) { return (F.of(a).eq(1) ? 0 : 1) + (F.of(b).eq(1) ? 0 : 1) + (F.of(c).isZero() ? 0 : 1) + (F.of(dd).isZero() ? 0 : 1); }
function basis(R) {
  var p = R.pick(['ab', 'ad', 'bd']), a = F(p.indexOf('a') >= 0 ? R.int(2, 3) : 1), b = F(p.indexOf('b') >= 0 ? 2 : 1), dd = 0;
  if (p.indexOf('d') >= 0) do { dd = pickD(R, a); } while (!dd);
  return { a: a, b: b, dd: dd };
}
function half(b) { return F(1).div(b); }                                   // halbe Periode in Vielfachen von π
function xAxis(b, from, to) {                                              // markante Punkte immer auf Karolinien
  b = F.of(b);
  if (b.eq(F(1, 2))) return { min: 0, max: 4 * PI, pi: 2, box: 2 };
  if (b.eq(1) || b.eq(2)) return { min: from * PI, max: to * PI, pi: 4, box: 2, every: 2 };
  return { min: from * PI, max: to * PI, pi: 6, box: 1, every: 3 };
}

GEN.S1 = function (R, d) {
  var a, b, x0 = F(0), dd, k, full = false, z;
  if (d === 0) { z = basis(R); a = z.a; b = z.b; dd = z.dd; }
  else if (d === 1 && R.f() < 0.3) { do { a = F(-R.int(1, 3)); b = F(R.int(1, 2)); dd = pickD(R, a); } while (!okF(a.n, b.n, 0, dd) || nPar(a, b, 0, dd) < 2); }
  else if (d === 1) {
    do { a = F(R.int(1, 3)); b = F(R.int(1, 2)); k = b.eq(1) ? R.pick([-2, -1, 1, 2]) : R.pick([-1, 1]); dd = 0; } while (!okF(a.n, b.n, k, dd) || (a.eq(1) && b.eq(1)));
    x0 = F(k, 4); full = true;
  } else {
    a = R.pick([F(1), F(3, 2), F(3, 2), F(2), F(3)]); b = R.pick([F(3), F(3), F(3, 2), F(3, 2), F(1, 2)]); dd = pickD(R, a);
    if (!b.eq(F(1, 2))) { x0 = F(R.sign(), b.eq(3) ? 6 : 3); full = true; }
  }
  dd = F(dd);
  var c = x0.neg(), p = F(2).div(b), amp = a.abs(), mx = dd.add(amp), mn = dd.sub(amp), fn = sinFn(a, b, c, dd);
  var base = { x: xAxis(b, -1, 2), y: { min: Math.min(-1, Math.floor(mn.v())), max: Math.max(1, Math.ceil(mx.v())), box: 2 } };
  var ka = Object.assign({}, base, { graphs: [{ f: fn }] });
  var kl = Object.assign({}, base, { lsg: true, graphs: [{ f: fn, col: INK }], lines: [{ y: dd.v(), dash: true }], points: [{ x: x0.v() * PI, y: dd.v(), label: 'Start', pos: a.sgn() > 0 ? 'ru' : 'ro' }] });
  var s = new Ctx();
  s.line(['m', 'd = \\dfrac{\\text{Max} + \\text{Min}}{2} = \\dfrac{' + T(mx) + ' + ' + par(T(mn)) + '}{2} = ' + T(dd) + ', \\qquad ' + (a.sgn() > 0 ? 'a' : '|a|') + ' = \\dfrac{\\text{Max} - \\text{Min}}{2} = \\dfrac{' + T(mx) + ' - ' + par(T(mn)) + '}{2} = ' + T(amp)]);
  if (a.sgn() < 0) s.line(['t', 'Bei '], ['m', 'x = 0'], ['t', ' geht der Graph nach unten, also '], ['m', 'a = ' + T(a) + '.']);
  s.line(['m', D('p = ' + piT(p) + ' \\;\\Rightarrow\\; b = \\frac{2\\pi}{' + piT(p) + '} = ' + T(b) + (full ? ', \\qquad x_0 = ' + piT(x0) + ' \\;\\Rightarrow\\; c = ' + piT(c) : ''))]);
  if (a.sgn() < 0) s.line(['t', 'Auch richtig: '], ['m', 'f(x) = ' + sinTex(amp, b, half(b), dd)]);
  var gaps = [['d', T(dd)], ['a', T(a)], ['p', piT(p)], ['b', T(b)]], res = [['f(x)', sinTex(a, b, c, dd)]], q2 = null;
  if (full) gaps.push(['x_0', piT(x0)], ['c', piT(c)]);
  if (d === 2) {                                                            // zweite Gleichung mit a < 0: Startpunkt, an dem der Graph fällt
    var u = x0.add(half(b)), w = x0.sub(half(b)), x1 = Math.abs(u.v()) <= Math.abs(w.v()) ? u : w;
    q2 = { a: amp.neg(), c: x1.neg() };
    s.line(['t', 'Mit '], ['m', 'a < 0'], ['t', ': Bei '], ['m', 'x = ' + piT(x1)], ['t', ' geht der Graph fallend durch die Mittellinie.']);
    res.push(['\\text{mit } a < 0\\text{: } f(x)', sinTex(q2.a, b, q2.c, dd)]);
  }
  return { q: '$f(x) = a \\cdot \\sin(b \\cdot ' + (full ? '(x + c)' : 'x') + ') + d$' + (q2 ? '. Gib auch eine Gleichung mit $a < 0$ an.' : ''), sol: s.rows, ks: { a: ka, l: kl }, gaps: gaps, res: res,
    giv: { a: a.v(), b: b.v(), c: c.v() * PI, d: dd.v() }, ans: { a: a.v(), b: b.v(), c: c.v() * PI, d: dd.v(), p: p.v() * PI, max: mx.v(), min: mn.v(), c2: q2 ? q2.c.v() * PI : null } };
};

GEN.S2 = function (R, d) {
  var a, b, k, x0 = F(0), dd, out = false, z;
  if (d === 0) { z = basis(R); a = z.a; b = z.b; dd = z.dd; }
  else if (d === 1 && R.f() < 0.25) { do { a = F(-R.int(1, 3)); b = F(R.int(1, 2)); dd = pickD(R, a); } while (!okF(a.n, b.n, 0, dd) || nPar(a, b, 0, dd) < 2); }
  else if (d === 1) {
    do { a = F(R.int(1, 3)); b = F(R.int(1, 2)); k = R.pick([-2, -1, 1, 2]); dd = 0; } while (!okF(a.n, b.n, k, dd) || (a.eq(1) && b.eq(1)));
    x0 = F(k, 4); out = b.eq(2);
  } else {
    b = R.pick([F(3), F(3), F(3, 2), F(3, 2), F(2)]); out = true;
    do { a = F((b.eq(2) || R.f() < 0.7 ? -1 : 1) * R.int(1, 3)); dd = pickD(R, a); k = R.pick([-2, -1, 1, 2]); } while (b.eq(2) && !okF(a.n, 2, k, dd));
    x0 = b.eq(2) ? F(k, 4) : F(R.sign(), b.eq(3) ? 6 : 3);
  }
  dd = F(dd);
  var c = x0.neg(), p = F(2).div(b), q = p.div(4), amp = a.abs(), mx = dd.add(amp), mn = dd.sub(amp), fn = sinFn(a, b, c, dd);
  var lo = Math.min(-1, mn.v()), hi = Math.max(1, mx.v());            // die Seite vergrößert den Bereich bis ±4, wenn Platz ist
  var base = { x: xAxis(b, 0, 2), y: { min: lo, max: hi, box: 2 } };
  var kl = Object.assign({}, base, { lsg: true, graphs: [{ f: fn }], points: [],
    lines: [{ y: dd.v(), dash: true }, { y: mx.v(), dash: true, col: HILF, w: 2.5 }, { y: mn.v(), dash: true, col: HILF, w: 2.5 }] });
  for (var i = -12; i <= 24; i++) {
    var xq = x0.add(q.mul(i)).v() * PI; if (xq < -1e-9 || xq > 2 * PI + 1e-9) continue;
    if (xq > 1e-9) kl.lines.push({ x1: xq, y1: mn.v(), x2: xq, y2: mx.v(), dash: true, col: HILF, w: 2.5 });
    kl.points.push({ x: xq, y: [dd.v(), dd.add(a).v(), dd.v(), dd.sub(a).v()][mod(i, 4)] });
  }
  var s = new Ctx();
  s.line(['m', D('p = \\frac{2\\pi}{' + T(b) + '} = ' + piT(p) + ', \\qquad \\frac{p}{4} = ' + piT(q) + (c.isZero() ? '' : ', \\qquad x' + plus(c, piT) + ' = 0 \\;\\Rightarrow\\; x_0 = ' + piT(x0)))]);
  s.line(['m', '\\text{Max} = ' + T(dd) + ' + ' + T(amp) + ' = ' + T(mx) + ', \\qquad \\text{Min} = ' + T(dd) + ' - ' + T(amp) + ' = ' + T(mn)]);
  if (a.sgn() < 0) s.line(['m', 'a < 0'], ['t', ': Nach dem Startpunkt kommt zuerst der Tiefpunkt.']);
  var gaps = [['p', piT(p)], ['\\frac{p}{4}', piT(q)]];
  if (d > 0) gaps.push(['x_0', piT(x0)]);
  gaps.push(['\\text{Mittellinie } y', T(dd)], ['\\text{Max}', T(mx)], ['\\text{Min}', T(mn)]);
  return { q: '$f(x) = ' + sinTex(a, b, c, dd, out) + '$', sol: s.rows, ks: { a: base, l: kl }, gaps: gaps, res: out ? [['\\text{Ausklammern: } f(x)', sinTex(a, b, c, dd)]] : [],
    giv: { a: a.v(), b: b.v(), c: c.v() * PI, d: dd.v() }, ans: { p: p.v() * PI, x0: x0.v() * PI, max: mx.v(), min: mn.v() } };
};

/* ---------- S3, S4: sin(x) = s lösen ---------- */
/* Faire Rundung: Wer mit dem gerundeten x₁ weiterrechnet, bekommt dieselben Ergebnisse wie mit dem genauen Wert.
   Mit Bereich iv = [lo, hi] (Vielfache von π) gilt das auch für alle Lösungen, die durch ± 2π dazukommen. */
function fair(s, iv) {
  var a = Math.asin(s), y = PI - a;
  if (r2(y) !== r2(PI - r2(a))) return false;
  return !iv || [-2, -1, 1, 2].every(function (k) {
    return [a, y].every(function (g) { var x = g + 2 * PI * k; return x < iv[0] * PI || x > iv[1] * PI || r2(x) === r2(r2(g) + 2 * PI * k); });
  });
}
var DEZ = [2, 3, 4, 5, 7, 9, 11, 12, 13, 15, 16, 19].map(function (n) { return F(n, 20); });      // 0,1 … 0,95
var POS = DEZ.filter(function (s) { return fair(s.v()); }), NEG = DEZ.map(function (s) { return s.neg(); }).filter(function (s) { return fair(s.v()); });
function fairOnly(list, iv) { return list.filter(function (s) { return fair(s.v(), iv); }); }

/* Wert: Vielfaches von π (genau) oder Zahl (gerundet gedruckt) */
function Val(pi, v) { this.pi = pi; this.v = pi ? pi.v() * PI : v; }
Val.prototype.add = function (k) { return this.pi ? new Val(this.pi.add(k)) : new Val(null, this.v + F.of(k).v() * PI); };
Val.prototype.tex = function () { return this.pi ? piT(this.pi) : dec2(this.v); };
function exactS(s) { return s.isZero() || s.abs().eq(F(1, 2)) || s.abs().eq(1); }

/* Grundlösungen mit Lösungsweg; v: Name der Variablen (x oder z). Rückgabe: { base: [Val …], per: Periode / π } */
function solveSin(c, s, v) {
  var rl = '=', x1, x2;
  if (s.abs().eq(1)) {
    x1 = new Val(s.sgn() > 0 ? F(1, 2) : F(3, 2));
    c.line(['t', s.sgn() > 0 ? 'Nur im Hochpunkt: ' : 'Nur im Tiefpunkt: '], ['m', v + ' = ' + D(x1.tex())]);
    return { base: [x1], per: F(2) };
  }
  if (s.isZero()) {
    c.line(['t', 'Nullstellen: '], ['m', v + '_1 = 0, \\; ' + v + '_2 = \\pi']);
    return { base: [new Val(F(0))], per: F(1) };
  }
  if (s.abs().eq(F(1, 2))) x1 = new Val(F(s.sgn(), 6)); else { x1 = new Val(null, Math.asin(s.v())); rl = '\\approx'; }
  x2 = x1.pi ? new Val(F(1).sub(x1.pi)) : new Val(null, PI - x1.v);
  c.row(v + '_1', '\\sin^{-1}' + brk(T(s)) + ' ' + rl + ' ' + x1.tex());
  c.row(v + '_2', '\\pi - ' + par(x1.tex()) + ' ' + rl + ' ' + x2.tex());
  return { base: [x1, x2], per: F(2) };
}
function perTex(p) { return 'k \\cdot ' + piT(p); }
function allRows(c, v, S) {                                                  // "x = π/6 + k·2π oder x = …"
  S.base.forEach(function (b, i) {
    var z = b.pi && b.pi.isZero(); c.row(v, (z ? '' : b.tex() + ' + ') + perTex(S.per) + (i < S.base.length - 1 ? ' \\;\\text{ oder}' : ''), '', b.pi ? '=' : '\\approx');
  });
}
function inRange(S, lo, hi) {
  var out = [];
  S.base.forEach(function (b) { for (var k = -12; k <= 12; k++) { var x = b.add(S.per.mul(k)); if (x.v >= lo * PI - 1e-9 && x.v <= hi * PI + 1e-9) out.push(x); } });
  return out.sort(function (a, b) { return a.v - b.v; });
}
function listTex(v, xs) { return v + ' ' + (xs[0].pi ? '=' : '\\approx') + ' ' + xs.map(function (x) { return D(x.tex()); }).join(';\\; '); }
/* Schluss je nach Frage: iv = [lo, hi] in Vielfachen von π oder null = alle Lösungen */
function finish(c, S, iv, basis) {
  if (!iv) { c.line(['t', 'Alle Lösungen:']); allRows(c, 'x', S); return { base: S.base.map(function (b) { return b.v; }), per: S.per.v() * PI }; }
  var xs = inRange(S, iv[0], iv[1]);
  if (!basis) c.line(['t', 'Periode '], ['m', piT(S.per)], ['t', ' addieren oder abziehen. Im Bereich:']);
  if (!basis || S.per.eq(1)) c.line(['m', listTex('x', xs)]);
  return { xs: xs.map(function (x) { return x.v; }) };
}
function ivTex(iv) { return iv ? ', \\quad ' + piT(iv[0]) + ' \\le x \\le ' + piT(iv[1]) : ''; }

GEN.S3 = function (R, d) {
  var s, iv = null, b = 1, c = new Ctx(), H = F(1, 2), S;
  if (d === 0) { iv = [0, 2]; s = R.pick(POS.concat([H, H, F(0), F(1)])); }
  else if (d === 1) {
    if (R.f() < 0.25) { b = 2; s = F(R.int(-1, 1)); }
    else s = R.f() < 0.7 ? R.pick(R.f() < 0.4 ? POS : NEG) : R.pick([H, H.neg(), H, H.neg(), F(0), F(1), F(-1)]);
  } else if (R.f() < 0.35) { b = 2; s = H.mul(R.sign()); iv = R.pick([[0, 2], [-1, 1]]); }
  else { 
    iv = R.pick([[-2, 2], [-2, 2], [0, 4], [0, 2]]); var neg = iv[0] === 0 && iv[1] === 2;        // 0 bis 2π nur mit negativem c (x₁ liegt außerhalb)
    s = R.f() < 0.65 ? R.pick(fairOnly(neg || R.f() < 0.5 ? NEG : POS, iv)) : R.pick(neg ? [H.neg()] : [H, H.neg(), H, H.neg(), F(0), F(1), F(-1)]);
  }
  if (b === 2) {
    c.line(['t', 'Ersetzen: '], ['m', 'z = 2x \\;\\Rightarrow\\; \\sin(z) = ' + T(s)]);
    var Z = solveSin(c, s, 'z');
    allRows(c, 'z', Z);
    S = { base: Z.base.map(function (x) { return new Val(x.pi.div(2)); }), per: Z.per.div(2) };
    c.line(['t', 'Zurückrechnen ('], ['m', '{:}\\,2'], ['t', '):']);
    allRows(c, 'x', S);
  } else S = solveSin(c, s, 'x');
  var ans;
  if (b === 2) {
    if (iv) { var xs = inRange(S, iv[0], iv[1]); c.line(['t', 'Im Bereich: '], ['m', listTex('x', xs)]); ans = { xs: xs.map(function (x) { return x.v; }) }; }
    else ans = { base: S.base.map(function (x) { return x.v; }), per: S.per.v() * PI };
  } else ans = finish(c, S, iv, d === 0);
  return { q: '$\\sin(' + (b === 2 ? '2x' : 'x') + ') = ' + T(s) + (d === 2 ? ivTex(iv) : '') + '$', sol: c.rows, giv: { b: b, s: s.v(), iv: iv }, ans: ans };
};

GEN.S4 = function (R, d) {
  var a, dd, s, cc, st = 'd', front = false, H = F(1, 2), iv = d === 0 ? [0, 2] : null, w;
  for (;;) {
    w = R.f(); dd = F(R.nz(-9, 9)); st = 'd'; front = false;
    if (d === 0) { s = w < 0.7 ? H : F(w < 0.85 ? 1 : 0); a = F(s.eq(H) ? 2 * R.int(1, 5) : R.int(2, 9)); }
    else if (d === 1) {
      a = F(R.pick([2, 3, 4, 5, 6, 8, 10]));
      s = w < 0.15 ? F(R.pick([-8, -6, -5, 5, 6, 8]), 4) : w < 0.27 ? F(R.int(-1, 1)) : w < 0.7 ? R.pick(POS.concat(NEG, NEG)) : H.mul(R.sign());
      if (s.abs().v() > 1 ? !a.mul(s).isInt() : !a.mul(s).mul(10).isInt()) continue;
    } else if (w < 0.3) { a = F(R.pick([-3, -1, 1, 3]), 2); st = 'f'; s = R.pick([H, H.neg(), H, H.neg(), F(1), F(-1), F(0)]); }
    else {
      a = F(-R.int(2, 9)); front = R.f() < 0.6; w = R.f();
      s = w < 0.2 ? F(R.pick([-8, -6, -5, 5, 6, 8]), 4) : w < 0.3 ? F(R.int(-1, 1)) : w < 0.55 ? H.mul(R.sign()) : w < 0.75 ? F(R.pick([-2, -1, 1, 2]), 3) : R.pick(POS.concat(NEG));
      if (s.abs().v() > 1 || s.d === 3 ? !a.mul(s).isInt() : !a.mul(s).mul(10).isInt()) continue;
      if (!exactS(s) && s.abs().v() < 1 && !fair(s.v())) continue;
    }
    cc = a.mul(s).add(dd);
    if (a.isInt() && cc.isInt() && !ok4(a.n, cc.n)) continue;
    break;
  }
  var as = function (x) { return (x.eq(1) ? '' : x.eq(-1) ? '-' : T(x, st) + ' \\cdot ') + '\\sin(x)'; }, c = new Ctx(), rhs = cc.sub(dd);
  var left = front ? T(dd) + ' - ' + as(a.neg()) : as(a) + (dd.sgn() > 0 ? ' + ' : ' - ') + T(dd.abs(), st);
  c.row(left, T(cc, st), opSub(dd, st));
  c.row(as(a), T(rhs, st), divOp(a));
  c.row('\\sin(x)', T(s));
  var ans;
  if (s.abs().v() > 1) { c.line(['t', 'Keine Lösung, denn '], ['m', '\\sin(x)'], ['t', ' liegt immer zwischen '], ['m', '-1'], ['t', ' und '], ['m', '1'], ['t', '.']); ans = { none: true }; }
  else ans = finish(c, solveSin(c, s, 'x'), iv, d === 0);
  return { q: '$' + left + ' = ' + T(cc, st) + '$', sol: c.rows, giv: { a: a.v(), d: dd.v(), c: cc.v(), iv: iv }, ans: ans };
};

/* ---------- S5: Modellieren ---------- */
/* m: { name, v (Variable), max, min, p, x0 (alles F), start: Begründung für x₀ } */
function mFn(m) { var a = m.max.sub(m.min).div(2).v(), d = m.max.add(m.min).div(2).v(); return function (t) { return a * Math.sin(2 * PI / m.p.v() * (t - m.x0.v())) + d; }; }
function bTex(m) { return m.p.eq(365) ? '\\frac{2\\pi}{365}' : piT(F(2).div(m.p)); }
function argTex(m, t) {                                                     // Klammer b · (t − x₀), t: Variable oder Zahl
  var x0 = m.x0;
  return bTex(m) + ' \\cdot ' + (x0.isZero() ? t : '(' + t + ' - ' + T(x0) + ')');
}
function mTex(m, t) { var a = m.max.sub(m.min).div(2), d = m.max.add(m.min).div(2); return (a.eq(1) ? '' : T(a) + ' \\cdot ') + '\\sin\\left(' + argTex(m, t) + '\\right) + ' + T(d); }
function clock(t) { var min = Math.round(t * 60), h = Math.floor(min / 60), r = min % 60; return r ? h + ':' + String(r).padStart(2, '0') : String(h); }
function de(f) { return T(f).replace('{,}', ','); }

function partSketch(m, span, yAx) {
  var fn = mFn(m), d = m.max.add(m.min).div(2).v(), len = m.p.v() * span;
  var x = len === 24 ? { min: 0, max: 24, step: 2, box: 2, name: 't' } : { min: 0, max: len, step: m.p.v() / 6, box: 2, name: 't' };
  var base = { x: x, y: Object.assign({ min: 0, name: m.name }, yAx) };
  return { txt: 'Skizziere den Verlauf.', ks: { a: base, l: Object.assign({}, base, { lsg: true, graphs: [{ f: fn }], lines: [{ y: d, dash: true }] }) }, sol: [] };
}
function partEq(m) {
  var c = new Ctx(), a = m.max.sub(m.min).div(2), d = m.max.add(m.min).div(2);
  c.line(['m', 'd = \\dfrac{' + T(m.max) + ' + ' + T(m.min) + '}{2} = ' + T(d) + ', \\qquad a = \\dfrac{' + T(m.max) + ' - ' + T(m.min) + '}{2} = ' + T(a) + ', \\qquad b = \\dfrac{2\\pi}{' + T(m.p) + '}' + (m.p.eq(365) ? '' : ' = ' + D(bTex(m)))]);
  c.line(['t', m.start + ' '], ['m', m.startTex + (m.x0.isZero() ? '' : ' \\;\\Rightarrow\\; c = -' + T(m.x0))]);
  c.line(['m', m.name + '(t) = ' + mTex(m, 't')]);
  return { txt: 'Stelle die Funktionsgleichung $' + m.name + '(t)$ auf.', sol: c.rows };
}
function sinVal(x) { var s = Math.round(x * 2) / 2; return Math.abs(x - s) < 1e-9 ? F(Math.round(s * 2), 2) : null; }
function partVal(m, t, ask, reply) {
  var y = mFn(m)(t.v()), sv = sinVal(Math.sin(2 * PI / m.p.v() * (t.v() - m.x0.v()))), a = m.max.sub(m.min).div(2), d = m.max.add(m.min).div(2), c = new Ctx();
  var ex = sv ? a.mul(sv).add(d) : null, yt = ex ? T(ex) : decStr(Math.round(y * 10) / 10, 1);
  c.line(['m', m.name + '(' + T(t) + ') = ' + mTex(m, T(t)) + (ex ? ' = ' + (a.eq(1) ? '' : T(a) + ' \\cdot ') + par(T(sv)) + ' + ' + T(d) + ' = ' : ' \\approx ') + yt]);
  c.line(['t', reply((ex ? '' : 'etwa ') + yt.replace('{,}', ','))]);
  return { txt: ask, sol: c.rows, t: t.v(), y: ex ? ex.v() : Math.round(y * 10) / 10 };
}
/* Wann liegt der Wert über S? Schnittstellen t₁ < t₂ rund um den Hochpunkt */
function partSpan(m, S, ask, reply) {
  var a = m.max.sub(m.min).div(2), d = m.max.add(m.min).div(2), s = S.sub(d).div(a), b = 2 * PI / m.p.v(), c = new Ctx();
  var ex = exactS(s), z1 = ex ? new Val(F(s.sgn(), 6)) : new Val(null, Math.asin(s.v())), z2 = ex ? new Val(F(1).sub(z1.pi)) : new Val(null, PI - z1.v);
  var sv = ' = ' + (terminating(s) && s.d <= 100 ? T(s) : T(s, 'f')), rl = ex ? ' = ' : ' \\approx ', ts = [];
  c.line(['m', mTex(m, 't') + ' = ' + T(S) + ' \\;\\Rightarrow\\; \\sin\\left(' + argTex(m, 't') + '\\right)' + sv]);
  [z1, z2].forEach(function (z) {
    var u = ex ? z.pi.mul(m.p).div(2) : null, t = ex ? u.add(m.x0) : null, uv = z.v / b, tv = uv + m.x0.v(); ts.push(tv);
    var f = function (F1, v) { return ex ? T(F1) : dec2(v); };
    c.line(['m', argTex(m, 't') + rl + z.tex() + ' \\;\\Rightarrow\\; ' + (m.x0.isZero() ? '' : 't - ' + T(m.x0) + rl + f(u, uv) + ' \\;\\Rightarrow\\; ') + 't' + rl + f(t, tv)]);
  });
  if (!ex) c.line(['t', '(mit ungerundeten Zwischenwerten gerechnet)']);
  c.line(['t', reply(ts[0], ts[1])]);
  return { txt: ask, sol: c.rows, S: S.v(), ts: ts };
}

var RAD = { 6: [12, 14, 16, 18], 12: [16, 18, 22, 24], 18: [24, 26, 28, 32], 24: [30, 32, 36, 40], 30: [44, 50, 56, 60] };   // Umdrehung in min: halber Durchmesser in m
var CTX = {
  rad: function (R, d) {
    var p = R.pick([6, 12, 18, 24, 30]), a = R.pick(RAD[p]), min = R.pick([2, 3, 5]), P = F(p), m = { name: 'h', p: P, min: F(min), max: F(min + 2 * a) }, t, S, parts = [];
    var ort = R.pick(['Ein Riesenrad', 'Das Riesenrad im Stadtpark', 'Ein Riesenrad am See']);
    var q = ort + ' ist am höchsten Punkt $' + T(m.max) + '$ m und am tiefsten Punkt $' + min + '$ m hoch. Eine Umdrehung dauert $' + p + '$ Minuten. ';
    var hoch = function (y) { return 'Nach ' + de(t) + (t.eq(1) ? ' Minute' : ' Minuten') + ' bist du ' + y + ' m hoch.'; };
    if (d === 0) { m.x0 = F(0); m.start = 'Zur Zeit 0 steigend auf mittlerer Höhe:'; m.startTex = 'x_0 = 0, \\; c = 0'; q += 'Zur Zeit $t = 0$ ist deine Gondel auf mittlerer Höhe und fährt nach oben.'; t = P.mul(F(R.pick([1, 3, 5, 7, 9, 11]), 12)); }
    else { m.x0 = P.div(4); m.start = 'Start ganz unten, der Startpunkt liegt eine Viertelperiode später:'; m.startTex = 'x_0 = \\frac{' + p + '}{4} = ' + T(m.x0); q += 'Du steigst zur Zeit $t = 0$ ganz unten ein.';
      do { t = R.f() < 0.5 ? F(R.int(1, p - 1)) : P.mul(F(R.pick([1, 2, 4, 5, 7, 8, 10, 11]), 6)); } while (t.v() > p); }
    q += ' ($t$ in Minuten, $h$ in Metern)';
    if (d > 0) { var big = m.max.v() > 60; parts.push(partSketch(m, 2, big ? { max: Math.ceil(m.max.v() / 20) * 20, step: 20, box: 2 } : { max: Math.ceil(m.max.v() / 10) * 10, step: 10, box: 2 })); }
    parts.push(partEq(m));
    parts.push(partVal(m, t, 'Wie hoch bist du nach $' + T(t) + '$ ' + (t.eq(1) ? 'Minute' : 'Minuten') + '?', hoch));
    if (d === 1) { S = m.max.add(min).div(2).add(F(a, 2).mul(R.f() < 0.7 ? 1 : -1));
      parts.push(partSpan(m, S, 'Wie lange bist du in der ersten Runde höher als $' + T(S) + '$ m?', function (u, v) { return 'Von Minute ' + de(F(Math.round(u * 2), 2)) + ' bis ' + de(F(Math.round(v * 2), 2)) + ', also ' + de(F(Math.round((v - u) * 2), 2)) + ' Minuten.'; })); }
    if (d === 2) { do { S = F(5 * Math.round((min + a + R.int(1, a - 2)) / 5)); } while (S.v() <= min + a || S.v() >= m.max.v() - 1 || exactS(S.sub(min + a).div(a)));
      parts.push(partSpan(m, S, 'Wie lange bist du in der ersten Runde höher als $' + T(S) + '$ m? Gib das Ergebnis in Minuten und Sekunden an.', function (u, v) { var s = Math.round((v - u) * 60); return 'Etwa ' + Math.floor(s / 60) + ' min ' + s % 60 + ' s.'; })); }
    return { m: m, q: q, parts: parts };
  },
  flut: function (R, d) {
    var a = d === 2 ? R.int(2, 3) : R.int(1, 3), min = R.int(1, 4), m = { name: 'W', p: F(12), min: F(min), max: F(min + 2 * a) }, t, S, parts = [], mid = min + a;
    var q = 'In einem Hafen schwankt der Wasserstand regelmäßig zwischen $' + min + '$ m und $' + T(m.max) + '$ m. Vereinfacht wiederholt sich das alle $12$ Stunden. ';
    if (d === 0) { m.x0 = F(0); m.start = 'Um 0 Uhr steigend auf mittlerer Höhe:'; m.startTex = 'x_0 = 0, \\; c = 0'; q += 'Um $0$ Uhr steht das Wasser auf mittlerer Höhe und steigt.'; t = F(R.pick([1, 3, 5, 7, 9, 11])); }
    else if (d === 1) { m.x0 = F(3); m.start = 'Um 0 Uhr ganz unten, der Startpunkt liegt eine Viertelperiode später:'; m.startTex = 'x_0 = \\frac{12}{4} = 3'; q += 'Um $0$ Uhr ist Niedrigwasser.'; t = F(R.pick([1, 2, 4, 5, 7, 8, 10, 11])); }
    else { var x0 = R.int(1, 5); m.x0 = F(x0); m.start = 'Startpunkt: eine Viertelperiode vor dem Hochwasser:'; m.startTex = 'x_0 = ' + (x0 + 3) + ' - 3 = ' + x0; q += 'An einem Tag ist um $' + (x0 + 3) + '$ Uhr Hochwasser und um $' + (x0 + 9) + '$ Uhr Niedrigwasser.'; do { t = F(R.int(1, 23)); } while (mod(t.n - x0, 3) === 0); }
    q += ' ($t$ in Stunden nach Mitternacht, $W$ in Metern)';
    if (d > 0) parts.push(partSketch(m, 2, { max: m.max.v() + 1, step: 1, box: m.max.v() > 6 ? 1 : 2 }));
    parts.push(partEq(m));
    parts.push(partVal(m, t, 'Wie tief ist das Wasser um $' + T(t) + '$ Uhr?', function (y) { return 'Um ' + t.n + ' Uhr ist das Wasser ' + y + ' m tief.'; }));
    if (d === 1) { S = F(mid).add(F(a, 2).mul(R.f() < 0.7 ? 1 : -1));
      parts.push(partSpan(m, S, 'Ein Schiff braucht mindestens $' + T(S) + '$ m Wassertiefe. Wann kann es zwischen $0$ und $12$ Uhr in den Hafen fahren?', function (u, v) { return 'Von ' + clock(u) + ' bis ' + clock(v) + ' Uhr.'; })); }
    if (d === 2) { do { S = F(mid).add(F(R.int(1, 2 * a - 1), 2)); } while (exactS(S.sub(mid).div(a)));
      parts.push(partSpan(m, S, 'Ein Schiff braucht mindestens $' + T(S) + '$ m Wassertiefe. In welchen Zeiträumen kann es an diesem Tag in den Hafen fahren?', function (u, v) { return 'Etwa von ' + clock(u) + ' bis ' + clock(v) + ' Uhr und von ' + clock(u + 12) + ' bis ' + clock(v + 12) + ' Uhr.'; })); }
    return { m: m, q: q, parts: parts };
  },
  temp: function (R) {                                                       // nur Experte
    var a = R.int(4, 8), min = R.int(2, 9), tm = R.int(3, 6), m = { name: 'T', p: F(24), min: F(min), max: F(min + 2 * a), x0: F(tm + 6) }, mid = min + a, t, S;
    m.start = 'Tiefstwert um ' + tm + ' Uhr, der Startpunkt liegt eine Viertelperiode später:'; m.startTex = 'x_0 = ' + tm + ' + 6 = ' + (tm + 6);
    var q = 'An einem Tag ist es um $' + tm + '$ Uhr mit $' + min + '$ °C am kältesten und um $' + (tm + 12) + '$ Uhr mit $' + T(m.max) + '$ °C am wärmsten. Der Verlauf wiederholt sich alle $24$ Stunden. ($t$ in Stunden nach Mitternacht, $T$ in °C)';
    do { t = F(R.int(7, 23)); } while (mod(t.n - tm, 6) === 0);
    do { S = F(mid + R.int(1, a - 1)); } while (exactS(S.sub(mid).div(a)));
    return { m: m, q: q, parts: [partSketch(m, 1, { max: Math.ceil((m.max.v() + 1) / 5) * 5, step: 5, box: 2 }), partEq(m),
      partVal(m, t, 'Wie warm ist es um $' + T(t) + '$ Uhr?', function (y) { return 'Um ' + t.n + ' Uhr sind es ' + y + ' °C.'; }),
      partSpan(m, S, 'Wann ist es wärmer als $' + T(S) + '$ °C?', function (u, v) { return 'Etwa von ' + clock(u) + ' bis ' + clock(v) + ' Uhr.'; })] };
  },
  tag: function (R) {                                                        // nur Experte; Tageslängen gerundet
    var o = R.pick([['Berlin', 168, 76], ['Hamburg', 170, 74], ['München', 160, 84]]), m = { name: 'L', p: F(365), min: F(o[2], 10), max: F(o[1], 10), x0: F(79) };
    var tg = R.pick([['1. Mai', 121], ['1. Juni', 152], ['1. August', 213], ['1. September', 244], ['1. Oktober', 274], ['1. November', 305]]), S = F(R.int(13, 15));
    m.start = 'Am Tag 79 mittellang, danach länger:'; m.startTex = 'x_0 = 79';
    var q = 'In ' + o[0] + ' ist der längste Tag des Jahres etwa $' + T(m.max) + '$ Stunden lang, der kürzeste etwa $' + T(m.min) + '$ Stunden. Am $20$. März (Tag $79$) ist der Tag mittellang und die Tage werden länger. Ein Jahr hat $365$ Tage. ($t$: Nummer des Tages im Jahr, $L$ in Stunden)';
    return { m: m, q: q, parts: [partEq(m), partVal(m, F(tg[1]), 'Wie lang ist der Tag nach diesem Modell am ' + tg[0] + ' (Tag $' + tg[1] + '$)?', function (y) { return 'Am ' + tg[0] + ' ist der Tag ' + y + ' Stunden lang.'; }),
      partSpan(m, S, 'An welchen Tagen ist der Tag länger als $' + T(S) + '$ Stunden?', function (u, v) { return 'Etwa von Tag ' + Math.round(u) + ' bis Tag ' + Math.round(v) + '.'; })] };
  }
};
GEN.S5 = function (R, d, kind) {
  var k = kind || R.pick(d === 2 ? ['rad', 'flut', 'temp', 'tag'] : ['rad', 'flut']), r = CTX[k](R, d), m = r.m;
  return { q: r.q, parts: r.parts.map(function (p) { return { txt: p.txt, ks: p.ks, sol: p.sol }; }), sol: [], ctx: k,
    giv: { max: m.max.v(), min: m.min.v(), p: m.p.v(), x0: m.x0.v() }, ans: { val: r.parts.filter(function (p) { return p.y !== undefined; }).map(function (p) { return [p.t, p.y]; })[0], span: r.parts.filter(function (p) { return p.ts; }).map(function (p) { return [p.S, p.ts[0], p.ts[1]]; })[0] || null } };
};

/* ---------- Grundlagen-Training (passend zur Sinusfunktion) ---------- */
function D(t) { return t.replace(/\\frac/g, '\\dfrac'); }   // große Brüche
var GRAD = [[30, 45, 60, 90, 120, 135, 150, 180, 270, 360], [15, 18, 36, 72, 75, 108, 144, 210, 300], [10, 12, 20, 24, 50, 54, 80, 100, 126, 160, 195, 285]];
var BOG = [[[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [1, 1], [3, 2], [2, 1]], [[1, 5], [1, 10], [2, 5], [5, 12], [7, 6], [5, 3], [5, 2]], [[1, 9], [1, 15], [5, 9], [7, 10], [17, 12], [7, 18], [8, 5]]];
function bogenItem(R, d, i) {
  var f;
  if (i % 2 === 0) { var g = R.pick(GRAD[d]); f = F(g, 180); return { q: g + '^\\circ', s: ['= \\dfrac{' + g + '}{180} \\cdot \\pi', '= ' + D(piT(f))] }; }
  f = F.apply(null, R.pick(BOG[d])); var one = f.d === 1;
  return { q: D(piT(f)), s: (one ? ['= ' + f.n + ' \\cdot 180^\\circ'] : ['= \\dfrac{' + (f.n === 1 ? '' : f.n + ' \\cdot ') + '180^\\circ}{' + f.d + '}']).concat(['= ' + f.mul(180).n + '^\\circ']) };
}
function piItem(R, d) {
  var n = R.pick(d === 0 ? [3, 4, 6, 8, 5] : [3, 4, 6, 8, 5, 12]), a, b, q;
  if (d === 0) { a = F(R.pick([1, 2])); b = F(-1, n); }
  else if (d === 1) { if (R.f() < 0.5) { a = F(-R.pick([1, 2, 3]), n); b = F(2); } else { a = F(1); b = F(1, n); } }
  else { if (R.f() < 0.4) { a = F(R.pick([1, 3, 5, 7]), R.pick([3, 4, 6])); return { q: D(piT(a)) + ' : 2', s: ['= ' + D(piT(a.div(2)))] }; } a = F(R.pick([1, 3, 5]), R.pick([2, 4])); b = F(R.sign(), R.pick([3, 6, 8, 12])); }
  var r = a.add(b), m = a.d * b.d / gcd(a.d, b.d), t = function (x) { var k = Math.abs(x.n * m / x.d); return (k === 1 ? '' : k) + '\\pi'; };
  if (a.isInt() && b.isInt() || r.isZero()) return null;
  q = D(piT(a)) + plus(b, function (x) { return D(piT(x)); });
  var s = ['= \\dfrac{' + (a.sgn() < 0 ? '-' : '') + t(a) + '}{' + m + '}' + (b.sgn() < 0 ? ' - ' : ' + ') + '\\dfrac{' + t(b) + '}{' + m + '}', '= ' + D(piT(r))];
  return { q: q, s: s };
}
function klammerItem(R, d) {
  var b, c, one = function (x) { return D(piT(x)); };
  if (d === 0) { b = R.int(2, 6); c = R.nz(-6, 6); return { q: b + 'x' + plus(b * c), s: ['= ' + b + ' \\cdot (x' + plus(c) + ')'] }; }
  b = R.int(2, d === 1 ? 4 : 6); c = F(R.sign() * R.pick(d === 1 ? [1, 1, 2] : [1, 3]), d === 1 ? 1 : R.pick([2, 4]));
  return { q: b + 'x' + plus(c, one), s: ['= ' + b + ' \\cdot \\left(x' + plus(c.div(b), one) + '\\right)'] };
}
function gleichungItem(R, d) {
  var x = F(R.nz(-9, 9)), a, b, c, ax = function (m) { return m === 1 ? 'x' : m === -1 ? '-x' : m + 'x'; };
  if (d === 0) { a = R.int(2, 9); b = R.nz(-9, 9); } else if (d === 1) { a = R.pick([-1, 1]) * R.int(2, 9); b = R.nz(-9, 9); x = F(R.nz(-11, 11), 2); }
  else { a = -R.int(2, 8); b = R.nz(-9, 9); x = F(R.pick([-3, -2, -1, 1, 2, 3]), 4); if (a % 2) a *= 2; }
  c = x.mul(a).add(b);
  if (d === 2) return { q: b + ' - ' + (-a) + 'x = ' + T(c), s: [ax(a) + ' = ' + T(c.sub(b)), 'x = ' + T(x)] };
  return { q: ax(a) + plus(b) + ' = ' + T(c), s: [ax(a) + ' = ' + T(c.sub(b)), 'x = ' + T(x)] };
}
var GRUND = {
  bogen: { title: 'Rechne um: Gradmaß in Bogenmaß, Bogenmaß in Gradmaß.', f: bogenItem, min: 25 },
  pi: { title: 'Fasse zusammen.', f: piItem, min: 25 },
  klammer: { title: 'Klammere den Faktor vor $x$ aus.', f: klammerItem, min: 15 },
  gleichung: { title: 'Löse die Gleichung.', f: gleichungItem, min: 20 }
};
function makeGrund(R, type, d) {
  var items = [], seen = {}, G = GRUND[type];
  for (var i = 0; items.length < 4 && i < 80; i++) { var it = G.f(R, d, items.length); if (it && !seen[it.q]) { seen[it.q] = 1; items.push(it); } }
  return { type: type, title: G.title, wide: false, min: G.min, items: items };
}

/* ---------- Blattnummer: 6 Stellen = Einstellungen + Variante ----------
   sp: 0 Alles, 1 Graphen, 2 Gleichungen, 3 Modellieren · d: Stufe · c: Index in CNT (bei Modellieren in CNTM)
   ty: 0 = nach Einstellungen, 1 … 15 = nur ein Aufgabentyp (Hilfe: „Ganzes Arbeitsblatt“; bisher 1 … 5 vergeben)
   cfg = ty ? 48 + ((ty-1)*3 + d)*4 + c : (sp*3 + d)*4 + c   →   228 Einstellungen
   code = cfg * VAR + seed (sechsstellig) */
var CNT = [4, 6, 8, 12], CNTM = [1, 2, 3, 4], MAXTY = 15, NCFG = 48 + MAXTY * 12, VAR = Math.floor(1000000 / NCFG);
function isModel(s) { return s.ty ? s.ty === 5 : s.sp === 3; }
function count(s) { return (isModel(s) ? CNTM : CNT)[s.c]; }
function encode(s) {
  var cfg = s.ty ? 48 + ((s.ty - 1) * 3 + s.d) * 4 + s.c : (s.sp * 3 + s.d) * 4 + s.c;
  return String(cfg * VAR + s.seed).padStart(6, '0');
}
function decode(code) {
  var n = parseInt(String(code).replace(/\D/g, ''), 10); if (isNaN(n) || n < 0 || n > 999999) return null;
  var r = Math.floor(n / VAR), s = { sp: 0, d: 0, c: 0, ty: 0, seed: n % VAR }; if (r >= NCFG) return null;
  var one = r >= 48; if (one) r -= 48;
  s.c = r % 4; r = Math.floor(r / 4); s.d = r % 3; r = Math.floor(r / 3);
  if (one) { s.ty = r + 1; if (s.ty > TYPES.length) return null; } else s.sp = r;
  return s;
}

/* ---------- Ein ganzes Blatt ---------- */
var MIX = [[1, 1, 1, 1, 0], [2, 1, 1, 1, 1], [2, 1, 2, 2, 1], [3, 2, 3, 3, 1]];      // Anzahl S1 … S5 bei „Alles“
function plan(s) {
  var n = count(s), q = [0, 0, 0, 0, 0];
  if (s.ty) q[s.ty - 1] = n;
  else if (s.sp === 0) q = MIX[s.c].slice();
  else if (s.sp === 1) q[0] = q[1] = n / 2;
  else if (s.sp === 2) q[2] = q[3] = n / 2;
  else q[4] = n;
  return q;
}
function makeTask(R, id, d, kind) { var t = GEN[id](R, d, kind); t.typ = id; t.d = d; return t; }
function makeSheet(s) {
  var code = encode(s), R = makeRng(s.seed * 7919 + parseInt(code, 10)), q = plan(s), sheet = { code: code, s: s, groups: [], grund: [] }, seen = {}, i;
  var ctx = []; while (ctx.length < q[4]) ctx = ctx.concat(R.shuffle(s.d === 2 ? ['rad', 'flut', 'temp', 'tag'] : ['rad', 'flut']));
  TYPES.forEach(function (ty, ti) {
    for (var k = 0; k < q[ti]; k++) {
      var t, key, tries = 0;
      do { t = makeTask(R, ty.id, s.d, ctx[k]); key = ty.id + (ty.id === 'S3' ? t.giv.b + '|' + t.giv.s : ty.id === 'S1' ? JSON.stringify(t.giv) : t.q); tries++; } while (seen[key] && tries < 200);
      seen[key] = 1;
      var gk = ty.kind, L = sheet.groups[sheet.groups.length - 1];
      if (!L || L.kind !== gk) { L = { kind: gk, txt: taskText(ty.id, s.d), items: [] }; sheet.groups.push(L); }
      L.items.push(t);
    }
  });
  var gn = isModel(s) ? [1, 1, 2, 2][s.c] : [1, 2, 2, 3][s.c], types = R.shuffle(['bogen', 'pi', 'klammer', 'gleichung']);
  for (i = 0; i < gn; i++) sheet.grund.push(makeGrund(R, types[i], s.d));
  return sheet;
}
/* Ein einzelnes Beispiel desselben Typs (Hilfe) */
function oneTask(id, d, seed) { return makeTask(makeRng(seed), id, d); }

return { makeSheet: makeSheet, encode: encode, decode: decode, oneTask: oneTask, taskText: taskText, isModel: isModel, count: count, plan: plan,
  TYPES: TYPES, TIDX: TIDX, CNT: CNT, CNTM: CNTM, VAR: VAR, NCFG: NCFG, POS: POS, NEG: NEG, F: F, makeRng: makeRng };
})();
if (typeof module !== 'undefined') module.exports = MT;
