/* Prüft Trigonometrische Funktionen: Jede gedruckte Formel wird zurückgelesen und nachgerechnet,
   jede Lösungsmenge unabhängig durch Absuchen des Bereichs bestimmt. */
const path = require('path');
const MT = require('../../src/themen/trig-funktionen/gen.js');
const katex = require(path.join(__dirname, '..', '..', 'docs', 'katex', 'katex.min.js'));
const PI = Math.PI;

module.exports = function () {
  let count = 0, bad = 0, where = '';
  const err = m => { bad++; if (bad <= 25) console.log('  trig-funktionen', where, m); };
  const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);

  /* ---------- TeX setzen und zurücklesen ---------- */
  const okTex = new Set();
  const tex = t => { if (okTex.has(t)) return; okTex.add(t); try { katex.renderToString(t, { throwOnError: true, strict: 'error' }); } catch (e) { err('TeX: ' + t + ' · ' + e.message); } if (/undefined|NaN|\[object/.test(t)) err('TeX kaputt: ' + t); };
  const mathOf = s => (s.match(/\$([^$]+)\$/g) || []).map(x => x.slice(1, -1));
  const cache = new Map();
  function js(t) {                                                           // TeX-Term → JavaScript
    let s = t.replace(/\{,\}/g, '.').replace(/\\left|\\right|\\!|\\,|\\;|\\quad|\\qquad/g, '').replace(/\\sin\^\{-1\}/g, 'ASIN').replace(/\\sin/g, 'SIN').replace(/\\dfrac/g, '\\frac').replace(/\^\\circ/g, '');
    for (let k = 0; k < 8 && s.includes('\\frac'); k++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
    s = s.replace(/(\d+)\\pi/g, '($1*P)').replace(/\\cdot/g, '*').replace(/:/g, '/').replace(/\\pi/g, 'P').replace(/\s+/g, '');
    if (/\\|\{/.test(s)) return null;
    s = s.replace(/([0-9)])(?=[(PxtkSA])/g, '$1*').replace(/P(?=[(PxtkSA0-9])/g, 'P*').replace(/(\b|\*)([xt])(?=\()/g, '$1$2*');
    return s.replace(/ASIN/g, 'Math.asin').replace(/SIN/g, 'Math.sin').replace(/\bP\b/g, 'Math.PI');
  }
  function fn(t) {                                                           // TeX → Funktion von x (oder t)
    if (cache.has(t)) return cache.get(t);
    let f = null; const s = js(t);
    if (s !== null && s !== '' && /^[-+*\/().\dxt]+$/.test(s.replace(/Math\.(asin|sin|PI)/g, '1'))) { try { const g = new Function('x', 't', 'return ' + s); f = v => g(v, v); } catch (e) { f = null; } }
    cache.set(t, f); return f;
  }
  const num = t => { const f = /[xt](?!\w)/.test(t.replace(/\\[a-z]+/g, '')) ? null : fn(t); if (!f) return null; const v = f(0); return typeof v === 'number' && isFinite(v) ? v : null; };
  let chains = 0;
  function chain(m) {                                                        // jede Gleichungskette ohne Variable muss stimmen
    for (const part of m.split(/\\Rightarrow|\\qquad|\\quad/)) {
      const bits = part.split(/(=|\\approx)/), v = bits.filter((_, i) => i % 2 === 0).map(b => num(b.replace(/(,|\\;)\s*$/, '').replace(/\\text\{[^}]*\}/g, '\\x')));
      for (let i = 1; i < v.length; i++) if (v[i - 1] !== null && v[i] !== null) { chains++; const ap = bits[2 * i - 1] !== '=' || (bits[2 * i - 3] === '\\approx'); if (!near(v[i - 1], v[i], ap ? 0.0501 : 1e-6)) err('Kette: ' + part); }
    }
  }
  const rowsOk = rows => rows.forEach(r => {
    if (r.t === 'row') { tex(r.l); tex(r.r); if (r.op) tex(r.op); tex(r.rel); chain(r.r); }
    else r.parts.forEach(p => { if (p[0] === 'm') { tex(p[1]); chain(p[1]); } else if (/undefined|NaN/.test(p[1])) err('Text: ' + p[1]); });
  });
  const lines = rows => rows.filter(r => r.t === 'line').map(r => r.parts.map(p => p[1]).join(''));

  /* Alle Lösungen von f(x) = 0 im Bereich durch feines Absuchen (auch Berührstellen) */
  function roots(f, lo, hi) {
    const out = [], n = 960, h = (hi - lo) / n, v = Array.from({ length: n + 2 }, (_, i) => f(lo + i * h)), add = x => { if (!out.some(o => near(o, x, 1e-4))) out.push(x); };
    for (let i = 0; i <= n; i++) {
      const x = lo + i * h, a = v[i], b = v[i + 1];
      if (Math.abs(a) < 1e-9) { add(x); continue; }
      if (i < n && a * b < 0) { let l = x, r = x + h; for (let k = 0; k < 60; k++) { const m = (l + r) / 2; if (f(l) * f(m) <= 0) r = m; else l = m; } add((l + r) / 2); }
    }
    return out.sort((a, b) => a - b);
  }
  const setEq = (A, B, e) => A.length === B.length && A.every((a, i) => near(a, B[i], e || 1e-4));
  const onGrid = (v, ax) => { const s = ax.pi ? PI / ax.pi : ax.step || 1, q = (v - ax.min) / (s / ax.box); return near(q, Math.round(q), 1e-6); };

  const CHECK = {
    S1(t) {
      const g = t.ks.a.graphs[0].f, ax = t.ks.a.x, A = t.ans;
      const eq = t.res.map(r => fn(r[1])); eq.forEach((f, i) => { if (!f) return err('Gleichung nicht lesbar: ' + t.res[i][1]); for (let x = ax.min; x <= ax.max; x += 0.37) if (!near(f(x), g(x))) { err('Gleichung passt nicht zum Graphen: ' + t.res[i][1]); break; } });
      const also = t.sol.filter(r => r.t === 'line' && /Auch richtig/.test(r.parts[0][1])); also.forEach(r => { const f = fn(r.parts[1][1].split('= ').slice(1).join('= ')); if (!f || !near(f(0.7), g(0.7)) || !near(f(2.9), g(2.9))) err('Auch richtig falsch'); });
      if (A.a < 0 && !also.length) err('gleichwertige Form fehlt');
      if (t.d === 2 && (t.res.length !== 2 || !/^-/.test(t.res[1][1]))) err('zweite Gleichung mit a < 0 fehlt');
      let mx = -99, mn = 99; for (let x = ax.min; x <= ax.max + 1e-9; x += PI / 240) { mx = Math.max(mx, g(x)); mn = Math.min(mn, g(x)); }
      if (!near(mx, A.max, 1e-3) || !near(mn, A.min, 1e-3)) err('Max/Min');
      if (!near(g(0.3), g(0.3 + A.p)) || near(g(0.3), g(0.3 + A.p / 2))) err('Periode');
      if (ax.max - ax.min < A.p - 1e-9) err('weniger als eine Periode zu sehen');
      const x0 = -A.c; if (!near(g(x0), A.d) || (g(x0 + 0.01) - A.d) * A.a <= 0) err('Startpunkt');
      if (A.a > 0) for (let k = -3; k <= 3; k++) if (k && Math.abs(x0 + k * A.p) <= Math.abs(x0) + 1e-9) err('anderer Startpunkt ist gleich nah an 0');
      for (let k = 0; k < 4; k++) if (!onGrid(x0 + k * A.p / 4, ax)) err('markanter Punkt nicht auf einer Karolinie');
      gaps(t, { d: A.d, a: A.a, p: A.p, b: A.b, x_0: x0, c: A.c });
      if (A.max > 4 || A.min < -4 || A.min < t.ks.a.y.min || A.max > t.ks.a.y.max) err('Graph außerhalb');
    },
    S2(t) {
      const f = fn(t.q.slice(1, -1).split('f(x) = ')[1]), g = t.ks.l.graphs[0].f, A = t.ans, G = t.giv; if (!f) return err('nicht lesbar ' + t.q);
      for (let x = 0; x < 7; x += 0.37) if (!near(f(x), g(x))) { err('Graph passt nicht zu ' + t.q); break; }
      const aus = t.res; aus.forEach(r => { const h = fn(r[1]); if (!h || !near(h(0.7), f(0.7)) || !near(h(3.1), f(3.1))) err('Ausklammern falsch'); });
      if (G.b > 1 && G.c && !aus.length) err('Ausklammern fehlt');
      if (t.ks.a.graphs || t.ks.a.points) err('Aufgabe zeigt die Lösung');
      t.ks.l.points.forEach(p => { if (!near(p.y, f(p.x))) err('Punkt nicht auf dem Graphen'); if (!onGrid(p.x, t.ks.a.x) || !onGrid(p.y, t.ks.a.y)) err('Punkt nicht auf Karolinien'); });
      if (t.ks.l.points.length < 4 * G.b - 1) err('zu wenige markante Punkte');
      if (!near(f(A.x0), G.d) || !near(A.p, 2 * PI / G.b) || A.max > 4 || A.min < -4 || A.max > t.ks.a.y.max || A.min < t.ks.a.y.min) err('Kennwerte');
      gaps(t, { p: A.p, '\\frac{p}{4}': A.p / 4, x_0: A.x0, '\\text{Mittellinie } y': G.d, '\\text{Max}': A.max, '\\text{Min}': A.min });
    },
    S3(t) { eq(t); }, S4(t) { eq(t); },
    S5(t) {
      const G = t.giv, eqp = t.parts.find(p => /Funktionsgleichung/.test(p.txt)), l = eqp.sol[eqp.sol.length - 1].parts[0][1], f = fn(l.split('(t) = ')[1]); if (!f) return err('Gleichung nicht lesbar: ' + l);
      let mx = -999, mn = 999; for (let x = 0; x <= G.p; x += G.p / 960) { mx = Math.max(mx, f(x)); mn = Math.min(mn, f(x)); }
      if (!near(mx, G.max, 1e-2) || !near(mn, G.min, 1e-2) || !near(f(1), f(1 + G.p), 1e-6)) err('Modell: Max, Min oder Periode');
      const T0 = t.ctx === 'rad' ? (t.d ? [0, G.min] : [0, (G.max + G.min) / 2]) : t.ctx === 'flut' && t.d < 2 ? [0, t.d ? G.min : (G.max + G.min) / 2] : t.ctx === 'tag' ? [79, (G.max + G.min) / 2] : null;
      if (T0 && !near(f(T0[0]), T0[1])) err('Startbedingung');
      if (t.ctx === 'flut' && t.d === 2) { const u = t.q.match(/\$(\d+)\$ Uhr Hochwasser und um \$(\d+)\$/); if (!near(f(+u[1]), G.max) || !near(f(+u[2]), G.min)) err('Hochwasser'); }
      if (t.ctx === 'temp') { const u = t.q.match(/um \$(\d+)\$ Uhr mit \$(\d+)\$.*um \$(\d+)\$ Uhr mit \$(\d+)\$/); if (!near(f(+u[1]), +u[2]) || !near(f(+u[3]), +u[4])) err('Temperatur'); }
      const V = t.ans.val; if (!near(f(V[0]), V[1], 0.0501)) err('Funktionswert');
      const S = t.ans.span;
      if (S) {
        const r = roots(x => f(x) - S[0], 0, G.p * 1.5).filter(x => x > G.x0 - G.p / 4 - 1e-6).slice(0, 2); if (!setEq(r, [S[1], S[2]], 1e-3)) err('Zeitraum ' + r + ' / ' + S);
        if (f((S[1] + S[2]) / 2) <= S[0] || S[1] < 0 || S[2] > G.p + (t.ctx === 'temp' ? 12 : 0)) err('Zeitraum liegt falsch');
        const last = t.parts[t.parts.length - 1].sol, a = lines(last).pop(), min = s => { const q = s.split(':'); return +q[0] * 60 + (+q[1] || 0); };
        if (t.ctx === 'flut' || t.ctx === 'temp') { const m = a.match(/von ([\d:]+) bis ([\d:]+)/i); if (!near(min(m[1]), S[1] * 60, 0.51) || !near(min(m[2]), S[2] * 60, 0.51)) err('Uhrzeit: ' + a); if (min(m[2]) > 1440) err('nach 24 Uhr: ' + a); }
        else if (t.ctx === 'rad' && t.d === 2) { const m = a.match(/(\d+) min (\d+) s/); if (!near(+m[1] * 60 + +m[2], (S[2] - S[1]) * 60, 0.51)) err('Dauer: ' + a); }
        else if (t.ctx === 'rad') { const m = a.replace(/(\d),(\d)/g, '$1.$2').match(/Minute ([\d.]+) bis ([\d.]+), also ([\d.]+)/); if (!near(+m[1], S[1]) || !near(+m[2], S[2]) || !near(+m[3], S[2] - S[1])) err('Dauer: ' + a); }
        else { const m = a.match(/Tag (\d+) bis Tag (\d+)/); if (!near(+m[1], S[1], 0.51) || !near(+m[2], S[2], 0.51)) err('Tage: ' + a); }
      }
      if (t.parts.length !== (t.d === 0 ? 2 : t.ctx === 'tag' ? 3 : 4)) err('Anzahl der Teilaufgaben');
      t.parts.forEach(p => { mathOf(p.txt).forEach(tex); rowsOk(p.sol); if (p.ks) { const y = p.ks.a.y; if (y.max < G.max || (y.max - y.min) % y.step) err('Achse der Skizze'); if (p.ks.a.graphs) err('Skizze verrät die Lösung'); } });
      if (/Antwort/.test(JSON.stringify(t.parts))) err('Antwortsatz ausgeschrieben');
    }
  };
  function gaps(t, want) { t.gaps.forEach(g => { tex(g[0]); tex(g[1]); if (!(g[0] in want) || !near(num(g[1]), want[g[0]])) err('Lücke ' + g[0] + ' = ' + g[1]); }); if (!t.gaps.length) err('keine Lücken'); }
  const r2 = x => Math.round(x * 100) / 100;
  function eq(t) {
    const body = t.q.slice(1, -1).split(', \\quad')[0].split(' = '), L = fn(body[0]), c = num(body[1]); if (!L || c === null) return err('nicht lesbar ' + t.q);
    const f = x => L(x) - c, A = t.ans, iv = t.giv.iv;
    for (const r of t.sol) if (r.t === 'row' && /\\sin\(x\)/.test(r.l) && !A.none) { const l = fn(r.l), rr = num(r.r), x = A.xs ? A.xs[0] : A.base[0]; if (!near(l(x), rr)) err('Zeile ' + r.l + ' = ' + r.r); }
    if (A.none) { if (roots(f, 0, 2 * PI).length) err('hat doch Lösungen: ' + t.q); if (!/Keine Lösung/.test(lines(t.sol).join())) err('Begründung fehlt'); return; }
    const all = A.xs || A.base, exact = all.every(x => near(x / (PI / 12), Math.round(x / (PI / 12))));
    if (A.xs) {
      const want = roots(f, iv[0] * PI, iv[1] * PI); if (!setEq(A.xs, want)) err('Lösungen ' + A.xs.map(r2) + ' statt ' + want.map(r2) + ' bei ' + t.q);
      const txt = t.sol.map(r => r.t === 'row' ? r.l + '=' + r.r : r.parts.map(p => p[1]).join('')), last = txt[txt.length - 1];
      let got; if (/;/.test(last.replace(/\\;/g, ''))) got = last.split(/=|\\approx/).pop().split(';\\;').map(num);
      else if (/\\text|Hochpunkt|Tiefpunkt/.test(last) || all.length === 1) got = [num(last.split('=').pop())];
      else got = t.sol.slice(-2).map(r => num(r.r.split(/=|\\approx/).pop()));
      if (!setEq(got.slice().sort((a, b) => a - b), A.xs, 0.00501)) err('gedruckte Lösungen: ' + last + ' bei ' + t.q);
    } else {
      const want = roots(f, -2 * PI, 4 * PI), have = []; A.base.forEach(b => { for (let k = -9; k <= 9; k++) { const x = b + k * A.per; if (x >= -2 * PI - 1e-9 && x <= 4 * PI + 1e-9) have.push(x); } }); have.sort((a, b) => a - b);
      if (!setEq(have, want)) err('alle Lösungen falsch bei ' + t.q);
      const pr = t.sol.slice(-A.base.length).map(r => r.r.replace(/\\;\\text\{ oder\}/, '')); pr.forEach((p, i) => { const m = p.split('k \\cdot '), b = m[0] ? num(m[0].replace(/\+\s*$/, '')) : 0; if (!near(b, A.base[i], 0.00501) || !near(num(m[1]), A.per)) err('gedruckt: ' + p); });
    }
    if (!exact) {                                                            // faire Rundung: mit dem gerundeten x₁ weiterrechnen
      const x1 = r2(Math.asin(t.giv.b ? t.giv.s : (t.giv.c - t.giv.d) / t.giv.a)), x2 = r2(PI - x1), ok = new Set();
      for (const b of [x1, x2]) for (let k = -3; k <= 3; k++) ok.add(r2(b + 2 * PI * k));
      all.forEach(x => { if (!ok.has(r2(x))) err('unfaire Rundung: ' + t.q + ' ' + r2(x)); });
    }
  }

  function task(t) { count++; mathOf(t.q).forEach(tex); rowsOk(t.sol); CHECK[t.typ](t); }
  function grund(g) {
    count++; mathOf(g.title).forEach(tex); if (g.items.length !== 4) err('Grundlagen: ' + g.items.length + ' Teilaufgaben');
    g.items.forEach(it => {
      tex(it.q); it.s.forEach(tex);
      if (g.type === 'bogen') { const deg = /circ/.test(it.q), v = num(it.q), e = num(it.s[it.s.length - 1].slice(2)), m = num(it.s[0].slice(2)); if (!near(deg ? v / 180 * PI : v / PI * 180, e) || !near(m, e)) err('Umrechnung ' + it.q); }
      else if (g.type === 'gleichung') { const [l, r] = it.q.split(' = '), x = num(it.s[it.s.length - 1].split(' = ')[1]); if (!near(fn(l)(x), num(r))) err('Gleichung ' + it.q); const [a, b] = it.s[0].split(' = '); if (!near(fn(a)(x), num(b))) err('Zwischenschritt ' + it.s[0]); }
      else it.s.forEach(s => { for (const x of [0.3, 1.7]) if (!near(fn(it.q)(x), fn(s.slice(2))(x))) { err('Umformung ' + it.q + ' ' + s); break; } });
    });
  }

  /* ---------- Blätter in allen Einstellungen ---------- */
  const sets = [];
  for (let d = 0; d < 3; d++) for (let c = 0; c < 4; c++) { for (let sp = 0; sp < 4; sp++) sets.push({ sp, d, c, ty: 0 }); for (let ty = 1; ty <= MT.TYPES.length; ty++) sets.push({ sp: 0, d, c, ty }); }
  for (const s0 of sets) for (let k = 0; k < 16; k++) {
    const s = { ...s0, seed: (k * 173 + s0.c * 31 + s0.d * 7) % MT.VAR }; where = JSON.stringify(s);
    const code = MT.encode(s), back = MT.decode(code);
    if (!/^\d{6}$/.test(code)) err('Nummer ' + code);
    if (!back || MT.encode(back) !== code || back.sp !== s.sp || back.d !== s.d || back.c !== s.c || back.ty !== s.ty || back.seed !== s.seed) err('Blattnummer hin und zurück: ' + code);
    const sh = MT.makeSheet(s), items = sh.groups.flatMap(g => g.items);
    if (k === 0 && JSON.stringify(sh) !== JSON.stringify(MT.makeSheet(s))) err('nicht reproduzierbar');
    if (items.length !== MT.count(s)) err('Anzahl ' + items.length);
    if (items.filter(t => t.typ === 'S3' || t.typ === 'S4').length % 2) err('ungerade Zahl von Gleichungen');
    const keys = items.map(t => t.typ + (t.typ === 'S1' ? JSON.stringify(t.giv) : t.q.split(', \\quad')[0]));   // gleiche Gleichung mit anderem Bereich zählt als doppelt
    if (new Set(keys).size !== keys.length) err('doppelte Aufgabe');
    sh.groups.forEach(g => mathOf(g.txt).forEach(tex)); items.forEach(task); sh.grund.forEach(grund);
  }
  for (const ty of MT.TYPES) for (let d = 0; d < 3; d++) for (let i = 0; i < 300; i++) { where = [ty.id, d, i].join(' '); task(MT.oneTask(ty.id, d, i * 37 + 5)); }
  if (MT.decode('999999') !== null || MT.decode('abc') !== null) err('ungültige Nummer angenommen');
  if (chains < 20000) err('zu wenige Rechenketten geprüft: ' + chains);
  return { name: 'Trigonometrische Funktionen', count, bad };
};
