/* mathe-tonak · Terme und Rechenregeln: Aufgabengeneratoren T1–T13 und „Fehler finden“ (MTT)
   Gemeinsamer Baustein: Das Thema Terme nutzt alles, die anderen Themen einzelne Typen für ihr Grundlagen-Training
   (MTT.grund). Steckbrief: Claude-Dokument „mathe-tonak – Steckbrief Terme und Rechenregeln“.

   Aufgaben und Lösungszeilen werden in einer kleinen Termsprache geschrieben. Daraus entstehen LaTeX (tex) und der
   Zahlenwert (val), so rechnet der Test jede Zeile an Zufallsstellen nach (check).
     3x^2 - 2(x - 4)     Malpunkt *, geteilt :, eckige Klammern [ ], unsichtbare Klammer { }
     frac(a,b)  sqrt(a)  root(3,a)  x^{-2}  x^{frac(1,2)}  mixed(2,1,3) = 2 1/3   box = Lücke
   Item: { q, s: [ '= …' ], qs, ss: [ … ], env, D, gap }  (q, s als LaTeX; qs, ss in der Termsprache)
   Fehler finden: { q, wrong: [ … ], bad, right: [ … ], why, qs, ws, rs, env } */
var MTT = (function () {
'use strict';

/* ---------- Zufall (reproduzierbar über die Blattnummer, wie in den Themen) ---------- */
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
    shuffle: function (arr) { var b = arr.slice(); for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
  };
  return R;
}

/* ---------- Brüche ---------- */
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
function lcm(a, b) { return a / gcd(a, b) * b; }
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
F.prototype.inv = function () { return new F(this.d, this.n); };
F.prototype.pow = function (k) { var r = F(1); for (var i = 0; i < Math.abs(k); i++) r = r.mul(this); return k < 0 ? r.inv() : r; };
F.prototype.v = function () { return this.n / this.d; };
F.prototype.isInt = function () { return this.d === 1; };
F.prototype.isZero = function () { return this.n === 0; };
F.prototype.eq = function (o) { o = F.of(o); return this.n === o.n && this.d === o.d; };

/* ---------- Termsprache: lesen, als LaTeX setzen, ausrechnen ---------- */
var FUN = /^(frac|sqrt|root|mixed|box)/;
function tok(s) {
  var out = [], i = 0, m;
  while (i < s.length) {
    var c = s.charAt(i), rest = s.slice(i);
    if (c === ' ') { i++; continue; }
    if ((m = /^\d+(\.\d+)?/.exec(rest))) { out.push({ t: 'n', v: m[0] }); i += m[0].length; continue; }
    if ((m = FUN.exec(rest))) { out.push({ t: 'f', v: m[0] }); i += m[0].length; continue; }
    if (/[a-z]/.test(c)) { out.push({ t: 'v', v: c }); i++; continue; }
    if ('+-*:^()[]{},='.indexOf(c) >= 0) { out.push({ t: c }); i++; continue; }
    throw new Error('Zeichen „' + c + '“ in ' + s);
  }
  return out;
}
var cache = {};
function parse(s) {
  if (cache[s]) return cache[s];
  var T = tok(s), p = 0;
  function peek() { return T[p] || { t: 'end' }; }
  function eat(t) { if (peek().t !== t) throw new Error(t + ' erwartet in ' + s); return T[p++]; }
  function eq() { var l = sum(); if (peek().t === '=') { p++; return { t: 'eq', l: l, r: sum() }; } return l; }
  function sum() {
    var items = [], sg = 1;
    if (peek().t === '-') { p++; sg = -1; } else if (peek().t === '+') p++;
    items.push({ sg: sg, a: term() });
    while (peek().t === '+' || peek().t === '-') { sg = T[p++].t === '+' ? 1 : -1; items.push({ sg: sg, a: term() }); }
    return items.length === 1 && sg === 1 ? items[0].a : { t: 'add', items: items };
  }
  function starts(k) { return k.t === 'n' || k.t === 'v' || k.t === 'f' || k.t === '(' || k.t === '[' || k.t === '{'; }
  function term() {
    var items = [{ op: '', a: pow() }];
    for (;;) {
      var k = peek();
      if (k.t === '*' || k.t === ':') { p++; items.push({ op: k.t, a: pow() }); }
      else if (starts(k)) items.push({ op: '', a: pow() });
      else break;
    }
    return items.length === 1 ? items[0].a : { t: 'mul', items: items };
  }
  function pow() {
    var a = atom();
    if (peek().t !== '^') return a;
    p++; var e;
    if (peek().t === '{') { p++; e = eq(); eat('}'); } else e = atom();
    return { t: 'pow', a: a, e: e };
  }
  function args(n) { eat('('); var r = [eq()]; while (peek().t === ',') { p++; r.push(eq()); } eat(')'); if (r.length !== n) throw new Error(n + ' Argumente erwartet in ' + s); return r; }
  function atom() {
    var k = T[p++] || { t: 'end' };
    if (k.t === 'n') return { t: 'n', v: k.v };
    if (k.t === 'v') return { t: 'v', v: k.v };
    if (k.t === '(' || k.t === '[') { var a = eq(); eat(k.t === '(' ? ')' : ']'); return { t: 'par', a: a, br: k.t }; }
    if (k.t === '{') { var g = eq(); eat('}'); return { t: 'grp', a: g }; }
    if (k.t === 'f') {
      if (k.v === 'box') return { t: 'box' };
      if (k.v === 'frac') { var f = args(2); return { t: 'frac', a: f[0], b: f[1] }; }
      if (k.v === 'sqrt') return { t: 'sqrt', n: 2, a: args(1)[0] };
      if (k.v === 'root') { var r = args(2); return { t: 'sqrt', n: +r[0].v, a: r[1] }; }
      var m = args(3); return { t: 'mixed', w: m[0].v, n: m[1].v, d: m[2].v };
    }
    throw new Error('Unerwartet „' + k.t + '“ in ' + s);
  }
  var r = eq(); if (p < T.length) throw new Error('Rest in ' + s);
  return (cache[s] = r);
}
function tx(a, e) {               // e = in einem Exponenten (kleine Brüche)
  switch (a.t) {
    case 'n': return a.v.replace('.', '{,}');
    case 'v': return a.v;
    case 'box': return '\\square';
    case 'grp': return tx(a.a, e);
    case 'par': var t = tx(a.a, e), big = /frac|sqrt/.test(t);
      return a.br === '(' ? (big ? '\\left(' + t + '\\right)' : '(' + t + ')') : (big ? '\\left[' + t + '\\right]' : '[' + t + ']');
    case 'frac': return (e ? '\\frac{' : '\\dfrac{') + tx(a.a, e) + '}{' + tx(a.b, e) + '}';
    case 'sqrt': return '\\sqrt' + (a.n === 2 ? '' : '[' + a.n + ']') + '{' + tx(a.a, e) + '}';
    case 'mixed': return a.w + '\\tfrac{' + a.n + '}{' + a.d + '}';
    case 'pow': return tx(a.a, e) + '^{' + tx(a.e, true) + '}';
    case 'eq': return tx(a.l, e) + ' = ' + tx(a.r, e);
    case 'add': return a.items.map(function (it, i) { return (i ? (it.sg < 0 ? ' - ' : ' + ') : (it.sg < 0 ? '-' : '')) + tx(it.a, e); }).join('');
    case 'mul': return a.items.map(function (it, i) { return (i && it.op === '*' ? ' \\cdot ' : i && it.op === ':' ? ' \\mathbin{:} ' : '') + tx(it.a, e); }).join('');
  }
}
function tex(s) { return tx(parse(s)); }
function vl(a, env) {
  switch (a.t) {
    case 'n': return +a.v;
    case 'v': if (!(a.v in env)) throw new Error('Variable ' + a.v + ' fehlt'); return env[a.v];
    case 'box': return NaN;
    case 'grp': case 'par': return vl(a.a, env);
    case 'frac': return vl(a.a, env) / vl(a.b, env);
    case 'sqrt': var x = vl(a.a, env); return a.n === 2 ? Math.sqrt(x) : x < 0 && a.n % 2 ? -Math.pow(-x, 1 / a.n) : Math.pow(x, 1 / a.n);
    case 'mixed': return +a.w + a.n / a.d;
    case 'pow': return Math.pow(vl(a.a, env), vl(a.e, env));
    case 'eq': return vl(a.l, env) - vl(a.r, env);
    case 'add': return a.items.reduce(function (s, it) { return s + it.sg * vl(it.a, env); }, 0);
    case 'mul': return a.items.reduce(function (s, it) { var v = vl(it.a, env); return it.op === ':' ? s / v : s * v; }, 1);
  }
}
function val(s, env) { return vl(parse(s), env || {}); }

/* ---------- Bausteine für Quelltexte ---------- */
function fs(f) { f = F.of(f); return f.isInt() ? String(f.n) : (f.n < 0 ? '-' : '') + 'frac(' + Math.abs(f.n) + ',' + f.d + ')'; }
function fp(f) { var t = fs(f); return t.charAt(0) === '-' ? '(' + t + ')' : t; }
function raw(n, d) { return d === 1 ? String(n) : (n < 0 ? '-' : '') + 'frac(' + Math.abs(n) + ',' + d + ')'; }
function par(t) { return t.charAt(0) === '-' ? '(' + t + ')' : t; }
/* Summe: Summanden mit Vorzeichen aneinanderhängen */
function S() {
  var a = [].concat.apply([], arguments).filter(function (t) { return t !== '' && t !== null && t !== undefined; });
  return a.map(function (t, i) { t = String(t); return !i ? t : t.charAt(0) === '-' ? ' - ' + t.slice(1) : ' + ' + t; }).join('');
}
function msrc(m) { return Object.keys(m).sort().filter(function (k) { return m[k]; }).map(function (k) { return m[k] === 1 ? k : k + '^{' + m[k] + '}'; }).join(''); }
function mono(c, m) {
  c = F.of(c); var v = typeof m === 'string' ? m : msrc(m || {});
  if (!v) return fs(c);
  if (c.eq(1)) return v;
  if (c.eq(-1)) return '-' + v;
  return fs(c) + v;
}
function sqr(t) { return /^[a-z0-9]$|^\d+$/.test(t) ? t + '^{2}' : '(' + t + ')^{2}'; }

/* ---------- Polynome in mehreren Variablen (auch negative Exponenten) ---------- */
function clean(m) { var r = {}; for (var k in m) if (m[k]) r[k] = m[k]; return r; }
function key(m) { return Object.keys(m).filter(function (k) { return m[k]; }).sort().map(function (k) { return k + m[k]; }).join(','); }
function add1(p, c, m) { var k = key(m); c = F.of(c); if (p[k]) { p[k].c = p[k].c.add(c); if (p[k].c.isZero()) delete p[k]; } else if (!c.isZero()) p[k] = { c: c, m: clean(m) }; }
function Poly(list) { var p = {}; list.forEach(function (t) { add1(p, t[0], t[1] || {}); }); return p; }
function padd() { var r = {}; for (var i = 0; i < arguments.length; i++) { var p = arguments[i]; for (var k in p) add1(r, p[k].c, p[k].m); } return r; }
function pscale(p, c) { var r = {}; for (var k in p) add1(r, p[k].c.mul(c), p[k].m); return r; }
function mmul(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = (r[k] || 0) + b[k]; return clean(r); }
function pmul() { var r = Poly([[1]]); for (var i = 0; i < arguments.length; i++) { var p = arguments[i], q = {}; for (var a in r) for (var b in p) add1(q, r[a].c.mul(p[b].c), mmul(r[a].m, p[b].m)); r = q; } return r; }
function deg(m) { var s = 0; for (var k in m) s += m[k]; return s; }
function cmpT(a, b) {
  var d = deg(b.m) - deg(a.m); if (d) return d;
  var vs = Object.keys(a.m).concat(Object.keys(b.m)).sort();
  for (var i = 0; i < vs.length; i++) { var x = (b.m[vs[i]] || 0) - (a.m[vs[i]] || 0); if (x) return x; }
  return 0;
}
function terms(p) { return Object.keys(p).map(function (k) { return p[k]; }).sort(cmpT); }
function psrc(p) { var t = terms(p); return t.length ? S(t.map(function (x) { return mono(x.c, x.m); })) : '0'; }
function nterms(p) { return Object.keys(p).length; }
function L(a, v, b) { var m = {}; m[v] = 1; return Poly([[a, m], [b]]); }           // a·v + b
function L2(a, v, b, w) { var m = {}, n = {}; m[v] = 1; n[w] = 1; return Poly([[a, m], [b, n]]); }
function M(v, e) { var m = {}; m[v] = e === undefined ? 1 : e; return m; }
/* Ausmultiplizieren „jeder mit jedem“: alle Produkte als Summanden, in der Reihenfolge des Rechnens */
function expand(P, Q) { var out = []; terms(P).forEach(function (a) { terms(Q).forEach(function (b) { out.push(mono(a.c.mul(b.c), mmul(a.m, b.m))); }); }); return S(out); }
/* Ergebnis ohne negative Exponenten: Bruch aus Zähler- und Nennermonom */
function fm(c, m) {
  c = F.of(c); var up = {}, dn = {};
  for (var k in m) { if (m[k] > 0) up[k] = m[k]; else if (m[k] < 0) dn[k] = -m[k]; }
  var num = mono(F(Math.abs(c.n)), up), den = mono(F(c.d), dn), sg = c.n < 0 ? '-' : '';
  return den === '1' ? sg + num : sg + 'frac(' + num + ', ' + den + ')';
}
/* größter quadratischer Teiler: n = k²·m */
function sqf(n) { var k = 1; for (var i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i; } return [k, n]; }
function rs(c, m) { return m === 1 ? String(c) : c === 1 ? 'sqrt(' + m + ')' : c === -1 ? '-sqrt(' + m + ')' : c + 'sqrt(' + m + ')'; }

/* Bruchrechnung a + b mit Zwischenschritten (b mit Vorzeichen) */
function addFr(a, b) {
  var Lc = lcm(a.d, b.d), out = [], n = a.n * Lc / a.d + b.n * Lc / b.d;
  if (a.d !== b.d) out.push(S(raw(a.n * Lc / a.d, Lc), raw(b.n * Lc / b.d, Lc)));
  out.push(raw(n, Lc));
  var r = fs(F(n, Lc)); if (r !== out[out.length - 1]) out.push(r);
  return out;
}

/* ---------- Variablen ---------- */
var VS = ['x', 'y', 'z', 'a', 'b', 'c'], PAIRS = [['a', 'b'], ['x', 'y'], ['a', 'c'], ['y', 'z'], ['b', 'c'], ['x', 'z'], ['a', 'x']];
function v1(R, o) { return o.v || R.pick(VS); }
function v2(R, o) { return o.v ? [o.v, o.v === 'x' ? 'y' : 'b'] : R.pick(PAIRS); }
function variant(o, n) { return (o.off + o.k) % n; }               // Teilaufgaben a) bis d): verschiedene Arten
function nz(R, lo, hi) { var v; do { v = R.int(lo, hi); } while (v === 0); return v; }

/* ---------- Die 13 Aufgabentypen ---------- */
var G = {};

/* T1 Rechnen mit Brüchen */
G.T1 = function (R, d, o) {
  var dens = d ? [2, 3, 4, 5, 6, 8, 9, 10, 12] : [2, 3, 4, 5, 6, 8, 10];
  var fr = function () { var q = R.pick(dens); return F(R.int(1, q - 1), q); };
  var a = fr(), b = fr(), c = fr(), e = fr(), V = variant(o, 4), qs, ss, r;
  if (d === 0) {
    if (V < 2) { var bb = V ? b.neg() : b; if (V && a.v() <= b.v()) return null; if (a.eq(b)) return null; r = a.add(bb); qs = S(fs(a), fs(bb)); ss = addFr(a, bb); }
    else if (V === 2) { r = a.mul(b); qs = fs(a) + ' * ' + fs(b); ss = ['frac(' + a.n + ' * ' + b.n + ', ' + a.d + ' * ' + b.d + ')', fs(r)]; }
    else { r = a.div(b); qs = fs(a) + ' : ' + fs(b); ss = [fs(a) + ' * ' + fs(b.inv()), 'frac(' + a.n + ' * ' + b.d + ', ' + a.d + ' * ' + b.n + ')', fs(r)]; }
  } else if (d === 1) {
    if (V === 0 || V === 2) { var bc = b.mul(c); if (V) bc = bc.neg(); qs = S(fs(a), (V ? '-' : '') + fs(b) + ' * ' + fs(c)); r = a.add(bc); ss = [S(fs(a), fs(bc))].concat(addFr(a, bc)); }
    else {
      var op = V === 1 ? ':' : '*', ab = V === 1 ? b.neg() : b, w = a.add(ab), st = addFr(a, ab);
      r = V === 1 ? w.div(c) : w.mul(c);
      qs = '(' + S(fs(a), fs(ab)) + ') ' + op + ' ' + fs(c);
      ss = st.slice(0, -1).map(function (x) { return '(' + x + ') ' + op + ' ' + fs(c); }).concat([fp(w) + ' ' + op + ' ' + fs(c)]);
      if (V === 1) ss.push(fp(w) + ' * ' + fs(c.inv()));
      ss.push(fs(r));
    }
  } else {
    if (V === 0) {
      var w1 = R.int(1, 3), q1 = R.pick([2, 3, 4, 5]), n1 = R.int(1, q1 - 1), w2 = R.int(1, 2), q2 = R.pick([2, 3, 4]), n2 = R.int(1, q2 - 1);
      if (gcd(n1, q1) > 1 || gcd(n2, q2) > 1) return null;
      var A = F(w1 * q1 + n1, q1), C = F(w2 * q2 + n2, q2), BC = b.div(C).neg();
      r = A.add(BC);
      qs = S('mixed(' + w1 + ',' + n1 + ',' + q1 + ')', '-' + fs(b) + ' : mixed(' + w2 + ',' + n2 + ',' + q2 + ')');
      ss = [S(fs(A), '-' + fs(b) + ' : ' + fs(C)), S(fs(A), '-' + fs(b) + ' * ' + fs(C.inv())), S(fs(A), fs(BC))].concat(addFr(A, BC));
    } else if (V === 1) {
      if (a.eq(b)) return null;
      var su = a.add(b); r = su.div(c);
      qs = 'frac(' + S(fs(a), fs(b)) + ', ' + fs(c) + ')';
      ss = ['frac(' + fs(su) + ', ' + fs(c) + ')', fs(su) + ' : ' + fs(c), fs(su) + ' * ' + fs(c.inv()), fs(r)];
    } else if (V === 2) {
      if (a.eq(b)) return null;
      var df = a.sub(b); r = df.mul(df);
      qs = '(' + S(fs(a), '-' + fs(b)) + ')^{2}';
      ss = addFr(a, b.neg()).map(function (x, i, arr) { return i < arr.length - 1 ? '(' + x + ')^{2}' : '(' + x + ')^{2}'; });
      ss.push(fs(r));
    } else {
      var ce = c.mul(e).neg(), ad = a.div(b); r = ad.add(ce);
      qs = S(fs(a) + ' : ' + fs(b), '-' + fs(c) + ' * ' + fs(e));
      ss = [S(fs(a) + ' * ' + fs(b.inv()), '-' + fs(c) + ' * ' + fs(e)), S(fs(ad), fs(ce))].concat(addFr(ad, ce));
    }
  }
  if (r.isZero() || r.d > 60 || Math.abs(r.n) > 200) return null;
  return { qs: qs, ss: ss };
};

/* T2 Terme zusammenfassen */
G.T2 = function (R, d, o) {
  var V = variant(o, 2), list = [], v, w, i;
  var add = function (c, m, vars) { list.push({ c: F.of(c), m: m, disp: vars ? mono(c, vars) : null }); };
  var addP = function (c, m, disp) { list.push({ c: F.of(c), m: m, disp: disp }); };
  if (d === 0) {
    v = v1(R, o); add(nz(R, -9, 9), M(v)); add(nz(R, -9, 9), {}); add(nz(R, -9, 9), M(v)); add(nz(R, -9, 9), {});
    if (V) add(nz(R, -9, 9), M(v));
  } else if (d === 1) {
    if (V === 0) { v = v1(R, o); add(nz(R, -9, 9), M(v, 2)); add(nz(R, -9, 9), M(v)); add(nz(R, -9, 9), M(v, 2)); add(nz(R, -9, 9), M(v)); add(nz(R, -9, 9), {}); }
    else { var p = v2(R, o); v = p[0]; w = p[1]; var vw = mmul(M(v), M(w)); add(nz(R, -9, 9), vw); add(nz(R, -9, 9), M(v)); add(nz(R, -9, 9), vw, w + v); add(nz(R, -9, 9), M(w)); add(nz(R, -9, 9), M(v)); }
  } else {
    var pr = v2(R, o); v = pr[0]; w = pr[1];
    if (V === 0) {
      var K = mmul(M(v, 2), M(w)), other = mmul(M(v), M(w));
      var c1 = nz(R, -4, 4), c2 = R.int(2, 5); addP(c1 * c2, K, mono(c1, M(v)) + ' * ' + mono(c2, mmul(M(v), M(w))));
      add(nz(R, -9, 9), K, w + v + '^{2}');
      var h = R.pick([2, 4, 6]), sh = R.sign(); addP(F(sh * h, 2), K, mono(F(sh, 2), M(v, 2)) + ' * ' + h + w);
      add(nz(R, -9, 9), other);
    } else {
      v = v1(R, o);
      var dd = [2, 3, 4, 6];
      add(F(nz(R, -5, 5), R.pick(dd)), M(v)); add(F(nz(R, -5, 5), R.pick(dd)), {}); add(F(nz(R, -5, 5), R.pick(dd)), M(v)); add(nz(R, -4, 4), {});
      if (list.some(function (t) { return t.c.isInt() && t.m[v]; })) return null;
    }
  }
  var P = {}; list.forEach(function (t) { add1(P, t.c, t.m); });
  var kinds = {}; list.forEach(function (t) { kinds[key(t.m)] = (kinds[key(t.m)] || 0) + 1; });
  for (i in kinds) if (!P[i]) return null;                                     // keine Sorte darf ganz wegfallen
  var qs = S(list.map(function (t) { return t.disp || mono(t.c, t.m); }));
  var flat = S(list.map(function (t) { return mono(t.c, t.m); }));
  var order = terms(P).map(function (t) { return key(t.m); });
  var grouped = list.slice().sort(function (a, b) { return order.indexOf(key(a.m)) - order.indexOf(key(b.m)); });
  return { qs: qs, ss: [flat, S(grouped.map(function (t) { return mono(t.c, t.m); })), psrc(P)] };
};

/* T3 Klammern auflösen und zusammenfassen */
G.T3 = function (R, d, o) {
  var V = variant(o, d === 0 ? 2 : 3), v = v1(R, o), a, b, k, c, e, P, qs, ss;
  if (d === 0) {
    k = R.int(2, 9); a = R.int(1, 5); b = nz(R, -9, 9); var In = L(a, v, b);
    qs = V ? '(' + psrc(In) + ') * ' + k : k + '(' + psrc(In) + ')';
    P = pscale(In, k);
    ss = [S(k + ' * ' + mono(a, M(v)), (b < 0 ? '-' : '') + k + ' * ' + Math.abs(b)), psrc(P)];
  } else if (d === 1) {
    if (V === 0) { k = -R.int(2, 6); a = R.int(1, 4); b = nz(R, -9, 9); c = nz(R, -9, 9); e = R.int(-9, 9);
      var A = pscale(L(a, v, b), k), Cc = L(c, v, e);
      qs = S(k + '(' + psrc(L(a, v, b)) + ')', psrc(Cc)); P = padd(A, Cc); ss = [S(psrc(A), psrc(Cc)), psrc(P)]; }
    else if (V === 1) { a = R.int(1, 5); b = nz(R, -9, 9); c = R.int(-9, 9);
      var X = pmul(Poly([[1, M(v)]]), L(a, v, b)), C2 = Poly([[c, M(v)]]);
      qs = S(v + '(' + psrc(L(a, v, b)) + ')', c ? mono(c, M(v)) : ''); P = padd(X, C2); ss = [S(psrc(X), c ? mono(c, M(v)) : ''), psrc(P)]; }
    else { c = nz(R, -9, 9); a = R.int(1, 6); b = nz(R, -9, 9); e = nz(R, -6, 6);
      qs = S(String(c), '-(' + psrc(L(a, v, b)) + ')', mono(e, M(v))); P = padd(Poly([[c]]), pscale(L(a, v, b), -1), Poly([[e, M(v)]]));
      ss = [S(String(c), psrc(pscale(L(a, v, b), -1)), mono(e, M(v))), psrc(P)]; }
  } else {
    if (V === 0) { var p = R.int(2, 6), q = nz(R, -9, 9), r = R.int(1, 5), s = nz(R, -9, 9);
      qs = S(mono(p, M(v)), '-[' + S(String(q), '-(' + psrc(L(r, v, s)) + ')') + ']');
      P = padd(Poly([[p, M(v)], [-q]]), L(r, v, s));
      ss = [S(mono(p, M(v)), '-[' + S(String(q), psrc(L(-r, v, -s))) + ']'), S(mono(p, M(v)), String(-q), mono(r, M(v)), String(s)), psrc(P)]; }
    else if (V === 1) { k = R.int(2, 7); var m = -R.int(2, 7); a = nz(R, -9, 9); b = nz(R, -9, 9);
      var A1 = pscale(L(1, v, a), k), B1 = pscale(L(1, v, b), m);
      qs = S(k + '(' + psrc(L(1, v, a)) + ')', m + '(' + psrc(L(1, v, b)) + ')'); P = padd(A1, B1); ss = [S(psrc(A1), psrc(B1)), psrc(P)]; }
    else { var pr = v2(R, o), x = pr[0], y = pr[1], a1 = R.int(1, 4), b1 = nz(R, -6, 6), a2 = R.int(1, 4), b2 = nz(R, -6, 6);
      var Q1 = pmul(Poly([[1, M(x)]]), L2(a1, x, b1, y)), Q2 = pmul(Poly([[-1, M(y)]]), L2(a2, x, b2, y));
      qs = S(x + '(' + psrc(L2(a1, x, b1, y)) + ')', '-' + y + '(' + psrc(L2(a2, x, b2, y)) + ')'); P = padd(Q1, Q2); ss = [S(psrc(Q1), psrc(Q2)), psrc(P)]; }
  }
  if (!nterms(P)) return null;
  return { qs: qs, ss: ss };
};

/* T4 Klammer mal Klammer */
G.T4 = function (R, d, o) {
  var V = variant(o, d === 0 ? 1 : d === 1 ? 2 : 3), v = v1(R, o), A, B, C, qs, ss, P;
  if (d === 0) { var p0 = nz(R, -9, 9), q0 = nz(R, -9, 9); if (Math.abs(p0) === Math.abs(q0)) return null; A = L(1, v, p0); B = L(1, v, q0); }
  else if (d === 1) {
    if (V === 0) { A = L(R.int(1, 5), v, nz(R, -9, 9)); B = L(R.int(1, 5), v, nz(R, -9, 9)); if (terms(A)[0].c.eq(1) && terms(B)[0].c.eq(1)) return null; }
    else { var p = v2(R, o); A = L2(R.int(1, 4), p[0], nz(R, -6, 6), p[1]); B = L2(R.int(1, 4), p[0], nz(R, -6, 6), p[1]); }
  } else {
    if (V === 0) { A = L(1, v, nz(R, -5, 5)); B = Poly([[1, M(v, 2)], [nz(R, -5, 5), M(v)], [nz(R, -9, 9)]]); }
    else if (V === 1) { var pr = v2(R, o), k = R.int(1, 4);
      A = L2(1, pr[0], nz(R, -4, 4), pr[1]); B = L2(R.int(2, 4), pr[0], nz(R, -5, 5), pr[1]);
      var sub = Poly([[k, M(pr[0], 2)]]); P = padd(pmul(A, B), pscale(sub, -1));
      qs = '(' + psrc(A) + ')(' + psrc(B) + ') - ' + mono(k, M(pr[0], 2)); ss = [S(expand(A, B), '-' + mono(k, M(pr[0], 2))), psrc(P)];
      return nterms(P) ? { qs: qs, ss: ss } : null; }
    else { A = L(1, v, nz(R, -4, 4)); B = L(1, v, nz(R, -4, 4)); C = L(1, v, nz(R, -4, 4)); var AB = pmul(A, B);
      P = pmul(AB, C); qs = '(' + psrc(A) + ')(' + psrc(B) + ')(' + psrc(C) + ')';
      ss = ['(' + expand(A, B) + ')(' + psrc(C) + ')', '(' + psrc(AB) + ')(' + psrc(C) + ')', expand(AB, C), psrc(P)];
      return { qs: qs, ss: ss }; }
  }
  P = pmul(A, B); qs = '(' + psrc(A) + ')(' + psrc(B) + ')'; ss = [expand(A, B), psrc(P)];
  return { qs: qs, ss: ss };
};

/* T5 Ausklammern (so viel wie möglich) */
G.T5 = function (R, d, o) {
  var V = variant(o, d === 0 ? 1 : 3), v = v1(R, o), g, Gm, In, a, b, c;
  var times = function (Gs, P) { return S(terms(P).map(function (t) { var m = mono(t.c, t.m), neg = m.charAt(0) === '-'; return (neg ? '-' : '') + Gs + ' * ' + (neg ? m.slice(1) : m); })); };
  if (d === 0) { g = R.int(2, 9); a = R.int(1, 9); b = nz(R, -9, 9); if (gcd(a, b) > 1) return null; Gm = String(g); In = L(a, v, b); }
  else if (d === 1) {
    if (V === 0) { g = R.int(1, 6); a = R.int(1, 6); b = nz(R, -9, 9); if (gcd(a, b) > 1 || (g === 1 && a === 1)) return null; Gm = mono(g, M(v)); In = L(a, v, b); }
    else if (V === 1) { g = -R.int(2, 6); a = R.int(1, 6); b = R.int(1, 9); if (gcd(a, b) > 1) return null; Gm = String(g); In = L(a, v, b);
      return { qs: psrc(pscale(In, g)), ss: [g + '(' + psrc(In) + ')'] }; }
    else { g = R.int(1, 5); b = nz(R, -6, 6); c = nz(R, -6, 6); if (g === 1 && R.f() < 0.5) return null; Gm = mono(g, M(v, R.int(1, 2))); In = Poly([[1, M(v, 2)], [b, M(v)], [c]]); }
  } else {
    var pr = v2(R, o), x = pr[0], y = pr[1];
    if (V === 0) { g = R.int(2, 6); a = R.int(1, 5); b = nz(R, -5, 5); if (gcd(a, b) > 1) return null; Gm = mono(g, mmul(M(x), M(y))); In = L2(a, x, b, y); }
    else if (V === 1) { c = nz(R, -9, 9); var k = nz(R, -9, 9), Pq = L(1, y, c), s = R.sign();
      var qs = S(x + '(' + psrc(Pq) + ')', (s * k < 0 ? '-' : '') + Math.abs(k) + '(' + psrc(Pq) + ')');
      return { qs: qs, ss: ['(' + psrc(Pq) + ')(' + S(x, String(s * k)) + ')'] }; }
    else { g = R.int(1, 4) * 2; a = R.int(1, 3); b = nz(R, -3, 3); c = nz(R, -3, 3); if (gcd(gcd(a, b), c) > 1) return null; Gm = mono(g / 2, mmul(M(x), M(y))); In = Poly([[a, M(x)], [b, M(y)], [c]]); }
  }
  var Gp = pmul(Poly([[1]]), parsePoly(Gm)), P = pmul(Gp, In);
  return { qs: psrc(P), ss: [times(Gm, In), Gm + '(' + psrc(In) + ')'] };
};
/* Monom aus Quelltext wie „3x^{2}y“ (nur für Ausklammern) */
function parsePoly(s) {
  var m = /^(-?\d*)((?:[a-z](?:\^\{\d+\})?)*)$/.exec(s), c = m[1] === '' ? 1 : m[1] === '-' ? -1 : +m[1], mm = {}, re = /([a-z])(?:\^\{(\d+)\})?/g, r;
  while ((r = re.exec(m[2]))) mm[r[1]] = (mm[r[1]] || 0) + (r[2] ? +r[2] : 1);
  return Poly([[c, mm]]);
}

/* T6 Binomische Formeln anwenden */
G.T6 = function (R, d, o) {
  var V = variant(o, d === 2 ? 3 : 3), v = v1(R, o), s = R.sign(), A, B, a, b, P, qs, ss;
  if (d === 0) {
    b = R.int(1, 9);
    if (V < 2) { s = V ? -1 : 1; P = pmul(L(1, v, s * b), L(1, v, s * b)); qs = '(' + S(v, String(s * b)) + ')^{2}';
      ss = [S(v + '^{2}', (s < 0 ? '-' : '') + '2 * ' + v + ' * ' + b, b + '^{2}'), psrc(P)]; }
    else { P = pmul(L(1, v, b), L(1, v, -b)); qs = '(' + S(v, String(b)) + ')(' + S(v, String(-b)) + ')'; ss = [S(v + '^{2}', '-' + b + '^{2}'), psrc(P)]; }
    return { qs: qs, ss: ss };
  }
  if (d === 1) {
    a = R.int(2, 5); b = R.int(1, 9);
    var two = R.f() < 0.4, w = two ? v2(R, o) : [v, null], Ap = Poly([[a, M(w[0])]]), Bp = two ? Poly([[b, M(w[1])]]) : Poly([[b]]);
    A = psrc(Ap); B = psrc(Bp);
    if (V < 2) { s = V ? -1 : 1; var Sm = padd(Ap, pscale(Bp, s)); P = pmul(Sm, Sm); qs = '(' + psrc(Sm) + ')^{2}';
      ss = [S(sqr(A), (s < 0 ? '-' : '') + '2 * ' + A + ' * ' + B, sqr(B)), psrc(P)]; }
    else { var Pl = padd(Ap, Bp), Mi = padd(Ap, pscale(Bp, -1)); P = pmul(Pl, Mi); qs = '(' + psrc(Pl) + ')(' + psrc(Mi) + ')'; ss = [S(sqr(A), '-' + sqr(B)), psrc(P)]; }
    return { qs: qs, ss: ss };
  }
  if (V === 0) { var h = F(R.pick([1, 1, 3]), R.pick([2, 3, 4])); if (h.isInt()) return null; b = R.int(1, 6);
    Ap = Poly([[h, M(v)]]); A = psrc(Ap); var S0 = padd(Ap, Poly([[s * b]])); P = pmul(S0, S0); qs = '(' + psrc(S0) + ')^{2}';
    ss = ['(' + A + ')^{2}' + (s < 0 ? ' - ' : ' + ') + '2 * ' + A + ' * ' + b + ' + ' + b + '^{2}', psrc(P)]; }
  else if (V === 1) { b = R.int(1, 9); var S1 = padd(Poly([[1, M(v, 2)]]), Poly([[s * b]])); P = pmul(S1, S1); qs = '(' + psrc(S1) + ')^{2}';
    ss = [S('(' + v + '^{2})^{2}', (s < 0 ? '-' : '') + '2 * ' + v + '^{2} * ' + b, b + '^{2}'), psrc(P)]; }
  else { var p = R.int(1, 6), q = R.int(1, 6), X = pmul(L(1, v, p), L(1, v, p)), Y = pmul(L(1, v, -q), L(1, v, -q)); P = padd(X, pscale(Y, -1));
    qs = '(' + psrc(L(1, v, p)) + ')^{2} - (' + psrc(L(1, v, -q)) + ')^{2}';
    ss = [psrc(X) + ' - (' + psrc(Y) + ')', S(psrc(X), psrc(pscale(Y, -1))), psrc(P)]; }
  return { qs: qs, ss: ss };
};

/* T7 Binomische Formeln rückwärts: als Produkt schreiben (gap: Lücken füllen) */
G.T7 = function (R, d, o) {
  var V, v = v1(R, o), s = R.sign(), a, b, A, B, Ap, Bp, P;
  if (o.gap) {
    V = variant(o, 3); a = R.int(1, 4); b = R.int(1, 9); A = mono(a, M(v)); Ap = Poly([[a, M(v)]]);
    var Sg = padd(Ap, Poly([[s * b]])), SQ = terms(pmul(Sg, Sg));
    if (V === 0) return { gap: true, qs: '(' + S(A, (s < 0 ? '-' : '') + 'box') + ')^{2} = ' + S(mono(SQ[0].c, SQ[0].m), (s < 0 ? '-' : '') + 'box', String(b * b)), ss: ['(' + psrc(Sg) + ')^{2} = ' + psrc(pmul(Sg, Sg))] };
    if (V === 1) return { gap: true, qs: '(' + S('box', String(s * b)) + ')^{2} = ' + S(mono(SQ[0].c, SQ[0].m), mono(SQ[1].c, SQ[1].m), 'box'), ss: ['(' + psrc(Sg) + ')^{2} = ' + psrc(pmul(Sg, Sg))] };
    var Pl = padd(Ap, Poly([[b]])), Mi = padd(Ap, Poly([[-b]]));
    return { gap: true, qs: '(' + S(A, 'box') + ')(' + S(A, '-box') + ') = ' + S(mono(a * a, M(v, 2)), '-box'), ss: ['(' + psrc(Pl) + ')(' + psrc(Mi) + ') = ' + psrc(pmul(Pl, Mi))] };
  }
  if (d === 0) {
    V = variant(o, 3); b = R.int(1, 10);
    if (V === 0) return { qs: S(v + '^{2}', String(-b * b)), ss: [S(v + '^{2}', '-' + b + '^{2}'), '(' + S(v, String(b)) + ')(' + S(v, String(-b)) + ')'] };
    s = V === 1 ? 1 : -1; var Q = L(1, v, s * b);
    return { qs: psrc(pmul(Q, Q)), ss: [S(v + '^{2}', (s < 0 ? '-' : '') + '2 * ' + b + ' * ' + v, b + '^{2}'), '(' + psrc(Q) + ')^{2}'] };
  }
  if (d === 1) {
    V = variant(o, 2); a = R.int(2, 5); b = R.int(1, 9);
    var two = R.f() < 0.4, w = two ? v2(R, o) : [v, null]; Ap = Poly([[a, M(w[0])]]); Bp = two ? Poly([[b, M(w[1])]]) : Poly([[b]]); A = psrc(Ap); B = psrc(Bp);
    if (gcd(a, b) > 1) return null;
    if (V === 0) { var S2 = padd(Ap, pscale(Bp, s)); return { qs: psrc(pmul(S2, S2)), ss: [S(sqr(A), (s < 0 ? '-' : '') + '2 * ' + A + ' * ' + B, sqr(B)), '(' + psrc(S2) + ')^{2}'] }; }
    var P2 = padd(Ap, Bp), M2 = padd(Ap, pscale(Bp, -1));
    return { qs: psrc(pmul(P2, M2)), ss: [S(sqr(A), '-' + sqr(B)), '(' + psrc(P2) + ')(' + psrc(M2) + ')'] };
  }
  V = variant(o, 4);
  if (V === 0) { var pr = v2(R, o); a = R.int(2, 5); b = R.int(2, 5); if (gcd(a, b) > 1) return null;
    Ap = Poly([[a, M(pr[0])]]); Bp = Poly([[b, M(pr[1])]]); A = psrc(Ap); B = psrc(Bp); var S3 = padd(Ap, pscale(Bp, s));
    return { qs: psrc(pmul(S3, S3)), ss: [S(sqr(A), (s < 0 ? '-' : '') + '2 * ' + A + ' * ' + B, sqr(B)), '(' + psrc(S3) + ')^{2}'] }; }
  var k = R.int(2, 5); b = R.int(1, 6);
  if (V === 1) { P = Poly([[1, M(v, 2)], [-b * b]]); return { qs: psrc(pscale(P, k)), ss: [k + '(' + psrc(P) + ')', k + '(' + psrc(L(1, v, b)) + ')(' + psrc(L(1, v, -b)) + ')'] }; }
  if (V === 2) { var Q2 = L(1, v, s * b); P = pmul(Q2, Q2); return { qs: psrc(pscale(P, k)), ss: [k + '(' + psrc(P) + ')', k + '(' + psrc(Q2) + ')^{2}'] }; }
  b = R.int(1, 3); var b2 = b * b;
  return { qs: S(v + '^{4}', String(-b2 * b2)), ss: ['(' + S(v + '^{2}', String(b2)) + ')(' + S(v + '^{2}', String(-b2)) + ')', '(' + S(v + '^{2}', String(b2)) + ')(' + psrc(L(1, v, b)) + ')(' + psrc(L(1, v, -b)) + ')'] };
};

/* T8 Bruchterme vereinfachen (Experte mit Definitionsmenge) */
G.T8 = function (R, d, o) {
  var v = o.v || R.pick(['x', 'x', 'a', 'y', 'z']), V, a, b, c, g, k;
  var fr = function (n, dd) { return 'frac(' + n + ', ' + dd + ')'; };
  var fmv = function (C, e) { var m = {}; m[v] = e; return fm(C, m); };
  if (d === 0) {
    V = variant(o, 3);
    if (V === 0) { g = R.int(2, 6); a = R.int(1, 5); b = R.int(1, 5); if (gcd(a, b) > 1) return null; var p = R.int(2, 4), q = R.int(1, p - 1);
      return { qs: fr(mono(g * a, M(v, p)), mono(g * b, M(v, q))), ss: [fr(mono(g, M(v, q)) + ' * ' + mono(a, M(v, p - q)), mono(g, M(v, q)) + ' * ' + b), fmv(F(a, b), p - q)] }; }
    if (V === 1) { a = R.int(1, 9); b = nz(R, -9, 9); if (a + b === 0) return null;
      return { qs: S(fr(a, v), (b < 0 ? '-' : '') + fr(Math.abs(b), v)), ss: [fr(S(String(a), String(b)), v), fmv(F(a + b), -1)] }; }
    a = R.int(1, 9); b = R.int(2, 9); if (gcd(a, b) > 1 && R.f() < 0.5) return null;
    return { qs: fr(a, v) + ' * ' + fr(v, b), ss: [fr(a + ' * ' + v, v + ' * ' + b), fs(F(a, b))] };
  }
  if (d === 1) {
    V = variant(o, 4);
    if (V === 0) { a = R.int(1, 9); b = nz(R, -9, 9); k = R.int(2, 5); var n = a * k + b; if (!n) return null;
      var ss = [S(fr(a * k, k + v), (b < 0 ? '-' : '') + fr(Math.abs(b), k + v)), fr(n, k + v)], res = fmv(F(n, k), -1);
      if (res !== ss[1]) ss.push(res);
      return { qs: S(fr(a, v), (b < 0 ? '-' : '') + fr(Math.abs(b), k + v)), ss: ss }; }
    if (V === 1) { g = R.int(2, 9); c = nz(R, -9, 9); var Lc = L(1, v, c);
      return { qs: fr(psrc(pscale(Lc, g)), psrc(Lc)), ss: [fr(g + '(' + psrc(Lc) + ')', psrc(Lc)), String(g)] }; }
    if (V === 2) { a = R.int(1, 9); b = R.int(2, 9); c = R.int(1, 9);
      return { qs: fr(mono(a, M(v)), b) + ' * ' + fr(c, v + '^{2}'), ss: [fr(mono(a, M(v)) + ' * ' + c, b + ' * ' + v + '^{2}'), fmv(F(a * c, b), -1)] }; }
    a = R.int(1, 9); b = R.int(2, 9);
    return { qs: fr(a, v) + ' : ' + fr(b, v + '^{2}'), ss: [fr(a, v) + ' * ' + fr(v + '^{2}', b), fmv(F(a, b), 1)] };
  }
  V = variant(o, 4); c = R.int(1, 6);
  var VP = L(1, v, c), VM = L(1, v, -c), den2 = '(' + psrc(VM) + ')(' + psrc(VP) + ')';
  if (V === 0) { var up = R.f() < 0.5;
    return { qs: fr(psrc(pmul(VP, VM)), psrc(up ? VP : VM)), ss: [fr('(' + psrc(VP) + ')(' + psrc(VM) + ')', psrc(up ? VP : VM)), psrc(up ? VM : VP)], D: [up ? -c : c], dv: v }; }
  if (V === 1) { k = R.int(1, 4); var plus = R.f() < 0.5, kp = k === 1 ? psrc(VP) : k + '(' + psrc(VP) + ')', km = k === 1 ? psrc(VM) : k + '(' + psrc(VM) + ')';
    var Num = padd(pscale(VP, k), pscale(VM, plus ? k : -k));
    return { qs: S(fr(k, psrc(VM)), (plus ? '' : '-') + fr(k, psrc(VP))),
      ss: [S(fr(kp, den2), (plus ? '' : '-') + fr(km, den2)), fr(S(psrc(pscale(VP, k)), plus ? psrc(pscale(VM, k)) : '-(' + psrc(pscale(VM, k)) + ')'), den2), fr(psrc(Num), den2), fr(psrc(Num), psrc(pmul(VM, VP)))], D: [-c, c], dv: v }; }
  if (V === 2) { var sg = R.sign(), A = sg > 0 ? VP : VM, B = sg > 0 ? VM : VP;
    return { qs: fr(psrc(pmul(A, A)), psrc(pmul(VP, VM))), ss: [fr('(' + psrc(A) + ')^{2}', '(' + psrc(A) + ')(' + psrc(B) + ')'), fr(psrc(A), psrc(B))], D: [-c, c], dv: v }; }
  k = R.int(2, 9); var C = nz(R, -6, 6), W = L(1, v, C);
  return { qs: fr(psrc(pscale(W, k)), psrc(pmul(Poly([[1, M(v)]]), W))), ss: [fr(k + '(' + psrc(W) + ')', v + '(' + psrc(W) + ')'), fr(k, v)], D: [-C, 0], dv: v };
};

/* T9 Potenzgesetze */
G.T9 = function (R, d, o) {
  var V = variant(o, 4), v = v1(R, o), pw = v2(R, o), w = pw[0] === v ? pw[1] : pw[0], a = R.int(2, 6), b = R.int(2, 5), c = R.int(1, 4), k, m, K;
  var P = function (x, e) { return e === 1 ? x : x + '^{' + e + '}'; };
  if (d === 0) {
    if (V === 0) return { qs: P(v, a) + ' * ' + P(v, b), ss: [v + '^{' + a + ' + ' + b + '}', P(v, a + b)] };
    if (V === 1) return { qs: '(' + P(v, a) + ')^{' + b + '}', ss: [v + '^{' + a + ' * ' + b + '}', P(v, a * b)] };
    if (V === 2) return { qs: P(v, a + b) + ' : ' + P(v, b), ss: [v + '^{' + (a + b) + ' - ' + b + '}', P(v, a)] };
    return { qs: P(v, a) + ' * ' + P(w, b) + ' * ' + P(v, c), ss: [msrc(mmul(M(v, a + c), M(w, b)))] };
  }
  if (d === 1) {
    if (V === 0) { k = R.int(2, 4); b = R.int(2, 3); K = Math.pow(k, b);
      return { qs: '(' + k + P(v, a) + ')^{' + b + '} * ' + P(v, c), ss: [k + '^{' + b + '} * ' + v + '^{' + a + ' * ' + b + '} * ' + P(v, c), K + v + '^{' + a * b + ' + ' + c + '}', K + P(v, a * b + c)] }; }
    if (V === 1) { var e1 = R.int(1, 3);
      return { qs: P(v, a + c) + P(w, b + e1) + ' : (' + P(v, c) + P(w, e1) + ')', ss: [v + '^{' + (a + c) + ' - ' + c + '}' + w + '^{' + (b + e1) + ' - ' + e1 + '}', msrc(mmul(M(v, a), M(w, b)))] }; }
    if (V === 2) { m = R.int(2, 5); k = m * R.int(2, 5);
      return { qs: 'frac(' + k + P(v, a + c) + ', ' + m + P(v, c) + ')', ss: ['frac(' + k + ', ' + m + ') * ' + v + '^{' + (a + c) + ' - ' + c + '}', mono(k / m, M(v, a))] }; }
    return { qs: '(' + v + w + ')^{' + a + '} * ' + P(v, c), ss: [P(v, a) + P(w, a) + ' * ' + P(v, c), msrc(mmul(M(v, a + c), M(w, a)))] };
  }
  if (V === 0) { var pr = R.pick([[2, 5, 5], [2, 5, 4], [4, 5, 3], [2, 3, 4], [5, 4, 2], [2, 50, 2]]), n = R.int(2, pr[2]), base = pr[0] * pr[1];
    return { qs: pr[0] + '^{' + n + '} * ' + pr[1] + '^{' + n + '}', ss: ['(' + pr[0] + ' * ' + pr[1] + ')^{' + n + '}', base + '^{' + n + '}', String(Math.pow(base, n))] }; }
  if (V === 1) { k = R.int(2, 3); var nn = R.int(2, 3); K = Math.pow(k, nn); m = R.pick([k, K / k, 1].filter(function (x) { return x > 1; })) || k; var a1 = R.int(1, 3), b1 = R.int(1, 2), c1 = R.int(1, a1 * nn - 1), e2 = R.int(1, b1 * nn - 1);
    return { qs: '(' + k + P(v, a1) + P(w, b1) + ')^{' + nn + '} : (' + m + P(v, c1) + P(w, e2) + ')', ss: [K + v + '^{' + a1 * nn + '}' + w + '^{' + b1 * nn + '} : (' + m + P(v, c1) + P(w, e2) + ')', 'frac(' + K + ', ' + m + ') * ' + v + '^{' + a1 * nn + ' - ' + c1 + '}' + w + '^{' + b1 * nn + ' - ' + e2 + '}', mono(K / m, mmul(M(v, a1 * nn - c1), M(w, b1 * nn - e2)))] }; }
  if (V === 2) { k = R.int(2, 5); K = k * k; m = R.pick([2, 3, 4, 6].filter(function (x) { return K % x === 0; })) || 1; if (m === 1) return null; var a2 = R.int(1, 3), b2 = R.int(1, 3), c2 = R.int(1, 2 * a2 + b2 - 1);
    return { qs: 'frac((' + k + P(v, a2) + ')^{2} * ' + P(v, b2) + ', ' + m + P(v, c2) + ')', ss: ['frac(' + K + v + '^{' + 2 * a2 + '} * ' + P(v, b2) + ', ' + m + P(v, c2) + ')', 'frac(' + K + P(v, 2 * a2 + b2) + ', ' + m + P(v, c2) + ')', mono(K / m, M(v, 2 * a2 + b2 - c2))] }; }
  var x1 = R.int(2, 5), x2 = R.int(2, 4), y1 = R.int(2, 3), y2 = R.int(2, 3); if (x1 * x2 <= y1 * y2) return null;
  return { qs: '(' + P(v, x1) + ')^{' + x2 + '} : (' + P(v, y1) + ')^{' + y2 + '}', ss: [P(v, x1 * x2) + ' : ' + P(v, y1 * y2), v + '^{' + x1 * x2 + ' - ' + y1 * y2 + '}', P(v, x1 * x2 - y1 * y2)] };
};

/* T10 Negative Exponenten und Exponent 0 */
G.T10 = function (R, d, o) {
  var V = variant(o, 4), v = v1(R, o), pw = v2(R, o), w = pw[0] === v ? pw[1] : pw[0], k, n, a, b, K;
  if (d === 0) {
    if (V === 0) { k = R.int(2, 5); n = R.int(1, k === 2 ? 5 : k === 3 ? 4 : 3); K = Math.pow(k, n); return { qs: k + '^{-' + n + '}', ss: n === 1 ? ['frac(1, ' + k + ')'] : ['frac(1, ' + k + '^{' + n + '})', 'frac(1, ' + K + ')'] }; }
    if (V === 1) { k = R.int(1, 9); n = R.int(1, 5); return { qs: mono(k, M(v, -n)), ss: [fm(k, M(v, -n))] }; }
    if (V === 2) { k = R.int(2, 9); return { qs: S(k + ' * ' + v + '^{0}', R.int(2, 9) + '^{0}'), ss: [k + ' * 1 + 1', String(k + 1)] }; }
    n = R.int(2, 5); return { qs: 'frac(1, ' + v + '^{-' + n + '})', ss: [v + '^{' + n + '}'] };
  }
  if (d === 1) {
    if (V === 0) { a = R.int(1, 6); b = R.int(1, 6); if (a === b) return null; return { qs: v + '^{-' + a + '} * ' + v + '^{' + b + '}', ss: [v + '^{-' + a + ' + ' + b + '}', pe(v, b - a), fm(1, M(v, b - a))].filter(function (x, i, arr) { return arr.indexOf(x) === i; }) }; }
    if (V === 1) { k = R.int(2, 5); a = R.int(1, 3); return { qs: '(' + k + v + '^{-' + a + '})^{2}', ss: [k + '^{2}' + v + '^{-' + 2 * a + '}', fm(k * k, M(v, -2 * a))] }; }
    if (V === 2) { a = R.int(1, 4); b = a + R.int(1, 4); return { qs: 'frac(' + (a === 1 ? v : v + '^{' + a + '}') + ', ' + v + '^{' + b + '})', ss: [v + '^{' + a + ' - ' + b + '}', v + '^{' + (a - b) + '}', fm(1, M(v, a - b))] }; }
    a = R.int(1, 6); b = R.int(1, 6); if (a === b) return null;
    return { qs: v + '^{-' + a + '} : ' + v + '^{-' + b + '}', ss: [v + '^{-' + a + ' - (-' + b + ')}', pe(v, b - a), fm(1, M(v, b - a))].filter(function (x, i, arr) { return arr.indexOf(x) === i; }) };
  }
  if (V === 0) { k = R.int(2, 3); a = R.int(1, 3); n = R.int(2, 3); K = Math.pow(k, n);
    return { qs: '(' + k + v + '^{-' + a + '}' + w + ')^{-' + n + '}', ss: [k + '^{-' + n + '}' + v + '^{' + a * n + '}' + w + '^{-' + n + '}', fm(F(1, K), mmul(M(v, a * n), M(w, -n)))] }; }
  if (V === 1) { var p = R.int(1, 5), q = R.int(2, 6); if (gcd(p, q) > 1 || p === q) return null; n = R.int(1, 3); if (n === 1 && R.f() < 0.5) n = 2;
    return { qs: '(frac(' + p + ',' + q + '))^{-' + n + '}', ss: [(n === 1 ? fs(F(q, p)) : '(' + fs(F(q, p)) + ')^{' + n + '}'), fs(F(q, p).pow(n))].filter(function (x, i, arr) { return arr.indexOf(x) === i; }) }; }
  if (V === 2) { a = R.int(1, 4); b = R.int(1, 4); var c = R.int(1, 4), e = R.int(1, 3);
    return { qs: 'frac(' + v + '^{-' + a + '}' + pe(w, b) + ', ' + pe(v, c) + w + '^{-' + e + '})', ss: [v + '^{-' + a + ' - ' + c + '}' + w + '^{' + b + ' + ' + e + '}', fm(1, mmul(M(v, -(a + c)), M(w, b + e)))] }; }
  k = R.pick([2, 3, 5, 10]); a = R.int(2, 4); b = a + R.int(1, 3);
  return { qs: k + '^{-' + a + '} * ' + k + '^{' + b + '}', ss: [k + '^{-' + a + ' + ' + b + '}', k + '^{' + (b - a) + '}', String(Math.pow(k, b - a))].filter(function (x, i, arr) { return arr.indexOf(x) === i; }) };
};

function pe(v, e) { return e === 1 ? v : v + '^{' + e + '}'; }

/* T11 Wurzelgesetze */
var SQ = [4, 9, 16, 25, 36, 49, 64, 81, 100];
G.T11 = function (R, d, o) {
  var V = variant(o, 4), v = v1(R, o), pw = v2(R, o), w = pw[0] === v ? pw[1] : pw[0], p, q, k, m, a, b, n;
  if (d === 0) {
    if (V === 0) { p = R.pick(SQ); q = R.pick(SQ); if (p === q) return null; return { qs: 'sqrt(' + p + ' * ' + q + ')', ss: ['sqrt(' + p + ') * sqrt(' + q + ')', Math.sqrt(p) + ' * ' + Math.sqrt(q), String(Math.sqrt(p * q))] }; }
    if (V === 1) { a = R.pick([2, 3, 5, 6, 8, 12, 18, 20, 27, 32, 50]); var t = R.int(1, 4), mm = sqf(a)[1]; b = mm * t * t; if (a === b) return null;
      return { qs: 'sqrt(' + a + ') * sqrt(' + b + ')', ss: ['sqrt(' + a + ' * ' + b + ')', 'sqrt(' + a * b + ')', String(Math.sqrt(a * b))] }; }
    if (V === 2) { k = R.int(2, 6); m = R.pick([2, 3, 5, 6, 7]); n = k * k * m; if (n > 200) return null;
      return { qs: 'sqrt(' + n + ')', ss: ['sqrt(' + k * k + ' * ' + m + ')', 'sqrt(' + k * k + ') * sqrt(' + m + ')', rs(k, m)] }; }
    p = R.pick(SQ); q = R.pick(SQ); if (p === q) return null;
    return { qs: 'sqrt(frac(' + p + ',' + q + '))', ss: ['frac(sqrt(' + p + '), sqrt(' + q + '))', fs(F(Math.sqrt(p), Math.sqrt(q)))] };
  }
  if (d === 1) {
    if (V === 0) { m = R.pick([2, 3, 5, 7]); a = nz(R, -6, 6); b = nz(R, -6, 6); k = R.int(2, 4); var cc = a + b - k; if (!cc) return null;
      return { qs: S(rs(a, m), rs(b, m), '-sqrt(' + k * k * m + ')'), ss: [S(rs(a, m), rs(b, m), rs(-k, m)), rs(cc, m)] }; }
    if (V === 1) { if (R.f() < 0.5) { k = R.int(2, 9); return { qs: 'sqrt(' + k * k + v + '^{2})', ss: ['sqrt(' + k * k + ') * sqrt(' + v + '^{2})', k + v] }; }
      return { qs: 'sqrt(' + msrc(mmul(M(v, 2), M(w))) + ')', ss: ['sqrt(' + v + '^{2}) * sqrt(' + w + ')', v + 'sqrt(' + w + ')'] }; }
    if (V === 2) { b = R.pick([2, 3, 5, 6, 7]); var r2 = R.int(2, 5); a = b * r2 * r2;
      return { qs: 'frac(sqrt(' + a + '), sqrt(' + b + '))', ss: ['sqrt(frac(' + a + ', ' + b + '))', 'sqrt(' + r2 * r2 + ')', String(r2)] }; }
    m = R.pick([2, 3, 5]); k = R.int(2, 4); n = k * k * m;
    var divs = []; for (var i = 2; i < n; i++) if (n % i === 0 && sqf(i)[0] === 1 && sqf(n / i)[0] === 1 && i < n / i) divs.push(i);
    if (!divs.length) return null; a = R.pick(divs); b = n / a;
    return { qs: 'sqrt(' + a + ') * sqrt(' + b + ')', ss: ['sqrt(' + a + ' * ' + b + ')', 'sqrt(' + n + ')', 'sqrt(' + k * k + ' * ' + m + ')', rs(k, m)] };
  }
  if (V === 0) { var pq = R.shuffle([2, 3, 5, 7]); p = pq[0]; q = pq[1]; var s = R.sign(), sg = s < 0 ? '-' : '';
    return { qs: '(' + S('sqrt(' + p + ')', sg + 'sqrt(' + q + ')') + ')^{2}', ss: [S('(sqrt(' + p + '))^{2}', sg + '2 * sqrt(' + p + ') * sqrt(' + q + ')', '(sqrt(' + q + '))^{2}'), S(String(p), sg + '2sqrt(' + p * q + ')', String(q)), S(String(p + q), sg + '2sqrt(' + p * q + ')')] }; }
  if (V === 1) { p = R.pick([2, 3, 5, 6, 7, 10, 11]); k = R.int(1, 3); var sw = R.f() < 0.5;
    return { qs: sw ? '(sqrt(' + p + ') + ' + k + ')(sqrt(' + p + ') - ' + k + ')' : '(sqrt(' + p + ') - ' + k + ')(sqrt(' + p + ') + ' + k + ')', ss: ['(sqrt(' + p + '))^{2} - ' + k + '^{2}', p + ' - ' + k * k, String(p - k * k)] }; }
  if (V === 2) { if (R.f() < 0.5) return { qs: 'sqrt(' + msrc(mmul(M(v, 3), M(w, 2))) + ')', ss: ['sqrt(' + v + '^{2} * ' + v + ' * ' + w + '^{2})', msrc(mmul(M(v), M(w))) + 'sqrt(' + v + ')'] };
    k = R.int(2, 6); return { qs: 'sqrt(' + k * k + v + '^{3})', ss: ['sqrt(' + k * k + ' * ' + v + '^{2} * ' + v + ')', k + v + 'sqrt(' + v + ')'] }; }
  b = R.pick([2, 3, 5, 6]); var cq = R.pick([4, 9, 16, 25, 8, 12, 18, 20, 27, 50]); a = b * cq; var f = sqf(cq);
  return { qs: 'sqrt(' + a + ') : sqrt(' + b + ')', ss: ['sqrt(' + a + ' : ' + b + ')', 'sqrt(' + cq + ')', rs(f[0], f[1])].filter(function (x, i, arr) { return arr.indexOf(x) === i; }) };
};

/* T12 Gebrochene Exponenten: Wurzeln und Potenzen */
function rt(n, x) { return n === 2 ? 'sqrt(' + x + ')' : 'root(' + n + ', ' + x + ')'; }
function ex(f) { f = F.of(f); return f.isInt() ? String(f.n) : fs(f); }
function pv(v, f) { f = F.of(f); return f.eq(1) ? v : v + '^{' + ex(f) + '}'; }
G.T12 = function (R, d, o) {
  var V = variant(o, 4), v = v1(R, o), n, r, m, a, b;
  if (d === 0) {
    if (V === 0) { n = R.pick([2, 2, 3]); r = R.int(2, n === 2 ? 10 : 5); return { qs: Math.pow(r, n) + '^{frac(1,' + n + ')}', ss: [rt(n, Math.pow(r, n)), String(r)] }; }
    if (V === 1) return { qs: 'sqrt(' + v + ')', ss: [pv(v, F(1, 2))] };
    if (V === 2) { n = R.int(3, 5); return { qs: rt(n, v), ss: [pv(v, F(1, n))] }; }
    n = R.int(2, 5); return { qs: pv(v, F(1, n)), ss: [rt(n, v)] };
  }
  if (d === 1) {
    if (V === 0) { n = R.int(3, 5); m = R.int(2, n - 1); if (gcd(m, n) > 1) return null; return { qs: rt(n, v + '^{' + m + '}'), ss: [pv(v, F(m, n))] }; }
    if (V === 1) { a = R.int(2, 5); b = R.int(2, 5); if (a === b) return null; var su = F(1, a).add(F(1, b));
      return { qs: pv(v, F(1, a)) + ' * ' + pv(v, F(1, b)), ss: [v + '^{frac(1,' + a + ') + frac(1,' + b + ')}', v + '^{frac(' + b + ',' + a * b + ') + frac(' + a + ',' + a * b + ')}', pv(v, su)] }; }
    if (V === 2) { n = R.pick([2, 3]); r = R.int(2, n === 2 ? 7 : 4); m = R.int(2, 3); if (gcd(m, n) > 1) return null;
      return { qs: Math.pow(r, n) + '^{frac(' + m + ',' + n + ')}', ss: ['(' + rt(n, Math.pow(r, n)) + ')^{' + m + '}', r + '^{' + m + '}', String(Math.pow(r, m))] }; }
    var kk = R.int(1, 3);
    return { qs: 'sqrt(' + v + ') * ' + pv(v, F(kk)), ss: [pv(v, F(1, 2)) + ' * ' + pv(v, F(kk)), v + '^{frac(1,2) + ' + kk + '}', pv(v, F(2 * kk + 1, 2))] };
  }
  if (V === 0) { n = R.pick([2, 3]); r = R.int(2, n === 2 ? 6 : 4); m = R.int(1, 3); if (gcd(m, n) > 1) return null; var N = Math.pow(r, n), e = F(m, n);
    return { qs: N + '^{-' + ex(e) + '}', ss: ['frac(1, ' + N + '^{' + ex(e) + '})', 'frac(1, (' + rt(n, N) + ')^{' + m + '})', 'frac(1, ' + r + '^{' + m + '})', 'frac(1, ' + Math.pow(r, m) + ')'].filter(function (x) { return x.indexOf('^{1}') < 0; }) }; }
  if (V === 1) { var A = R.pick([[4, 3], [3, 2], [4, 1], [5, 2], [3, 1]]), B = R.pick([[2, 1], [3, 1], [4, 3], [3, 2]]); if (A[0] === B[0]) return null;
    var fa = F(A[1], A[0]), fb = F(B[1], B[0]), Lc = lcm(fa.d, fb.d);
    return { qs: rt(A[0], A[1] === 1 ? v : v + '^{' + A[1] + '}') + ' * ' + rt(B[0], B[1] === 1 ? v : v + '^{' + B[1] + '}'),
      ss: [pv(v, fa) + ' * ' + pv(v, fb), v + '^{frac(' + fa.n * Lc / fa.d + ',' + Lc + ') + frac(' + fb.n * Lc / fb.d + ',' + Lc + ')}', pv(v, fa.add(fb))] }; }
  if (V === 2) { var pq = R.pick([[3, 4, 8, 3], [2, 3, 3, 2], [3, 2, 4, 9], [5, 6, 3, 5], [2, 5, 5, 4], [4, 3, 3, 2]]), f1 = F(pq[0], pq[1]), f2 = F(pq[2], pq[3]);
    return { qs: '(' + pv(v, f1) + ')^{' + ex(f2) + '}', ss: [v + '^{' + ex(f1) + ' * ' + ex(f2) + '}', pv(v, f1.mul(f2))] }; }
  n = R.int(2, 5);
  return { qs: 'frac(' + v + ', ' + rt(n, v) + ')', ss: ['frac(' + v + '^{1}, ' + pv(v, F(1, n)) + ')', v + '^{1 - frac(1,' + n + ')}', pv(v, F(n - 1, n))] };
};

/* T13 Termwerte berechnen, Variable ersetzen */
function subst(tl, env) {          // tl: [{c, m}] Summanden; env: Variable -> F
  var line1 = S(tl.map(function (t) {
    var vs = Object.keys(t.m).sort(); if (!vs.length) return fs(t.c);
    var fac = vs.map(function (x) { var X = env[x], xs = fs(X), base = X.n < 0 || (!X.isInt() && t.m[x] > 1) ? '(' + xs + ')' : xs; return t.m[x] === 1 ? base : base + '^{' + t.m[x] + '}'; });
    var c = t.c, abs = c.n < 0 ? c.neg() : c;
    return (c.n < 0 ? '-' : '') + (abs.eq(1) ? '' : fs(abs) + ' * ') + fac.join(' * ');
  }));
  var vals = tl.map(function (t) { var r = t.c; for (var x in t.m) r = r.mul(env[x].pow(t.m[x])); return r; });
  var tot = vals.reduce(function (s, x) { return s.add(x); }, F(0));
  var line2 = S(vals.map(fs));
  return { lines: tl.length > 1 ? [line1, line2, fs(tot)] : [line1, fs(tot)], tot: tot };
}
G.T13 = function (R, d, o) {
  var V = variant(o, 2), v = v1(R, o), tl, env = {}, X, P;
  if (d === 0) {
    X = F(R.int(2, 5)); if (R.f() < 0.6) X = X.neg();
    tl = V ? [{ c: F(nz(R, -9, 9)), m: M(v) }, { c: F(nz(R, -9, 9)), m: {} }] : [{ c: F(R.pick([-4, -3, -2, 2, 3, 4])), m: M(v, 2) }, { c: F(nz(R, -9, 9)), m: M(v) }, { c: F(R.int(-9, 9)), m: {} }];
    tl = tl.filter(function (t) { return !t.c.isZero(); }); env[v] = X;
  } else if (d === 1) {
    if (V === 0) { X = F(R.sign(), R.pick([2, 3])); var k = X.d;
      tl = [{ c: F(k * nz(R, -3, 3)), m: M(v, 2) }, { c: F(nz(R, -9, 9)), m: M(v) }, { c: F(R.int(-9, 9)), m: {} }].filter(function (t) { return !t.c.isZero(); }); env[v] = X; }
    else { var pr = v2(R, o); env[pr[0]] = F(R.sign() * R.int(2, 5)); env[pr[1]] = F(R.sign() * R.int(2, 5));
      tl = R.f() < 0.5 ? [{ c: F(R.pick([-4, -3, -2, 2, 3, 4])), m: M(pr[0], 2) }, { c: F(nz(R, -9, 9)), m: M(pr[1]) }] : [{ c: F(nz(R, -5, 5)), m: mmul(M(pr[0]), M(pr[1])) }, { c: F(R.pick([-9, -5, -3, -2, 2, 3, 5, 9])), m: M(pr[1], 2) }, { c: F(nz(R, -9, 9)), m: {} }]; }
  } else {
    if (V === 0) {
      var p = R.int(1, 6), q = R.int(1, 6), E = R.int(0, 2), qs, ss;
      X = F(R.pick([11, 12, 13, 15, 17, 19, 21, 25, -11, -13, -15]));
      if (E === 0) { var A = pmul(L(1, v, p), L(1, v, p)), B = pmul(L(1, v, -p), L(1, v, -p)); P = padd(A, pscale(B, -1));
        qs = '(' + psrc(L(1, v, p)) + ')^{2} - (' + psrc(L(1, v, -p)) + ')^{2}'; ss = [psrc(A) + ' - (' + psrc(B) + ')', S(psrc(A), psrc(pscale(B, -1))), psrc(P)]; }
      else if (E === 1) { var AB = pmul(L(1, v, p), L(1, v, -p)); P = padd(AB, Poly([[-1, M(v, 2)], [q, M(v)]]));
        qs = '(' + psrc(L(1, v, p)) + ')(' + psrc(L(1, v, -p)) + ') - ' + v + '^{2} + ' + mono(q, M(v)); ss = [S(psrc(AB), '-' + v + '^{2}', mono(q, M(v))), psrc(P)]; }
      else { var k1 = R.int(2, 6), k2 = R.int(2, 6); var A1 = pscale(L(1, v, -p), k1), B1 = pscale(L(1, v, q), -k2); P = padd(A1, B1); if (!nterms(P) || !terms(P)[0].m[v]) return null;
        qs = S(k1 + '(' + psrc(L(1, v, -p)) + ')', '-' + k2 + '(' + psrc(L(1, v, q)) + ')'); ss = [S(psrc(A1), psrc(B1)), psrc(P)]; }
      env[v] = X; var sb = subst(terms(P), env);
      return { qs: qs, ss: ss.concat(sb.lines), env: srcEnv(env) };
    }
    var pr2 = v2(R, o), x = pr2[0], y = pr2[1], c = nz(R, -5, 5), a = R.int(1, 3), b = nz(R, -6, 6), Y = L(1, y, c);
    P = padd(pscale(pmul(Y, Y), a), pscale(Y, b));
    var qq = S(mono(a, M(x, 2)), mono(b, M(x)));
    return { qs: qq, env: (function () { var e = {}; e[x] = psrc(Y); return e; })(),
      ss: [S((a === 1 ? '' : a + '') + '(' + psrc(Y) + ')^{2}', (b < 0 ? '-' : '') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + '(' + psrc(Y) + ')'), S(a === 1 ? psrc(pmul(Y, Y)) : a + '(' + psrc(pmul(Y, Y)) + ')', psrc(pscale(Y, b))), S(psrc(pscale(pmul(Y, Y), a)), psrc(pscale(Y, b))), psrc(P)] };
  }
  var sub = subst(tl, env);
  return { qs: S(tl.map(function (t) { return mono(t.c, t.m); })), ss: sub.lines, env: srcEnv(env) };
};
function srcEnv(env) { var r = {}; for (var k in env) r[k] = fs(env[k]); return r; }

/* ---------- Fehler finden: typische Fehler in einer sonst richtigen Rechnung ---------- */
/* Jedes Muster: { qs, ws: falsche Rechnung, bad: Zeile mit dem Fehler (0 = erste Zeile nach der Aufgabe), rs: richtige Rechnung, why, env } */
var FF = {};
FF.minus = function (R, d, o) {            // Minus vor der Klammer
  var v = v1(R, o), c = R.int(2, 9) * (d ? R.sign() : 1), a = R.int(2, 6), b = R.int(1, 9), e = R.int(2, 6), In = L(a, v, -b);
  var Rt = padd(Poly([[c], [e, M(v)]]), pscale(In, -1)), Wr = padd(Poly([[c], [e, M(v)], [b * 0]]), Poly([[-a, M(v)], [-b]]));
  var qs = S(mono(e, M(v)), String(c), '-(' + psrc(In) + ')');
  return { qs: qs, ws: [S(mono(e, M(v)), String(c), mono(-a, M(v)), String(-b)), psrc(Wr)], bad: 0,
    rs: [S(mono(e, M(v)), String(c), mono(-a, M(v)), String(b)), psrc(Rt)], why: 'Minus vor der Klammer: Jedes Vorzeichen in der Klammer dreht sich um, also $+' + b + '$.' };
};
FF.sorte = function (R, d, o) {            // verschiedene Sorten zusammengefasst
  var v = v1(R, o), a = R.int(2, 7), b = R.int(2, 7), c = R.int(1, 5), k = R.int(1, 9);
  var qs = S(mono(a, M(v, 2)), mono(b, M(v)), mono(c, M(v, 2)), String(-k));
  return { qs: qs, ws: [S(mono(a + c, M(v, 2)), mono(b, M(v)), String(-k)), S(mono(a + c + b, M(v, 3)), String(-k))], bad: 1,
    rs: [S(mono(a + c, M(v, 2)), mono(b, M(v)), String(-k))], why: '$' + tex(mono(a + c, M(v, 2))) + '$ und $' + tex(mono(b, M(v))) + '$ sind verschiedene Sorten. Man kann sie nicht zusammenfassen.' };
};
FF.binom = function (R, d, o) {            // (a + b)² = a² + b²
  var v = v1(R, o), b = R.int(2, 9), a = d ? R.int(1, 3) : 1, Q = L(a, v, b), QQ = pmul(Q, Q), mid = 2 * a * b;
  var qs = '(' + psrc(Q) + ')^{2} - ' + mono(mid, M(v));
  return { qs: qs, ws: [S(mono(a * a, M(v, 2)), String(b * b), '-' + mono(mid, M(v))), S(mono(a * a, M(v, 2)), mono(-mid, M(v)), String(b * b))], bad: 0,
    rs: [S(psrc(QQ), '-' + mono(mid, M(v))), S(mono(a * a, M(v, 2)), String(b * b))], why: 'Binomische Formel: Der mittlere Summand $2ab = ' + tex(mono(mid, M(v))) + '$ fehlt.' };
};
FF.minbinom = function (R, d, o) {         // Minus vor dem Quadrat einer Klammer
  var v = v1(R, o), b = R.int(1, 7), c = R.int(2, 30), Q = L(1, v, -b), QQ = pmul(Q, Q), N = pscale(QQ, -1);
  var Wl = Poly([[-1, M(v, 2)], [-2 * b, M(v)], [b * b]]);
  return { qs: S(String(c), '-(' + psrc(Q) + ')^{2}'), ws: [S(String(c), '-(' + psrc(QQ) + ')'), S(String(c), psrc(Wl)), psrc(padd(Poly([[c]]), Wl))], bad: 1,
    rs: [S(String(c), '-(' + psrc(QQ) + ')'), S(String(c), psrc(N)), psrc(padd(Poly([[c]]), N))], why: 'Minus vor der Klammer: Alle drei Vorzeichen drehen sich um, auch das vor $' + 2 * b + v + '$.' };
};
FF.bruchplus = function (R, d, o) {        // Zähler plus Zähler, Nenner plus Nenner
  var a = R.int(1, 4), b = R.pick([2, 3, 4, 5]), c = R.int(1, 4), e = R.pick([3, 5, 6, 7]); if (b === e || a >= b || c >= e || gcd(a, b) > 1 || gcd(c, e) > 1) return null;
  var x = F(a, b), y = F(c, e), Lc = lcm(b, e);
  return { qs: S(fs(x), fs(y)), ws: ['frac(' + a + ' + ' + c + ', ' + b + ' + ' + e + ')', fs(F(a + c, b + e))], bad: 0,
    rs: addFr(x, y), why: 'Brüche addiert man nicht, indem man Zähler und Nenner addiert. Erst auf den Hauptnenner $' + Lc + '$ erweitern.' };
};
FF.kuerzen = function (R, d, o) {          // aus Summen gekürzt
  var v = v1(R, o), a = R.int(2, 9), b = R.int(2, 9); if (gcd(a, b) > 1) return null;
  return { qs: 'frac(' + mono(a, M(v)) + ' + ' + b + ', ' + b + ')', ws: [S(mono(a, M(v)), '1')], bad: 0,
    rs: [S('frac(' + mono(a, M(v)) + ', ' + b + ')', 'frac(' + b + ', ' + b + ')'), S(mono(F(a, b), M(v)), '1')], why: 'Aus Summen darf man nicht kürzen. Man teilt jeden Summanden durch $' + b + '$.' };
};
FF.malhoch = function (R, d, o) {          // x^a · x^b = x^{a·b}
  var v = v1(R, o), a = R.int(2, 4), b = R.int(2, 5), c = R.int(2, 4);
  return { qs: '(' + v + '^{' + a + '})^{2} * ' + v + '^{' + b + '}', ws: [v + '^{' + 2 * a + '} * ' + v + '^{' + b + '}', v + '^{' + 2 * a * b + '}'], bad: 1,
    rs: [v + '^{' + 2 * a + '} * ' + v + '^{' + b + '}', v + '^{' + 2 * a + ' + ' + b + '}', v + '^{' + (2 * a + b) + '}'], why: 'Beim Malnehmen gleicher Basen werden die Exponenten addiert, nicht malgenommen.' };
};
FF.klhoch = function (R, d, o) {           // (k x^a)^n = k x^{an}
  var v = v1(R, o), k = R.int(2, 5), a = R.int(2, 4), n = R.int(2, 3), K = Math.pow(k, n);
  return { qs: '(' + k + v + '^{' + a + '})^{' + n + '}', ws: [k + v + '^{' + a * n + '}'], bad: 0,
    rs: [k + '^{' + n + '} * ' + v + '^{' + a + ' * ' + n + '}', K + v + '^{' + a * n + '}'], why: 'Auch die Zahl in der Klammer wird potenziert: $' + k + '^{' + n + '} = ' + K + '$.' };
};
FF.neghoch = function (R, d, o) {          // k^{-n} = -k^n
  var k = R.int(2, 5), n = R.int(2, 3), K = Math.pow(k, n), c = R.int(1, 5);
  return { qs: S(k + '^{-' + n + '}', String(c)), ws: [S(String(-K), String(c)), String(c - K)], bad: 0,
    rs: [S('frac(1, ' + K + ')', String(c)), fs(F(1, K).add(c))], why: 'Ein negativer Exponent macht die Zahl nicht negativ: $' + k + '^{-' + n + '} = \\frac{1}{' + K + '}$.' };
};
FF.wurzelplus = function (R, d, o) {       // √(a + b) = √a + √b
  var t = R.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 6, 10], [12, 5, 13]]), k = d ? R.int(1, 2) : 1, p = t[0] * k, q = t[1] * k, r = t[2] * k;
  return { qs: 'sqrt(' + p * p + ' + ' + q * q + ')', ws: ['sqrt(' + p * p + ') + sqrt(' + q * q + ')', p + ' + ' + q, String(p + q)], bad: 0,
    rs: ['sqrt(' + r * r + ')', String(r)], why: 'Die Wurzel aus einer Summe ist nicht die Summe der Wurzeln. Erst addieren, dann die Wurzel ziehen.' };
};
FF.negquad = function (R, d, o) {          // -3² statt (-3)²
  var v = v1(R, o), k = R.int(2, 6), b = R.int(2, 9), env = {}; env[v] = String(-k);
  return { qs: S(v + '^{2}', mono(-b, M(v))), env: env, ws: [S('-' + k + '^{2}', '-' + b + ' * (-' + k + ')'), S(String(-k * k), String(b * k)), String(-k * k + b * k)], bad: 0,
    rs: [S('(-' + k + ')^{2}', '-' + b + ' * (-' + k + ')'), S(String(k * k), String(b * k)), String(k * k + b * k)], why: 'Negative Zahlen beim Einsetzen in Klammern: $(-' + k + ')^2 = ' + k * k + '$, aber $-' + k + '^2 = -' + k * k + '$.' };
};
FF.punkt = function (R, d, o) {            // Punkt vor Strich
  var v = v1(R, o), a = R.int(2, 9), b = R.int(2, 9), k = R.int(2, 9), env = {}; env[v] = String(k);
  return { qs: S(String(a), mono(b, M(v))), env: env, ws: [a + ' + ' + b + ' * ' + k, (a + b) + ' * ' + k, String((a + b) * k)], bad: 1,
    rs: [a + ' + ' + b + ' * ' + k, a + ' + ' + b * k, String(a + b * k)], why: 'Punkt vor Strich: Erst $' + b + ' \\cdot ' + k + '$ rechnen, dann addieren.' };
};
var FFB = { 1: ['minus', 'sorte'], 2: ['binom', 'minbinom'], 3: ['bruchplus', 'kuerzen'], 4: ['malhoch', 'klhoch', 'neghoch', 'wurzelplus'], 5: ['negquad', 'punkt'] };

/* ---------- Typen, Texte, Erklärungen ---------- */
var TYPES = [
  { id: 'T1', b: 3, name: 'Rechnen mit Brüchen', title: 'Berechne.' },
  { id: 'T2', b: 1, name: 'Terme zusammenfassen', title: 'Fasse zusammen.' },
  { id: 'T3', b: 1, name: 'Klammern auflösen', title: 'Löse die Klammern auf und fasse zusammen.' },
  { id: 'T4', b: 1, name: 'Klammer mal Klammer', title: 'Multipliziere aus und fasse zusammen.', wide: [false, true, true] },
  { id: 'T5', b: 1, name: 'Ausklammern', title: 'Klammere so viel wie möglich aus.' },
  { id: 'T6', b: 2, name: 'Binomische Formeln', title: 'Wende die binomischen Formeln an.' },
  { id: 'T7', b: 2, name: 'Binomische Formeln rückwärts', title: 'Schreibe als Produkt.', gap: 'Fülle die Lücken.' },
  { id: 'T8', b: 3, name: 'Bruchterme', title: 'Vereinfache.', t2: 'Vereinfache und gib die Definitionsmenge an.', wide: [false, true, true] },
  { id: 'T9', b: 4, name: 'Potenzgesetze', title: 'Vereinfache mit den Potenzgesetzen.' },
  { id: 'T10', b: 4, name: 'Negative Exponenten', title: 'Vereinfache. Schreibe ohne negative Exponenten.' },
  { id: 'T11', b: 4, name: 'Wurzelgesetze', title: 'Vereinfache. Ziehe die Wurzel, so weit es geht.' },
  { id: 'T12', b: 4, name: 'Gebrochene Exponenten', title: 'Schreibe als Potenz bzw. als Wurzel und vereinfache.' },
  { id: 'T13', b: 5, name: 'Termwerte berechnen', title: 'Berechne den Termwert.', t2: 'Setze ein und vereinfache.', wide: [true, true, true] }
];
var TIDX = {}; TYPES.forEach(function (t, i) { TIDX[t.id] = i; });
var BEREICHE = ['Gemischt', 'Terme', 'Binomische Formeln', 'Brüche', 'Potenzen und Wurzeln', 'Einsetzen'];

var EXPL = {
  T1: { e: 'Rechnen mit Brüchen: Punkt vor Strich, Klammern zuerst.', s: ['Plus und minus: Auf den Hauptnenner erweitern, dann die Zähler zusammenrechnen.', 'Mal: Zähler mal Zähler, Nenner mal Nenner.', 'Geteilt: Mit dem Kehrwert malnehmen, z. B. $\\frac{3}{4} : \\frac{2}{5} = \\frac{3}{4} \\cdot \\frac{5}{2}$.', 'Am Ende kürzen.'], a: 'Nenner werden nie addiert: $\\frac{1}{2} + \\frac{1}{3} = \\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$.' },
  T2: { e: 'Nur gleiche Sorten lassen sich zusammenfassen.', s: ['Gleiche Sorten suchen: $x^2$ zu $x^2$, $x$ zu $x$, $ab$ zu $ab$, Zahl zu Zahl.', 'Die Zahlen davor zusammenrechnen, das Vorzeichen gehört dazu.', 'Ordnen: höchster Exponent zuerst, Buchstaben alphabetisch.'], a: '$x^2$ und $x$ sind verschiedene Sorten: $3x^2 + 2x$ bleibt so stehen. $ba$ ist dasselbe wie $ab$.' },
  T3: { e: 'Ein Faktor vor der Klammer wird mit jedem Summanden in der Klammer malgenommen.', s: ['Den Faktor vor der Klammer mit jedem Summanden malnehmen.', 'Auf die Vorzeichen achten.', 'Bei mehreren Klammern: innen anfangen.', 'Gleiche Sorten zusammenfassen.'], a: 'Steht ein Minus vor der Klammer, dreht sich jedes Vorzeichen in der Klammer um: $-(x - 3) = -x + 3$.' },
  T4: { e: 'Zwei Klammern: Jeder Summand der ersten Klammer wird mit jedem Summanden der zweiten malgenommen.', s: ['Ersten Summanden der ersten Klammer mit jedem Summanden der zweiten malnehmen.', 'Dann den zweiten Summanden der ersten Klammer genauso.', 'Gleiche Sorten zusammenfassen.'], a: 'Bei $(x + 3)(x - 2)$ entstehen vier Produkte: $x^2 - 2x + 3x - 6$.' },
  T5: { e: 'Ausklammern ist das Gegenteil von Klammern auflösen.', s: ['Den größten gemeinsamen Teiler der Zahlen suchen.', 'Den kleinsten Exponenten jeder Variablen suchen, die in allen Summanden vorkommt.', 'Beides vor die Klammer schreiben. In der Klammer steht, was übrig bleibt.', 'Probe: Klammer wieder auflösen.'], a: 'In der Klammer darf nichts Gemeinsames mehr stehen. Kommt der Faktor genau einmal vor, bleibt eine $1$: $3x + 3 = 3(x + 1)$.' },
  T6: { e: 'Die binomischen Formeln sparen das Ausmultiplizieren.', s: ['Passende Formel suchen:\n$(a + b)^2 = a^2 + 2ab + b^2$\n$(a - b)^2 = a^2 - 2ab + b^2$\n$(a + b)(a - b) = a^2 - b^2$', '$a$ und $b$ bestimmen.', 'Einsetzen und ausrechnen. Bei $(2x)^2$ wird auch die $2$ quadriert.'], a: 'Den mittleren Summanden $2ab$ nicht vergessen: $(x + 3)^2 \\neq x^2 + 9$.' },
  T7: { e: 'Hier geht die binomische Formel rückwärts: Aus einer Summe wird ein Produkt.', s: ['Gibt es einen gemeinsamen Faktor? Dann zuerst ausklammern.', 'Zwei Quadrate mit Minus dazwischen: $a^2 - b^2 = (a + b)(a - b)$.', 'Drei Summanden: $a$ und $b$ sind die Wurzeln der Quadrate. Prüfen, ob der mittlere Summand $2ab$ ist.'], a: 'Passt $2ab$ nicht, ist es kein Quadrat einer Klammer.' },
  T8: { e: 'Bruchterme rechnet man wie Brüche mit Zahlen.', s: ['Kürzen geht nur bei Produkten: Zähler und Nenner zuerst als Produkt schreiben (ausklammern, binomische Formeln).', 'Plus und minus: auf den Hauptnenner erweitern.', 'Mal: Zähler mal Zähler, Nenner mal Nenner. Geteilt: mit dem Kehrwert malnehmen.', 'Definitionsmenge: Alle Zahlen, für die ein Nenner $0$ wird, gehören nicht dazu.'], a: 'Aus Summen kürzen nur die Dummen: $\\frac{x + 3}{3}$ ist nicht $x$.' },
  T9: { e: 'Potenzgesetze gelten für Potenzen mit derselben Basis oder demselben Exponenten.', s: ['Mal: Exponenten addieren, $a^m \\cdot a^n = a^{m + n}$.', 'Geteilt: Exponenten subtrahieren, $a^m : a^n = a^{m - n}$.', 'Potenz einer Potenz: Exponenten malnehmen, $(a^m)^n = a^{m \\cdot n}$.', 'Gleicher Exponent: $a^n \\cdot b^n = (a \\cdot b)^n$.'], a: 'Eine Zahl in der Klammer wird mit potenziert: $(2x^3)^2 = 4x^6$.' },
  T10: { e: 'Ein negativer Exponent bedeutet „1 geteilt durch“.', s: ['$a^{-n} = \\frac{1}{a^n}$, z. B. $2^{-3} = \\frac{1}{8}$.', 'Für jede Zahl außer $0$ gilt $a^0 = 1$.', 'Die Potenzgesetze gelten auch für negative Exponenten.', 'Am Ende die negativen Exponenten in den Nenner bringen.'], a: 'Ein negativer Exponent macht die Zahl nicht negativ: $2^{-3} \\neq -8$.' },
  T11: { e: 'Wurzeln kann man bei Produkten und Quotienten aufteilen.', s: ['$\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b}$ und $\\sqrt{a} : \\sqrt{b} = \\sqrt{a : b}$.', 'Teilweise Wurzel ziehen: eine Quadratzahl abspalten, $\\sqrt{50} = \\sqrt{25 \\cdot 2} = 5\\sqrt{2}$.', 'Gleiche Wurzeln zusammenfassen wie gleiche Sorten: $3\\sqrt{2} + 5\\sqrt{2} = 8\\sqrt{2}$.'], a: 'Bei Summen geht das nicht: $\\sqrt{9 + 16} = \\sqrt{25} = 5$, nicht $3 + 4$.' },
  T12: { e: 'Wurzeln lassen sich als Potenzen mit Bruch im Exponenten schreiben.', s: ['$\\sqrt{a} = a^{\\frac{1}{2}}$ und $\\sqrt[n]{a} = a^{\\frac{1}{n}}$.', '$\\sqrt[n]{a^m} = a^{\\frac{m}{n}}$: Der Exponent steht oben, der Wurzelexponent unten.', 'Danach gelten die Potenzgesetze, mit Bruchrechnung im Exponenten.'], a: 'Bei $27^{\\frac{2}{3}}$ zuerst die Wurzel ziehen, dann quadrieren: $3^2 = 9$. So bleiben die Zahlen klein.' },
  T13: { e: 'Für die Variable wird eine Zahl oder ein Term eingesetzt.', s: ['Jede Variable durch die Zahl ersetzen. Negative Zahlen und Brüche in Klammern.', 'Rechnen: Klammern, dann Potenzen, dann Punkt vor Strich.', 'Oft lohnt es sich, den Term vorher zu vereinfachen.', 'Wird ein Term eingesetzt, kommt er in Klammern, dann Klammern auflösen.'], a: '$-3^2 = -9$, aber $(-3)^2 = 9$.' },
  FF: { e: 'In der Rechnung steckt genau ein typischer Fehler.', s: ['Gehe Zeile für Zeile durch: Ist jede Zeile gleich der Zeile davor?', 'Rechne die verdächtige Zeile selbst nach.', 'Kreise die falsche Zeile ein und rechne ab dort richtig weiter.'], a: 'Häufige Fehler: Minus vor der Klammer, $2ab$ vergessen, aus Summen gekürzt, Exponenten malgenommen statt addiert.' }
};

/* Kasten „So gehst du vor“ je Bereich (LaTeX in $…$) */
var BOX = {
  1: ['Gleiche Sorten zusammenfassen: $3x + 5x = 8x$, aber $3x^2 + 5x$ bleibt.', 'Minus vor der Klammer dreht alle Vorzeichen um: $-(x - 3) = -x + 3$.', 'Klammer mal Klammer: jeder mit jedem.', 'Ausklammern: größten gemeinsamen Faktor vor die Klammer.'],
  2: ['$(a + b)^2 = a^2 + 2ab + b^2$', '$(a - b)^2 = a^2 - 2ab + b^2$', '$(a + b)(a - b) = a^2 - b^2$', 'Rückwärts: erst ausklammern, dann $a$ und $b$ suchen und $2ab$ prüfen.'],
  3: ['Plus, minus: Hauptnenner, dann die Zähler zusammenrechnen.', 'Mal: Zähler mal Zähler, Nenner mal Nenner. Geteilt: mit dem Kehrwert malnehmen.', 'Kürzen nur bei Produkten, nie aus Summen.', 'Ein Nenner darf nie $0$ werden.'],
  4: ['$a^m \\cdot a^n = a^{m+n}$, $a^m : a^n = a^{m-n}$, $(a^m)^n = a^{m \\cdot n}$', '$a^{-n} = \\frac{1}{a^n}$, $a^0 = 1$', '$\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b}$, aber $\\sqrt{a + b} \\neq \\sqrt{a} + \\sqrt{b}$', '$\\sqrt[n]{a^m} = a^{\\frac{m}{n}}$'],
  5: ['Negative Zahlen und Brüche beim Einsetzen in Klammern.', 'Reihenfolge: Klammern, Potenzen, Punkt vor Strich.', 'Oft geht es schneller, den Term zuerst zu vereinfachen.']
};

/* zu welchem Aufgabentyp die Zeile in BOX gehört */
var BOXT = { 1: ['T2', 'T3', 'T4', 'T5'], 2: ['T6', 'T6', 'T6', 'T7'], 3: ['T1', 'T1', 'T8', 'T8'], 4: ['T9', 'T10', 'T11', 'T12'], 5: ['T13', 'T13', 'T13'] };

/* ---------- Items erzeugen und prüfen ---------- */
function D2tex(D) { return 'D = \\mathbb{R} \\setminus \\{' + D.slice().sort(function (a, b) { return a - b; }).join(';\\,') + '\\}'; }
function envTex(env) { return Object.keys(env).map(function (k) { return k + ' = ' + tex(env[k]); }).join(',\\; '); }
function finish(it) {
  it.ss = it.ss.filter(function (l, i, arr) { return l.replace(/\s/g, '') !== (i ? arr[i - 1] : it.qs).replace(/\s/g, ''); });
  it.q = tex(it.qs) + (it.env ? ',\\quad ' + envTex(it.env) : '');
  it.s = (it.D ? [D2tex(it.D)] : []).concat(it.ss.map(function (l) { return (it.gap ? '' : '= ') + tex(l); }));
  return it;
}
function finishF(it) {
  it.q = tex(it.qs) + (it.env ? ',\\quad ' + envTex(it.env) : '');
  it.wrong = it.ws.map(function (l) { return '= ' + tex(l); });
  it.right = it.rs.map(function (l) { return '= ' + tex(l); });
  return it;
}
/* Ein Item eines Typs; o: { v: feste Variable, k: Nummer der Teilaufgabe, off: Versatz, gap } */
function one(R, id, d, o) {
  o = o || {}; if (o.k === undefined) o.k = 0; if (o.off === undefined) o.off = R.int(0, 11);
  for (var i = 0; i < 60; i++) { var it = G[id](R, d, o); if (it) return finish(it); }
  throw new Error('Kein Item für ' + id + ' Stufe ' + d);
}
/* Vier Teilaufgaben a) bis d) eines Typs (Grundlagen-Training und Thema Terme) */
function grund(R, id, d, o) {
  o = o || {}; var T = TYPES[TIDX[id]], gap = id === 'T7' && d === 1 && !o.noGap && R.f() < 1 / 3, items = [], seen = {};
  var oo = { v: o.v, off: R.int(0, 11), gap: gap };
  for (var i = 0; items.length < 4 && i < 200; i++) {
    oo.k = items.length; var it = G[id](R, d, oo); if (!it) continue; finish(it);
    var key = it.q.replace(/(\\[a-zA-Z]+)|[abcxyz]/g, function (m, cmd) { return cmd || 'v'; });   // gleiche Zahlen mit anderer Variable zählen als doppelt
    if (seen[key]) continue; seen[key] = 1; items.push(it);
  }
  return { type: id, title: gap ? T.gap : d === 2 && T.t2 ? T.t2 : T.title, wide: !!(T.wide && T.wide[d]), items: items };
}
/* Fehler finden: zwei Rechnungen a) und b) zu einem Bereich */
function fehler(R, bereich, d, o) {
  o = o || {}; var pool = R.shuffle(FFB[bereich] || FFB[1 + R.int(0, 4)]), items = [];
  // o.mix: zweite Teilaufgabe mit einem Fehler aus einem anderen Bereich (Abwechslung, wenn ein Blatt mehrere Fehler-Aufgaben hat)
  if (o.mix) { var other = []; for (var k in FFB) if (+k !== bereich) other = other.concat(FFB[k]); pool = [pool[o.mix % pool.length], R.pick(other)]; }
  for (var i = 0; items.length < 2 && i < 60; i++) { var it = FF[pool[items.length % pool.length]](R, d, { v: o.v }); if (it) items.push(finishF(it)); }
  return { type: 'FF', title: 'Finde den Fehler. Kreise die falsche Zeile ein und rechne richtig weiter.', fehler: true, items: items };
}

/* Prüfen (Test): '' oder ein Fehlertext. Jede Zeile muss an Zufallsstellen denselben Wert haben wie die Aufgabe. */
var ENVS = [{ a: 1.37, b: 0.61, c: 2.13, x: 1.71, y: 0.83, z: 2.47 }, { a: 2.29, b: 1.43, c: 0.57, x: 0.69, y: 2.11, z: 1.29 }, { a: 0.83, b: 2.71, c: 1.19, x: 2.37, y: 1.57, z: 0.77 }];
function near(u, v) { return isFinite(u) && isFinite(v) && Math.abs(u - v) <= 1e-9 * (1 + Math.abs(u) + Math.abs(v)); }
function envs(it) {
  return ENVS.map(function (E) { var e = {}, k; for (k in E) e[k] = E[k]; if (it.env) for (k in it.env) e[k] = val(it.env[k], E); return e; });
}
function check(it) {
  var es = envs(it), i, j;
  try {
    if (it.ws) {
      var q0 = es.map(function (e) { return val(it.qs, e); });
      for (j = 0; j < it.ws.length; j++) {
        var ok = es.every(function (e, n) { return near(val(it.ws[j], e), j <= it.bad ? q0[n] : val(it.ws[it.bad], e)); });
        if (j < it.bad && !ok) return 'Zeile ' + (j + 1) + ' vor dem Fehler ist falsch';
        if (j === it.bad && ok) return 'Fehlerzeile ist gar nicht falsch';
        if (j > it.bad && !ok) return 'Zeile ' + (j + 1) + ' rechnet nicht mit dem Fehler weiter';
      }
      for (j = 0; j < it.rs.length; j++) if (!es.every(function (e, n) { return near(val(it.rs[j], e), q0[n]); })) return 'richtige Rechnung, Zeile ' + (j + 1) + ': ' + it.rs[j];
      return '';
    }
    if (it.gap) {
      var a = parse(it.ss[0]); if (a.t !== 'eq') return 'Lücke ohne Gleichung';
      if (!es.every(function (e) { return near(vl(a.l, e), vl(a.r, e)); })) return 'Gleichung der Lücke stimmt nicht: ' + it.ss[0];
      return '';
    }
    for (i = 0; i < it.ss.length; i++) {
      var line = it.ss[i];
      if (!es.every(function (e) { return near(val(it.qs, e), val(line, e)); })) return 'Zeile ' + (i + 1) + ' falsch: ' + it.qs + ' ≠ ' + line;
    }
    if (it.D) for (i = 0; i < it.D.length; i++) {
      var vv = it.dv, e2 = {}; for (var k in ENVS[0]) e2[k] = ENVS[0][k]; e2[vv] = it.D[i];
      if (isFinite(val(it.qs, e2))) return 'Definitionslücke ' + it.D[i] + ' ist keine';
    }
  } catch (err) { return err.message; }
  return '';
}

/* ---------- Schreibweise: y = … oder f(x) = …, nie beides zusammen (Paul, 18.12.2026) ----------
   Die Generatoren schreiben f(x). yForm liefert dieselbe Aufgabe mit y, oder null, wenn der Name f gebraucht wird
   (zwei Funktionen, „Berechne f(3)“). wechsel lässt die Aufgaben eines Blatts abwechseln, a) und b) sind immer gleich. */
function yText(s) {
  return s.replace(/\$([^$]+)\$/g, function (_, t) {
    return '$' + t.replace(/^f\(([^()x]+)\)=/, 'x=$1{:}\\quad y=').replace(/f\(x\)/g, 'y') + '$';
  });
}
function yForm(t) {
  var q = yText(t.q), sol = t.sol.map(yText), alt = [t.q].concat(t.sol).join(), neu = [q].concat(sol).join(), u = {}, k;
  if (neu === alt || /\b[fg]\b/.test(neu)) return null;
  for (k in t) u[k] = t[k];
  u.q = q; u.sol = sol; u.y = true; return u;
}
function wechsel(groups, y, nurF) {
  groups.forEach(function (g) {
    if (nurF.indexOf(g.typ) >= 0 || g.items[0].context) return;
    var u = g.items.map(yForm);
    if (u.some(function (t) { return !t; })) return;
    if (y) g.items = u;
    y = !y;
  });
}

/* Beginnt eine Aufgabe mit der Funktion, steht davor „Gegeben ist“ und der Auftrag in einer neuen Zeile (Paul, 23.12.2026) */
function gegeben(q) {
  var F = '(\\$[fg]\\(x\\) ?=[^$]*\\$)', m = new RegExp('^' + F + '(?:(?:, | und |\\n)' + F + ')?(?:\\. |\\.?\\n)').exec(q);
  return m ? (m[2] ? 'Gegeben sind ' + m[1] + ' und ' + m[2] : 'Gegeben ist ' + m[1]) + '.\n' + q.slice(m[0].length) : q;
}

/* Blatt aus einer eigenen Auswahl, in der auch Zusatztypen vorkommen: Nummer mit 13 Stellen.
   Auswahl (nach Größe, dann nach den Stellen in types) · Schwierigkeit · Taschenrechner · Anzahl · 99 Varianten.
   Gerechnet wird immer mit PLATZ Stellen: Neue Typen hinten an types ändern keine Nummer. */
var PLATZ = 120;
function ueber(n, k) { var v = 1; for (var i = 1; i <= k; i++) v = v * (n - k + i) / i; return n < k ? 0 : v; }
function wahlCode(platz, d, tr, c, seed) {
  var v = 0; for (var k = 1; k < platz.length; k++) v += ueber(PLATZ, k);
  platz.slice().sort(function (a, b) { return a - b; }).forEach(function (p, i) { v += ueber(p, i + 1); });
  return String((((v * 3 + d) * 2 + Number(tr)) * 4 + c) * 99 + seed % 99).padStart(13, '0');
}
/* Kern in seiner Reihenfolge, danach der Zusatz */
function wahlFolge(kern, types, ids) {
  return kern.filter(function (id) { return ids.indexOf(id) >= 0; }).concat(types.map(function (t) { return t.id; }).filter(function (id) { return ids.indexOf(id) >= 0 && kern.indexOf(id) < 0; }));
}
function wahlLies(code, kern, types, max) {
  var n = Math.floor(+code / 99), v = Math.floor(n / 24), d = Math.floor(n / 8) % 3, k = 1, l = [];
  while (k <= max && v >= ueber(PLATZ, k)) v -= ueber(PLATZ, k++);
  if (k > max) return null;
  for (var p = PLATZ - 1; k; p--) if (ueber(p, k) <= v) { v -= ueber(p, k--); l.push(types[p]); }
  // Nur Kern hat die kürzere Nummer, sonst gäbe es zwei Nummern für dasselbe Blatt
  if (l.some(function (t) { return !t || t.aus || t.nurExperte && d < 2; }) || l.every(function (t) { return kern.indexOf(t.id) >= 0; })) return null;
  return { choice: 0, wahl: wahlFolge(kern, types, l.map(function (t) { return t.id; })), d: d, tr: !!(n & 4), c: n % 4, seed: +code % 99 };
}

return { wahlCode: wahlCode, wahlFolge: wahlFolge, wahlLies: wahlLies, gegeben: gegeben, yText: yText, yForm: yForm, wechsel: wechsel, one: one, grund: grund, fehler: fehler, check: check, tex: tex, val: val, parse: parse, TYPES: TYPES, TIDX: TIDX, BEREICHE: BEREICHE,
  EXPL: EXPL, BOX: BOX, BOXT: BOXT, FFB: FFB, G: G, FF: FF, F: F, makeRng: makeRng };
})();
if (typeof module !== 'undefined') module.exports = MTT;
