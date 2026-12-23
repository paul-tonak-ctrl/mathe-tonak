// Prüft L22–L24 (Tabellen untersuchen, Angebote vergleichen, Fehler finden) unabhängig vom Generator: Tabelle, Aufgabentext
// und Lösungsweg werden aus dem gedruckten Text gelesen und hier neu gerechnet (Ganzzahl-Antworten durch Ausprobieren).
// Wird von funktionen.js benutzt: require('./funktionen-l22-l24.js')({ err, texOk }) → check(t, tr)
module.exports = function ({ err, texOk }) {
const near = (a, b, eps) => Math.abs(a - b) < (eps || 1e-9) * (1 + Math.abs(b));
const ZAHL = '-?(?:\\\\frac\\{\\d+\\}\\{\\d+\\}|\\d+(?:\\{,\\}\\d+)?)';
/* Term ausrechnen; e: Werte der Buchstaben, e.f und e.g Funktionen; null = enthält Buchstaben ohne Wert */
function ev(tex, e) {
  let s = tex.replace(/\{,\}/g, '.').replace(/\\(left|right)(?=[()])/g, '').replace(/\\cdot/g, '*').replace(/\{:\}\\,/g, '/').replace(/ : /g, '/').replace(/\\Delta ([xy])/g, (_, z) => z === 'x' ? 'U' : 'V'), p;
  do { p = s; s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); } while (s !== p);
  s = s.replace(/\s/g, '').replace(/f\(/g, 'F(').replace(/g\(/g, 'G(').replace(/(\d|\)|[mnxyUV])(?=[mnxyUVFG(])/g, '$1*');
  if (!/^[-+*/().\dxymnUVFG]+$/.test(s)) throw new Error('nicht lesbar: ' + tex + ' → ' + s);
  const v = new Function('e', 'var x=e.x,y=e.y,m=e.m,n=e.n,U=e.U,V=e.V,F=e.f,G=e.g;return ' + s.replace(/--/g, '- -'))(e || {});
  return Number.isNaN(v) || v === undefined ? null : v;
}
const num = s => { const v = ev(s, {}); if (v === null) throw new Error('keine Zahl: ' + s); return v; };
/* gedruckten Term lesen: [m, n], an weiteren Stellen geprüft */
function lin(s) { const f = x => ev(s, { x, f: 0 }), n = f(0), m = f(1) - n; if (![2, 3, -2].every(x => near(f(x), m * x + n))) throw new Error('nicht linear: ' + s); return [m, n]; }
const term = (s, f) => { const m = new RegExp(f + '\\(x\\) = ([^$]*)').exec(s); if (!m) throw new Error('Gleichung ' + f + ' fehlt: ' + s); return lin(m[1]); };
const zeile = r => r.t === 'row' ? r.l + ' ' + r.rel + ' ' + r.r : r.parts.map(p => p[0] === 'm' ? '$' + p[1] + '$' : p[1]).join('');
const rund = (genau, gedruckt) => Math.abs(genau - gedruckt) < .0501 && !near(genau, gedruckt);      // auf eine Nachkommastelle gerundet und wirklich ungenau
/* Rechenkette: jede Zeile stimmt, jedes Rechenzeichen führt zur nächsten Zeile */
function kette(t, R, e) {
  let links = null;
  R.forEach((r, i) => {
    const L = r.l === '' ? links : ev(r.l, e); links = L;
    r.r.split(' = ').forEach(s => { const v = ev(s, e); if (L === null || v === null ? r.l !== '' && L === null && !/^[mxyn]$|Delta/.test(r.l) : !(r.rel === '\\approx' ? rund(L, v) : near(L, v, 1e-7))) err(t, 'Zeile stimmt nicht: ' + r.l + ' = ' + s + ' (' + L + ', ' + v + ')'); });
    if (!r.op) return;
    const nx = R[i + 1]; if (!nx || nx.l === '') return err(t, 'Rechenzeichen ohne Folgezeile');
    [['l', 'l'], ['r', 'r']].forEach(k => { const a = ev(r[k[0]], e), w = /^[+-]/.test(r.op) ? a + ev(r.op.replace(/^\+/, ''), e) : ev('(' + a.toFixed(12).replace(/^-/, '0-') + ')' + r.op.replace(/^\{:\}\\,/, '/'), e); const z = ev(nx[k[1]], e); if (!(nx.rel === '\\approx' && k[0] === 'r' ? rund(w, z) : near(w, z, 1e-6))) err(t, 'Rechenzeichen | ' + r.op + ' falsch'); });
  });
}
/* Lösungsweg an Textzeilen teilen: [Textzeilen davor, Rechnung] */
function stuecke(t) { const S = [['', []]]; t.sol.forEach(r => { if (r.t === 'row') S[S.length - 1][1].push(r); else if (S[S.length - 1][1].length) S.push([zeile(r), []]); else S[S.length - 1][0] += '\n' + zeile(r); }); return S; }
const alles = t => t.sol.map(zeile).join('\n');
const soll = (t, text, was) => { if (!alles(t).includes(text)) err(t, (was || 'fehlt in der Lösung') + ': ' + text); };
const zahlNach = (t, re) => { const m = re.exec(alles(t)); if (!m) throw new Error('nicht gefunden: ' + re); return num(m[1]); };
const gleich = (t, a, b, was) => { if (!near(a, b)) err(t, was + ': gedruckt ' + a + ', richtig ' + b); };

/* Gerade durch alle Punkte außer dem i-ten, sonst null */
function durch(X, Y, i) { const P = X.map((x, j) => [x, Y[j]]).filter((_, j) => j !== i), m = (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]), n = P[0][1] - m * P[0][0]; return P.every(p => near(p[1], m * p[0] + n)) ? [m, n] : null; }
function tabelle(t) {
  const X = t.tab.xs.map(num), Y = t.tab.ys.map(num), D = X.slice(1).map((x, i) => x - X[i]);
  if (X.length !== Y.length || X.length < 3 || X.length > 5 || D.some(d => !(d > 0))) err(t, 'Tabelle falsch aufgebaut');
  if (t.tab.gx.concat(t.tab.gy).some(g => !g)) err(t, 'Tabelle hat Lücken');
  if (Y.some(y => Math.abs(y) > 55 || !Number.isInteger(2 * y))) err(t, 'unschöne Werte');
  if (t.d === 2 && D.every(d => d === D[0])) err(t, 'Experte: Abstände müssen verschieden sein');
  return [X, Y, D];
}

const P = {
  L22gleichung(t) {
    const [X, Y, D] = tabelle(t), g = durch(X, Y, -1); if (!g) return err(t, 'Tabelle nicht linear');
    if (t.d === 0 ? !X.includes(0) || D[0] !== 1 : X.includes(0)) err(t, 'Stufe passt nicht');
    const h = term(alles(t), 'f'); gleich(t, h[0], g[0], 'm'); gleich(t, h[1], g[1], 'n');
    const R = t.sol.filter(r => r.t === 'row'), z = R.findIndex(r => r.l === '0');
    if (t.d === 2) { if (z < 0) return err(t, 'Nullstelle fehlt'); const x = -g[1] / g[0]; kette(t, R.slice(z), { x }); gleich(t, num(R[R.length - 1].r), x, 'Nullstelle'); if (!/Nullstelle/.test(t.txt)) err(t, 'nach der Nullstelle wird nicht gefragt'); }
    kette(t, z < 0 ? R : R.slice(0, z), { m: g[0], n: g[1], x: X[0], y: Y[0] });
    if (t.d === 0) { soll(t, '$n = ' + t.tab.ys[X.indexOf(0)] + '$'); gleich(t, zahlNach(t, /also \$m = ([^$]*)\$/), g[0], 'm'); }
  },
  L22fehler(t) {
    const [X, Y, D] = tabelle(t), moeglich = X.map((_, i) => i).filter(i => durch(X, Y, i)); if (X.length !== 5 || durch(X, Y, -1) || moeglich.length !== 1) return err(t, 'nicht genau ein Fehler');
    const i = moeglich[0], g = durch(X, Y, i), y = g[0] * X[i] + g[1];
    if (zahlNach(t, /Bei \$x = ([^$]*)\$ passt/) !== X[i]) err(t, 'falsche Spalte');
    gleich(t, zahlNach(t, /Richtig ist \$y = ([^$]*)\$ statt/), y, 'richtiger Wert'); soll(t, 'statt $y = ' + t.tab.ys[i] + '$.');
    kette(t, t.sol.filter(r => r.t === 'row'), { y });
    const B = alles(t).split('\n').slice(1), Q = X.slice(1).map((x, j) => (Y[j + 1] - Y[j]) / (t.d < 2 ? 1 : D[j]));
    const Z = (t.d < 2 ? B[0] : B[0] + '$, $' + B[1]).replace(/\$/g, '').split(/, (?:\\;\\; )?/);
    if (Z.length !== 4 || Z.some((z, j) => z.split(' = ').some(s => !near(num(s.replace(/^\+/, '')), Q[j])))) err(t, 'Änderungen falsch: ' + Z.join(' ; '));
    gleich(t, zahlNach(t, /Richtig ist immer \$(?:m = |\+)?([^$]*)\$/), t.d < 2 ? g[0] * D[0] : g[0], 'richtige Änderung');
  },
  L22weiter(t) {
    const [X, Y] = tabelle(t), g = durch(X, Y, -1); if (!g) return err(t, 'Tabelle nicht linear'); const f = x => g[0] * x + g[1]; let x, y, m;
    if ((m = new RegExp('Berechne \\$f\\((' + ZAHL + ')\\)').exec(t.q))) x = num(m[1]), y = f(x); else if ((m = /ist \$f\(x\) = ([^$]*)\$/.exec(t.q))) y = num(m[1]), x = (y - g[1]) / g[0]; else if (/Nullstelle/.test(t.q)) y = 0, x = -g[1] / g[0]; else if (/y-Achse/.test(t.q)) x = 0, y = g[1]; else return err(t, 'Frage unbekannt');
    if (x >= X[0] && x <= X[X.length - 1]) err(t, 'Stelle liegt in der Tabelle');
    const xAn = x > X[0] ? X.length - 1 : 0, vorw = /Berechne \$f|y-Achse/.test(t.q);
    const R = t.sol.filter(r => r.t === 'row'); kette(t, R, { m: g[0], x, y, U: x - X[xAn], V: y - Y[xAn], f });
    gleich(t, num(R[R.length - 1].r.split(' = ').pop()), vorw ? y : x, 'Ergebnis');
    if (/y-Achse/.test(t.q)) { const s = new RegExp('S\\(0\\|\\{?(' + ZAHL + ')').exec(alles(t)); if (!s || !near(num(s[1]), y)) err(t, 'Schnittpunkt falsch'); }
  },
  L23kleiner(t) {
    const f = term(t.q, 'f'), g = term(t.q, 'g'), F = x => f[0] * x + f[1], G = x => g[0] * x + g[1], roh = (g[1] - f[1]) / (f[0] - g[0]), x = near(roh, Math.round(roh)) ? Math.round(roh) : roh;
    if (!Number.isInteger(x) || !x) err(t, 'Stelle nicht glatt');
    const R = t.sol.filter(r => r.t === 'row'), n = R.findIndex(r => r.l === 'x') + 1; kette(t, R.slice(0, n), { x }); kette(t, R.slice(n), { f: F, g: G }); gleich(t, num(R[n - 1].r), x, 'x');
    if (t.d === 0) { const z = +/hat bei \$x = (\d+)\$/.exec(t.q)[1]; if (F(z) === G(z)) err(t, 'beide gleich'); soll(t, 'Bei $x = ' + z + '$ hat $' + (F(z) > G(z) ? 'f' : 'g') + '$ den größeren Wert.'); return; }
    const kl = /f\(x\) < g\(x\)/.test(t.q), ok = z => kl ? F(z) < G(z) : F(z) > G(z); if (ok(x + 1) === ok(x - 1)) err(t, 'keine Grenze');
    soll(t, '$f(x) ' + (kl ? '<' : '>') + ' g(x)$ für $x ' + (ok(x + 1) ? '>' : '<') + ' ' + x + '$'); soll(t, 'Rechts davon ist $f$ ' + (F(x + 1) > G(x + 1) ? 'größer' : 'kleiner') + ' als $g$, links davon ' + (F(x - 1) > G(x - 1) ? 'größer' : 'kleiner'));
    const v = /^\$(\S+) ([<>]) (\S+)\$: /m.exec(alles(t)); if (!v || !near(num(v[1]), f[0]) || !near(num(v[3]), g[0]) || (v[2] === '>') !== f[0] > g[0]) err(t, 'Vergleich der Steigungen falsch');
  },
  L23angebot(t) {
    const Z = t.kontext.split('\n'), GELD = new RegExp('\\$(' + ZAHL + ')\\$ €', 'g'), geld = s => [...s.matchAll(GELD)].map(m => num(m[1])), a = geld(Z[1]), b = geld(Z[2]); let A, B;
    if (Z.length !== 3 || !/^Angebot A: /.test(Z[1]) || !/^Angebot B: /.test(Z[2])) return err(t, 'Situation falsch aufgebaut');
    A = a.length === 2 ? [a[1], a[0]] : /kein|kostenlos/.test(Z[1]) ? [a[0], 0] : null;
    if (t.d === 2) { const x = [...Z[2].matchAll(/€ für \$(\d+)\$/g)].map(m => +m[1]), m = (b[1] - b[0]) / (x[1] - x[0]); B = [m, b[0] - m * x[0]]; } else B = [b[1], b[0]];
    if (!A || !(A[0] > B[0] && A[1] < B[1]) || [A[0], A[1], B[0], B[1]].some(v => v < 0 || !Number.isInteger(v * 2))) return err(t, 'Angebote unpassend ' + A + ' / ' + B);
    const f = x => A[0] * x + A[1], g = x => B[0] * x + B[1], xs = (B[1] - A[1]) / (A[0] - B[0]), S = stuecke(t), letzte = zeile(t.sol[t.sol.length - 1]);
    if (t.k === 0) { const R = t.sol.filter(r => r.t === 'row'); if (t.d === 2) kette(t, R, { m: B[0], n: B[1] }); [['f', A], ['g', B]].forEach(([n, w]) => { const h = term(alles(t), n); gleich(t, h[0], w[0], n + ': m'); gleich(t, h[1], w[1], n + ': n'); }); }
    else if (t.k === 1) { const x = +/für \$(\d+)\$/.exec(t.q)[1], u = Math.abs(f(x) - g(x)); kette(t, S[0][1], { f, g }); const m = /^Angebot ([AB]) ist um \$([^$]*)\$ € günstiger\.$/.exec(letzte); if (!m || m[1] !== (f(x) < g(x) ? 'A' : 'B') || !near(num(m[2]), u)) err(t, 'Vergleich falsch: ' + letzte); if (u < 1) err(t, 'kaum Unterschied'); }
    else if (t.k === 2) {
      kette(t, S[0][1], { x: xs });
      if (t.d === 0) { if (!Number.isInteger(xs) || !letzte.startsWith('Gleich teuer bei $' + xs + '$')) err(t, 'gleich teuer falsch: ' + letzte); }
      else { let x = 0; while (!(g(x) < f(x))) x++; if (Number.isInteger(xs) || !letzte.startsWith('Aufrunden: ab $' + x + '$')) err(t, 'ab wann falsch: ' + letzte + ' ' + x); }
    } else if (t.d === 0) { soll(t, 'Weniger als $' + xs + '$ '); soll(t, 'Mehr als $' + xs + '$ '); if (!(f(xs - 1) < g(xs - 1) && f(xs + 1) > g(xs + 1)) || !/Weniger[^\n]*Angebot A/.test(alles(t)) || !/Mehr[^\n]*Angebot B/.test(alles(t))) err(t, 'Empfehlung falsch'); }
    else if (t.d === 1) {
      const y = geld(t.q)[0], hoch = h => { let x = 0; while (h(x + 1) <= y) x++; return x; }, xa = hoch(f), xb = hoch(g); if (xa < 1 || xb < 1 || xa === xb) err(t, 'Budget ungünstig');
      if (S.length !== 3 || !/Angebot A:/.test(S[0][0]) || !/Angebot B:/.test(S[1][0])) return err(t, 'Aufbau');
      kette(t, S[0][1], { x: (y - A[1]) / A[0] }); kette(t, S[1][1], { x: (y - B[1]) / B[0] }); if (letzte !== 'Abrunden: $' + xa + '$ bei A, $' + xb + '$ bei B. Mehr gibt es bei Angebot ' + (xa > xb ? 'A' : 'B') + '.') err(t, 'Anzahl falsch: ' + letzte + ' ' + xa + ' ' + xb);
    } else { const x = +/bei \$(\d+)\$/.exec(t.q)[1], m = (g(x) - A[1]) / x; kette(t, S[0][1], { g }); kette(t, S[1][1], { m }); gleich(t, geld(letzte)[0], m, 'neuer Preis'); if (!(m > B[0]) || near(m, A[0])) err(t, 'neuer Preis unpassend'); }
    if (/(?:der|den) (?:\S+)en? der|Anzahl der (?:Tagen|Besuchen)|\$1\$ (?:Stunden|Tage|Besuche|Kisten)/.test(t.q + alles(t))) err(t, 'Grammatik');
  }
};
/* Fehler finden: Zeilen lesen, erste Zeile suchen, die mit der wahren Lösung nicht stimmt; danach muss folgerichtig weitergerechnet sein */
function fehler(t) {
  const L = t.q.replace(/^(Gegeben ist .*)\n/, '$1 ').split('\n'), Z = L.slice(1).map((s, i) => { const m = /^\((\d)\) \$(.*)\$$/.exec(s); if (!m || +m[1] !== i + 1) throw new Error('Zeile nicht nummeriert: ' + s); return m[2].split(' = '); }), kopf = L[0];
  const pk = Object.fromEntries([...kopf.matchAll(new RegExp('([A-Z])\\((' + ZAHL + ')\\|\\{?(' + ZAHL + ')\\}?\\)', 'g'))].map(m => [m[1], [num(m[2]), num(m[3])]]));
  const R = t.sol.filter(r => r.t === 'row'), ende = num(R[R.length - 1].r.split(' = ').pop()); let falsch, wurzel;
  if (t.v === 'steigung') {
    const m = (pk.B[1] - pk.A[1]) / (pk.B[0] - pk.A[0]), W = Z.map(z => num(z[1])); falsch = W.map(w => !near(w, m)); wurzel = W; kette(t, R, { m }); gleich(t, ende, m, 'm');
    const q = /^\\frac\{(.*) - (.*)\}\{(.*) - (.*)\}$/.exec(Z[0][1]).slice(1).map(s => num(s.replace(/^\((.*)\)$/, '$1'))), gut = [pk.B[1], pk.A[1], pk.B[0], pk.A[0]];   // Zeile 1 enthält genau die vier Koordinaten
    if (q.slice().sort().join() !== gut.slice().sort().join()) err(t, 'Zeile 1 mit fremden Zahlen');
    const g = /heißt plus: \$(.*) = (.*)\$/.exec(alles(t)); if (g && !near(num(g[1]), num(g[2]))) err(t, 'Erklärung falsch');
  } else {
    const bu = t.v === 'loesen' ? 'x' : 'n'; let w, M;
    if (t.v === 'loesen') { const f = term(kopf, 'f'), y = /ist \$f\(x\) = ([^$]*)\$\?/.exec(kopf), g = y ? [0, num(y[1])] : term(kopf, 'g'); w = (g[1] - f[1]) / (f[0] - g[0]); }
    else { M = num(/\$m = ([^$]*)\$/.exec(kopf)[1]); w = pk.P[1] - M * pk.P[0]; }
    const rest = (z, v) => ev(z[0], { [bu]: v }) - ev(z[1], { [bu]: v }), null0 = z => { const a = rest(z, 0); return a / (a - rest(z, 1)); };
    const zahl = bu === 'n' ? Z.slice(0, 3) : Z; falsch = zahl.map(z => !near(rest(z, w), 0)); wurzel = zahl.map(null0);
    if (bu === 'n') { const h = lin(Z[3][1]); falsch.push(!near(h[0], M) || !near(h[1], w)); wurzel.push(falsch[2] ? (near(h[0], M) ? h[1] : NaN) : wurzel[2]); const e = term(alles(t), 'f'); gleich(t, e[0], M, 'm'); gleich(t, e[1], w, 'n'); }
    kette(t, R, bu === 'x' ? { x: w } : { m: M, n: w, x: pk.P[0], y: pk.P[1] }); gleich(t, ende, w, bu);
  }
  const i = falsch.indexOf(true); if (i < 0) return err(t, 'keine Zeile ist falsch');
  if (falsch.slice(i).some(f => !f)) err(t, 'nach dem Fehler wieder richtig'); if (wurzel.slice(i).some(v => !near(v, wurzel[i], 1e-7))) err(t, 'nach dem Fehler nicht folgerichtig weitergerechnet: ' + wurzel);
  if (!zeile(t.sol[0]).startsWith('Zeile $(' + (i + 1) + ')$ ist falsch.')) err(t, 'falsche Zeile genannt, richtig ist ' + (i + 1));
  if (new Set(L.slice(1).map(s => s.slice(4))).size !== Z.length) err(t, 'Zeile doppelt');
}

return t => {
  const fn = t.typ === 'L24' ? fehler : P[t.typ + t.v]; if (!fn) return err(t, 'unbekannter Typ'); fn(t);
  const text = [t.q, t.txt, t.kontext || ''].concat(t.sol.filter(r => r.t === 'line').map(zeile));
  if (text.some(s => /undefined|NaN|Infinity|\+-|\+ -|- -/.test(s))) err(t, 'Text unvollständig');
  text.forEach(s => s.split('$').forEach((p, i, a) => { if (a.length % 2 === 0) err(t, 'ungerade Anzahl $'); if (i % 2) texOk(p, t.typ + t.v); else if (/\\|\{|\}/.test(p)) err(t, 'Formel außerhalb von $: ' + p); }));
  for (const r of t.sol) if (r.t === 'row') texOk('\\begin{aligned}' + r.l + ' &' + r.rel + ' ' + r.r + '\\end{aligned}' + (r.op ? ' \\mid ' + r.op : ''), t.typ + t.v);
  if (t.tab) t.tab.xs.concat(t.tab.ys).forEach(y => texOk(y, t.typ));
  if (!t.sol.length) err(t, 'Lösungsweg fehlt');
};
};
