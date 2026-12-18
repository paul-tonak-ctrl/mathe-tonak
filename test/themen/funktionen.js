// Prüft die Generatoren für lineare und quadratische Funktionen: jede Lösung wird nachgerechnet (Punkte auf der Geraden,
// Steigung aus zwei Punkten, Schnittpunkt auf beiden Geraden, Normale m₁·m₂ = −1, Nullstelle, Prozent, tan α),
// die gedruckten Gleichungen werden zurückgelesen, jede Formel muss sich mit KaTeX setzen lassen,
// und jede Blattnummer muss sich wieder in dieselben Einstellungen zurückrechnen lassen.
// Wird von test/test.js aufgerufen.
const MT = require('../../src/themen/funktionen/gen.js');
const katex = require('../../docs/katex/katex.min.js');
const MTT = require('../../src/shared/terme.js');

/* nur: nur diese Funktion mit den Prüfungen aufrufen (Klasse 8 prüft damit seine eigenen Blätter, test/themen/lineare-funktionen.js) */
module.exports = function (nur) {

let bad = 0, count = 0;
const near = (a, b, eps) => Math.abs(a - b) < (eps || 1e-9) * (1 + Math.abs(b));
const err = (t, msg) => { bad++; if (bad < 20) console.log('FALSCH', t.typ, 'Stufe', t.d, msg, '\n  Aufgabe:', t.q, JSON.stringify(t.giv), '\n' + dump(t)); };
const dump = t => (t.sol || []).map(r => r.t === 'row' ? `  ${r.l} ${r.rel} ${r.r}   | ${r.op}` : '  ' + r.parts.map(p => p[1]).join('')).join('\n');

/* Gedruckten linearen Term (z. B. "-\frac{3}{4}x + 2{,}5") zurück in eine Funktion verwandeln */
function linFn(tex) {
  const js = tex.replace(/\\left\(|\\right\)/g, m => m === '\\left(' ? '(' : ')')
    .replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/\{,\}/g, '.')
    .replace(/(\d|\))\s*x/g, '$1*x').replace(/\s/g, '');
  if (!/^[-+*/().\dx]+$/.test(js)) throw new Error('nicht lesbar: ' + tex);
  return new Function('x', 'return ' + js);
}
/* "y = f(x) = …" aus einer Lösungszeile oder Aufgabe lesen → [m, n] */
function readLine(tex, name) {
  const m = new RegExp('y = ' + name + '\\(x\\) = ([^$]*?)(?:,\\s*\\\\;|\\$|$)').exec(tex);
  if (!m) throw new Error('keine Gleichung für ' + name + ' in ' + tex);
  const f = linFn(m[1]);
  return [f(1) - f(0), f(0)];
}
const lastLine = t => { const r = t.sol[t.sol.length - 1]; return r.t === 'line' ? r.parts.map(p => p[1]).join('') : r.l + ' = ' + r.r; };

/* Alle Formeln eines Blatts mit KaTeX setzen */
const gesetzt = new Set();                                                            // jede Formel nur einmal setzen (spart Zeit)
function texOk(tex, where) {
  if (gesetzt.has(tex)) return; gesetzt.add(tex);
  try { katex.renderToString(tex, { throwOnError: true }); }
  catch (e) { bad++; if (bad < 20) console.log('TeX-Fehler', where, tex, '\n ', e.message.slice(0, 120)); }
}
function texAll(t) {
  String(t.q).split('$').forEach((s, i) => { if (i % 2) texOk(s, t.typ); });
  for (const r of t.sol) {
    if (r.t === 'row') texOk('\\begin{aligned}' + r.l + ' &' + r.rel + ' ' + r.r + '\\end{aligned}' + (r.op ? ' \\mid ' + r.op : ''), t.typ);
    else r.parts.forEach(p => { if (p[0] === 'm') texOk(p[1], t.typ); });
  }
  if (t.tab) t.tab.ys.forEach(y => texOk(y, t.typ));
}

/* ---------- Quadratische Funktionen: jede gedruckte Zeile wird zurückgelesen und nachgerechnet ---------- */
/* Term mit x (oder t, a), Quadraten, Brüchen und Wurzeln; pm: +1/−1 für ± */
const FN = new Map();
function evq(tex, x, pm) {
  let s = tex.replace(/\{,\}/g, '.').replace(/\\left\(/g, '(').replace(/\\right\)/g, ')').replace(/\\cdot/g, '*').replace(/\\pm/g, pm === -1 ? '-' : '+').replace(/\;|\\quad|\\,/g, ' ');
  let prev; do { prev = s; s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'W($1)'); } while (s !== prev);
  s = s.replace(/\s/g, '').replace(/[xta]/g, 'x').replace(/\^2/g, '**2').replace(/(\d|\)|x)(?=[x(W])/g, '$1*').replace(/W/g, 'Math.sqrt');
  s = s.replace(/(^|[(=+])-(?=[\dx(])/g, '$1-1*');                                   // −x² heißt −(x²), in JavaScript sonst ein Fehler
  if (!/^[-+*/().\dx]+$/.test(s.replace(/Math\.sqrt/g, ''))) throw new Error('nicht lesbar: ' + tex + ' → ' + s);
  return (FN.get(s) || FN.set(s, new Function('x', 'return ' + s)).get(s))(x);
}
/* quadratische Funktion aus "… = Term" → [a, b, c]; prüft mit einem vierten Wert, dass es wirklich eine ist */
function quad(tex) {
  const f = x => evq(tex, x), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2;
  if (!near(f(3), 9 * a + 3 * b + c)) throw new Error('keine quadratische Funktion: ' + tex);
  return [a, b, c];
}
const rhs = (tex, name) => { const m = new RegExp((name || 'f') + '\\(x\\) = ([^$]*)').exec(tex); if (!m) throw new Error('keine Gleichung: ' + tex); return m[1]; };
const same = (p, q) => p.every((v, i) => near(v, q[i]));
const val = (p, x) => p[0] * x * x + p[1] * x + p[2];
const sp = (a, d, e) => [a, -2 * a * d, a * d * d + e];
const points = tex => [...tex.matchAll(/([A-Z])(?:_(\d))?\((.*?)\|\{?(.*?)\}?\)(?=$|[\s,$;\\])/g)].map(m => [evq(m[3], 0), evq(m[4], 0)]);

/* Kette untereinander stehender Zeilen: jede rechte Seite ist derselbe Term */
function chain(t, rows, p) { rows.forEach(r => { if (!same(quad(r.r), p)) err(t, 'Umformung falsch: ' + r.r); }); }
/* Rechenweg einer quadratischen Gleichung: Gleichungen stimmen für die Lösungen, die pq-Zeilen ergeben sie */
function pqWay(t, xs, tr) {
  const v = t.typ === 'Q10' ? 't' : 'x', rows = t.sol.filter(r => r.t === 'row'), eq = rows.filter(r => r.l && r.l !== v + '_{1,2}' && !/^g\(/.test(r.l)), pq = rows.filter(r => (!r.l || r.l === v + '_{1,2}') && !/p/.test(r.r.replace(/\\pm/g, '')));
  eq.forEach(r => xs.forEach(x => { if (!near(evq(r.l, x), evq(r.r, x), 1e-7)) err(t, 'Gleichung stimmt nicht für x = ' + x + ': ' + r.l + ' = ' + r.r); }));
  eq.forEach((r, i) => { if (!r.op) { if (i < eq.length - 1) err(t, 'Umformung ohne Rechenzeichen'); return; }
    const n = eq[i + 1], f = x => [evq(r.l, x), evq(r.r, x)], o = r.op.replace(/\{:\}\\,/, '/');
    [2, -3].forEach(x => { const a = f(x).map(y => /^[+-]/.test(o) ? y + evq(o.replace(/^\+/, ''), x) : evq(String(y.toFixed(9)) + o, x)), b = [evq(n.l, x), evq(n.r, x)]; if (n.l === '0' && near(a[1], 0, 1e-6)) a.reverse();         // die Null steht immer links
      if (!near(a[0], b[0], 1e-6) || !near(a[1], b[1], 1e-6)) err(t, 'Rechenzeichen | ' + r.op + ' falsch'); }); });
  if (xs.length) pq.forEach(r => r.r.split(' = ').forEach(z => { const w = [evq(z, 0, 1), evq(z, 0, -1)]; if (!near(w[0], xs[0], 1e-7) || !near(w[1], xs[xs.length - 1], 1e-7)) err(t, 'pq-Zeile falsch: ' + z); }));
  else if (!pq.some(r => /\\sqrt\{-/.test(r.r)) || !/keine Lösung/.test(dump(t))) err(t, 'keine Lösung, aber nicht begründet');
  t.sol.filter(r => r.t === 'line').forEach(r => { const s = r.parts.map(p => p[1]).join(''); for (const m of s.matchAll(/[xt]_(\d) (=|\\approx) ([^\\]*(?:\\sqrt\{[^}]*(?:\{,\}[^}]*)?\})?)/g)) m[3].replace(/,\s*$/, '').split(' = ').forEach(z => { if (!near(evq(z, 0), xs[m[1] - 1], m[2] === '=' ? 1e-9 : .006 / (1 + Math.abs(xs[m[1] - 1])))) err(t, 'gedruckte Lösung falsch: ' + z); }); });
  if (!tr && xs.some(x => !Number.isInteger(x * 2)) && /\\approx/.test(dump(t))) err(t, 'gerundet, obwohl ohne Taschenrechner');
  if (!tr) for (const r of pq) for (const m of r.r.matchAll(/\\sqrt\{(\d+)\{,\}(\d+)\}/g)) if (m[2].length > 2 || +(m[1] + '.' + m[2]) > 21) err(t, 'Wurzel ohne Taschenrechner zu schwer: ' + m[0]);
}
function checkQ(t, tr) {
  const g = t.giv, a = t.ans, L = dump(t), rows = t.sol.filter(r => r.t === 'row');
  switch (t.typ) {
    case 'Q1': {
      const p = quad(rhs(t.q)), S = points(L)[0];
      if (!same(p, sp(p[0], S[0], S[1]))) err(t, 'S ist nicht der Scheitelpunkt');
      if (/nach oben/.test(L) !== p[0] > 0 || /nach unten/.test(L) !== p[0] < 0) err(t, 'Öffnung falsch');
      if (/gestreckt \(schm/.test(L) !== Math.abs(p[0]) > 1 || /gestaucht \(breit/.test(L) !== Math.abs(p[0]) < 1) err(t, 'Streckung falsch');
      if (/ > 1 /.test(L) !== Math.abs(p[0]) > 1 || / < 1 /.test(L) !== Math.abs(p[0]) < 1 || / > 0 /.test(L) !== p[0] > 0) err(t, 'Vergleich falsch');
      break;
    }
    case 'Q2': {
      const text = (g.v ? t.q : L).replace(/\$/g, ''), num = re => { const m = re.exec(text); return m ? evq(m[1], 0) : 0; };
      const k = num(/Faktor ([\d{},]+) ge/) || 1, A = /gespiegelt/.test(text) ? -k : k, D = num(/um (\d+) Einheit(?:en)? nach rechts/) - num(/um (\d+) Einheit(?:en)? nach links/), E = num(/um (\d+) Einheit(?:en)? nach oben/) - num(/um (\d+) Einheit(?:en)? nach unten/);
      if (/gestreckt/.test(text) !== k > 1 || /gestaucht/.test(text) !== k < 1) err(t, 'gestreckt/gestaucht falsch');
      if (!same(quad(rhs(g.v ? L : t.q)), sp(A, D, E))) err(t, 'Beschreibung passt nicht zur Gleichung'); break;
    }
    case 'Q3': {
      const p = quad(rhs(t.q)), ks = t.ks.l, S = ks.points.find(z => z.label === 'S');
      t.tab.xs.forEach((x, i) => { if (!near(val(p, evq(x, 0)), evq(t.tab.ys[i], 0))) err(t, 'Wertetabelle falsch bei x = ' + x); });
      if (!S || !same(p, sp(p[0], S.x, S.y))) err(t, 'S ist nicht der Scheitelpunkt');
      if (!t.tab.xs.some(x => near(evq(x, 0), S.x)) || t.tab.xs.length < 5 || t.tab.xs.length > 7) err(t, 'Wertetabelle ohne Scheitelpunkt oder falsche Länge');
      if (ks.points.length !== t.tab.xs.length) err(t, 'Punkte fehlen');
      ks.points.forEach(z => { if (!near(val(p, z.x), z.y)) err(t, 'Punkt nicht auf der Parabel'); if (z.x < ks.x.min || z.x > ks.x.max || z.y < ks.y.min || z.y > ks.y.max) err(t, 'Punkt außerhalb des Bilds'); });
      if (!near(ks.graphs[0].f(1.3), val(p, 1.3))) err(t, 'gezeichnete Parabel falsch');
      if (ks.y.max - ks.y.min > 10 || Math.abs(ks.y.min) > 5 || ks.y.max > 5) err(t, 'Bild zu hoch: ' + ks.y.min + ' bis ' + ks.y.max);
      if (t.ks.a.graphs && t.ks.a.graphs.length) err(t, 'Aufgabe verrät den Graphen');
      if (t.nb.length !== 2) err(t, 'Nebenrechnung fehlt');
      t.nb.forEach(r => { texOk(r.l + ' = ' + r.r, 'Q3'); const x = evq(/^f\((.*)\)$/.exec(r.l)[1], 0); r.r.split(' = ').forEach(z => { if (!near(evq(z, 0), val(p, x))) err(t, 'Nebenrechnung falsch: ' + r.r); }); });
      break;
    }
    case 'Q4': case 'Q8': {
      if (t.typ === 'Q8') {
        if (g.v) {
          if (!t.q.includes('Ansatz: $f(x) = a(x - x_1)(x - x_2)$')) err(t, 'Nullstellenform fehlt');
        } else {
          if (t.q.includes('Ansatz:') || !t.q.includes('Scheitelpunkt $S(') || !t.q.includes('Punkt $P(')) err(t, 'Scheitelpunkt und Punkt im Text erwartet');
          if (g.S[0] === 0 ? !t.q.includes('Form $f(x) = ax^2 + c$') : t.q.includes('f(x)')) err(t, 'Funktionsform passt nicht');
        }
        if (g.v ? g.N[0] === g.N[1] || g.N.includes(g.P[0]) : g.S[0] === g.P[0]) err(t, 'Parabel nicht eindeutig');
      }
      const p = quad(rhs(lastLine(t))), f = [g.P]; if (t.typ === 'Q8' && g.v) g.N.forEach(x => f.push([x, 0])); else { f.push(g.S); if (!same(p, sp(p[0], g.S[0], g.S[1]))) err(t, 'S ist nicht der Scheitelpunkt'); }
      f.forEach(P => { if (!near(val(p, P[0]), P[1])) err(t, 'Punkt ' + P + ' nicht auf der Parabel'); });
      if (!near(p[0], a.a)) err(t, 'a falsch');
      const eq = rows.slice(1); eq.forEach((r, i) => { if (!near(evq(r.l, a.a), evq(r.r, a.a))) err(t, 'Zeile falsch: ' + r.l + ' = ' + r.r); if (r.op && i === eq.length - 1) err(t, 'Rechenzeichen ohne Folgezeile'); });
      if (t.typ === 'Q4') {
        const ks = t.ks.a; if (!near(ks.graphs[0].f(1.3), val(p, 1.3))) err(t, 'gezeichnete Parabel ≠ Lösung');
        f.forEach(P => { if (!P.every(Number.isInteger)) err(t, 'Ablesepunkt nicht auf Gitterpunkt'); if (P[0] < ks.x.min || P[0] > ks.x.max || P[1] < ks.y.min || P[1] > ks.y.max) err(t, 'Ablesepunkt außerhalb'); });
        if ((ks.points || []).length) err(t, 'Aufgabe verrät die Punkte');
      } else { const q = points(t.q); if (!q.some(P => same(P, g.P))) err(t, 'P in der Aufgabe falsch'); if (!g.v && !q.some(P => same(P, g.S))) err(t, 'S in der Aufgabe falsch'); if (g.v && !g.N.every((x, i) => new RegExp('x_' + (i + 1) + ' = ' + x + '\\$').test(t.q))) err(t, 'Nullstellen in der Aufgabe falsch'); }
      break;
    }
    case 'Q5': { const p = quad(rhs(t.q)); chain(t, rows, p); const z = rhs(lastLine(t)); if (!same(quad(z), p) || /\(/.test(z)) err(t, 'Normalform falsch'); if (t.d === 0 && p[0] !== 1) err(t, 'Basis: a = 1'); break; }
    case 'Q6': { const p = quad(rhs(t.q)), S = points(lastLine(t))[0]; chain(t, rows, p); if (!same(p, sp(p[0], S[0], S[1]))) err(t, 'S ist nicht der Scheitelpunkt'); if (!/\)\^2/.test(rows[rows.length - 1].r)) err(t, 'Scheitelpunktform fehlt'); if (t.d < 2 && (p[0] !== 1 || p[1] % 2)) err(t, 'Standard: a = 1, p gerade'); break; }
    case 'Q7': {
      const p = quad(rhs(t.q)), D = p[1] * p[1] - 4 * p[0] * p[2];
      if (a.xs.length !== (near(D, 0) ? 1 : D > 0 ? 2 : 0)) err(t, 'Anzahl der Nullstellen falsch');
      a.xs.forEach(x => { if (!near(val(p, x), 0, 1e-8)) err(t, 'f(x) ≠ 0 bei ' + x); });
      if (g.zf) { const z = [...L.matchAll(/x_\d = (.*)/g)].map(m => evq(m[1], 0)); if (!same(a.xs, z)) err(t, 'Nullstellen falsch abgelesen'); } else pqWay(t, a.xs, tr);
      if (t.d < 2 && !a.xs.length) err(t, 'keine Nullstelle erst ab Experte');
      break;
    }
    case 'Q9': {
      const f = quad(rhs(t.q.replace(' und $g', ''))), h = quad(rhs(t.q, 'g')), D = [0, 1, 2].map(i => f[i] - h[i]), dis = D[1] * D[1] - 4 * D[0] * D[2];
      if (a.S.length !== (near(dis, 0) ? 1 : dis > 0 ? 2 : 0)) err(t, 'Anzahl der Schnittpunkte falsch');
      a.S.forEach(P => { if (!near(val(f, P[0]), P[1]) || !near(val(h, P[0]), P[1])) err(t, 'S liegt nicht auf beiden Graphen'); });
      const pr = points(lastLine(t)); if (pr.length !== a.S.length || pr.some((P, i) => !same(P, a.S[i]))) err(t, 'Schnittpunkte falsch gedruckt');
      rows.filter(r => /^g\(/.test(r.l)).forEach((r, i) => r.r.split(' = ').forEach(z => { if (!near(evq(z, 0), a.S[i][1])) err(t, 'y-Wert falsch: ' + r.r); }));
      pqWay(t, a.S.map(P => P[0]), tr); break;
    }
    case 'Q10': {
      const p = [g.a, g.b, g.c];
      if (g.v === 0 || g.v === 3) { if (g.v === 0 && !same(quad(/h\(t\) = ([^$]*)/.exec(t.q)[1]), p)) err(t, 'Aufgabe'); chain(t, rows, p); if (!same(p, sp(p[0], a.x, a.y))) err(t, 'Scheitelpunkt falsch'); if (g.v === 3 && !near(a.y, a.x * (g.U - 2 * a.x))) err(t, 'Fläche falsch'); }
      if (g.v === 1) { if (!near(val(p, a.x), 0, 1e-8) || a.x <= 0) err(t, 'Landung falsch'); pqWay(t, [a.x, p[2] / p[0] / a.x], tr); }
      if (g.v === 2) { if (!t.q.includes('$f(x) = ax^2 + c$')) err(t, 'Ansatz für Brücke fehlt'); if (!near(a.a * g.s * g.s + g.h, 0) || !near(a.a * g.x * g.x + g.h, a.y) || !same(quad(rhs(L.replace(/\n/g, '$'))), [a.a, 0, g.h])) err(t, 'Brücke falsch'); if (!(a.y > 0 && a.y < g.h)) err(t, 'Höhe unmöglich'); }
      break;
    }
    default: err(t, 'unbekannter Typ');
  }
  texAll(t); if (t.tab) t.tab.xs.forEach(x => texOk(x, t.typ));
}

const checkNeu = require('./funktionen-l13-l17.js')({ err, texOk });                   // L13–L17 stehen in einer eigenen Datei
const checkGraph = require('./funktionen-l18-l21.js')({ err, texOk });                 // L18–L21 auch
const checkTab = require('./funktionen-l22-l24.js')({ err, texOk });                   // L22–L24 auch
function check(t, tr) {
  if (/^L1[3-7]$/.test(t.typ)) return checkNeu(t);
  if (/^L(18|19|2[01])$/.test(t.typ)) return checkGraph(t);
  if (/^L2[2-4]$/.test(t.typ)) return checkTab(t);
  if (t.typ.charAt(0) === 'Q') return checkQ(t, tr);
  const g = t.giv, a = t.ans;
  const onLine = (m, n, P) => near(m * P[0] + n, P[1]);
  switch (t.typ) {
    case 'L1': { const [m, n] = readLine(t.q, 'f'); if (!near(m, a.m) || !near(n, a.n)) err(t, 'm, n passen nicht zur Gleichung'); break; }
    case 'L2': {
      const [m, n] = readLine(t.q, 'f');
      g.xs.forEach((x, i) => { if (!near(m * x + n, a.ys[i])) err(t, 'Wertetabelle falsch bei x = ' + x); });
      if (t.ks.l.points.some(p => !near(m * p.x + n, p.y))) err(t, 'Punkt nicht auf dem Graphen');
      if (Math.abs(n) > 4) err(t, 'y-Achsenabschnitt außerhalb des Bilds');
      if (g.xs.length < 3) err(t, 'weniger als drei Punkte in der Wertetabelle');
      if (t.nb.length !== 2) err(t, 'Nebenrechnung fehlt');
      t.nb.forEach(r => { texOk(r.l + ' = ' + r.r, 'L2'); const x = +/^f\((-?\d+)\)$/.exec(r.l)[1], p = r.r.split(/ = | \\approx /);
        if (p.length !== 2 || !near(ev(p[0]), m * x + n) || !near(ev(p[1]), m * x + n, .005)) err(t, 'Nebenrechnung falsch: ' + r.r); });
      break;
    }
    case 'L3': {
      const [m, n] = readLine(lastLine(t), 'f');
      for (const P of [g.A, g.B]) {
        if (!onLine(m, n, P)) err(t, 'Ablesepunkt nicht auf der Geraden');
        if (!Number.isInteger(P[0]) || !Number.isInteger(P[1])) err(t, 'Ablesepunkt nicht auf Gitterpunkt');
        const ks = t.ks.a; if (P[0] < ks.x.min || P[0] > ks.x.max || P[1] < ks.y.min || P[1] > ks.y.max) err(t, 'Ablesepunkt außerhalb');
      }
      const f = t.ks.a.graphs[0].f; if (!near(f(2), m * 2 + n)) err(t, 'gezeichnete Gerade ≠ Lösung');
      break;
    }
    case 'L4': { const [m, n] = readLine(lastLine(t), 'f'); if (!near(m, g.m) || !onLine(m, n, g.P)) err(t, 'Gerade geht nicht durch P mit Steigung m'); break; }
    case 'L5': { const [m, n] = readLine(lastLine(t), 'f'); if (!onLine(m, n, g.A) || !onLine(m, n, g.B)) err(t, 'Gerade geht nicht durch A und B'); break; }
    case 'L6': { const [m, n] = readLine(t.q, 'f'); if (!near(m * a.x0 + n, 0, 1e-9)) err(t, 'f(x₀) ≠ 0');
      const shown = lastLine(t).match(/N\((-?[\d{},\\frac]+)\|0\)/); if (!shown) err(t, 'Nullstelle nicht angegeben');
      else { const v = linFn(shown[1].replace(/\\frac\{(\d+)\}/, '\\frac{$1}'))(0); if (!near(v, a.x0, tr ? 0.006 / (1 + Math.abs(a.x0)) : 1e-9)) err(t, 'gedruckte Nullstelle ' + v + ' ≠ ' + a.x0); }
      break; }
    case 'L7': { const [m, n] = readLine(t.q, 'f'); if (a.on !== near(m * g.P[0] + n, g.P[1])) err(t, 'Punktprobe falsch');
      if (!/auf dem Graphen/.test(lastLine(t)) || a.on === /nicht/.test(lastLine(t))) err(t, 'Antwort passt nicht'); break; }
    case 'L8': {
      const f = readLine(t.q.replace('$f(x) =', '$y = f(x) ='), 'f'), h = readLine(t.q.replace('$g(x) =', '$y = g(x) ='), 'g');
      if (a.par) { if (!near(f[0], h[0]) || near(f[1], h[1])) err(t, 'nicht parallel'); break; }
      if (near(f[0], h[0])) err(t, 'gleiche Steigung, aber Schnittpunkt');
      if (!onLine(f[0], f[1], a.S) || !onLine(h[0], h[1], a.S)) err(t, 'S liegt nicht auf beiden Geraden');
      break;
    }
    case 'L9p': case 'L9n': {
      const [mf, nf] = readLine(t.q, 'f'), [m, n] = readLine(lastLine(t), 'g');
      if (!onLine(m, n, g.P)) err(t, 'g geht nicht durch P');
      if (t.typ === 'L9p' && (!near(m, mf) || near(n, nf))) err(t, 'nicht parallel bzw. gleich f');
      if (t.typ === 'L9n' && !near(m * mf, -1)) err(t, 'm_f · m_g ≠ −1');
      break;
    }
    case 'L10': if (!near(a.h, a.p / 100 * a.L)) err(t, 'Prozentrechnung falsch'); if (!(a.p > 0 && a.p <= 30)) err(t, 'unrealistische Steigung'); break;
    case 'L11':
      if (g.v === 0 && !near(Math.tan(a.a * Math.PI / 180), g.m, 1e-3)) err(t, 'tan α ≠ m');
      if (g.v === 1 && Math.abs(Math.tan(g.a * Math.PI / 180) - a.m) > 0.005) err(t, 'm falsch gerundet');
      if (g.v === 2 && !near(Math.tan(a.a * Math.PI / 180), g.p / 100, 1e-3)) err(t, 'Winkel aus Prozent falsch');
      break;
    case 'L12':
      if (g.v === 0 && !near(g.k * g.x + g.g, a.y)) err(t, 'Kosten falsch');
      if (g.v === 1 && (!near(g.k * a.x + g.g, g.P) || !Number.isInteger(a.x))) err(t, 'Strecke falsch');
      if (g.v === 2 && !near(g.h0 - g.r * a.x, 0)) err(t, 'Brenndauer falsch');
      break;
    default: err(t, 'unbekannter Typ');
  }
  texAll(t);
}

if (nur) { nur((t, tr) => { count++; try { check(t, tr); } catch (e) { err(t, e.message); } }, msg => { bad++; if (bad < 20) console.log(msg); }); return { name: '', count, bad }; }

for (const art of [0, 1, 2]) for (let sp = 0; sp < 3; sp++) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let c = 0; c < 4; c++) {
  for (let k = 0; k < 40; k++) {
    const s = { art, sp, d, tr, c, ty: 0, seed: (k * 113) % MT.VAR };
    const back = MT.decode(MT.encode(s));
    if (JSON.stringify(back) !== JSON.stringify(s)) { console.log('Blattnummer falsch', s, back); bad++; }
    let sh;
    try { sh = MT.makeSheet(s); } catch (e) { console.log('Fehler beim Erzeugen', JSON.stringify(s), e.stack); bad++; continue; }
    const n = sh.groups.reduce((a, g) => a + g.items.length, 0);
    if (n !== MT.CNT[c]) { console.log('Falsche Aufgabenzahl', n, JSON.stringify(s)); bad++; }
    const app = sh.groups.filter(g => g.typ === 'L12' || g.typ === 'Q10').length;
    if (app && d !== 2 || app > 1) { console.log('Anwendung außerhalb von Experte oder zu viele', JSON.stringify(s)); bad++; }
    const arten = new Set(sh.groups.map(g => g.typ.charAt(0)));
    if (arten.size !== (art ? 1 : 2) || art && !arten.has(art === 1 ? 'L' : 'Q')) { console.log('Funktionsart passt nicht', JSON.stringify(s)); bad++; }
    for (const g of sh.groups) {
      if (sp === 1 && !/^(L[123]|Q[1234])$/.test(g.typ)) { console.log('Rechenaufgabe bei Zeichnen/Ablesen', g.typ); bad++; }
      if (sp === 2 && /^(L[123]|Q[1234])$/.test(g.typ)) { console.log('Zeichenaufgabe bei Rechnen', g.typ); bad++; }
      for (const t of g.items) { count++; try { check(t, tr || t.typ === 'L11'); } catch (e) { err(t, e.message); } }
    }
    for (const gr of sh.grund.concat(sh.mehr)) { if (gr.items.length < 4) { console.log('Grundlagen zu kurz', gr.type, d); bad++; } gr.items.forEach(it => { texOk(it.q, gr.type); it.s.forEach(l => texOk(l, gr.type)); }); }
  }
}
/* Einzelne Aufgabentypen (Hilfe „Ganzes Arbeitsblatt“) */
for (let ty = 1; ty <= MT.TYPES.length; ty++) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let k = 0; k < 60; k++) {
  if (ty > MT.ALT) break;                                                             // ab L13 gibt es einen eigenen Nummernbereich (unten)
  const s = { art: MT.TYPES[ty - 1].id.charAt(0) === 'Q' ? 2 : 1, sp: 0, d, tr, c: k % 4, ty, seed: (k * 331) % MT.VAR };
  const back = MT.decode(MT.encode(s));
  if (JSON.stringify(back) !== JSON.stringify(s)) { console.log('Blattnummer falsch', s, back); bad++; }
  const sh = MT.makeSheet(s);
  for (const g of sh.groups) for (const t of g.items) { count++; if (t.typ !== MT.TYPES[ty - 1].id) { bad++; console.log('falscher Typ'); } try { check(t, tr || t.typ === 'L11'); } catch (e) { err(t, e.message); } }
}
/* Schwerpunkt „Verstehen und Anwenden“ (L13–L21): alle Einstellungen mit allen Varianten */
const gesehen = {}, nrn = new Set(); let doppelt = 0;
for (const ty of [0].concat(MT.TYPES.slice(MT.ALT).map((_, i) => MT.ALT + i + 1))) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let c = 0; c < 4; c++) for (let seed = 0; seed < MT.NVAR; seed++) {
  const s = { art: 1, sp: 3, d, tr, c, ty, seed }, nr = MT.encode(s), wo = JSON.stringify(s); let sh;
  if (JSON.stringify(MT.decode(nr)) !== wo || !/^\d{6}$/.test(nr) || nrn.has(nr)) { console.log('Blattnummer falsch', wo, nr); bad++; } nrn.add(nr);
  try { sh = MT.makeSheet(s); } catch (e) { console.log('Fehler beim Erzeugen', wo, e.stack); bad++; continue; }
  const arten = sh.groups.map(g => g.typ), sach = sh.groups.filter(g => g.typ === 'L17' || g.items[0].v === 'angebot'), n = sh.groups.reduce((a, g) => a + g.items.length, 0);
  const fehler = m => { bad++; if (bad < 20) console.log(m, wo, arten.join(' '), n); };
  if (arten.some(x => !/^L(1[3-9]|2[0-4])$/.test(x))) fehler('fremder Aufgabentyp');
  if (!ty && arten.some(x => /^L2[2-4]$/.test(x))) fehler('L22–L24 gehören nicht in „Gemischt“ (bestehende Blätter)');
  sach.forEach(g => { if (g.items.length !== 4 || g.items.some((t, k) => t.k !== k || t.kontext !== g.items[0].kontext)) fehler('Sachaufgabe braucht a) bis d) zur selben Situation'); });
  if (new Set(sach.map(g => g.items[0].kontext)).size !== sach.length) fehler('dieselbe Sachaufgabe doppelt');
  if (!ty && sach.length !== (c ? 1 : 0)) fehler('gemischt: ab 6 Aufgaben genau eine Sachaufgabe');
  if (ty && arten.some(x => x !== MT.TYPES[ty - 1].id && !(ty === 28 && c === 1 && x === 'L13'))) fehler('falscher Typ');
  if (ty && n !== MT.CNT[c]) fehler('falsche Aufgabenzahl');
  const texte = sh.groups.flatMap(g => g.items).map(t => (t.kontext || '') + t.q + t.txt + (t.ks ? t.ks.a.graphs ? t.ks.a.graphs.map(g => g.f(1) + '|' + g.f(0)) : '' : '') + (t.tab ? t.tab.xs + t.tab.ys : ''));
  if (new Set(texte).size !== texte.length) { doppelt++; if (process.env.NEU) console.log('D', wo, texte.filter((x, i) => texte.indexOf(x) !== i)); }
  for (const g of sh.groups) for (const t of g.items) { count++; gesehen[t.typ + t.v + t.d + (t.k || 0)] = 1; try { check(t, tr); } catch (e) { err(t, e.message); } }
  for (const gr of sh.grund.concat(sh.mehr)) gr.items.forEach(it => { texOk(it.q, gr.type); it.s.forEach(l => texOk(l, gr.type)); });
}
for (const id in MT.VARS) for (const v of MT.VARS[id]) for (let d = 0; d < 3; d++) {
  const da = gesehen[id + v.v + d + 0] || gesehen[id + v.v + d + 1];
  if (!v.nurScan) { if (!gesehen[id + v.v + d + 0]) { console.log('Variante kommt nie vor', id, v.v, d); bad++; } continue; }
  if (da) { console.log('Variante darf auf keinem Blatt stehen', id, v.v, d); bad++; }                    // nur fürs Einscannen: Lösungen trotzdem prüfen
  for (let k = 0; k < (id === 'L17' ? 4 : 2); k++) for (let s = 0; s < 400; s++) {
    const t = MT.oneTask(id, d, s % 2 === 1, s, v.v, k); count++; if (id === 'L17' && !t.kontext) err(t, 'Situation fehlt'); try { check(t, s % 2 === 1); } catch (e) { err(t, e.message); }
    if (MT.oneTask(id, d, false, s).v === v.v) err(t, 'zweites Beispiel ohne feste Variante liefert ' + v.v);
  }
}
/* Jede Situation der Angebote in jeder Stufe */
if (MT.ANG.length < 8 || new Set(MT.ANG.map(x => x.id)).size !== MT.ANG.length) { console.log('zu wenige Angebote'); bad++; }
MT.ANG.forEach((x, nr) => { for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let k = 0; k < 60; k++) MT.angebot(MT.makeRng(k * 89 + nr), d, tr, nr).forEach((t, i) => { count++; Object.assign(t, { typ: 'L23', v: 'angebot', d, k: i, txt: '' }); if (t.giv.ctx !== x.id) err(t, 'falsche Situation'); try { check(t, tr); } catch (e) { err(t, e.message); } }); });
/* Jede Situation der Sachaufgaben in jeder Stufe */
if (MT.SACH.length < 8 || !MT.SACH.some(x => x.up) || !MT.SACH.some(x => !x.up)) { console.log('zu wenige Situationen'); bad++; }
MT.SACH.forEach((x, nr) => { for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let k = 0; k < 60; k++) MT.sachaufgabe(MT.makeRng(k * 97 + nr), d, tr, nr).forEach((t, i) => { count++; Object.assign(t, { typ: 'L17', v: 'sach', d, k: i, txt: '' }); if (t.giv.ctx !== x.id) err(t, 'falsche Situation'); try { check(t, tr); } catch (e) { err(t, e.message); } }); });

/* Grundlagen-Training: Lösungen nachrechnen */
function ev(tex, x) {
  let s = tex.replace(/\{,\}/g, '.').replace(/\\left\(/g, '(').replace(/\\right\)/g, ')').replace(/\\cdot/g, '*');
  let prev; do { prev = s; s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); } while (s !== prev);
  s = s.replace(/(\d|\))\s*x/g, '$1*x').replace(/\s/g, '');
  if (!/^[-+*/().\dx]+$/.test(s)) throw new Error('nicht lesbar: ' + tex);
  return new Function('x', 'return ' + s)(x);
}
const lastVal = it => it.s[it.s.length - 1].replace(/^(=|x =)\s*/, '');
for (const art of [0, 1, 2]) for (let d = 0; d < 3; d++) for (let k = 0; k < 300; k++) {
  const sh = MT.makeSheet({ art, sp: 0, d, tr: false, c: 3, ty: 0, seed: (k * 7) % MT.VAR });
  for (const gr of sh.grund.concat(sh.mehr)) for (const it of gr.items) {
    count++;
    try {
      let ok;
      if (gr.type === 'bruch') ok = near(ev(it.q), ev(lastVal(it)));
      else if (gr.type === 'gleichung') { const [l, r] = it.q.split(' = '), x = ev(lastVal(it)); ok = near(ev(l, x), ev(r, x)); }
      else if (/^T\d+$/.test(gr.type)) { const e = MTT.check(it); ok = !e; if (e) console.log(e); }
      else if (gr.type === 'quadwert') { const m = /^f\(x\) = (.*);.. f\((.*)\)$/.exec(it.q), y = evq(m[1], ev(m[2])); ok = it.s.every(z => near(evq(z.replace('= ', ''), 0), y)); }
      else if (gr.type === 'wurzel') ok = it.s.every(l => l.replace('= ', '').split(' = ').every(z => near(evq(z, 0), evq(it.q, 0))));
      else { const m = /^f\(x\) = (.*);\\; f\((.*)\)$/.exec(it.q); ok = near(ev(m[1], ev(m[2])), ev(lastVal(it))); }
      if (!ok) { bad++; console.log('Grundlagen falsch', gr.type, it.q, it.s); }
    } catch (e) { bad++; console.log('Grundlagen nicht lesbar', gr.type, it.q, e.message); }
  }
}
if (MT.decode('999999') !== null) { console.log('Nummer ohne Blatt angenommen: 999999'); bad++; }

  return { name: 'Lineare und quadratische Funktionen', count, bad };
};
