// Prüft L18–L21 (Graphen verstehen) unabhängig vom Generator: Die Geraden werden aus der Zeichnung abgetastet, die Gleichungen
// aus dem gedruckten Text gelesen und die Antwort hier neu bestimmt. Dazu wird jede Rechenzeile nachgerechnet.
// Wird von funktionen.js benutzt: require('./funktionen-l18-l21.js')({ err, texOk }) → check(t)
module.exports = function ({ err, texOk }) {
const near = (a, b) => Math.abs(a - b) < 1e-7 * (1 + Math.abs(b));
const ZAHL = '-?(?:\\\\frac\\{\\d+\\}\\{\\d+\\}|\\d+(?:\\{,\\}\\d+)?)';

/* Term ausrechnen, e = Werte der Buchstaben und Funktionen f, g; NaN, wenn ein Buchstabe keinen Wert hat */
const CACHE = new Map();
function ev(tex, e) {
  let s = tex.replace(/\{,\}/g, '.').replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*').replace(/\{:\}\\,/g, '/').replace(/\\[,;]/g, ' ').replace(/([mn])_([fg])/g, (_, a, b) => ({ mf: 'P', mg: 'Q', nf: 'U', ng: 'V' })[a + b]);
  let p; do { p = s; s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); } while (s !== p);
  s = s.replace(/[\s{}]/g, '').replace(/([fg])\(/g, (_, a) => (a === 'f' ? 'F' : 'G') + '(').replace(/\|([^|]*)\|/g, 'A($1)').replace(/(\d|\)|[a-zPQUV])(?=[a-zPQUVFG(])/g, '$1*').replace(/--/g, '+');
  if (!/^[-+*/().\dxyabmnPQUVFGA]+$/.test(s)) throw new Error('nicht lesbar: ' + tex + ' → ' + s);
  if (!CACHE.has(s)) CACHE.set(s, new Function('e', 'const {x,y,a,b,m,n,P,Q,U,V,F,G}=e,A=Math.abs;return ' + s));
  return CACHE.get(s)(e || {});
}
const num = s => { const v = ev(s); if (!Number.isFinite(v)) throw new Error('keine Zahl: ' + s); return v; };
const zeile = r => r.t === 'row' ? r.l + ' ' + r.rel + ' ' + r.r : r.parts.map(p => p[0] === 'm' ? '$' + p[1] + '$' : p[1]).join('');
const voll = t => t.sol.map(zeile).join('\n');
const nach = (t, re) => { const m = re.exec(voll(t)); if (!m) throw new Error('Antwort fehlt: ' + re); return m; };
const gerade = tex => { const f = x => ev(tex, { x }), n = f(0), m = f(1) - n; if (!Number.isFinite(m) || !near(f(-3), n - 3 * m)) throw new Error('nicht linear: ' + tex); return [m, n]; };
/* alle Gleichungen f(x) = … im Text */
const gl = text => Object.fromEntries([...text.matchAll(/([fghk])\(x\) = ([^$<>]*?)(?=\$|, |$)/g)].map(z => [z[1], z[2]]));
const punkt = (text, name) => { const m = new RegExp(name + '\\((' + ZAHL + ')\\|\\{?(' + ZAHL + ')\\}?\\)').exec(text); if (!m) throw new Error('Punkt ' + name + ' fehlt'); return [num(m[1]), num(m[2])]; };
const gleich = (a, b) => a.length === b.length && a.every((x, i) => near(x, b[i]));
const VZ = s => ({ '<': -1, '=': 0, '>': 1 })[s];

/* Rechenzeilen: beide Seiten stimmen mit den wahren Werten, jedes Rechenzeichen führt zur nächsten Zeile; Zeilen im Text mit = < > ebenso */
function weg(t, e) {
  let links;
  t.sol.forEach((r, i) => {
    if (r.t === 'line') { r.parts.filter(p => p[0] === 'm' && !/\(x\)|\(.*\|.*\)|\{:\}/.test(p[1])).forEach(p => p[1].split(/, \\; /).forEach(z => {
      const T = z.split(/ (=|<|>|\\neq) /); for (let j = 1; j < T.length; j += 2) { const a = ev(T[j - 1], e), b = ev(T[j + 1], e); if (Number.isNaN(a) || Number.isNaN(b) || a === undefined || b === undefined) continue;
        if (!(T[j] === '=' ? near(a, b) : T[j] === '<' ? a < b - 1e-9 : T[j] === '>' ? a > b + 1e-9 : !near(a, b))) err(t, 'stimmt nicht: ' + z); } })); return; }
    if (r.l) links = r.l; const L = ev(links, e);
    r.r.split(' = ').forEach(s => { const v = ev(s, e); if (!near(L, v)) err(t, 'Zeile stimmt nicht: ' + links + ' = ' + s + ' (' + L + ', ' + v + ')'); });
    if (r.op) { const nx = t.sol[i + 1]; if (!nx || nx.t !== 'row') return err(t, 'Rechenzeichen ohne Folgezeile');
      const P = Object.assign({}, e, { x: 1.37, y: 2.11, a: .83, b: .59 }), o = r.op.replace(/^\{:\}\\,/, '/'), w = ['l', 'r'].map(s => ev('(' + r[s] + ')' + o, P)), z = [ev(nx.l, P), ev(nx.r, P)];
      if (!gleich(w, z) && !gleich(w, z.reverse())) err(t, 'Rechenzeichen | ' + r.op + ' falsch'); }           // am Schluss auch mit vertauschten Seiten
  });
}
/* Zeichnung: Aufgabe zeigt nur die Geraden, Lösung dieselben und Punkte, die darauf liegen; Namen stehen frei bei der richtigen Geraden */
function zeichnung(t, namen) {
  const a = t.ks.a, l = t.ks.l, G = a.graphs.map(g => { const n = g.f(0), m = g.f(1) - n; if (!near(g.f(-2), n - 2 * m)) err(t, 'keine Gerade'); return [m, n]; });
  if ((a.points || []).length || (a.lines || []).length) err(t, 'Aufgabe verrät die Lösung');
  if (a.graphs.length !== namen.length || l.graphs.length !== namen.length || l.graphs.some((g, i) => !near(g.f(2), a.graphs[i].f(2)))) err(t, 'falsche Geraden im Bild');
  if (l.y.min < -3 || l.y.max > 3 || l.x.min !== -3.5 || l.x.max !== 3.5) err(t, 'Bild zu groß');
  l.points.forEach(p => { if (!G.some(g => near(g[0] * p.x + g[1], p.y)) || p.y < l.y.min || p.y > l.y.max || Math.abs(p.x) > 3.5) err(t, 'Punkt nicht auf der Geraden'); });
  const B = a.texts.length ? a.texts.map(z => [z.t, z.x, z.y]) : a.graphs.map(g => [g.label, ...g.at]);
  B.forEach(([s, x, y], i) => {
    if (s !== namen[i]) err(t, 'Name ' + s + ' falsch'); const c = [x, y + .11], d = G.map(g => Math.abs(g[0] * c[0] + g[1] - c[1]) / Math.hypot(1, g[0]));
    if (d[i] > .4 || d.some((z, j) => j !== i && z < d[i] + (namen.length > 1 ? .02 : 0)) || d.some(z => z < .2)) err(t, 'Name ' + s + ' steht nicht eindeutig: ' + d.map(z => z.toFixed(2)));
    if (c[1] < l.y.min || c[1] > l.y.max || Math.abs(c[0]) > 3.45) err(t, 'Name außerhalb');
    B.forEach((q, j) => { if (j < i && Math.hypot(q[1] - x, q[2] - y) < .35) err(t, 'Namen überlappen'); });
  });
  return G;
}

const V = {
  L18zuordnen(t) {
    const G = zeichnung(t, ['I', 'II', 'III']), Q = gl(t.q), K = Object.keys(Q); if (K.length !== (t.d === 2 ? 4 : 3)) err(t, 'Anzahl der Gleichungen'); let rest = 0;
    K.forEach(k => { const g = gerade(Q[k]), i = G.findIndex(z => gleich(z, g)), m = nach(t, new RegExp('\\$' + k + '\\{:\\}\\\\;\\\\; n = (' + ZAHL + '), \\\\; m = (' + ZAHL + ')\\$ → (.*)'));
      if (!near(num(m[1]), g[1]) || !near(num(m[2]), g[0])) err(t, 'm oder n falsch bei ' + k);
      if (m[3] !== (i < 0 ? 'bleibt übrig' : 'Gerade ' + ['I', 'II', 'III'][i])) err(t, 'falsch zugeordnet: ' + k); if (i < 0) rest++; });
    if (rest !== (t.d === 2 ? 1 : 0)) err(t, 'übrige Gleichungen: ' + rest); if (new Set(K.map(k => gerade(Q[k]).map(z => z.toFixed(6)).join())).size !== K.length) err(t, 'Gleichung doppelt');
  },
  L18passt(t) {
    const G = zeichnung(t, ['f'])[0], W = [...t.q.matchAll(/([A-D]): \$([^$]*)\$/g)].map(z => [z[1], gerade(z[2])]), R = W.filter(w => gleich(w[1], G)).map(w => w[0]).join();
    if (W.length !== (t.d === 2 ? 4 : 3)) err(t, 'Anzahl der Terme'); if (nach(t, /Es passt ([A-D])\./)[1] !== R) err(t, 'richtig ist ' + R);
    const s = nach(t, /(\d) nach (rechts|links), (\d) nach (oben|unten): \$m = (.*)\$/); if (!near((s[4] === 'oben' ? 1 : -1) * s[3] / (s[2] === 'rechts' ? 1 : -1) / s[1], G[0])) err(t, 'Steigungsdreieck falsch'); weg(t, { m: G[0], n: G[1] });
  },
  L19wert(t) {
    const [m, n] = zeichnung(t, ['f'])[0], f = x => m * x + n, zwei = (a, b) => { if (!near(a * 2, Math.round(a * 2)) || !near(b * 2, Math.round(b * 2)) || t.d === 0 && (a % 1 || b % 1)) err(t, 'nicht ablesbar'); if (Math.abs(a) > 3 + 1e-9 || Math.abs(b) > 3 + 1e-9) err(t, 'außerhalb'); };
    if (t.d === 2) {
      const q = /\$f\(x\) ([<>]) ([^$]*)\$/.exec(t.q), c = num(q[2]), a = new RegExp('\\$f\\(x\\) ' + q[1] + ' .*\\$ für \\$x ([<>]) (.*)\\$').exec(voll(t)), x0 = num(a[2]); zwei(x0, c);
      for (let x = -9.97; x < 10; x += .5) if ((q[1] === '<' ? f(x) < c : f(x) > c) !== (a[1] === '<' ? x < x0 : x > x0)) return err(t, 'Bereich falsch'); if (!near(f(x0), c)) err(t, 'Grenze falsch'); return;
    }
    if (t.k === 0) { const X = [...t.q.matchAll(/f\(([^)]*)\)/g)].map(z => num(z[1])), R = t.sol.filter(r => r.t === 'row'); if (X.length !== 2 || X[0] === X[1]) err(t, 'zwei Stellen erwartet'); X.forEach((x, i) => { zwei(x, f(x)); if (R[i].l !== 'f(' + /f\(([^)]*)\)/.exec(R[i].l)[1] + ')' || !near(num(/\((.*)\)/.exec(R[i].l)[1]), x) || !near(num(R[i].r), f(x))) err(t, 'Wert falsch'); }); return; }
    const Y = [...t.q.matchAll(/f\(x\) = ([^$]*)/g)].map(z => num(z[1])), A = [...voll(t).matchAll(/f\(x\) = ([^$]*)\$ bei \$x = ([^$]*)/g)].map(z => [num(z[1]), num(z[2])]);
    if (A.length !== 2) err(t, 'zwei Antworten erwartet'); Y.forEach((y, i) => { zwei(A[i][1], y); if (!near(A[i][0], y) || !near(f(A[i][1]), y)) err(t, 'Stelle falsch'); });
  },
  L19achsen(t) {
    const [m, n] = zeichnung(t, ['f'])[0], S = punkt(voll(t), 'S'), N = punkt(voll(t), 'N'); if (!gleich(S, [0, n]) || !gleich(N, [-n / m, 0])) err(t, 'Schnittpunkt falsch'); if (Math.abs(N[0]) > 3) err(t, 'Nullstelle außerhalb');
    if (t.d === 2) { if (!gleich(gerade(gl(voll(t)).f), [m, n])) err(t, 'Gleichung falsch'); weg(t, { m, n }); }
  },
  L20verschieben(t) {
    const Q = gl(t.q), f = gerade(Q.f), s = /um \$(\d+)\$ nach (oben|unten)/.exec(t.q.toLowerCase()), a = /Um \$(\d+)\$ nach (oben|unten) verschoben/.exec(voll(t)); let g, v = z => +z[1] * (z[2] === 'oben' ? 1 : -1);
    if (t.d < 2 && t.k === 0) g = [f[0], f[1] + v(s)]; else if (t.d < 2) g = gerade(Q.g);
    else { const p = t.k ? [num(/x = ([^$]*)\$/.exec(t.q.split('Nullstelle')[1])[1]), 0] : punkt(t.q, 'P'); g = [f[0], p[1] - f[0] * p[0]]; }
    if (!near(f[0], g[0])) err(t, 'Steigung geändert'); if (a && !near(v(a), g[1] - f[1])) err(t, 'Verschiebung falsch'); if (!a && !(t.d < 2 && t.k === 0)) err(t, 'Verschiebung fehlt');
    if (t.d === 2 || t.k === 0) if (!gleich(gerade(gl(voll(t)).g), g)) err(t, 'g falsch'); weg(t, { U: f[1], V: g[1], P: f[0], Q: g[0] });
  },
  L20wirkung(t) {
    const f = gerade(gl(t.q).f), T = voll(t);
    if (t.d === 2) { const g = gerade(gl(T).g), y = /an der y-Achse/.test(t.q); if (!y && !/an der x-Achse/.test(t.q)) err(t, 'Achse fehlt'); for (const x of [-2, 0, 1]) if (!near(g[0] * x + g[1], y ? f[0] * -x + f[1] : -(f[0] * x + f[1]))) err(t, 'Spiegelbild falsch'); return; }
    const e = /wird \$([mn]) = ([^$]*)\$ durch \$[mn] = ([^$]*)\$/.exec(t.q), alt = num(e[2]), neu = num(e[3]), S = punkt(T, 'S');
    if (!near(alt, f[e[1] === 'm' ? 0 : 1]) || near(alt, neu)) err(t, 'Angabe falsch'); weg(t, {});
    if (e[1] === 'n') { const u = /Um \$(\d+)\$ nach (oben|unten)/.exec(T); if (!near(u[1] * (u[2] === 'oben' ? 1 : -1), neu - alt) || !gleich(S, [0, neu])) err(t, 'Verschiebung falsch'); return; }
    const s = Math.sign(Math.abs(neu) - Math.abs(alt)) * !near(Math.abs(neu), Math.abs(alt)); if (!T.includes(s > 0 ? 'steiler' : s < 0 ? 'flacher' : 'gleich steil') || (T.match(/steiler|flacher|gleich steil/g) || []).length !== 1) err(t, 'Steilheit falsch');
    if (/Vorzeichen/.test(T) !== alt * neu < 0 || /Er (steigt|fällt)/.test(T) && /Er steigt/.test(T) !== neu > 0) err(t, 'Richtung falsch'); if (!gleich(S, [0, f[1]])) err(t, 'Schnittpunkt falsch');
  },
  L20zeichen(t) {
    const G = zeichnung(t, t.d ? ['f', 'g'] : ['f']), T = voll(t); if (t.ks.a.x.labels !== false || t.ks.a.y.labels !== false) err(t, 'Zahlen an den Achsen verraten die Lösung');
    const [f, g] = G, sg = (a, b) => near(a, b) ? 0 : Math.sign(a - b);
    if (t.d === 0) { if (VZ(nach(t, /\$m ([<>=]) 0\$/)[1]) !== sg(f[0], 0) || VZ(nach(t, /\$n ([<>=]) 0\$/)[1]) !== sg(f[1], 0)) err(t, 'Vorzeichen falsch'); if (/steigt/.test(T) !== f[0] > 0 || /fällt/.test(T) !== f[0] < 0 || /über/.test(T) !== f[1] > 0 || /unter/.test(T) !== f[1] < 0) err(t, 'Begründung falsch'); return; }
    const steil = Math.abs(g[0]) > Math.abs(f[0]);
    if (t.d === 1) {
      const m = nach(t, /\$m_f ([<>=]) m_g\$: (.*)/), n = nach(t, /\$n_f ([<>=]) n_g\$: (.*)/); if (VZ(m[1]) !== sg(f[0], g[0]) || VZ(n[1]) !== sg(f[1], g[1])) err(t, 'Vergleich falsch');
      const w = near(f[0], g[0]) ? 'Die Geraden sind parallel.' : f[0] * g[0] < 0 ? (f[0] > 0 ? 'f steigt, g fällt.' : 'f fällt, g steigt.') : (f[0] > 0 ? 'Beide steigen, ' : 'Beide fallen, ') + (steil ? 'g' : 'f') + ' ist steiler.'; if (m[2] !== w) err(t, 'Begründung falsch, richtig: ' + w);
      if (/oben/.test(n[2]) !== f[1] > g[1] || /unten/.test(n[2]) !== f[1] < g[1]) err(t, 'Begründung zu n falsch'); return;
    }
    if (!gleich(gerade(gl(t.q).f), f)) err(t, 'f passt nicht zum Bild'); weg(t, { m: g[0], n: g[1] });
    const A = [...T.matchAll(/\$([mn]) ([<>=]) ([^$]*)\$: (.*)/g)]; if (A.length !== 2 || !near(num(A[1][3]), f[1]) || !near(num(A[0][3]), f[0] * g[0] < 0 ? 0 : f[0])) err(t, 'womit vergleichen?');
    if (VZ(A[1][2]) !== sg(g[1], f[1]) || (f[0] * g[0] > 0 && VZ(A[0][2]) !== sg(g[0], f[0]))) err(t, 'Vergleich falsch'); if (/steiler/.test(T) && !steil || /flacher/.test(T) && steil || /g steigt/.test(T) && g[0] < 0 || /g fällt/.test(T) && g[0] > 0 || /oben/.test(T) !== g[1] > f[1] || /unten/.test(T) !== g[1] < f[1]) err(t, 'Begründung falsch');
  },
  L21lage(t) {
    const f = gerade(gl(t.q).f), T = voll(t); let g;
    if (t.d < 2) g = gerade(gl(t.q).g); else { const z = /g\{:\}\\; (.*) = ([^$]*)\$/.exec(t.q), F = (x, y) => ev(z[1], { x, y }) - num(z[2]), b = F(0, 1) - F(0, 0), a = F(1, 0) - F(0, 0); g = [-a / b, -F(0, 0) / b]; }
    const art = !near(f[0], g[0]) ? 'ein Schnittpunkt' : near(f[1], g[1]) ? 'dieselbe Gerade' : 'parallel, kein Schnittpunkt'; if (!T.includes(art)) err(t, 'richtig ist: ' + art);
    if (/Er liegt auf der y-Achse/.test(T) !== (art === 'ein Schnittpunkt' && near(f[1], g[1]))) err(t, 'Schnittpunkt auf der y-Achse'); const x = .7; weg(t, { P: f[0], Q: g[0], U: f[1], V: g[1], x, y: g[0] * x + g[1] });
  },
  L21gesucht(t) {
    const Q = t.q, T = voll(t), L = [...Q.matchAll(/([fg])\(x\) = ([^$]*)\$/g)], h = n => L.find(z => z[1] === n)[2], wert = k => num(nach(t, new RegExp('(?:^|\\n|\\$)' + k + ' = (' + ZAHL + ')(?:\\$|\\n|$|,)'))[1]);
    const mn = (tex, e) => { const u = x => ev(tex, Object.assign({ x }, e)); return [u(1) - u(0), u(0)]; };
    if (t.d === 0) { const f = gerade(h('f')); if (t.k === 0) { if (!gleich(gerade(gl(T).g), [f[0], punkt(Q, 'S')[1]]) || near(punkt(Q, 'S')[1], f[1])) err(t, 'g falsch'); } else if (!near(wert('m'), f[0]) || near(mn(h('g'), { m: 1 })[1], f[1])) err(t, 'm falsch'); return; }
    if (t.d === 1) { const k = t.k ? 'b' : 'a', e = { [k]: wert(k) }, f = mn(h('f'), e), g = mn(h('g'), e), i = t.k ? 1 : 0; if (!near(f[i], g[i]) || near(f[1 - i], g[1 - i])) err(t, 'Bedingung nicht erfüllt'); weg(t, e); return; }
    if (t.k === 0) { const b = num(nach(t, /Dieselbe Gerade: \$a = .*, \\; b = ([^$]*)\$/)[1]), e = { a: wert('a'), b }; if (!gleich(mn(h('f'), e), mn(h('g'), e))) err(t, 'nicht dieselbe Gerade'); if (num(nach(t, /Parallel: \$a = (.*), \\; b \\neq/)[1]) !== e.a || num(nach(t, /b \\neq ([^$]*)/)[1]) !== b) err(t, 'parallel falsch'); weg(Object.assign({}, t, { sol: t.sol.filter(r => r.t === 'row') }), e); return; }
    const x = num(/Stelle \$x = ([^$]*)\$/.exec(Q)[1]), e = { a: wert('a') }, f = mn(h('f'), e), g = mn(h('g'), e), F = z => f[0] * z + f[1], G = z => g[0] * z + g[1]; if (!near(F(x), G(x)) || near(f[0], g[0])) err(t, 'kein Schnittpunkt bei x'); weg(t, { a: e.a, F, G });
  },
  L21schnitt(t) {
    const [f, g] = zeichnung(t, ['f', 'g']), x = (g[1] - f[1]) / (f[0] - g[0]), S = punkt(voll(t), 'S'), F = z => f[0] * z + f[1], G = z => g[0] * z + g[1]; if (!gleich(S, [x, F(x)]) || Math.abs(x) > 3 || Math.abs(F(x)) > 3) err(t, 'Schnittpunkt falsch');
    const Q = gl(t.d < 2 ? t.q : voll(t).split('\n')[0].replace(/, \\;\\; /, '$ $')); if (!gleich(gerade(Q.f), f) || !gleich(gerade(Q.g), g)) err(t, 'Gleichungen passen nicht zum Bild'); if (!t.ks.l.points.some(p => near(p.x, S[0]) && near(p.y, S[1]))) err(t, 'S nicht eingezeichnet'); weg(t, { x, y: F(x), F, G });
  }
};

return function check(t) {
  const fn = V[t.typ + t.v]; if (!fn) return err(t, 'unbekannte Variante ' + t.v);
  fn(t);
  const text = [t.q, t.txt].concat(t.sol.filter(r => r.t === 'line').map(zeile));
  if (text.some(s => /undefined|NaN|Infinity|null\b(?!\?)/.test(s.replace('negativ oder null', '')))) err(t, 'Text unvollständig');
  text.forEach(s => s.split('$').forEach((p, i, a) => { if (a.length % 2 === 0) err(t, 'ungerade Anzahl $'); if (i % 2) texOk(p, t.typ + t.v); else if (/\\|\{|\}/.test(p)) err(t, 'Formel außerhalb von $: ' + p); }));
  for (const r of t.sol) if (r.t === 'row') texOk('\\begin{aligned}' + r.l + ' &' + r.rel + ' ' + r.r + '\\end{aligned}' + (r.op ? ' \\mid ' + r.op : ''), t.typ + t.v);
  if (!t.sol.length) err(t, 'Lösungsweg fehlt');
};
};
