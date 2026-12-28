/* mathe-tonak · Gleichungen lösen · Aufgabengeneratoren mit Lösungswegen
   Klasse 9 (gleichungen-loesen/gen.js) nutzt dieselben Generatoren mit weniger Verfahren: MT.nur(['U', 'A', 'P']) */
var MT = (function bauen(VERFAHREN) {
'use strict';

/* ---------- Zufall (reproduzierbar über die Blattnummer) ---------- */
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
    shuffle: function (arr) { var b = arr.slice(); for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; } return b; },
    weighted: function (list) { var s = 0, i; for (i = 0; i < list.length; i++) s += list[i][1]; var x = f() * s; for (i = 0; i < list.length; i++) { x -= list[i][1]; if (x < 0) return list[i][0]; } return list[list.length - 1][0]; }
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
  if (s === '-0' || /^-0[.,]?0*$/.test(s)) s = s.replace('-', '');
  return s.replace('-', '-').replace('.', '{,}');
}
function fracTex(f) {
  f = F.of(f);
  if (f.isInt()) return String(f.n);
  return (f.n < 0 ? '-' : '') + '\\frac{' + Math.abs(f.n) + '}{' + f.d + '}';
}
function decTex(f) { f = F.of(f); if (f.isInt()) return String(f.n); return terminating(f) ? decStr(f.v()) : fracTex(f); }
function par(t) { return t.charAt(0) === '-' ? '\\left(' + t + '\\right)' : t; }
function parS(t) { return t.charAt(0) === '-' ? '(' + t + ')' : t; }

/* ---------- Polynome: {Exponent: Bruch} ---------- */
function P(pairs) { var p = {}; pairs.forEach(function (e) { var c = F.of(e[1]); if (!c.isZero()) p[e[0]] = c.add(p[e[0]] || 0); if (p[e[0]] && p[e[0]].isZero()) delete p[e[0]]; }); return p; }
function exps(p) { return Object.keys(p).map(Number).filter(function (e) { return !p[e].isZero(); }).sort(function (a, b) { return b - a; }); }
function coef(p, e) { return p[e] ? p[e] : F(0); }
function padd(p, q) { var r = {}, e; for (e in p) r[e] = p[e]; for (e in q) { r[e] = coef(r, e).add(q[e]); if (r[e].isZero()) delete r[e]; } return r; }
function pscale(p, k) { var r = {}; k = F.of(k); for (var e in p) { var c = p[e].mul(k); if (!c.isZero()) r[e] = c; } return r; }
function pmul(p, q) { var r = {}; for (var a in p) for (var b in q) { var e = +a + +b; r[e] = coef(r, e).add(p[a].mul(q[b])); if (r[e].isZero()) delete r[e]; } return r; }
function pshift(p, k) { var r = {}; for (var e in p) r[+e + k] = p[e]; return r; }
function lin(r) { return P([[1, 1], [0, F.of(r).neg()]]); }            // (x - r)
function fromRoots(roots, lead) { var p = P([[0, lead === undefined ? 1 : lead]]); roots.forEach(function (r) { p = pmul(p, lin(r)); }); return p; }
function pval(p, x) { var s = 0; for (var e in p) s += p[e].v() * Math.pow(x, +e); return s; }
function maxE(p) { var e = exps(p); return e.length ? e[0] : 0; }
function minE(p) { var e = exps(p); return e.length ? e[e.length - 1] : 0; }

function powTex(v, e) { return e === 0 ? '' : e === 1 ? v : v + '^{' + e + '}'; }
function coefTex(c, e, mode) {           // Betrag des Koeffizienten
  var a = c.abs();
  if (e > 0 && a.eq(1)) return '';
  return mode === 'dec' ? decTex(a) : fracTex(a);
}
function ptex(p, v, mode) {
  v = v || 'x';
  var es = exps(p); if (!es.length) return '0';
  return es.map(function (e, i) {
    var c = p[e], s = c.sgn() < 0 ? (i ? ' - ' : '-') : (i ? ' + ' : '');
    return s + coefTex(c, e, mode) + powTex(v, e);
  }).join('');
}
function isMono(p) { return exps(p).length === 1; }
function factorTex(p) { var t = ptex(p); return isMono(p) && p[maxE(p)].eq(1) ? t : '(' + t + ')'; }
function prodTex(fs) { return fs.map(factorTex).join(' \\cdot '); }
function moveOp(R) { var t = ptex(pscale(R, -1)); return t.charAt(0) === '-' ? t : '+' + t; }
function divOp(a) {
  a = F.of(a);
  if (a.n === 1 && a.d > 1) return '\\cdot ' + a.d;
  if (a.n === -1 && a.d > 1) return '\\cdot (-' + a.d + ')';
  if (a.isInt()) return a.n < 0 ? '{:}\\,(' + a.n + ')' : '{:}\\,' + a.n;
  var inv = F(1).div(a);
  return '\\cdot ' + par(fracTex(inv));
}
var ROOT = { 2: '\\sqrt{\\phantom{x}}', 3: '\\sqrt[3]{\\phantom{x}}', 4: '\\sqrt[4]{\\phantom{x}}' };

/* exakte Wurzel einer rationalen Zahl (oder null) */
function nthRoot(f, n) {
  f = F.of(f);
  function ir(x) { if (x < 0) return null; var r = Math.round(Math.pow(x, 1 / n)); return Math.pow(r, n) === x ? r : null; }
  var neg = f.n < 0; if (neg && n % 2 === 0) return null;
  var a = ir(Math.abs(f.n)), b = ir(f.d); if (a === null || b === null) return null;
  return new F(neg ? -a : a, b);
}

/* ---------- Lösungsweg ---------- */
// Zeilen: {t:'row', l, r, op, rel} (werden untereinander am = ausgerichtet)
//         {t:'line', parts:[['m', tex] | ['t', text]]}
function Ctx(tr) { this.tr = tr; this.rows = []; this.sols = []; }
Ctx.prototype.row = function (l, r, op, rel) { this.rows.push({ t: 'row', l: l, r: r, op: op || '', rel: rel || '=' }); };
Ctx.prototype.line = function () { this.rows.push({ t: 'line', parts: Array.prototype.slice.call(arguments) }); };
Ctx.prototype.sol = function (num) { this.sols.push(num); return 'x_{' + this.sols.length + '}'; };
Ctx.prototype.approx = function (x) { return decStr(x, 2); };

// Wert einer Lösung als LaTeX (Paul, 14.12.2026): Nenner bis 10 als Bruch (3/2, 2/5, 7/8),
// größere Nenner als Dezimalzahl, wenn sie abbricht (7/20 = 0,35), sonst weiter als Bruch (exakt)
function valTex(f) { f = F.of(f); return f.isInt() ? String(f.n) : (terminating(f) && f.d > 10 ? decStr(f.v()) : fracTex(f)); }

/* --- Verfahren-Erkennung nach dem Ablaufplan --- */
function classify(p) {
  var es = exps(p), mx = es[0], mn = es[es.length - 1];
  if (es.length === 1) return 'mono';
  if (mn > 0) return 'A';
  if (es.length === 2) return 'U';
  if (mx === 2) return 'P';
  if (mx === 4 && es.length === 3 && es[1] === 2) return 'S';
  if (mx === 6 && es.length === 3 && es[1] === 3) return 'S';
  return 'I';
}

function solvePoly(p, c, opts) {
  opts = opts || {};
  var k = classify(p);
  if (k === 'mono') { var lab = c.sol(0); c.line(['m', powTex('x', maxE(p)) + ' = 0 \\;\\Rightarrow\\; ' + lab + ' = 0']); return; }
  if (k === 'U') return solvePower(p, c, opts);
  if (k === 'A') return solveFactorOut(p, c);
  if (k === 'P') return solvePQ(p, c, opts);
  if (k === 'S') return solveSubst(p, c);
  if (k === 'I') return solveIndirect(p, c, opts.given);
  throw new Error('Kein Verfahren für ' + ptex(p));
}

/* Umstellen: 0 = a x^n + b   (oder ab "a x^n = k", wenn opts.from gesetzt) */
function solvePower(p, c, opts) {
  var n = maxE(p), a = coef(p, n), b = coef(p, 0), kk = b.neg().div(a), x = powTex('x', n);
  if (opts && opts.fromEq) {
    // a x^n = rhs steht schon da
    if (!a.eq(1)) { c.row(opts.fromEq.l, opts.fromEq.r, divOp(a)); }
  } else {
    c.row('0', ptex(p), b.sgn() > 0 ? '-' + fracTex(b) : '+' + fracTex(b.neg()));
    if (!a.eq(1)) c.row(fracTex(b.neg()), ptex(P([[n, a]])), divOp(a));
  }
  if (n === 1) { var l1 = c.sol(kk.v()); c.row(l1, valTex(kk)); return; }
  if (opts && opts.fromEq) c.row(x, fracTex(kk), ROOT[n]);
  else c.row(fracTex(kk), x, ROOT[n] || '\\sqrt[' + n + ']{\\phantom{x}}');
  finishRoot(kk, n, c, 'x');
}
function finishRoot(kk, n, c, v) {
  var even = n % 2 === 0;
  if (even && kk.sgn() < 0) { c.line(['t', 'Wurzel aus einer negativen Zahl: '], ['m', '\\Rightarrow'], ['t', ' keine Lösung']); return; }
  if (kk.isZero()) { var l0 = c.sol(0); c.line(['m', l0 + ' = 0']); return; }
  var r = nthRoot(kk, n);
  if (!even) { var l = c.sol(Math.cbrt(kk.v())); c.line(['m', l + ' = ' + valTex(r)]); c.line(['t', 'Ungerader Exponent ⇒ nur eine Lösung']); return; }
  var la, lb;
  if (r) { la = c.sol(r.v()); lb = c.sol(-r.v()); c.row(la, valTex(r) + ', \\quad ' + lb + ' = ' + valTex(r.neg())); return; }
  var rv = Math.pow(kk.v(), 1 / n);
  la = c.sol(rv); lb = c.sol(-rv);
  if (c.tr) c.row(la, c.approx(rv) + ', \\quad ' + lb + ' \\approx ' + c.approx(-rv), '', '\\approx');
  else c.row(la, '\\sqrt{' + valTex(kk) + '}, \\quad ' + lb + ' = -\\sqrt{' + valTex(kk) + '}');
}

/* Ausklammern */
function solveFactorOut(p, c) {
  var k = minE(p), inner = pshift(p, -k), xk = powTex('x', k);
  c.row('0', ptex(p));
  c.row('0', xk + ' \\cdot (' + ptex(inner) + ')');
  var l = c.sol(0);
  if (k === 1) c.line(['m', l + ' = 0'], ['t', ' und']);
  else c.line(['m', xk + ' = 0 \\;\\Rightarrow\\; ' + l + ' = 0'], ['t', ' und']);
  solvePoly(inner, c);
}

/* pq-Formel für 0 = a v^2 + b v + c */
function solvePQ(p, c, opts) {
  opts = opts || {};
  var v = opts.v || 'x', a = coef(p, 2);
  if (!opts.noStart) {
    if (!a.eq(1)) { c.row('0', ptex(p, v), divOp(a)); p = pscale(p, F(1).div(a)); c.row('0', ptex(p, v, 'dec')); }
    else c.row('0', ptex(p, v, 'dec'));
  }
  var Pp = coef(p, 1), Q = coef(p, 0);
  c.line(['m', 'p = ' + decTex(Pp) + ', \\quad q = ' + decTex(Q)]);
  var k0 = opts.lab ? 0 : c.sols.length, m = Pp.div(2).neg(), A = Pp.div(2).mul(Pp.div(2)), D = A.sub(Q), V = v + '_{' + (k0 + 1) + ';' + (k0 + 2) + '}';
  c.row(V, '-\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}');
  c.row(V, '-\\frac{' + parS(decTex(Pp)) + '}{2} \\pm \\sqrt{\\left(\\frac{' + decTex(Pp) + '}{2}\\right)^2 - ' + parS(decTex(Q)) + '}');
  var line = decTex(m) + ' \\pm \\sqrt{' + decTex(A) + (Q.sgn() < 0 ? ' + ' : ' - ') + decTex(Q.abs()) + '}';
  c.row('', line);
  if (D.sgn() < 0) {
    c.row('', decTex(m) + ' \\pm \\sqrt{' + decTex(D) + '}');
    c.line(['t', 'Unter der Wurzel steht eine negative Zahl '], ['m', '\\Rightarrow'], ['t', ' keine Lösung']);
    return [];
  }
  var r = nthRoot(D, 2), res = [];
  if (r) {
    c.row('', decTex(m) + ' \\pm \\sqrt{' + decTex(D) + '} = ' + decTex(m) + ' \\pm ' + decTex(r));
    if (D.isZero()) {
      res = [m];
      if (opts.lab) c.line(['m', opts.lab(0) + ' = ' + decTex(m)]);
      else c.line(['m', c.sol(m.v()) + ' = ' + valTex(m)], ['t', '  (nur eine Lösung)']);
      return res;
    }
    var v1 = m.add(r), v2 = m.sub(r);
    var L1 = opts.lab ? opts.lab(0) : c.sol(v1.v()), L2 = opts.lab ? opts.lab(1) : c.sol(v2.v());
    c.line(['m', L1 + ' = ' + decTex(m) + ' + ' + decTex(r) + ' = ' + valTex(v1)]);
    c.line(['m', L2 + ' = ' + decTex(m) + ' - ' + decTex(r) + ' = ' + valTex(v2)]);
    return [v1, v2];
  }
  c.row('', decTex(m) + ' \\pm \\sqrt{' + decTex(D) + '}');
  var w = Math.sqrt(D.v()), x1 = m.v() + w, x2 = m.v() - w;
  var la = opts.lab ? opts.lab(0) : c.sol(x1), lb = opts.lab ? opts.lab(1) : c.sol(x2);
  if (c.tr || !D.isInt()) c.line(['m', la + ' \\approx ' + c.approx(x1) + ', \\quad ' + lb + ' \\approx ' + c.approx(x2)]);
  else {
    var mt = m.isZero() ? '' : decTex(m) + ' ';
    c.line(['m', la + ' = ' + mt + (m.isZero() ? '' : '+ ') + '\\sqrt{' + decTex(D) + '}, \\quad ' + lb + ' = ' + mt + '- \\sqrt{' + decTex(D) + '}']);
  }
  return null;  // irrational: nur für x, nicht für Substitution genutzt
}

/* Substitution: 0 = a x^4 + b x^2 + c  (u = x^2)  oder x^6, x^3 (u = x^3) */
function solveSubst(p, c) {
  var mx = maxE(p), h = mx / 2, a = coef(p, mx);
  if (!a.eq(1)) { c.row('0', ptex(p), divOp(a)); p = pscale(p, F(1).div(a)); c.row('0', ptex(p)); }
  else c.row('0', ptex(p));
  var pu = P([[2, coef(p, mx)], [1, coef(p, h)], [0, coef(p, 0)]]);
  c.line(['m', 'u = ' + powTex('x', h) + ': \\quad 0 = ' + ptex(pu, 'u')]);
  var us = solvePQ(pu, c, { v: 'u', noStart: true, lab: function (i) { return 'u_{' + (i + 1) + '}'; } });
  if (!us || !us.length) { if (us && !us.length) return; }
  c.line(['t', 'Zurück: '], ['m', powTex('x', h) + ' = u']);
  us.forEach(function (u) {
    var xh = powTex('x', h) + ' = ' + valTex(u);
    if (h === 3) { var r3 = nthRoot(u, 3); var l = c.sol(r3.v()); c.line(['m', xh + ' \\;\\mid ' + ROOT[3] + ' \\;\\Rightarrow\\; ' + l + ' = ' + valTex(r3)]); return; }
    if (u.sgn() < 0) { c.line(['m', xh + ' \\;\\Rightarrow\\;'], ['t', ' keine Lösung']); return; }
    if (u.isZero()) { var l0 = c.sol(0); c.line(['m', xh + ' \\;\\Rightarrow\\; ' + l0 + ' = 0']); return; }
    var r = nthRoot(u, 2), la, lb;
    if (r) { la = c.sol(r.v()); lb = c.sol(-r.v()); c.line(['m', xh + ' \\;\\mid ' + ROOT[2] + ' \\;\\Rightarrow\\; ' + la + ' = ' + valTex(r) + ',\\; ' + lb + ' = ' + valTex(r.neg())]); return; }
    var w = Math.sqrt(u.v()); la = c.sol(w); lb = c.sol(-w);
    if (c.tr) c.line(['m', xh + ' \\;\\mid ' + ROOT[2] + ' \\;\\Rightarrow\\; ' + la + ' \\approx ' + c.approx(w) + ',\\; ' + lb + ' \\approx ' + c.approx(-w)]);
    else c.line(['m', xh + ' \\;\\mid ' + ROOT[2] + ' \\;\\Rightarrow\\; ' + la + ' = \\sqrt{' + valTex(u) + '},\\; ' + lb + ' = -\\sqrt{' + valTex(u) + '}']);
  });
}

/* ---------- Indirektes Verfahren: Lösung raten (oder gegeben), Horner-Schema oder Polynomdivision ---------- */
function coeffs(p) { var n = maxE(p), a = []; for (var i = n; i >= 0; i--) a.push(coef(p, i)); return a; }
function fromCoeffs(cs) { var n = cs.length - 1; return P(cs.map(function (c, i) { return [n - i, c]; })); }
/* Horner-Schema: Zeile 1 die Zahlen vor x, Zeile 2 mal r, Zeile 3 addiert (letzte Zahl = Rest) */
function horner(p, r) {
  var a = coeffs(p), low = [], q = [a[0]];
  for (var i = 1; i < a.length; i++) { var m = q[i - 1].mul(r); low.push(m); q.push(a[i].add(m)); }
  return { a: a, low: low, q: q.slice(0, a.length - 1), rest: q[a.length - 1] };
}
function hornerTex(h, lab, upto) {       // upto: nur die ersten Spalten ausgefüllt (Hilfe, Schritt für Schritt)
  var m = upto === undefined ? h.low.length : upto, cut = function (a, k) { return a.map(function (x, i) { return i < k ? x : ''; }).join(' & '); };
  return '\\begin{array}{r|' + new Array(h.a.length + 1).join('r') + '}' +
    ' & ' + h.a.map(fracTex).join(' & ') + ' \\\\ ' +
    lab + ' & & ' + cut(h.low.map(fracTex), m) + ' \\\\ \\hline ' +
    ' & ' + cut(h.q.map(fracTex).concat('\\boxed{' + fracTex(h.rest) + '}'), m + 1) + '\\end{array}';
}
function termTex(c, e, first) {          // ein Summand mit Vorzeichen, 0x^2 bleibt stehen
  var s = c.sgn() < 0 ? (first ? '-' : '{} - ') : first ? '' : '{} + ';
  return s + (c.isZero() ? '0' : coefTex(c, e)) + powTex('x', e) || '1';
}
/* Polynomdivision als Raster: Spalte i gehört zu x^(n-i); ul = unterstrichen (abgezogener Teil) */
function polyDiv(p, r, h, upto) {        // upto: nur die ersten Runden (Hilfe, Schritt für Schritt)
  var a = h.a, n = a.length - 1, m = upto === undefined ? n : upto, rows = [], i;
  rows.push(a.map(function (c, j) { return { c: j, tex: (j ? '' : '(') + termTex(c, n - j, !j) + (j === n ? ')' : '') }; }));
  for (i = 0; i < m; i++) {
    var qi = h.q[i], sub = qi.mul(r).neg();
    rows.push([{ c: i, ul: 1, tex: '-(' + termTex(qi, n - i, true) }, { c: i + 1, ul: 1, tex: termTex(sub, n - i - 1) + ')' }]);
    var nx = i + 1 < n ? h.q[i + 1] : h.rest, row = [{ c: i + 1, tex: termTex(nx, n - i - 1, true) }];
    if (i + 2 <= n) row.push({ c: i + 2, tex: termTex(a[i + 2], n - i - 2) });
    rows.push(row);
  }
  return { t: 'pd', cols: n + 1, tail: ' : ' + factorTex(lin(r)) + ' = ' + (m < n ? h.q.slice(0, m).map(function (c, j) { return termTex(c, n - 1 - j, !j); }).join(' ') : resTex(h, r)), rows: rows };
}
/* Ergebnis einer Division; bleibt ein Rest, steht er als Bruch dahinter */
function resTex(h, r) {
  var q = ptex(fromCoeffs(h.q));
  return h.rest.isZero() ? q : q + (h.rest.sgn() < 0 ? ' - ' : ' + ') + '\\frac{' + fracTex(h.rest.abs()) + '}{' + ptex(lin(r)) + '}';
}
/* Nur dividieren (Aufgabenart „Nur Division“): (Polynom) : (x - r), ohne Gleichung.
   c.steps = Zwischenstände für „Lösung in Schritten“: je Runde einer, zuletzt die Probe */
function solveDiv(t, c) {
  var p = t.poly, r = F(t.r), h = horner(p, r), n = maxE(p), res = resTex(h, r), start = [], i, st;
  var gap = []; for (i = n - 1; i > 0; i--) if (coef(p, i).isZero()) gap.push(powTex('x', i));
  function part(f) { var k = new Ctx(); f(k); return k.rows; }
  if (!c.w) start = part(function (k) { k.line(['m', ptex(lin(r)) + ' = 0 \\;\\Rightarrow\\; x = ' + t.r]); });
  if (gap.length) start = start.concat(part(function (k) { k.line(['m', gap.join(', ')], ['t', ' fehlt: '], ['m', c.w ? '0' + gap[0] : '0'], ['t', ' eintragen']); }));
  var erg = part(function (k) { k.line(['t', 'Ergebnis: '], ['m', res]); });
  var probe = part(function (k) {
    k.line(['t', 'Probe: Ergebnis mal Klammer' + (h.rest.isZero() ? '' : ', dann plus Rest')]);
    k.row('', factorTex(fromCoeffs(h.q)) + ' \\cdot ' + factorTex(lin(r)) + (h.rest.isZero() ? '' : (h.rest.sgn() < 0 ? ' - ' : ' + ') + fracTex(h.rest.abs())), '', '\\phantom{=}');
    k.row('', ptex(p) + ' \\;\\checkmark');
  });
  var bild = function (m) { return c.w ? [polyDiv(p, r, h, m)] : part(function (k) { k.line(['m', hornerTex(h, t.r, m)]); }); };
  c.steps = [];
  if (!c.w) c.steps.push(start.concat(bild(0)));
  for (i = 0; i < n; i++) {
    st = part(function (k) {
      var lead = termTex(h.q[i], n - i, true), q = termTex(h.q[i], n - 1 - i, true), nx = i + 1 < n ? h.q[i + 1] : h.rest;
      if (c.w) {
        k.line(['t', 'Teilen: '], ['m', lead + ' : x = ' + q]);
        k.line(['t', 'Malnehmen: '], ['m', parS(q) + ' \\cdot ' + factorTex(lin(r)) + ' = ' + ptex(pmul(P([[n - 1 - i, h.q[i]]]), lin(r)))]);
        k.line(['t', i + 1 < n ? 'Abziehen, dann den nächsten Summanden runterholen' : h.rest.isZero() ? 'Abziehen: Rest 0, die Division geht auf' : 'Abziehen: Es bleibt der Rest ' + fracTex(h.rest).replace('-', '−')]);
        if (i + 1 < n) k.line(['t', 'Ergebnis bisher: '], ['m', h.q.slice(0, i + 1).map(function (z, j) { return termTex(z, n - 1 - j, !j); }).join(' ')]);
      } else {
        k.line(['t', 'Malnehmen: '], ['m', fracTex(h.q[i]) + ' \\cdot ' + parS(String(t.r)) + ' = ' + fracTex(h.low[i])]);
        k.line(['t', 'Addieren: '], ['m', fracTex(h.a[i + 1]) + ' + ' + parS(fracTex(h.low[i])) + ' = ' + fracTex(nx)], ['t', i + 1 < n ? '' : ' (Rest)']);
      }
    });
    c.steps.push(start.concat(bild(i + 1), st));
  }
  c.steps.push(start.concat(bild(n), erg, probe));
  c.rows = start.concat(bild(n), c.w ? [] : erg, probe);
  c.res = { q: fromCoeffs(h.q), rest: h.rest };
}
function divisors(k) { var out = []; k = Math.abs(k); for (var i = 1; i <= k; i++) if (k % i === 0) out.push(i, -i); return out; }
/* Teiler der Zahl ohne x der Reihe nach einsetzen: 1, -1, 2, -2, … */
function trials(p) { var out = [], ds = divisors(coef(p, 0).n); for (var i = 0; i < ds.length; i++) { out.push(ds[i]); if (Math.abs(pval(p, ds[i])) < 1e-9) return out; } return null; }
function plugTex(p, x) {
  return exps(p).map(function (e, i) { var v = p[e].mul(Math.pow(x, e)); return (v.sgn() < 0 ? (i ? ' - ' : '-') : (i ? ' + ' : '')) + fracTex(v.abs()); }).join('');
}
function solveIndirect(p, c, given) {
  var n = maxE(p), a = coef(p, n), top = !c.ind;
  c.ind = true;
  if (!a.eq(1)) { c.row('0', ptex(p), divOp(a)); p = pscale(p, F(1).div(a)); c.row('0', ptex(p)); }
  if (exps(p).length < n + 1) c.line(['m', '0 = ' + coeffs(p).map(function (k, j) { return termTex(k, n - j, !j); }).join(' ')], ['t', '  (fehlender Exponent: 0 eintragen)']);
  var r, lab;
  if (given !== undefined) { r = given; lab = c.sol(r); c.line(['t', 'Gegeben: '], ['m', lab + ' = ' + r]); }
  else {
    var ts = trials(p); if (!ts) throw new Error('keine ganzzahlige Lösung: ' + ptex(p));
    c.line(['t', 'Raten: Teiler von ' + Math.abs(coef(p, 0).n) + ' einsetzen']);
    ts.forEach(function (x, i) {
      if (i < ts.length - 1) { c.line(['m', 'x = ' + x + ':\\; ' + plugTex(p, x) + ' = ' + fracTex(F(Math.round(pval(p, x)))) + ' \\;\\times']); return; }
      r = x; lab = c.sol(x);
      c.line(['m', 'x = ' + x + ':\\; ' + plugTex(p, x) + ' = 0 \\;\\checkmark'], ['t', ' also '], ['m', lab + ' = ' + x]);
    });
  }
  var h = horner(p, F.of(r));
  if (!h.rest.isZero()) throw new Error('Rest nicht 0');
  if (c.w) { c.line(['t', 'Polynomdivision durch '], ['m', factorTex(lin(r))]); c.rows.push(polyDiv(p, F.of(r), h)); }
  else { c.line(['t', 'Horner-Schema mit '], ['m', lab + ' = ' + r]); c.line(['m', hornerTex(h, r)]); }
  var q = fromCoeffs(h.q);
  c.line(['t', 'Neue Gleichung: '], ['m', '0 = ' + ptex(q)]);
  if (maxE(q) === 2 && exps(q).length === 3) solvePQ(q, c, { noStart: true });
  else if (classify(q) === 'I') solveIndirect(q, c);
  else solvePoly(q, c);
  if (!top) return;
  var vs = c.sols.map(function (x) { for (var d = 1; d <= 40; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return valTex(F(Math.round(x * d), d)); return null; });
  if (c.sols.length > 1 && vs.every(function (v) { return v !== null; }))
    c.line(['t', 'Alle Lösungen: '], ['m', vs.map(function (v, i) { return 'x_{' + (i + 1) + '} = ' + v; }).join(', \\; ')]);
}

/* Satz vom Nullprodukt */
function solveProduct(fs, c) {
  c.line(['m', '0 = ' + prodTex(fs)]);
  c.line(['m', '\\Rightarrow'], ['t', ' jeden Faktor = 0 setzen']);
  var names = { U: 'Umstellen', P: 'pq-Formel', A: 'Ausklammern', S: 'Substitution' };
  fs.forEach(function (f, i) {
    var k = classify(f);
    if (k === 'mono') { var l = c.sol(0); c.line(['t', 'Faktor ' + (i + 1) + ': '], ['m', l + ' = 0']); return; }
    var extra = (k === 'U' && maxE(f) === 1) ? '' : ' (' + names[k] + ')';
    c.line(['t', 'Faktor ' + (i + 1) + ':' + extra]);
    solvePoly(f, c);
  });
}

/* ---------- Eine Aufgabe lösen ---------- */
function solveTask(t, tr) {
  var c = new Ctx(tr); c.w = t.w || 0;
  if (t.kind === 'd') { solveDiv(t, c); return c; }
  if (t.factors) solveProduct(t.factors, c);
  else if (t.kind === 'eq') {
    var L = t.L, R = t.R, poly = padd(L.poly, pscale(R.poly, -1));
    var Lp = ptex(L.poly), Rp = ptex(R.poly);
    if (classify(poly) === 'U' && isMono(L.poly) && maxE(R.poly) === 0) {
      // a x^n = k : direkt umstellen (vorher ggf. zusammenfassen)
      if (L.raw !== Lp || R.raw !== Rp) c.row(L.raw, R.raw);
      solvePower(poly, c, { fromEq: { l: Lp, r: Rp } });
    } else {
      if (L.raw !== Lp || R.raw !== Rp) { c.row(L.raw, R.raw); c.row(Lp, Rp, moveOp(R.poly)); }
      else c.row(L.raw, R.raw, moveOp(R.poly));
      solvePoly(poly, c);
    }
  } else solvePoly(t.poly, c, { given: t.given });
  if (c.sols.length === 1 && t.verf !== 'I') c.rows.forEach(function (r) { ['l', 'r'].forEach(function (k) { if (r[k]) r[k] = r[k].replace('x_{1}', 'x'); }); if (r.parts) r.parts.forEach(function (pp) { if (pp[0] === 'm') pp[1] = pp[1].replace('x_{1}', 'x'); }); });
  return c;
}

/* ---------- Aufgabentexte ---------- */
function taskTex(t) {
  if (t.kind === 'd') return '(' + ptex(t.poly) + ') : ' + factorTex(lin(t.r));
  if (t.factors) return (t.kind === 'f' ? 'f(x) = ' : '0 = ') + prodTex(t.factors);
  if (t.kind === 'eq') return t.L.raw + ' = ' + t.R.raw;
  return (t.kind === 'f' ? 'f(x) = ' : '0 = ') + ptex(t.poly);
}
function polyOf(t) { if (t.factors) return t.factors.reduce(function (a, b) { return pmul(a, b); }); if (t.kind === 'eq') return padd(t.L.poly, pscale(t.R.poly, -1)); return t.poly; }

/* ---------- Generatoren ---------- */
var NONSQ = [2, 3, 5, 6, 7, 10, 11];
var KURZ = VERFAHREN.indexOf('N') < 0;   // Klasse 9: bis Standard höchstens x², x³ und selten x⁴ nur in Experte beim Ausklammern (Paul, 28.12.2026)
function zf(R, d) { return d === 0 ? R.pick(['f', 'z']) : R.pick(['f', 'z']); }
function side(raw, poly) { return { raw: raw, poly: poly }; }
function distinctRoots(R, n, lo, hi, cond) {
  for (var tries = 0; tries < 200; tries++) {
    var r = [], ok = true;
    for (var i = 0; i < n; i++) { var x = R.nz(lo, hi); if (r.indexOf(x) >= 0) { ok = false; break; } r.push(x); }
    if (ok && (!cond || cond(r))) return r;
  }
  throw new Error('keine Wurzeln');
}

var GEN = {
  U: function (R, d, tr) {
    var s, a, k, x0;
    if (d === 0) {
      s = R.pick(KURZ ? ['lin', 'quad', 'quad'] : ['lin', 'quad', 'quad', 'cub']);
      if (s === 'lin') { a = R.int(2, 6); x0 = R.nz(-9, 9); return { kind: zf(R, d), poly: P([[1, a], [0, -a * x0]]), roots: [x0] }; }
      if (s === 'quad') { k = R.int(2, 9); a = R.int(1, 4); return { kind: zf(R, d), poly: P([[2, a], [0, -a * k * k]]), roots: [k, -k] }; }
      k = R.int(1, 4) * R.sign(); return { kind: zf(R, d), poly: P([[3, 1], [0, -k * k * k]]), roots: [k] };
    }
    if (d === 1) {
      s = R.pick(KURZ ? ['linK', 'quadEq', 'quad', 'quadBruch'] : ['linK', 'quadEq', 'cub', 'quart']);
      if (s === 'linK') {
        x0 = R.nz(-6, 6); a = R.int(2, 5); var b = R.nz(-6, 6), cc = R.int(1, a - 1), dd = a * (x0 - b) - cc * x0;
        return { kind: 'eq', L: side(a + '(x ' + (b > 0 ? '- ' + b : '+ ' + (-b)) + ')', P([[1, a], [0, -a * b]])), R: side(ptex(P([[1, cc], [0, dd]])), P([[1, cc], [0, dd]])), roots: [x0] };
      }
      if (s === 'quadEq') { a = R.int(2, 5); k = R.int(2, 8); return { kind: 'eq', L: side(a + 'x^{2}', P([[2, a]])), R: side(String(a * k * k), P([[0, a * k * k]])), roots: [k, -k] }; }
      if (s === 'quad') { a = R.int(2, 5); k = R.int(2, 8); return { kind: zf(R, d), poly: P([[2, a], [0, -a * k * k]]), roots: [k, -k] }; }
      if (s === 'quadBruch') { a = R.pick([2, 3]); do { k = R.int(1, 9); } while (k % a === 0); return { kind: zf(R, d), poly: P([[2, a * a], [0, -k * k]]), roots: [k / a, -k / a] }; }
      if (s === 'cub') { a = R.int(2, 5); k = R.int(1, 3) * R.sign(); return { kind: zf(R, d), poly: P([[3, a], [0, -a * k * k * k]]), roots: [k] }; }
      k = R.int(1, 3); return { kind: zf(R, d), poly: P([[4, 1], [0, -Math.pow(k, 4)]]), roots: [k, -k] };
    }
    s = R.pick(['linFrac', 'quadRoot', 'quadFrac']);
    if (s === 'linFrac') {
      var q1, q2, c1, c2, r, sg;
      do { q1 = R.pick([2, 3, 4, 6]); q2 = R.pick([2, 3, 4, 6, 8]); c1 = F(R.int(1, 3), q1); c2 = F(R.int(1, 3), q2); sg = R.sign(); r = sg > 0 ? c1.add(c2) : c1.sub(c2); } while (r.isZero() || c1.isInt() || c2.isInt() || c1.eq(c2));
      x0 = r.d * R.int(1, 4) * R.sign(); var rhs = r.mul(x0);
      return { kind: 'eq', L: side(fracTex(c1) + 'x ' + (sg > 0 ? '+ ' : '- ') + fracTex(c2) + 'x', P([[1, r]])), R: side(fracTex(rhs), P([[0, rhs]])), roots: [x0] };
    }
    if (s === 'quadRoot') { var n = R.pick(NONSQ); a = R.int(1, 3); return { kind: zf(R, d), poly: P([[2, a], [0, -a * n]]), roots: [Math.sqrt(n), -Math.sqrt(n)] }; }
    k = R.pick([2, 4, 6, 8]); return { kind: zf(R, d), poly: P([[2, F(1, 2)], [0, -k * k / 2]]), roots: [k, -k] };
  },

  A: function (R, d) {
    var s, x0, a, k, r;
    if (d === 0) {
      x0 = R.nz(-9, 9);
      if (R.f() < 0.6) return { kind: zf(R, d), poly: P([[2, 1], [1, -x0]]), roots: [0, x0] };
      if (KURZ) { a = R.int(2, 3); x0 = R.nz(-5, 5); return { kind: zf(R, d), poly: P([[2, a], [1, -a * x0]]), roots: [0, x0] }; }
      return { kind: zf(R, d), poly: P([[3, 1], [2, -x0]]), roots: [0, x0] };
    }
    if (d === 1) {
      s = R.pick(KURZ ? ['ax', 'eq', 'bruch'] : ['ax', 'x3', 'ax3']);
      if (s === 'eq') { a = R.int(1, 4); x0 = R.nz(-7, 7); var re = P([[1, a * x0]]); return { kind: 'eq', L: side(ptex(P([[2, a]])), P([[2, a]])), R: side(ptex(re), re), roots: [0, x0] }; }   // 3x² = 12x: nicht durch x teilen
      if (s === 'bruch') { a = R.int(2, 4); do { k = R.nz(-9, 9); } while (k % a === 0); return { kind: zf(R, d), poly: P([[2, a], [1, -k]]), roots: [0, k / a] }; }
      if (s === 'ax') { a = R.int(2, 5); x0 = R.nz(-6, 6); return { kind: zf(R, d), poly: P([[2, a], [1, -a * x0]]), roots: [0, x0] }; }
      k = R.int(2, 7); a = s === 'x3' ? 1 : R.int(2, 4);
      return { kind: zf(R, d), poly: P([[3, a], [1, -a * k * k]]), roots: [0, k, -k] };
    }
    s = KURZ ? R.weighted([['pq', 35], ['ax3', 20], ['half', 35], ['x4', 10]]) : R.pick(['pq', 'pq', 'half', 'x4']);
    if (s === 'ax3') { k = R.int(2, 7); a = R.int(1, 4); return { kind: zf(R, d), poly: P([[3, a], [1, -a * k * k]]), roots: [0, k, -k] }; }
    if (s === 'pq') { r = distinctRoots(R, 2, -6, 6, function (z) { return z[0] + z[1] !== 0; }); return { kind: zf(R, d), poly: pshift(fromRoots(r), 1), roots: [0].concat(r) }; }
    if (s === 'half') { k = R.nz(-6, 6); return { kind: zf(R, d), poly: P([[2, F(1, 2)], [1, -k]]), roots: [0, 2 * k] }; }
    k = R.int(2, 5); return { kind: zf(R, d), poly: P([[4, 1], [2, -k * k]]), roots: [0, k, -k] };
  },

  N: function (R, d) {
    var r, k, a, b, n;
    if (d === 0) {
      if (R.f() < 0.7) { r = distinctRoots(R, 2, -9, 9); return { kind: zf(R, d), factors: [lin(r[0]), lin(r[1])], roots: r }; }
      r = distinctRoots(R, 3, -6, 6); return { kind: zf(R, d), factors: r.map(lin), roots: r };
    }
    if (d === 1) {
      var s = R.pick(['xk2', 'x', 'frac']);
      k = R.int(2, 7);
      if (s === 'xk2') { do { r = R.nz(-6, 6); } while (Math.abs(r) === k); return { kind: zf(R, d), factors: [lin(r), P([[2, 1], [0, -k * k]])], roots: [r, k, -k] }; }
      if (s === 'x') return { kind: zf(R, d), factors: [P([[1, 1]]), P([[2, 1], [0, -k * k]])], roots: [0, k, -k] };
      a = R.pick([2, 3]); do { b = R.nz(-9, 9); } while (b % a === 0); r = R.nz(-6, 6);
      return { kind: zf(R, d), factors: [P([[1, a], [0, -b]]), lin(r)], roots: [b / a, r] };
    }
    s = R.pick(['root', 'trap', 'pq']);
    if (s === 'root') { n = R.pick(NONSQ); a = R.int(2, 5); do { b = R.nz(-9, 9); } while (b % a === 0); return { kind: zf(R, d), factors: [P([[2, 1], [0, -n]]), P([[1, a], [0, b]])], roots: [Math.sqrt(n), -Math.sqrt(n), -b / a] }; }
    if (s === 'trap') { k = R.int(1, 9); r = R.nz(-8, 8); return { kind: zf(R, d), factors: [P([[2, 1], [0, k]]), lin(r)], roots: [r] }; }
    var rr = distinctRoots(R, 2, -6, 6, function (z) { return z[0] + z[1] !== 0; });
    do { r = R.nz(-6, 6); } while (rr.indexOf(r) >= 0);
    return { kind: zf(R, d), factors: [lin(r), fromRoots(rr)], roots: [r].concat(rr) };
  },

  P: function (R, d, tr) {
    var r, s, a, m, k;
    if (d === 0) { r = distinctRoots(R, 2, -9, 9, function (z) { return z[0] + z[1] !== 0; }); return { kind: zf(R, d), poly: fromRoots(r), roots: r }; }
    if (d === 1) {
      s = R.weighted([['div', 35], ['move', 35], ['D0', 15], ['no', 15]]);
      if (s === 'div') { a = R.pick([2, 3, -1, -2]); r = distinctRoots(R, 2, -7, 7, function (z) { return z[0] + z[1] !== 0; }); return { kind: zf(R, d), poly: fromRoots(r, a), roots: r }; }
      if (s === 'move') {
        r = distinctRoots(R, 2, -9, 9, function (z) { return z[0] + z[1] !== 0; }); var p = fromRoots(r), q = coef(p, 0);
        return { kind: 'eq', L: side(ptex(P([[2, 1], [1, coef(p, 1)]])), P([[2, 1], [1, coef(p, 1)]])), R: side(fracTex(q.neg()), P([[0, q.neg()]])), roots: r };
      }
      if (s === 'D0') { m = R.nz(-8, 8); return { kind: zf(R, d), poly: fromRoots([m, m]), roots: [m] }; }
      m = R.nz(-4, 4); k = R.int(1, 6); return { kind: zf(R, d), poly: P([[2, 1], [1, -2 * m], [0, m * m + k]]), roots: [] };
    }
    s = tr ? R.pick(['binom', 'half', 'root', 'dec']) : R.pick(['binom', 'half', 'root']);
    if (s === 'binom') {
      var sx;
      do { m = R.nz(-5, 5); r = distinctRoots(R, 2, -7, 7, function (z) { return z[0] + z[1] !== 0; }); sx = 2 * m + r[0] + r[1]; } while (sx === 0);
      var t = m * m - r[0] * r[1];
      return { kind: 'eq', L: side('(x ' + (m > 0 ? '+ ' + m : '- ' + (-m)) + ')^{2}', P([[2, 1], [1, 2 * m], [0, m * m]])), R: side(ptex(P([[1, sx], [0, t]])), P([[1, sx], [0, t]])), roots: r };
    }
    if (s === 'half') { r = distinctRoots(R, 2, -8, 8, function (z) { return (z[0] + z[1]) % 2 === 0 && z[0] + z[1] !== 0 && (z[0] * z[1]) % 2 === 0; }); return { kind: zf(R, d), poly: fromRoots(r, F(1, 2)), roots: r }; }
    if (s === 'root') { m = R.nz(-4, 4); var n = R.pick(NONSQ); return { kind: zf(R, d), poly: P([[2, 1], [1, -2 * m], [0, m * m - n]]), roots: [m + Math.sqrt(n), m - Math.sqrt(n)] }; }
    var pp, qq, D;
    do { pp = F(R.pick([1, 3, 5, -1, -3, -5]), 2); qq = R.nz(-6, 6); D = pp.v() * pp.v() / 4 - qq; } while (D <= 0 || nthRoot(F(pp.n * pp.n - 16 * qq, 16), 2));
    var w = Math.sqrt(D), mm = -pp.v() / 2;
    return { kind: zf(R, d), poly: P([[2, 1], [1, pp], [0, qq]]), roots: [mm + w, mm - w], needTR: true };
  },

  S: function (R, d) {
    var ab, a, c, k, mn;
    if (d === 0) { ab = distinctRoots(R, 2, 1, 4); a = ab[0]; var b = ab[1]; return { kind: zf(R, d), poly: P([[4, 1], [2, -(a * a + b * b)], [0, a * a * b * b]]), roots: [a, -a, b, -b] }; }
    if (d === 1) {
      if (R.f() < 0.5) { a = R.int(1, 4); do { c = R.int(1, 6); } while (c === a * a); return { kind: zf(R, d), poly: P([[4, 1], [2, c - a * a], [0, -a * a * c]]), roots: [a, -a] }; }
      ab = distinctRoots(R, 2, 1, 3); k = R.pick([2, 3]); a = ab[0]; var bb = ab[1];
      return { kind: zf(R, d), poly: P([[4, k], [2, -k * (a * a + bb * bb)], [0, k * a * a * bb * bb]]), roots: [a, -a, bb, -bb] };
    }
    if (R.f() < 0.6) { mn = distinctRoots(R, 2, 1, 7, function (z) { return NONSQ.indexOf(z[0]) >= 0 && NONSQ.indexOf(z[1]) >= 0; }); return { kind: zf(R, d), poly: P([[4, 1], [2, -(mn[0] + mn[1])], [0, mn[0] * mn[1]]]), roots: [Math.sqrt(mn[0]), -Math.sqrt(mn[0]), Math.sqrt(mn[1]), -Math.sqrt(mn[1])] }; }
    ab = distinctRoots(R, 2, 1, 3); var a3 = Math.pow(ab[0], 3), b3 = Math.pow(ab[1], 3);
    return { kind: zf(R, d), poly: P([[6, 1], [3, -(a3 + b3)], [0, a3 * b3]]), roots: [ab[0], ab[1]], knobel: true };
  },

  /* Indirektes Verfahren: (x - r1) · Rest. Basis und Standard nennen r1, Experte rät (Teiler der Zahl ohne x).
     Alle Zahlen des Quotienten sind ungleich 0, damit Horner-Schema und Polynomdivision keine Nullzeilen haben. */
  I: function (R, d, tr) {
    for (var tries = 0; tries < 500; tries++) {
      var t = genI(R, d, tr);
      if (t) return t;
    }
    throw new Error('Generator I');
  }
};

function quotOk(p, r) {                 // Quotient ohne Nullen, und bei Grad 4 auch der zweite Schritt
  var h = horner(p, F(r));
  return h.rest.isZero() && h.q.every(function (c) { return !c.isZero(); });
}
function genI(R, d, tr) {
  var s, r1, r2, r3, q, p, roots, lim = d ? 80 : 50, given, lead = 1;
  if (d === 0) s = 'int';
  else if (d === 1) s = R.weighted([['int', 35], ['gap', 25], ['none', 20], ['root', 20]]);
  else s = R.weighted([['int', 15], ['lead', 20], ['gap', 20], ['root', 15], ['deg4', 30]]);
  r1 = R.pick(d ? [1, -1, 2, -2, 3, -3] : [1, -1, 2, -2, 3]);
  if (s === 'int' || s === 'lead' || s === 'gap') {
    r2 = R.nz(-6, 6); r3 = R.nz(-6, 6);
    if (r2 === r3 || r2 === r1 || r3 === r1) return null;
    roots = [r1, r2, r3]; q = fromRoots([r2, r3]);
  } else if (s === 'none') {
    if (R.f() < 0.5) { var b = R.nz(-4, 4); q = P([[2, 1], [1, b], [0, Math.floor(b * b / 4) + R.int(1, 5)]]); roots = [r1]; }
    else { r2 = R.nz(-5, 5); if (r2 === r1) return null; q = fromRoots([r2, r2]); roots = [r1, r2]; }
  } else if (s === 'root') {
    var m = R.nz(-3, 3), nn = R.pick(NONSQ);
    q = P([[2, 1], [1, -2 * m], [0, m * m - nn]]); roots = [r1, m + Math.sqrt(nn), m - Math.sqrt(nn)];
  } else {                                // Grad 4: zwei ganzzahlige Lösungen raten, dann pq-Formel
    r2 = R.pick([1, -1, 2, -2, 3, -3]); var q2 = distinctRoots(R, 2, -5, 5);
    if (r2 === r1 || q2.indexOf(r1) >= 0 || q2.indexOf(r2) >= 0) return null;
    roots = [r1, r2].concat(q2); q = pmul(lin(r2), fromRoots(q2));
  }
  p = pmul(lin(r1), q);
  if (classify(p) !== 'I') return null;
  var es = exps(p), n = maxE(p);
  if (s === 'gap' ? es.length !== n : es.length !== n + 1) return null;
  if (coeffs(p).some(function (c) { return Math.abs(c.v()) > lim; })) return null;
  if (d < 2) {
    if (!quotOk(p, r1)) return null;
    given = r1;
  } else {
    var ts = trials(p); if (!ts || ts.length > 4) return null;   // höchstens drei Fehlversuche
    var x1 = ts[ts.length - 1];
    if (!quotOk(p, x1)) return null;
    if (n === 4) {
      var p3 = fromCoeffs(horner(p, F(x1)).q), t3 = trials(p3);
      if (classify(p3) !== 'I' || !t3 || t3.length > 4 || !quotOk(p3, t3[t3.length - 1])) return null;
    }
    if (s === 'lead') lead = R.pick([2, -1, -2, 3]);
  }
  return { kind: R.pick(['f', 'z']), poly: pscale(p, lead), roots: roots, given: given };
}

/* Nur Division: erst Ergebnis (Quotient) und Rest wählen, dann ausmultiplizieren.
   int = alle Exponenten, gap = eine fehlt, lead = Zahl vor x^3, deg4 = 4. Grad, rest = es bleibt ein Rest */
var DIVS = [['int'], ['int', 'gap'], ['gap', 'lead', 'rest', 'deg4']];
function genDiv(R, s, d) {
  for (var i = 0; i < 2000; i++) {
    var r = R.nz(d ? -5 : -3, d ? 5 : 3), b = R.nz(d ? -8 : -6, d ? 8 : 6), c = R.nz(-9, 9), a = 1, rest = 0, q;
    if (s === 'gap') { if (R.f() < 0.5) b = r; else c = r * b; }
    if (s === 'lead') a = R.pick([2, 3, -1, -2]);
    if (s === 'rest') rest = R.nz(-9, 9);
    q = s === 'deg4' ? P([[3, 1], [2, R.nz(-5, 5)], [1, b], [0, c]]) : P([[2, a], [1, b], [0, c]]);
    var p = padd(pmul(q, lin(r)), P([[0, rest]])), n = maxE(p);
    if (exps(p).length !== (s === 'gap' ? n : n + 1) || coef(p, 0).isZero()) continue;
    if (coeffs(p).some(function (k) { return Math.abs(k.v()) > (d ? 80 : 40); })) continue;
    return { kind: 'd', verf: 'I', d: d, typ: s, poly: p, r: r, q: q, rest: rest };
  }
  throw new Error('Generator Division ' + s);
}

var NAMES = { N: 'Satz vom Nullprodukt', U: 'Umstellen', A: 'Ausklammern', P: 'pq-Formel', S: 'Substitution', I: 'Indirektes Verfahren' };
/* Nummer der Frage im Ablaufplan, in Klasse 9 sind es nur drei Fragen */
function frage(v) { return 'Frage ' + (VERFAHREN.indexOf(v) + 1); }
var HINT = { N: frage('N') + ': Produkt = 0', U: frage('U') + ': nur ein Summand mit x', A: frage('A') + ': jeder Summand hat ein x', P: frage('P') + ': höchster Exponent 2', S: frage('S') + ': nur x⁴, x² und eine Zahl', I: 'Fragen 1 bis 5: immer nein' };

function makeTask(R, verf, d, tr) {
  for (var i = 0; i < 50; i++) {
    var t = GEN[verf](R, d, tr);
    if (t.needTR && !tr) continue;
    t.verf = verf; t.d = d;
    return t;
  }
  throw new Error('Generator ' + verf);
}

/* Verfahren erkennen: eine Zeile */
function makeRecog(R, verf, d) {
  var t, hint;
  if (verf === 'I') { t = GEN.I(R, d, false); hint = HINT.I; }
  else if (d >= 1 && verf === 'A' && R.f() < 0.35) {
    var k = R.int(2, 6);
    if (DIREKT.indexOf('S') >= 0 && R.f() < 0.5) { t = { kind: 'z', poly: P([[4, 1], [2, -k * k]]) }; hint = 'Falle: ' + frage('A') + ' kommt vor ' + frage('S'); }
    else { t = { kind: 'z', poly: P([[2, 1], [1, -k]]) }; hint = 'Falle: ' + frage('A') + ' kommt vor ' + frage('P'); }
  } else {
    do { t = GEN[verf](R, d, false); } while (t.needTR || t.knobel);
    hint = HINT[verf];
  }
  t.verf = verf;
  if (t.kind === 'f') t.kind = 'z';
  if (t.kind === 'eq') hint = 'Schritt 1: 0 = ' + ptex(polyOf(t));
  return { tex: taskTex(t), verf: verf, hint: hint };
}

/* ---------- Grundlagen-Training: Typen aus dem gemeinsamen Baustein Terme (shared/terme.js) ---------- */
var TT = typeof MTT !== 'undefined' ? MTT : require('../../shared/terme.js');
var GTYPES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T9', 'T11'];
function makeGrund(R, type, d) { return TT.grund(R, type, d, { v: 'x', noGap: true }); }

/* ---------- Blattnummer: 6 Stellen = Einstellungen + Variante ---------- */
/* fmt: 0 komplett lösen, 1 Verfahren erkennen, 2 beides (nur gemischt); beim Verfahren indirekt: 0 Gleichung lösen, 1 nur Division */
/* cfg = (((((v*3 + d)*2 + tr)*4 + c)*3 + fmt)*3 + w)   w: indirektes Verfahren 0 aus, 1 Horner-Schema, 2 Polynomdivision */
var VERF = ['mix'].concat(VERFAHREN), DIREKT = VERFAHREN.filter(function (v) { return v !== 'I'; }), CNT = [4, 6, 8, 12], NCFG = 1512, VAR = 661;
function encode(s) { var cfg = (((((s.v * 3 + s.d) * 2 + (s.tr ? 1 : 0)) * 4 + s.c) * 3 + s.fmt) * 3 + (s.w || 0)); return String(cfg * VAR + s.seed).padStart(6, '0'); }
function decode(code) {
  var n = parseInt(String(code).replace(/\D/g, ''), 10); if (isNaN(n) || n < 0 || n > 999999) return null;
  var cfg = Math.floor(n / VAR), seed = n % VAR; if (cfg >= NCFG) return null;
  var w = cfg % 3; cfg = Math.floor(cfg / 3); var fmt = cfg % 3; cfg = Math.floor(cfg / 3); var c = cfg % 4; cfg = Math.floor(cfg / 4); var tr = cfg % 2 === 1; cfg = Math.floor(cfg / 2); var d = cfg % 3; var v = Math.floor(cfg / 3);
  if (v >= VERF.length || (w && VERF.indexOf('I') < 0)) return null;
  return { v: v, d: d, tr: tr, c: c, fmt: fmt, w: w, seed: seed };
}

/* ---------- Ein ganzes Blatt ---------- */
function makeSheet(s) {
  var R = makeRng(s.seed * 7919 + parseInt(encode(s), 10)), n = CNT[s.c], verf = VERF[s.v], i;
  var sheet = { code: encode(s), s: s, recog: [], tasks: [], grund: [] };
  var fmt = verf === 'mix' ? s.fmt : 0;
  if (fmt === 1 || fmt === 2) {
    var rows = fmt === 1 ? (DIREKT.length < 5 ? { 4: 6, 6: 8, 8: 10, 12: 12 } : { 4: 8, 6: 10, 8: 12, 12: 13 })[n] : 6, pool = [], da0 = {}, r0, k0;
    while (pool.length < rows) pool = pool.concat(R.shuffle(s.w ? VERFAHREN : DIREKT));   // indirekt nur, wenn eingeschaltet
    pool = pool.slice(0, rows);
    for (i = 0; i < rows; i++) { k0 = 0; do { r0 = makeRecog(R, pool[i], s.d); } while (da0[r0.tex] && ++k0 < 30); da0[r0.tex] = 1; sheet.recog.push(r0); }   // keine Gleichung doppelt
  }
  if (verf === 'I' && s.fmt === 1) {      // nur dividieren: jede Art der Stufe gleich oft
    var arten = [], da = {};
    while (arten.length < n) arten = arten.concat(R.shuffle(DIVS[s.d]));
    arten.slice(0, n).forEach(function (a) {
      var t; do { t = genDiv(R, a, s.d); t.tex = taskTex(t); } while (da[t.tex]);
      da[t.tex] = 1; t.w = s.w === 2 ? 1 : 0; sheet.tasks.push(t);
    });
  } else if (fmt === 0 || fmt === 2) {
    var list = [];
    if (verf === 'mix') {
      while (list.length < n) list = list.concat(R.shuffle(DIREKT)); list = list.slice(0, n);
      if (s.w && s.d >= 1 && n >= 6) list[R.int(0, n - 1)] = 'I';     // eingeschaltet: ab Standard eine Aufgabe zum indirekten Verfahren
    }
    else for (i = 0; i < n; i++) list.push(verf);
    var seen = {};
    list.forEach(function (v) {
      var t, key, tries = 0;
      do { t = makeTask(R, v, s.d, s.tr); key = ptex(polyOf(t)); tries++; } while (seen[key] && tries < 200);   // auch nicht einmal als f(x) = … und einmal als 0 = …
      seen[key] = 1; t.tex = taskTex(t); t.w = s.w === 2 ? 1 : 0; sheet.tasks.push(t);
    });
    // Aufteilen: Aufgabe "Nullstellen" (f) und "Löse die Gleichung" (0 = …, a = b) – beide Gruppen mit gerader Anzahl
    var others = sheet.tasks.filter(function (t) { return t.kind !== 'eq'; }), E = sheet.tasks.length - others.length;
    var z = E % 2 ? 1 : 0; while (z + 2 <= Math.floor(others.length / 2) && (E + z + 2) <= sheet.tasks.length / 2 + 1) z += 2;
    if (others.length - z < 0) z = others.length;
    others.forEach(function (t, i) { t.kind = i < others.length - z ? 'f' : 'z'; t.tex = taskTex(t); });
  }
  var g = fmt === 1 ? 1 : { 4: 1, 6: 2, 8: 2, 12: 3 }[n];
  if (fmt === 2) g = 1;
  var types = R.shuffle(GTYPES);
  for (i = 0; i < g; i++) sheet.grund.push(makeGrund(R, types[i], s.d));
  return sheet;
}

/* Ein einzelnes Beispiel desselben Typs (Hilfe) */
function oneTask(verf, d, tr, seed, w) { var R = makeRng(seed); var t = makeTask(R, verf, d, tr); t.tex = taskTex(t); t.w = w ? 1 : 0; return t; }
function oneDiv(art, d, seed, w) { var t = genDiv(makeRng(seed), art, d); t.tex = taskTex(t); t.w = w ? 1 : 0; return t; }

return { makeSheet: makeSheet, solveTask: solveTask, taskTex: taskTex, polyOf: polyOf, pval: pval, encode: encode, decode: decode,
  oneTask: oneTask, oneDiv: oneDiv, NAMES: NAMES, VERF: VERF, CNT: CNT, VAR: VAR, F: F, P: P, ptex: ptex, makeRng: makeRng, frage: frage, nur: bauen };
})(['N', 'U', 'A', 'P', 'S', 'I']);
if (typeof module !== 'undefined') module.exports = MT;
