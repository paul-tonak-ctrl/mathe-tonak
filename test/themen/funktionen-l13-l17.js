// Prüft L13–L17 (Schwerpunkt „Verstehen und Anwenden“) unabhängig vom Generator: Die Zahlen werden aus dem gedruckten
// Aufgabentext gelesen, die Lösung wird hier neu bestimmt (Mindest- und Höchstzahlen durch Ausprobieren ganzer Zahlen)
// und mit der gedruckten Lösung verglichen. Dazu wird jede Zeile des Lösungswegs samt Rechenzeichen | … nachgerechnet.
// Wird von funktionen.js benutzt: require('./funktionen-l13-l17.js')({ err, texOk }) → check(t, tr)
module.exports = function ({ err, texOk }) {

/* Umbrechender Aufgabentext mit Brüchen braucht mehr Zeilenabstand, sonst überlappen die Brüche zweier Zeilen:
   Die Themenseite muss jeder solchen Aufgabe die Klasse br geben (nur L13–L17, die alten Blätter bleiben gleich). */
const seite = require('fs').readFileSync(require('path').join(__dirname, '../../src/themen/funktionen/app.html'), 'utf8');
const QK = new Function('return ' + /const QK=(t=>.*?);\s*\/\//.exec(seite)[1])(), abstand = +/\.pg \.tq\.br\{line-height:([\d.]+)\}/.exec(seite)[1];
if (abstand < 1.75 || !seite.includes("${tx?' tx':''}${QK(t)}") || QK({ q: '$\\frac{1}{2}$' }) !== '') err({ typ: 'L13', d: 0, q: '', sol: [] }, 'Zeilenabstand für Brüche fehlt');

/* Formeln im Satz sind so groß wie der Text, allein stehende Terme bleiben größer */
const SATZ = new Function('return ' + /const SATZ=(q=>.*?);\s*\/\//.exec(seite)[1])();
if (!seite.includes('.sa .katex,.pg .auf .katex,.pg .box .katex{font-size:1em}') || !SATZ('Wie hoch ist der Preis nach $3$ Minuten?') || SATZ('$f(x) = 2x$ und $g(x) = x$') || SATZ('$m = 2, \; P(3|4)$')) err({ typ: 'L17', d: 0, q: '', sol: [] }, 'Schriftgröße im Satz fehlt');

const near = (a, b, eps) => Math.abs(a - b) < (eps || 1e-9) * (1 + Math.abs(b));
const ZAHL = '-?(?:\\\\frac\\{\\d+\\}\\{\\d+\\}|\\d+(?:\\{,\\}\\d+)?)';
const NUMS = new RegExp(ZAHL, 'g');

/* Term ausrechnen; env: Werte der Buchstaben, env.f: Funktion für f(…). null = enthält Buchstaben ohne Wert (allgemeine Formel) */
const CACHE = new Map();
function ev(tex, env) {
  let s = tex.replace(/\{,\}/g, '.').replace(/\\left\(/g, '(').replace(/\\right\)/g, ')').replace(/\\cdot/g, '*').replace(/\{:\}\\,/g, '/').replace(/ : /g, '/').replace(/\\[,;]/g, ' ')
    .replace(/\\Delta ([xy])/g, (_, z) => z === 'x' ? 'U' : 'V').replace(/m_\{AB\}/g, 'G').replace(/m_\{AC\}/g, 'H');
  let prev; do { prev = s; s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); } while (s !== prev);
  s = s.replace(/\s/g, '').replace(/\^(\d)/g, '**$1').replace(/f\(/g, 'F(');
  if (/_/.test(s)) return null;
  s = s.replace(/(\d|\)|[a-zG-HUV])(?=[a-zG-HUVF(])/g, '$1*');
  if (!/^[-+*/().\dxymnbUVFGH]*$/.test(s) || !s) throw new Error('nicht lesbar: ' + tex + ' → ' + s);
  if (!CACHE.has(s)) CACHE.set(s, new Function('e', 'var x=e.x,y=e.y,m=e.m,n=e.n,b=e.b,U=e.U,V=e.V,G=e.G,H=e.H,F=e.f;return ' + s));
  const v = CACHE.get(s)(env || {}); return Number.isNaN(v) || v === undefined ? null : v;
}
const num = tex => { const v = ev(tex, {}); if (v === null) throw new Error('keine Zahl: ' + tex); return v; };
const nums = s => (s.match(NUMS) || []).map(num);
/* Zahlen nur aus Formeln $…$ (Einheiten und (1), (2) im Text zählen nicht) */
const numsIn = text => text.split('$').filter((_, i) => i % 2).flatMap(nums);
const punkte = text => Object.fromEntries([...text.matchAll(new RegExp('([A-Z]?)\\((' + ZAHL + ')\\|\\{?(' + ZAHL + ')\\}?\\)', 'g'))].map(m => [m[1], [num(m[2]), num(m[3])]]));
/* gedruckte Funktion lesen: [m, n], prüft an einer dritten Stelle, dass sie linear ist (sonst null) */
function gerade(tex) {
  const f = x => ev(tex, { x }), n = f(0), m = f(1) - n; return Number.isFinite(n) && [2, 3, -2].every(x => near(f(x), m * x + n)) ? [m, n] : null;
}
const term = (text, name) => { const m = new RegExp((name || 'f') + '\\(x\\) = ([^$]*)').exec(text); if (!m) throw new Error('keine Gleichung in ' + text); return m[1]; };
const lin = (text, name) => { const g = gerade(term(text, name)); if (!g) throw new Error('nicht linear: ' + text); return g; };
const zeile = r => r.t === 'row' ? r.l + ' ' + r.rel + ' ' + r.r : r.parts.map(p => p[0] === 'm' ? '$' + p[1] + '$' : p[1]).join('');

/* Lösungsweg: Jede Zeile stimmt mit den wahren Werten, jedes Rechenzeichen führt zur nächsten Zeile */
function weg(t, env) {
  const R = t.sol.filter(r => r.t === 'row'); let links = null;
  R.forEach((r, i) => {
    const L = r.l === '' ? links : ev(r.l, env); if (r.l !== '') links = L;
    r.r.split(/ = | \\approx /).forEach(s => { const v = ev(s, env); if (L !== null && v !== null && !near(L, v, r.rel === '\\approx' ? .06 : 1e-7)) err(t, 'Zeile stimmt nicht: ' + r.l + ' = ' + s + ' (' + L + ' ≠ ' + v + ')'); });
    if (!r.op) return;
    const nx = R[i + 1]; if (!nx || nx.l === '') return err(t, 'Rechenzeichen ohne Folgezeile');
    const a = ev(r.l, env), o = r.op, w = /^[+-]/.test(o) ? a + ev(o.replace(/^\+/, ''), env) : ev('(' + a.toFixed(10).replace(/^-/, '0-') + ')' + o.replace(/^\\cdot /, '\\cdot ').replace(/\{:\}\\,/, '/'), env);
    const b = ev(nx.l, env); if (a !== null && !near(w, b, 1e-6)) err(t, 'Rechenzeichen | ' + o + ' falsch: ' + w + ' ≠ ' + b);
  });
}
const letzte = t => { const r = t.sol[t.sol.length - 1]; return zeile(r); };
const letzterWert = t => { const R = t.sol.filter(r => r.t === 'row'); return num(R[R.length - 1].r.split(' = ').pop()); };
const hat = (t, re, msg) => { if (!re.test(t.sol.map(zeile).join('\n'))) err(t, msg); };

/* Bild: Aufgabe leer bzw. nur mit Graph, Lösung mit richtiger Geraden; Punkte und Steigungsdreieck auf der Geraden und im Bild */
function bild(t, m, n, x0) {
  const a = t.ks.a, l = t.ks.l, drin = (x, y) => x >= l.x.min && x <= l.x.max && y >= l.y.min && y <= l.y.max, auf = (x, y) => m === null ? near(x, x0) : near(m * x + n, y);
  if (t.typ === 'L15' && (a.graphs || a.points || a.lines || a.texts)) err(t, 'Aufgabe verrät die Zeichnung');
  if (t.typ === 'L14' && ((a.points || []).length || (a.lines || []).length || (a.texts || []).length)) err(t, 'Aufgabe verrät die Lösung');
  if (m === null) { if (l.graphs.length || l.lines.length !== 1 || l.lines[0].x !== x0) err(t, 'senkrechte Gerade falsch gezeichnet'); }
  else l.graphs.concat(t.typ === 'L14' ? a.graphs : []).forEach(g => [-2, 0, 3].forEach(x => { if (!near(g.f(x), m * x + n)) err(t, 'gezeichnete Gerade falsch'); }));
  if (l.points.length < 2) err(t, 'weniger als zwei Punkte in der Lösung');
  if (t.typ === 'L15') {                                       // Name f neben dem Dreieck; Bild nur bis ±3, sonst passt nur ein Paar auf die Seite
    const [w, s] = l.lines, g = l.graphs[0];
    if (l.texts.length && g) {                                 // Dreieck: waagerecht w, senkrecht s; f ist etwa 0,3 breit und 0,35 hoch
      const x = g.at[0] + (g.anchor === 'end' ? -.15 : .15), y = g.at[1] + .17, ueber = y > g.f(x);
      if (ueber === (s.y2 < s.y1) && x > w.x1 - .1 && x < w.x2 + .6 && y > Math.min(s.y1, s.y2) - .3 && y < Math.max(s.y1, s.y2) + .6) err(t, 'Name f im Steigungsdreieck');
    }
    if (a.y.min < -3 || a.y.max > 3 || l.texts.some(x => x.y < -3.3)) err(t, 'Bild reicht über ±3 hinaus');
    if (t.sol.length > 4) err(t, 'Lösung zu lang für das Rechenfeld');
  }
  l.points.forEach(p => { if (!drin(p.x, p.y)) err(t, 'Punkt außerhalb des Bilds'); if (!auf(p.x, p.y)) err(t, 'Punkt nicht auf der Geraden'); });
  if (l.y.max - l.y.min > 10) err(t, 'Bild zu hoch');
  if (l.texts.length) {                                        // Dreieck: waagerecht q nach rechts, dann senkrecht p
    const [w, s] = l.lines, q = +l.texts[0].t, p = +l.texts[1].t.replace('−', '-');
    if (w.y1 !== w.y2 || s.x1 !== s.x2 || w.x2 !== s.x1 || w.x2 - w.x1 !== q || s.y2 - s.y1 !== p || !near(p / q, m)) err(t, 'Steigungsdreieck falsch');
    if (!auf(w.x1, w.y1) || !auf(s.x2, s.y2) || !drin(w.x1, w.y1) || !drin(s.x2, s.y2)) err(t, 'Steigungsdreieck nicht auf der Geraden oder außerhalb');
  } else if (t.v !== 'punkte') err(t, 'Steigungsdreieck fehlt');
}

/* „größer“ / „kleiner“ → Vorzeichen */
const vz = w => w === 'größer' ? 1 : -1;

const V = {
  L13wert(t) {
    if (t.d === 2 && t.k === 0) {
      const z = new RegExp('mx ([+-]) (\\d+)\\$ und \\$f\\((-?\\d+)\\) = (' + ZAHL + ')\\$\\. Berechne \\$f\\((-?\\d+)\\)').exec(t.q), n = +(z[1] + z[2]), x1 = +z[3], m = (num(z[4]) - n) / x1, x2 = +z[5];
      weg(t, { m, f: x => m * x + n }); if (!near(letzterWert(t), m * x2 + n)) err(t, 'Funktionswert falsch'); return;
    }
    const [m, n] = lin(t.q), f = x => m * x + n, Z = numsIn(t.q.split('$').slice(2).join('$').replace(/^/, '$').replace(/^\$/, ''));
    if (t.k === 0) { const x = num(/Berechne \$f\((.*?)\)/.exec(t.q)[1]); weg(t, { f }); if (!near(letzterWert(t), f(x))) err(t, 'Funktionswert falsch'); return; }
    const x = letzterWert(t), ziel = t.d === 2 ? 2 * f(num(/Stelle \$x = (.*?)\$/.exec(t.q)[1])) : num(/\$ ist \$f\(x\) = (.*?)\$/.exec(t.q)[1]);
    weg(t, { x, f }); if (!near(f(x), ziel)) err(t, 'Stelle falsch');
  },
  L13tabelle(t) {
    const { xs, ys, gx, gy } = t.tab, X = xs.map(num), Y = ys.map(num), voll = X.map((_, i) => i).filter(i => gx[i] && gy[i]);
    if (voll.length !== 2) err(t, 'genau zwei vollständige Spalten erwartet'); if (X.some((x, i) => i && x <= X[i - 1])) err(t, 'x nicht geordnet');
    if (gx.some((g, i) => !g && !gy[i])) err(t, 'Spalte ganz leer');
    const [i, j] = voll, m = (Y[j] - Y[i]) / (X[j] - X[i]); weg(t, { m }); X.forEach((x, k) => { if (!near(Y[k], Y[i] + m * (x - X[i]))) err(t, 'Tabelle nicht linear'); });
    if (t.d && X.every((x, k) => !k || x - X[k - 1] === X[1] - X[0])) err(t, 'Abstände gleich'); if (t.d === 2 && gx.every(Boolean)) err(t, 'kein x gesucht');
    const L = t.sol.filter(r => r.t === 'line').map(r => r.parts[0][1]); if (L.length !== 3) err(t, 'Lücke ohne Rechnung');
    L.forEach(z => { const [g, w] = z.split('{:}\\;\\; '), [a, b] = g.split(' = '), k = (a === 'x' ? X : Y).findIndex(v => near(v, num(b))), s = w.split(' = ').slice(1).map(num); if (k < 0 || (a === 'x' ? gy : gx)[k] || s.some(v => !near(v, (a === 'x' ? Y : X)[k]))) err(t, 'Lücke falsch: ' + z); });
  },
  L13aenderung(t) {
    if (t.d === 2) {
      const z = /um \$(\d+)\$ größer, wird \$f\(x\)\$ um \$(\d+)\$ (größer|kleiner)\. Es ist \$f\((-?\d+)\) = (-?\d+)\$/.exec(t.q), m = vz(z[3]) * z[2] / z[1], x1 = +z[4], y1 = +z[5], f = x => y1 + m * (x - x1), w = letzterWert(t);
      if (t.k === 0) { const x = num(/Berechne \$f\((.*?)\)/.exec(t.q)[1]); weg(t, { m, f, U: x - x1 }); if (!near(w, f(x))) err(t, 'Funktionswert falsch'); }
      else { const y = num(/Für welches \$x\$ ist \$f\(x\) = (.*?)\$/.exec(t.q)[1]); weg(t, { m, x: w, U: w - x1, V: y - y1 }); if (!near(f(w), y)) err(t, 'Stelle falsch'); }
      return;
    }
    const [m] = lin(t.q), z = new RegExp('um \\$(' + ZAHL + ')\\$ (größer|kleiner)').exec(t.q), d = vz(z[2]) * num(z[1]), s = new RegExp('um \\$(' + ZAHL + ')\\$ (größer|kleiner)').exec(letzte(t)), w = vz(s[2]) * num(s[1]);
    weg(t, t.k === 0 ? { m, U: d, V: w } : { m, U: w, V: d }); if (!near(t.k === 0 ? m * d : m * w, t.k === 0 ? w : d)) err(t, 'Änderung falsch');
  },
  L14punkte(t) {
    const P = punkte(t.q), st = (A, B) => (B[1] - A[1]) / (B[0] - A[0]);
    if (t.d < 2) { const m = st(P.A, P.B); weg(t, { m }); if (!near(letzterWert(t), m)) err(t, 'Steigung falsch'); return; }
    if (t.k === 0) { const a = st(P.A, P.B), b = st(P.A, P.C); weg(t, { G: a, H: b }); if (near(a, b) === /nicht/.test(letzte(t))) err(t, 'Antwort falsch'); return; }
    const z = new RegExp('B\\((-?\\d+)\\|b\\)\\$ hat die Steigung \\$m = (.*?)\\$').exec(t.q), b = letzterWert(t), m = num(z[2]); weg(t, { m, b }); if (!near(st(P.A, [+z[1], b]), m)) err(t, 'b falsch');
  },
  L14graph(t) {
    const f = t.ks.a.graphs[0].f, m = f(1) - f(0), n = f(0); bild(t, m, n); const R = t.sol.filter(r => r.t === 'row');
    if (!near(num(R[0].r.split(' = ').pop()), m)) err(t, 'Steigung falsch'); const z = /^(\d+) nach rechts, (\d+) nach (oben|unten)/.exec(zeile(t.sol[0])); if (!near((z[3] === 'oben' ? 1 : -1) * z[2] / z[1], m)) err(t, 'Dreieck falsch beschrieben');
    for (const p of t.ks.l.points) if (!Number.isInteger(p.x) || !Number.isInteger(p.y)) err(t, 'Ablesepunkt nicht auf Gitterpunkt');
    if (t.d === 2) { const s = num(/um \$(.*?)\$ größer/.exec(t.q)[1]), w = new RegExp('um \\$(' + ZAHL + ')\\$ (größer|kleiner)').exec(letzte(t)); weg(t, { m, V: m * s }); if (!near(vz(w[2]) * num(w[1]), m * s)) err(t, 'Änderung falsch'); }
  },
  L14nP(t) {
    const P = punkte(t.q), [m, n] = lin(letzte(t)); let Q = P.P, n0;
    if (t.d < 2) n0 = num(/n = (.*?),/.exec(t.q)[1]); else if (t.k === 0) { n0 = P.S[1]; if (P.S[0]) err(t, 'S nicht auf der y-Achse'); Q = [num(/Nullstelle \$x = (.*?)\$/.exec(t.q)[1]), 0]; } else n0 = lin(t.q, 'g')[1];
    weg(t, { m, n, y: null, x: null }); if (!near(n, n0) || !near(m * Q[0] + n, Q[1])) err(t, 'Gerade passt nicht zu n und P');
  },
  L15nm(t) {
    let m, n; if (t.d < 2) [m, n] = lin(t.q);
    else { const z = /^\$(\d*)x ([+-]) (\d*)y = (-?\d+)\$$/.exec(t.q), a = +(z[1] || 1), b = (z[2] === '-' ? -1 : 1) * (z[3] || 1); m = -a / b; n = z[4] / b; const x = 1.7; weg(t, { x, y: m * x + n }); if (!near(gerade(t.sol.filter(r => r.t === 'row')[2].r)[0], m)) err(t, 'umgestellte Gleichung falsch'); }
    bild(t, m, n); if (!near(punkte(t.sol.map(zeile).find(s => /Start/.test(s)))[''][1], n)) err(t, 'Startpunkt falsch'); this.gehe(t, m);
  },
  gehe(t, m) { if (t.d === 2) { const k = /^Start \$\(0\|\{?(-?\d+)\}?\)\$, (\d+) nach rechts, (\d+) nach (oben|unten)$/.exec(letzte(t)); if (!k || +k[1] !== t.ans.n || !near((k[4] === 'oben' ? 1 : -1) * k[3] / k[2], m)) err(t, 'Beschreibung des Dreiecks falsch'); return; }
    const z = /m = ([^$]*)\$:\s+(\d+) nach rechts, (\d+) nach (oben|unten)/.exec(letzte(t)); if (!z || z[1].split(' = ').some(s => !near(num(s), m)) || !near((z[4] === 'oben' ? 1 : -1) * z[3] / z[2], m)) err(t, 'Beschreibung des Dreiecks falsch'); },
  L15punkte(t) {
    const { A, B } = punkte(t.q); [A, B].forEach(P => { if (!t.ks.l.points.some(p => p.x === P[0] && p.y === P[1])) err(t, 'A oder B fehlt im Bild'); });
    if (A[0] === B[0]) { bild(t, null, null, A[0]); if (num(/x = (-?\d+)/.exec(letzte(t))[1]) !== A[0] || !/keine Funktion/.test(letzte(t))) err(t, 'senkrechte Gerade falsch'); return; }
    const m = (B[1] - A[1]) / (B[0] - A[0]), n = A[1] - m * A[0]; bild(t, m, n);
    if (t.d < 2) { const S = punkte(letzte(t)).S; if (S[0] || !near(S[1], n)) err(t, 'Schnittpunkt mit der y-Achse falsch'); return; }
    const L = lin(letzte(t)); if (!near(L[0], m) || !near(L[1], n)) err(t, 'Gleichung falsch'); weg(t, { m, n });
  },
  L15ursprung(t) {
    const m = t.d < 2 ? lin(t.q)[0] : t.k === 0 ? punkte(t.q).P[1] / punkte(t.q).P[0] : lin(t.q, 'g')[0]; bild(t, m, 0); this.gehe(t, m);
    if (t.d < 2) { if (lin(t.q)[1]) err(t, 'keine Ursprungsgerade'); return; } weg(t, { m });
    const L = lin(t.sol.map(zeile).find(s => /f\(x\) =/.test(s))); if (!near(L[0], m) || L[1]) err(t, 'Gleichung falsch'); if (t.k === 0) { const P = punkte(t.q).P; if (!t.ks.l.points.some(p => p.x === P[0] && p.y === P[1])) err(t, 'P fehlt im Bild'); }
  },
  L16verlauf(t) {
    const [m, n] = lin(t.q), s = t.sol.map(zeile).join(' '); weg(t, { x: 1.3, f: x => m * x + n });
    if (/steigt/.test(s) !== m > 0 || /fällt/.test(s) !== m < 0 || /konstant/.test(s) !== (m === 0)) err(t, 'Verlauf falsch'); const S = punkte(letzte(t)).S; if (S[0] || !near(S[1], n)) err(t, 'Schnittpunkt mit der y-Achse falsch');
    if (!near(num(/\$m = (.*?)(?: [<>].*)?\$/.exec(s)[1]), m)) err(t, 'm falsch');
  },
  L16steil(t) {
    const F = [...t.q.matchAll(/\$([fghk])\(x\) = ([^$]*)\$/g)].map(z => [z[1], Math.abs(gerade(z[2])[0])]).sort((a, b) => a[1] - b[1]);
    if (F.length !== (t.d === 2 ? 4 : 3) || F.some((x, i) => i && near(x[1], F[i - 1][1]))) err(t, 'gleich steile Geraden'); if (letzte(t).replace(/[^fghk$]/g, '').replace(/.*?\$/, '').replace('$', '') !== F.map(x => x[0]).join('')) err(t, 'Reihenfolge falsch');
    [...t.sol.map(zeile).join(' ').matchAll(new RegExp('m_([fghk])\\|? = (' + ZAHL + ')(?: (=|\\\\approx) (' + ZAHL + '))?', 'g'))].forEach(z => { const w = F.find(x => x[0] === z[1])[1]; if (!near(num(z[2]), w) || z[4] && Math.abs(num(z[4]) - w) > .0051) err(t, '|m| falsch: ' + z[0]); });
  },
  L16linear(t) {
    let X, Y; const s = t.sol.map(zeile).join(' ');
    if (t.d === 1) { X = t.tab.xs.map(num); Y = t.tab.ys.map(num); if (!t.tab.gx.concat(t.tab.gy).every(Boolean)) err(t, 'Tabelle mit Lücken');
      zeile(t.sol[1]).replace(/\$/g, '').split(', \\;\\; ').forEach((z, i) => { const w = (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]); z.split(/ = | \\approx /).forEach(q => { if (Math.abs(num(q) - w) > (/approx/.test(z) ? .0051 : 1e-9)) err(t, 'Steigung zwischen den Spalten falsch: ' + z); }); }); }
    else {
      let f = x => ev(term(t.d === 0 ? t.q : s), { x }); X = [1, 2, 3, 4, 6]; Y = X.map(f);
      if (t.d === 2) {                                          // Text unabhängig nachbauen
        const a = numsIn(t.q).pop(), M = [[/Quadrat/, x => x * x], [/Würfel/, x => x ** 3], [/Bonbons/, x => a / x], [/Flächeninhalt \$/, x => a / x], [/regelmäßiges/, x => ({ Dreieck: 3, Fünfeck: 5, Sechseck: 6, Achteck: 8 })[/regelmäßiges (\S+)/.exec(t.q)[1]] * x],
          [/Dose/, x => a * x], [/breit und/, x => 2 * a + 2 * x], [/Seil/, x => a - x], [/Rucksack/, x => 900 + a * x]].find(z => z[0].test(t.q));
        if (!M) return err(t, 'Situation unbekannt'); X.forEach((x, i) => { if (!near(M[1](x), Y[i])) err(t, 'Gleichung passt nicht zum Text bei x = ' + x); });
      }
    }
    if (t.d === 1) [...s.matchAll(/\\frac\{([^{}]*(?:\{,\})?[^{}]*)\}\{(\d+)\}(?= \\neq|\$: nicht)/g)].forEach(z => { if (!near(num(z[1]), Y[X.indexOf(+z[2])])) err(t, 'y : x mit falschen Werten: ' + z[0]); });
    const S = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i])), li = S.every(v => near(v, S[0])), pr = li && X.every((x, i) => near(Y[i] / x, Y[0] / X[0]));
    if (t.d === 1 && pr && !near(num(/ist immer \$(.*?)\$/.exec(s)[1]), Y[0] / X[0])) err(t, 'y : x falsch');
    if (/nicht linear/.test(s) === li || li && !/linear\./.test(s)) err(t, 'linear falsch beurteilt'); if (/auch proportional/.test(s) !== pr || !pr && !/nicht proportional/.test(s)) err(t, 'proportional falsch beurteilt');
  },
  L16nullst(t) {
    const [m, n] = lin(t.q), s = letzte(t), z = m !== 0 ? /Genau eine Nullstelle/ : n !== 0 ? /Keine Nullstelle/ : /unendlich viele/; if (!z.test(s)) err(t, 'Anzahl der Nullstellen falsch');
    if (t.d === 2) t.sol.filter(r => r.t === 'row').forEach(r => { const g = gerade(r.r); if (!g || !near(g[0], m) || !near(g[1], n)) err(t, 'Umformung falsch: ' + r.r); });
  },
  L16ws(t) {
    const s = t.sol.map(zeile).join(' '), P = punkte(t.q); let w, v;
    if (t.d === 0) { w = /waagerecht/.test(t.q); v = P.P[w ? 1 : 0]; } else if (t.d === 1) { w = P.A[1] === P.B[1]; if (w === (P.A[0] === P.B[0])) err(t, 'weder waagerecht noch senkrecht'); v = w ? P.A[1] : P.A[0]; }
    else { const [m, n] = lin(t.q); w = /parallel zur x-Achse/.test(t.q); v = w ? m * num(/Stelle \$x = (.*?)\$/.exec(t.q)[1]) + n : -n / m; weg(t, { x: v, f: x => m * x + n }); }
    const z = new RegExp((w ? 'y' : 'x') + ' = (' + ZAHL + ')\\$').exec(t.d === 2 ? t.sol.map(zeile).find(q => /Gerade: /.test(q)) : s); if (!z || !near(num(z[1]), v)) err(t, 'Gleichung falsch');
    if (t.d) { if (!(w ? /Ja, jedes x/ : /Nein, zu einem x/).test(s)) err(t, 'Funktion falsch beurteilt'); }
  },
  L16aussage(t) {
    const Z = t.q.split('\n'), [m, n] = lin(Z[0]), f = x => m * x + n, x0 = -n / m;
    const ok = Z.slice(1).map((z, i) => {
      const q = numsIn(z), P = punkte(z), s = zeile(t.sol[i]), Ps = punkte(s); let w, k = true;                                  // k: Berichtigung bzw. Begründung stimmt
      if (/Graph steigt/.test(z)) { w = m > 0; k = w || /fällt/.test(s); } else if (/Graph fällt/.test(z)) { w = m < 0; k = w || /steigt/.test(s); }
      else if (/schneidet die y-Achse/.test(z)) { w = P[''][0] === 0 && near(P[''][1], n); k = w || Ps[''][0] === 0 && near(Ps[''][1], n); }
      else if (/liegt auf dem Graphen/.test(z)) { w = near(f(P.P[0]), P.P[1]); const v = new RegExp('f\\((.*?)\\) = (' + ZAHL + ')').exec(s); k = near(f(num(v[1])), num(v[2])) && num(v[1]) === P.P[0] && (w || near(num(/\\neq (.*?)\$/.exec(s)[1]), P.P[1])); }
      else if (/Nullstelle ist/.test(z)) { w = near(q[0], x0); k = near(num(new RegExp('f\\((' + ZAHL + ')\\) = 0').exec(s)[1]), x0) && (w || near(num(/x = (.*?)\$/.exec(s)[1]), x0)); }
      else if (/^\(\d\) Wird/.test(z)) { const r = vz(/(größer|kleiner)\.$/.exec(z)[1]); w = near(m * q[0], r * q[1]); const v = /\$([^$]*\\cdot[^$]*) = ([^$]*)\$/.exec(s); k = near(num(v[1]), m * q[0]) && near(num(v[2]), m * q[0]) && (w || new RegExp('wird um .* ' + (m > 0 ? 'größer' : 'kleiner')).test(s)); }
      else if (/proportional/.test(z)) { w = n === 0; k = w || /nur linear/.test(s); }
      else if (/parallel/.test(z)) { const g = lin(z, 'g'); w = near(g[0], m) && !near(g[1], n); const v = w ? [m] : /\$(.*?) \\neq (.*?)\$/.exec(s).slice(1).map(num); k = w ? near(num(/Steigung \$(.*?)\$/.exec(s)[1]), m) : /Nicht parallel/.test(s) && near(v[0], m) && near(v[1], g[0]); }
      else if (/steiler/.test(z)) { const g = lin(z, 'g'); if (near(Math.abs(g[0]), Math.abs(m))) err(t, 'gleich steil'); w = Math.abs(m) > Math.abs(g[0]); k = w || /flacher/.test(s); const v = /\$\|m_f\| = (.*?) [<>] (.*?) = \|m_g\|\$/.exec(s).slice(1).map(num); k = k && near(v[0], Math.abs(m)) && near(v[1], Math.abs(g[0])); }
      else if (/ist \$f\(x\)\$ positiv/.test(z)) { const gr = />/.test(z); w = near(q[0], x0) && [1, 5].every(h => f(q[0] + (gr ? h : -h)) > 0); k = w || new RegExp('Positiv ist .*\\$x ' + (gr ? '<' : '>')).test(s) && near(numsIn(s)[0] === undefined ? NaN : num(new RegExp('x [<>] (' + ZAHL + ')').exec(s)[1]), x0); if (!near(q[0], x0) || !near(num(/Nullstelle \$(.*?)\$/.exec(s)[1]), x0)) err(t, 'Stelle ist nicht die Nullstelle'); }
      else throw new Error('Aussage unbekannt: ' + z);
      if (!new RegExp('^\\(' + (i + 1) + '\\) ' + (w ? 'richtig' : 'falsch')).test(s)) err(t, 'Aussage ' + (i + 1) + ' falsch beurteilt'); if (!k) err(t, 'Begründung oder Berichtigung falsch: ' + s); return w;
    });
    if (ok.length !== (t.d === 0 ? 2 : 3) || ok.every(Boolean) || !ok.some(Boolean)) err(t, 'richtige und falsche Aussagen erwartet');
  },
  /* Sachaufgaben: f aus der Situation bestimmen (steht etwas von Sinken oder Verbrauch darin, ist m negativ), ganze Zahlen durch Ausprobieren */
  L17sach(t) {
    const K = numsIn(t.kontext), fallend = /sinkt|leer|heraus|gefüttert|füttert|entfernt|Mensakarte/.test(t.kontext); let m, n;
    if (t.d < 2) { if (K.length !== 2) err(t, 'zwei Zahlen in der Situation erwartet'); n = K[0]; m = fallend ? -K[1] : K[1]; }
    else { if (K.length !== 4) err(t, 'vier Zahlen in der Situation erwartet'); m = (K[3] - K[1]) / (K[2] - K[0]); n = K[1] - m * K[0]; if (m < 0 !== fallend) err(t, 'Richtung passt nicht zum Text'); }
    const f = x => m * x + n, s = t.sol.map(zeile), ant = i => numsIn(s[i === undefined ? s.length - 1 : i]).pop();
    if (n <= 0) err(t, 'Anfangswert nicht positiv');
    const gl = (a, b) => Math.abs(a - b) < 1e-9 * (1 + Math.abs(b)), erste = p => { for (let x = 0; x < 1000; x++) if (p(x)) return x; return -1; };
    if (t.k === 0) {
      if (/Welcher Term/.test(t.q) !== (t.v === 'termwahl' && t.d === 0)) err(t, 'Auswahl statt Aufstellen'); if (t.v === 'termwahl' && t.d === 0) { const O = [...t.q.matchAll(/([ABC]): \$f\(x\) = ([^$]*)\$/g)].map(z => [z[1], gerade(z[2])]), R = O.filter(o => gl(o[1][0], m) && gl(o[1][1], n)); if (O.length !== 3 || R.length !== 1 || !new RegExp('Es passt ' + R[0][0] + ':').test(letzte(t))) err(t, 'falscher Term gewählt'); }
      const g = lin(letzte(t)); if (!gl(g[0], m) || !gl(g[1], n)) err(t, 'Funktionsgleichung falsch'); weg(t, { m, n }); return;
    }
    if (t.k === 1) {
      const a = numsIn(s[0]), b = numsIn(s[1]); if (!gl(a[0], m) || !gl(a[1], Math.abs(m)) || !gl(b[0], n) || !gl(b[1], n)) err(t, 'Deutung mit falschen Zahlen'); if (!/ pro /.test(s[0])) err(t, 'Einheit der Steigung fehlt');
      if (t.v !== 'termwahl' && numsIn(t.q).length) err(t, 'Frage verrät m oder n aus a)');
      if (t.v === 'termwahl' && t.d === 0) { const q = numsIn(t.q); if (!gl(q[0], m) || !gl(q[1], n)) err(t, 'Frage nennt falsche Zahlen'); } return;
    }
    const q = numsIn(t.q), zweites = /ander|zweite|Alma/i.test(t.q), hoch = /höchstens/.test(t.q), rund = /mindestens|zum ersten Mal/.test(t.q);
    if (zweites) { const z = erste(x => x > 0 && q[0] * x > f(x) + 1e-9); if (ant() !== z || z < 2) err(t, 'Vergleich falsch, richtig ist ' + z); if (!(q[0] > m)) err(t, 'zweites Angebot nie teurer'); weg(t, { x: n / (q[0] - m) }); if (gl(n / (q[0] - m) % 1, 0)) err(t, 'nichts zu runden'); return; }
    if (hoch || rund) {
      const y = q[0], x = (y - n) / m, z = hoch ? erste(x => fallend ? f(x + 1) < y - 1e-9 : f(x + 1) > y + 1e-9) : erste(x => fallend ? f(x) < y - 1e-9 : f(x) >= y - 1e-9);
      if (ant() !== z || z < 2) err(t, 'Mindest- oder Höchstzahl falsch, richtig ist ' + z); if (Math.abs(x - Math.round(x)) < .05) err(t, 'zu nah an einer ganzen Zahl'); weg(t, { x }); return;
    }
    if (!q.length) { const i = t.d === 2 ? s.length - 2 : s.length - 1, x = -n / m; if (!gl(ant(i), x)) err(t, 'Endzeit falsch'); if (t.d === 2 && !/Danach passt der Term nicht mehr/.test(letzte(t))) err(t, 'Begründung fehlt'); if (t.d === 0 && !Number.isInteger(x)) err(t, 'Basis: ganze Zahl erwartet'); weg(t, { x }); return; }
    if (/^(Berechne|Wie viel (Geld|Futter)|Wie weit)/.test(t.q)) { if (!gl(ant(), f(q[0])) || f(q[0]) <= 0) err(t, 'Wert falsch oder unmöglich'); weg(t, { f }); return; }
    const x = ant(); if (!gl(f(x), q[0]) || !Number.isInteger(x) || x < 1) err(t, 'Zielgröße falsch'); weg(t, { x });
  }
};
V.L17termwahl = V.L17sach;                                     // nur für das spätere Einscannen

return function check(t) {
  const fn = V[t.typ + t.v]; if (!fn) return err(t, 'unbekannte Variante ' + t.v);
  fn.call(V, t);
  if (t.typ === 'L16') {                                       // Begründungen: jede Kette mit =, ≠, <, > und ≈ muss stimmen
    let e = {}; try { const [m, n] = lin(t.q); e = { m, n, f: x => m * x + n }; if (!m) e.y = n; } catch (x) { if (t.v === 'linear' && t.d !== 1) { const g = gerade(term(t.d ? t.sol.map(zeile).join(' ') : t.q)); if (g) e = { m: g[0], n: g[1] }; } }
    const M = t.v === 'steil' && Object.fromEntries([...t.q.matchAll(/\$([fghk])\(x\) = ([^$]*)\$/g)].map(z => [z[1], gerade(z[2])[0]]));
    t.sol.filter(r => r.t === 'line').forEach(r => r.parts.filter(p => p[0] === 'm').forEach(p => p[1].split(/, (?:\\; ?)+/).forEach(z => {
      const T = z.split(/ (=|\\neq|<|>|\\approx) /); if (T.length < 3 || /x/.test(z)) return;
      if (/^[mn]$/.test(T[0]) && /neq|<|>/.test(T[T.length - 2]) && T[T.length - 1] !== '0') err(t, 'Vergleich mit 0 erwartet: ' + z);
      const W = T.map((q, i) => { if (i % 2) return q; const b = /^\|?m_([fghk])\|?$/.exec(q); return b ? M ? (q[0] === '|' ? Math.abs(M[b[1]]) : M[b[1]]) : null : ev(q, e); });
      for (let i = 1; i < W.length; i += 2) { const a = W[i - 1], b = W[i + 1]; if (a === null || b === null) continue; if (!(W[i] === '=' ? near(a, b) : W[i] === '<' ? a < b - 1e-9 : W[i] === '>' ? a > b + 1e-9 : W[i] === '\\neq' ? !near(a, b) : Math.abs(a - b) <= .0051)) err(t, 'Begründung stimmt nicht: ' + z); }
    })));
  }
  const text = [t.q, t.txt, t.kontext || ''].concat(t.sol.filter(r => r.t === 'line').map(zeile));
  if (text.some(s => /undefined|NaN|Infinity|#/.test(s))) err(t, 'Text unvollständig');
  if (text.some(s => (s.match(/\$/g) || []).length % 2)) err(t, 'ungerade Anzahl $');
  text.forEach(s => s.split('$').forEach((p, i) => { if (i % 2) texOk(p, t.typ + t.v); else if (/\\|\{|\}/.test(p)) err(t, 'Formel außerhalb von $: ' + p); }));
  for (const r of t.sol) if (r.t === 'row') texOk('\\begin{aligned}' + r.l + ' &' + r.rel + ' ' + r.r + '\\end{aligned}' + (r.op ? ' \\mid ' + r.op : ''), t.typ + t.v);
  if (t.tab) t.tab.xs.concat(t.tab.ys).forEach(y => texOk(y, t.typ));
  if (!t.sol.length) err(t, 'Lösungsweg fehlt');
  if (t.typ === 'L17' && !SATZ(t.q)) err(t, 'Sachaufgabe nicht als Satz erkannt');
  if (/frac/.test(t.q) && QK(t) !== ' br') err(t, 'Zeilenabstand für Brüche fehlt');
};
};
