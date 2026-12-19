/* Animationen Lineare Funktionen (Klasse 8 und 10): m und n verändern, Gerade zeichnen, Steigung aus zwei Punkten,
   Funktionswert und Nullstelle, Schnittpunkt, Kerze. Aufbau siehe shared/experiment.js.
   Alle Werte gehören zu eigenen Beispielen, nie zur aktuellen Aufgabe. */
/*@include shared/experiment.js*/
if (typeof module !== 'undefined') { var MTE = require('../../shared/experiment.js'); }
var MTA = (function () {
'use strict';
const { C, near, rund, z, s, pm, gl, sieht } = MTE;
const aus = (zufall, l) => l[Math.floor(zufall() * l.length)];
const vorz = a => near(a, 1) ? '' : near(a, -1) ? '-' : z(a);
const lin = (m, n) => near(m, 0) ? z(n) : vorz(m) + 'x' + pm(n);
const kl = x => x < -1e-9 ? `(${z(x)})` : z(x);                                // negative Zahl in Klammern
const P = (x, y) => `(${z(x)}|${y < -1e-9 ? `{${z(y)}}` : z(y)})`;
/* Brüche: gekürzt, ganze Zahlen ohne Bruchstrich, Minus vor dem Bruch */
const ggt = (a, b) => b ? ggt(b, a % b) : Math.abs(a);
const kurz = (p, q) => { const g = (ggt(p, q) || 1) * (q < 0 ? -1 : 1); return [p / g || 0, q / g]; };
const br = (p, q) => { const [a, b] = kurz(p, q); return b === 1 ? String(a) : `${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}`; };
const brPm = (p, q) => p === 0 ? '' : (p * q > 0 ? ' + ' : ' - ') + br(Math.abs(p), Math.abs(q));
const linBr = (p, q, n, nq) => { const m = br(p, q); return p === 0 ? br(n, nq || 1) : (m === '1' ? '' : m === '-1' ? '-' : m) + 'x' + brPm(n, nq || 1); };
/* Umformung rechts neben der Gleichung: + oder − auf beiden Seiten, Teilen */
const weg = (a, x) => `${a > 0 ? '-' : '+'}${x ? vorz(Math.abs(a)) + 'x' : z(Math.abs(a))}`;
const durch = a => `{:}\\,${kl(a)}`;
const weit = y => `$${z(Math.abs(y))}$ ${y < 0 ? 'nach unten' : 'nach oben'}`;

/* ---------- 1 m und n verändern ---------- */
const gerade = {
  worum: 'Die Gleichung einer Geraden hat immer die Form $f(x) = mx + n$. Hier siehst du, was die Zahlen $m$ und $n$ mit der Geraden machen.',
  regler: [{ id: 'm', n: 'Steigung $m$', min: -3, max: 3, step: .5, v: 1 }, { id: 'n', n: 'y-Achsenabschnitt $n$', min: -4, max: 4, step: .5, v: 0 }],
  leg: [[C.blau, 'deine Gerade'], [C.rot, 'Steigungsdreieck']],
  formel: v => `$f(x) = ${lin(v.m, v.n)}$`,
  bild(v, o) {
    const g = [{ f: x => v.m * x + v.n, col: C.blau, w: 7 }]; if (o.ziel) g.unshift({ f: x => o.ziel.m * x + o.ziel.n, col: C.ziel, w: 18 });
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -5, max: 5, box: 2 }, graphs: g,
      lines: sieht(o, 'd') ? [{ x1: 0, y1: v.n, x2: 1, y2: v.n, col: C.rot, w: 6 }, { x1: 1, y1: v.n, x2: 1, y2: v.n + v.m, col: C.rot, w: 6 }] : [] },
      marken: o.ziel || !sieht(o, 'd') ? [] : [{ x: .5, y: v.n, t: '1', pos: v.m < 0 ? 'o' : 'u', col: C.rot }, { x: 1, y: v.n + v.m / 2, t: s(v.m), pos: 'r', col: C.rot }],
      griffe: [{ x: 0, y: v.n, col: C.blau, zieh: (x, y) => ({ n: y }) }].concat(sieht(o, 'd') ? [{ x: 1, y: v.n + v.m, zieh: (x, y) => ({ m: y - v.n }) }] : []) };
  },
  text: v => (near(v.m, 0) ? 'Die Gerade ist waagerecht, denn $m = 0$.' : `Die Gerade ${v.m > 0 ? 'steigt' : 'fällt'}: $1$ nach rechts, ${weit(v.m)}.`) + `\nSie schneidet die y-Achse in $${P(0, v.n)}$.` + (near(v.n, 0) && !near(v.m, 0) ? ' Sie ist eine Ursprungsgerade.' : '')
    + '\nZiehe am blauen Punkt, um die Gerade zu verschieben. Ziehe am roten Punkt, um sie zu drehen.',
  folge: [
    { v: {}, z: '', t: 'Das ist die Gerade $f(x) = x$.\nSie geht durch den Ursprung.' },
    { v: {}, t: 'Das rote Dreieck zeigt die Steigung: $1$ nach rechts, $1$ nach oben.\nAlso ist $m = 1$.' },
    { v: { m: 2 }, t: 'Wir machen $m$ größer. Jetzt geht es $1$ nach rechts und $2$ nach oben.\nDie Gerade wird steiler.' },
    { v: { m: .5 }, t: 'Wir machen $m$ kleiner. Jetzt geht es $1$ nach rechts und nur $0{,}5$ nach oben.\nDie Gerade wird flacher.' },
    { v: { m: -1 }, t: 'Jetzt ist $m$ negativ. Es geht $1$ nach rechts und $1$ nach unten.\nDie Gerade fällt.' },
    { v: { m: -1, n: 2 }, neu: 'Was macht n?', t: 'Ab jetzt ändern wir nur $n$. Bei $n = 2$ rutscht die Gerade um $2$ nach oben.\nDer blaue Punkt liegt bei $(0|2)$.' },
    { v: { m: -1, n: -3 }, t: 'Bei $n = -3$ liegt der blaue Punkt bei $(0|{-3})$.\nDie Gerade ist noch genauso steil.' },
    { v: { m: 0, n: -3 }, neu: 'Sonderfall m = 0', t: 'Bei $m = 0$ geht es weder nach oben noch nach unten.\nDie Gerade ist waagerecht.' },
    { v: { m: 2, n: 1 }, z: '', f: '$f(x) = mx + n$', neu: 'Gleichung ablesen', t: 'Welche Gleichung hat diese Gerade?\nLies zuerst $n$ auf der y-Achse ab.', r: ['$n = 1$'] },
    { v: { m: 2, n: 1 }, f: '$f(x) = mx + n$', t: 'Gehe vom blauen Punkt $1$ nach rechts.\nBis zur Geraden sind es $2$ nach oben.', r: ['$m = 2$'] },
    { v: { m: 2, n: 1 }, f: '$f(x) = mx + n$', t: 'Setze beide Zahlen in $f(x) = mx + n$ ein.', r: ['$f(x) = 2x + 1$'] }],
  raetsel(zu) {
    const g = { m: aus(zu, [-3, -2, -1.5, -1, -.5, .5, 1, 1.5, 2, 3]), n: aus(zu, [-3, -2, -1, 1, 2, 3]) };
    return { t: 'Stelle $m$ und $n$ so ein, dass deine blaue Gerade genau auf der breiten orangen liegt.', v: {}, ziel: g, auto: true, lob: `Das ist $f(x) = ${lin(g.m, g.n)}$.`,
      ok: v => near(v.m, g.m) && near(v.n, g.n),
      tipp: v => !near(v.n, g.n) ? 'Noch nicht. Wo schneidet die orange Gerade die y-Achse? Schiebe den blauen Punkt dorthin.' : near(v.m, 0) || v.m * g.m < 0 ? `$n$ stimmt. Die orange Gerade ${g.m > 0 ? 'steigt' : 'fällt'} aber. Welches Vorzeichen hat dann $m$?` : `$n$ stimmt. Die orange Gerade ist ${Math.abs(g.m) > Math.abs(v.m) ? 'steiler' : 'flacher'}. Gehe vom blauen Punkt $1$ nach rechts: Wie weit ist es bis zur orangen Geraden nach oben oder unten?` };
  } };

/* ---------- 2 Gerade zeichnen ---------- */
const teil = (k, i) => Math.max(0, Math.min(1, k - i));                        // wie weit Schritt i + 1 schon gezeichnet ist
const zeichnen = {
  worum: 'Aus einer Gleichung soll eine Gerade werden. Dafür brauchst du nur den Startpunkt auf der y-Achse und die Steigung.',
  regler: [{ id: 'k', n: 'Schritt', min: 0, max: 4, step: 1, v: 4 }, { id: 'n', n: '$n$', min: -4, max: 4, step: 1, v: 1 }, { id: 'q', n: 'nach rechts', min: 1, max: 4, step: 1, v: 3 }, { id: 'p', n: 'nach oben', min: -4, max: 4, step: 1, v: 2 }],
  leg: [[C.blau, 'Gerade'], [C.rot, 'Steigungsdreieck'], [C.grau, 'rückwärts', 1]],
  formel: (v, modus) => modus === 'quiz' ? '$f(x) = mx + n$' : `$f(x) = ${linBr(v.p, v.q, v.n)}$`,
  bild(v, o) {
    const r = teil(v.k, 0), h = teil(v.k, 1), b = teil(v.k, 2), g = teil(v.k, 3), quiz = o.modus === 'quiz';
    const L = [], Q = [{ x: 0, y: v.n, col: C.blau }], M = [], G = [{ x: 0, y: v.n, col: C.blau, zieh: (x, y) => ({ n: y }) }];
    if (g) L.push({ x1: -12 * g * v.q, y1: v.n - 12 * g * v.p, x2: 12 * g * v.q, y2: v.n + 12 * g * v.p, col: C.blau, w: 7 });
    if (b) {
      const w = Math.min(1, 2 * b), t = Math.max(0, 2 * b - 1);
      L.push({ x1: 0, y1: v.n, x2: -v.q * w, y2: v.n, col: C.grau, w: 5, dash: true });
      if (t) L.push({ x1: -v.q, y1: v.n, x2: -v.q, y2: v.n - v.p * t, col: C.grau, w: 5, dash: true });
      if (b > .999) Q.push({ x: -v.q, y: v.n - v.p, col: C.grau });
    }
    if (r) { L.push({ x1: 0, y1: v.n, x2: v.q * r, y2: v.n, col: C.rot, w: 6 }); if (!quiz) M.push({ x: v.q / 2, y: v.n, t: s(v.q), pos: v.p < 0 ? 'o' : 'u', col: C.rot }); }
    if (h) { L.push({ x1: v.q, y1: v.n, x2: v.q, y2: v.n + v.p * h, col: C.rot, w: 6 }); if (!quiz) M.push({ x: v.q, y: v.n + v.p / 2, t: s(v.p), pos: 'r', col: C.rot }); }
    if (h > .999) G.push({ x: v.q, y: v.n + v.p, zieh: (x, y) => ({ q: x, p: y - v.n }) });
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -5, max: 5, box: 2 }, lines: L, points: Q }, marken: M, griffe: G };
  },
  text(v) { const m = br(v.p, v.q), roh = `\\frac{${v.p}}{${v.q}}`;
    return `Start auf der y-Achse in $${P(0, v.n)}$, dann $${v.q}$ nach rechts und ${v.p ? weit(v.p) : 'weder nach oben noch nach unten'}.\n$m = ${roh}${m === roh ? '' : ' = ' + m}$\n` + (v.p ? '' : 'Die Gerade ist waagerecht. ') + `Ziehe am blauen und am roten Punkt. Mit „Schritt“ baust du die Zeichnung auf.`; },
  folge: [
    { v: { k: 0 }, neu: 'Steigung als Bruch', t: 'Wir zeichnen diese Gerade ohne Wertetabelle.\nWegen $n = 1$ beginnst du bei $(0|1)$.' },
    { v: { k: 1 }, t: 'Jetzt die Steigung $\\frac{2}{3}$. Unten steht $3$:\nGehe $3$ nach rechts.' },
    { v: { k: 2 }, t: 'Oben steht $2$: Gehe $2$ nach oben.\nDort liegt der zweite Punkt.' },
    { v: { k: 3 }, t: 'Gehe vom Startpunkt auch rückwärts: $3$ nach links, $2$ nach unten.\nDer dritte Punkt ist zur Kontrolle.' },
    { v: { k: 4 }, t: 'Zeichne mit dem Lineal eine Gerade durch die drei Punkte.' },
    { v: { k: 0, p: -2 }, neu: 'Negative Steigung', t: 'Jetzt steht ein Minus vor dem Bruch.\nDer Startpunkt ist wieder $(0|1)$.' },
    { v: { k: 1, p: -2 }, t: 'Auch hier gehst du $3$ nach rechts.' },
    { v: { k: 2, p: -2 }, t: 'Das Minus bedeutet: Gehe $2$ nach unten.' },
    { v: { k: 4, p: -2 }, t: 'Zeichne die Gerade durch die Punkte.\nSie fällt.' },
    { v: { k: 0, p: 2, q: 1 }, neu: 'Ganze Zahl', t: 'Hier ist $m = 2$ kein Bruch. Schreibe die Zahl als Bruch:', r: ['$2 = \\frac{2}{1}$'] },
    { v: { k: 4, p: 2, q: 1 }, t: 'Also gehst du $1$ nach rechts und $2$ nach oben.' },
    { v: { k: 0, p: 1, q: 2 }, f: '$f(x) = 0{,}5x + 1$', neu: 'Dezimalzahl', t: 'Auch $m = 0{,}5$ schreibst du zuerst als Bruch:', r: ['$0{,}5 = \\frac{1}{2}$'] },
    { v: { k: 4, p: 1, q: 2 }, f: '$f(x) = 0{,}5x + 1$', t: 'Also gehst du $2$ nach rechts und $1$ nach oben.' }],
  raetsel(zu) {
    const [p, q] = aus(zu, [[1, 2], [-1, 2], [3, 2], [-3, 2], [2, 3], [-2, 3], [1, 3], [-1, 3], [4, 3], [-4, 3], [1, 4], [3, 4], [-3, 4], [2, 1], [-2, 1], [3, 1], [-3, 1], [-1, 1]]), n = aus(zu, [-3, -2, -1, 0, 2, 3]);
    const dez = q === 2 && zu() < .5, f = dez ? lin(p / q, n) : linBr(p, q, n), m = q === 1 ? `\\frac{${p}}{1}` : br(p, q);
    return { t: `Zeichne $f(x) = ${f}$. Schiebe dafür den blauen Punkt auf der y-Achse an die richtige Stelle und stelle das Steigungsdreieck ein.`, v: { k: 4, n: 1, p: 1, q: 1 }, fest: ['k'], lob: `Start in $${P(0, n)}$, dann $${q}$ nach rechts und ${weit(p)}.`,
      ok: v => v.n === n && v.p * q === p * v.q,
      tipp: v => v.n !== n ? (n ? 'Noch nicht. Beginne mit der Zahl ohne $x$: Dort schneidet die Gerade die y-Achse.' : 'Noch nicht. Es gibt keine Zahl ohne $x$, also ist $n = 0$. Wo beginnt die Gerade dann?') : v.p * p <= 0 ? `Der Startpunkt stimmt. ${p > 0 ? 'Die Steigung ist positiv, die Gerade muss steigen.' : 'Die Steigung ist negativ, die Gerade muss fallen.'}` : v.p * p === v.q * q ? 'Du hast Zähler und Nenner vertauscht. Der Nenner gehört zu „nach rechts“, der Zähler zu „nach oben“.' : `Der Startpunkt stimmt. Als Bruch ist die Steigung $m = ${m}$. Was gehört zu „nach rechts“, was zu „nach oben“?` };
  } };

/* ---------- 3 Steigung aus zwei Punkten ---------- */
const minus = (a, b) => `${a} - ${b < 0 ? `(${b})` : b}`;
const deltas = v => ({ dx: v.c - v.a, dy: v.d - v.b });
const steigung = v => { const { dx, dy } = deltas(v), roh = `\\frac{${dy}}{${dx}}`, m = br(dy, dx); return roh === m ? m : `${roh} = ${m}`; };
const FORMEL = '\\frac{y_2 - y_1}{x_2 - x_1}', steigungWeg = v => `$m = ${FORMEL}$\n$= \\frac{${minus(v.d, v.b)}}{${minus(v.c, v.a)}}$\n$= ${steigung(v)}$`;
/* Steigung und Gleichung zu den eingestellten Punkten A(a|b) und B(c|d) */
const geradeAB = v => {
  const { dx, dy } = deltas(v);
  if (!dx) return [['Steigung', dy ? `$x_2 - x_1 = ${minus(v.c, v.a)} = 0$\nDurch $0$ kann man nicht teilen. Die Gerade ist senkrecht und hat keine Steigung.` : 'Beide Punkte sind gleich. Damit ist keine Gerade festgelegt.']];
  const m = br(dy, dx), pr = dy * v.a, N = v.b * dx - pr;                       // m · a = pr/dx, n = N/dx
  return [['Steigung', steigungWeg(v)],
    ['A einsetzen', `$y = mx + n$\n$${v.b} = ${m} \\cdot ${kl(v.a)} + n$`],
    ['Nach n auflösen', (pr ? `$${v.b} = ${br(pr, dx)} + n$ | $${pr * dx > 0 ? '-' : '+'}${br(Math.abs(pr), Math.abs(dx))}$\n` : '') + `$n = ${br(N, dx)}$`],
    ['Gleichung', `$f(x) = ${linBr(dy, dx, N, dx)}$`],
    ['Probe mit B', `$f(${v.c}) = ${m} \\cdot ${kl(v.c)}${brPm(N, dx)} = ${v.d}$`]];
};
const punkte = {
  worum: 'Eine Gerade geht durch zwei Punkte $A$ und $B$. Gesucht ist, wie steil sie ist. Das sagt dir die Steigung $m$.',
  rechnung: geradeAB,
  regler: [{ id: 'a', n: '$x_1$', v: 1 }, { id: 'b', n: '$y_1$', v: -1 }, { id: 'c', n: '$x_2$', v: 3 }, { id: 'd', n: '$y_2$', v: 3 }].map(r => Object.assign({ min: -4, max: 4, step: 1 }, r)),
  leg: [[C.blau, 'Gerade durch $A$ und $B$'], [C.rot, 'Steigungsdreieck']],
  formel: (v, modus) => `$A${P(v.a, v.b)} \\quad B${P(v.c, v.d)}${modus !== 'frei' || !deltas(v).dx ? '' : ` \\quad m = ${br(deltas(v).dy, deltas(v).dx)}`}$`,
  bild(v, o) {
    const { dx, dy } = deltas(v), l = Math.hypot(dx, dy), L = [], M = [], k = 20 / l, re = dx >= 0, ob = dy >= 0;
    if (l > 1e-6) L.push({ x1: v.a - dx * k, y1: v.b - dy * k, x2: v.a + dx * k, y2: v.b + dy * k, col: C.blau, w: 7 });   // auch senkrecht
    if (sieht(o, 'x')) { L.push({ x1: v.a, y1: v.b, x2: v.c, y2: v.b, col: C.rot, w: 6 }); if (Math.abs(dx) > .7) M.push({ x: v.a + dx / 2, y: v.b, t: 'x₂ − x₁ = ' + s(dx), pos: ob ? 'u' : 'o', col: C.rot }); }
    if (sieht(o, 'y')) { L.push({ x1: v.c, y1: v.b, x2: v.c, y2: v.d, col: C.rot, w: 6 }); if (Math.abs(dy) > .7) M.push({ x: re ? (v.c < 0 && v.c > -3.4 ? .2 : v.c) : v.c > 0 && v.c < 3.4 ? -.5 : v.c, y: v.b + dy / 2, t: 'y₂ − y₁ = ' + s(dy), pos: re ? 'r' : 'l', col: C.rot }); }
    M.push({ x: v.a, y: v.b, t: 'A', pos: re ? 'l' : 'r' }, { x: v.c, y: v.d, t: 'B', pos: ob ? (re ? 'lo' : 'ro') : re ? 'lu' : 'ru' });
    return { spec: { x: { min: -6, max: 6, box: 2 }, y: { min: -5, max: 5, box: 2 }, lines: L }, marken: M,
      griffe: [{ x: v.a, y: v.b, col: C.blau, zieh: (x, y) => ({ a: x, b: y }) }, { x: v.c, y: v.d, col: C.blau, zieh: (x, y) => ({ c: x, d: y }) }] };
  },
  text(v) { const { dx, dy } = deltas(v);
    return (dx ? steigungWeg(v) : dy ? 'Unten im Bruch steht $x_2 - x_1 = 0$. Durch $0$ kann man nicht teilen: Die Gerade ist senkrecht und hat keine Steigung.' : 'Beide Punkte liegen aufeinander. Damit ist keine Gerade festgelegt.') + '\nZiehe an $A$ und $B$.'; },
  folge: [
    { v: {}, z: '', neu: 'Steigende Gerade', t: 'Eine Gerade geht durch die Punkte $A$ und $B$.\nWie groß ist ihre Steigung?' },
    { v: {}, z: '', t: 'Bei $A$ ist $x_1 = 1$ und $y_1 = -1$.\nBei $B$ ist $x_2 = 3$ und $y_2 = 3$.' },
    { v: {}, z: '', t: 'Das ist die Formel für die Steigung.\nOben stehen die y-Werte, unten die x-Werte.', r: ['$m = \\frac{y_2 - y_1}{x_2 - x_1}$'] },
    { v: {}, z: 'y', t: 'Oben im Bruch: So weit geht es nach oben.\n$y_2 - y_1 = 3 - (-1) = 4$' },
    { v: {}, z: 'xy', t: 'Unten im Bruch: So weit geht es nach rechts.\n$x_2 - x_1 = 3 - 1 = 2$' },
    { v: {}, t: 'Jetzt schreiben wir alles zusammen auf.\nSetze die Zahlen in die Formel ein.', r: ['$= \\frac{3 - (-1)}{3 - 1}$'] },
    { v: {}, t: 'Rechne oben und unten aus. Dann teilst du.', r: ['$= \\frac{4}{2}$', '$= 2$'] },
    { v: { d: -3 }, z: '', neu: 'Fallende Gerade', t: '$B$ liegt jetzt tiefer als $A$.\nWir benutzen dieselbe Formel.', r: ['$m = \\frac{y_2 - y_1}{x_2 - x_1}$'] },
    { v: { d: -3 }, t: 'Setze die Zahlen ein.\nNegative Zahlen stehen in Klammern.', r: ['$= \\frac{-3 - (-1)}{3 - 1}$'] },
    { v: { d: -3 }, t: 'Oben kommt eine negative Zahl heraus.\nDeshalb fällt die Gerade.', r: ['$= \\frac{-2}{2}$', '$= -1$'] },
    { v: { a: 3, b: 3, c: 1, d: -1 }, z: '', neu: 'A und B vertauscht', t: 'Das ist die Gerade vom Anfang. Nur $A$ und $B$ sind vertauscht.', r: ['$m = \\frac{y_2 - y_1}{x_2 - x_1}$'] },
    { v: { a: 3, b: 3, c: 1, d: -1 }, t: 'Setze wieder $B$ minus $A$ ein, oben und unten.', r: ['$= \\frac{-1 - 3}{1 - 3}$'] },
    { v: { a: 3, b: 3, c: 1, d: -1 }, t: 'Es kommt dasselbe heraus wie am Anfang.\nEs ist egal, welcher Punkt $A$ heißt.', r: ['$= \\frac{-4}{-2}$', '$= 2$'] },
    { v: { d: -1 }, neu: 'Waagerechte Gerade', t: '$A$ und $B$ liegen gleich hoch. Oben im Bruch steht $0$.', r: ['$m = \\frac{-1 - (-1)}{3 - 1}$', '$= \\frac{0}{2}$', '$= 0$'] },
    { v: { c: 1 }, neu: 'Senkrechte Gerade', t: 'Unten im Bruch steht jetzt $0$. Durch $0$ kann man nicht teilen.\nDie Gerade hat keine Steigung.', r: ['$x_2 - x_1 = 1 - 1$', '$= 0$'] }],
  raetsel(zu) {
    const I = [-4, -3, -2, -1, 0, 1, 2, 3, 4]; let a, b, p, q, c, d;
    do {
      [p, q] = aus(zu, [[1, 2], [-1, 2], [3, 2], [-3, 2], [2, 3], [-2, 3], [3, 4], [-3, 4], [2, 1], [-2, 1], [3, 1], [-3, 1], [1, 1], [-1, 1]]);
      a = aus(zu, I); b = aus(zu, I); const k = aus(zu, [-2, -1, 1, 2]); c = a + k * q; d = b + k * p;
    } while (!I.includes(c) || !I.includes(d));
    const m = br(p, q), passt = v => v.c !== a && (v.d - b) * q === p * (v.c - a);
    if (zu() < .5) return { t: `Die Gerade geht durch $A${P(a, b)}$. Verschiebe $B$ so, dass sie die Steigung $m = ${m}$ hat.`, v: { a, b, c: a, d: b }, fest: ['a', 'b'], lob: 'Jeder andere Punkt dieser Geraden wäre auch richtig.',
      ok: passt, tipp: v => { const x = v.c - a, y = v.d - b; return !x ? '$B$ muss links oder rechts von $A$ liegen, sonst gibt es keine Steigung.' : y * x * p <= 0 ? `Noch nicht. Bei $m = ${m}$ muss die Gerade ${p > 0 ? 'steigen' : 'fallen'}.` : y * p === x * q ? 'Du hast oben und unten vertauscht. $y_2 - y_1$ gehört nach oben in den Bruch.' : `Jetzt ist die Steigung $${br(y, x)}$. Gehe von $A$ aus $${q}$ nach rechts und ${weit(p)}, oder beides in die Gegenrichtung.`; } };
    return { t: `Eine Gerade mit der Steigung $m = ${m}$ geht durch $A${P(a, b)}$. Auf welcher Höhe liegt $B$ bei $x_2 = ${c}$?`, v: { a, b, c, d: b }, fest: ['a', 'b', 'c'], lob: `Probe: $\\frac{${minus(d, b)}}{${minus(c, a)}} = ${m}$`,
      ok: passt, tipp: v => `Noch nicht. Jetzt ist die Steigung $${br(v.d - b, c - a)}$. Unten im Bruch steht $x_2 - x_1 = ${c - a}$. Welche Zahl muss oben stehen, damit $${m}$ herauskommt?` };
  } };

/* ---------- 4 Funktionswert und Nullstelle ---------- */
const wertAn = v => v.m * v.x + v.n, null0 = v => -v.n / v.m;
/* Funktionswert mit eingesetzter Zahl, z. B. f(2) = 0,5 · 2 + 1 = 2 */
const ein = (name, m, n, x) => { const y = m * x + n, knapp = near(m, 0) || (near(m, 1) && near(n, 0)); return `${name}(${z(x)}) ${knapp ? '' : `= ${near(m, 1) ? z(x) : near(m, -1) ? '-' + kl(x) : `${z(m)} \\cdot ${kl(x)}`}${pm(n)} `}${gl(y)} ${z(y)}`; };
const nullstelle = {
  worum: 'An einer Geraden kannst du zwei Fragen stellen: Welcher Wert gehört zu einem $x$? Und welches $x$ gehört zu einem Wert?',
  rechnung(v) {
    const L = [['Funktionswert', `$${ein('f', v.m, v.n, v.x)}$`]];
    if (near(v.m, 0)) { L.push(['Nullstelle', near(v.n, 0) ? 'Die Gerade liegt auf der x-Achse. Jede Stelle ist eine Nullstelle.' : `$0 = ${z(v.n)}$ stimmt nie. Es gibt keine Nullstelle.`]); return L; }
    const x = z(null0(v)), urs = near(v.n, 0), eins = near(v.m, 1), Z = [];
    if (!urs) Z.push(`$0 = ${lin(v.m, v.n)}$ | $${weg(v.n)}$`);
    if (!eins) Z.push(`$${z(-v.n)} = ${lin(v.m, 0)}$ | $${durch(v.m)}$`);
    Z.push(`$x = ${x}$`);
    L.push(['Nullstelle', Z.join('\n')], ['Als Punkt', `$N(${x}|0)$`]);
    return L;
  },
  regler: [{ id: 'x', n: 'Stelle $x$', min: -5, max: 5, step: .5, v: 2 }, { id: 'm', n: 'Steigung $m$', list: [-2, -1, -.5, 0, .5, 1, 2], v: .5 }, { id: 'n', n: 'y-Achsenabschnitt $n$', min: -4, max: 4, step: 1, v: 1 }],
  leg: [[C.blau, 'Gerade'], [C.rot, 'von der Stelle zum Funktionswert', 1]],
  formel: v => `$f(x) = ${lin(v.m, v.n)}$`,
  bild(v, o) {
    const y = wertAn(v), quiz = o.modus === 'quiz', nul = near(y, 0), col = nul && !quiz ? C.gruen : C.rot, M = [];
    const sx_ = sieht(o, 's'), sy_ = sieht(o, 'w');                             // senkrechte und waagerechte Strecke
    if (!sx_ || !sy_) { if (sx_ || sieht(o, 'x')) M.push({ x: v.x, y: y > 0 ? -.35 : 0, t: 'x = ' + s(v.x), pos: y > 0 ? 'u' : 'o', col }); if (sy_) M.push({ x: -.4, y, t: 'f(x) = ' + s(y), pos: 'l', col }); }
    else if (!quiz && nul) M.push({ x: v.x, y: 0, t: 'Nullstelle ' + s(v.x), pos: v.x > 2 ? 'lo' : v.x < -2 ? 'ro' : v.m > 0 ? 'lo' : 'ro', col });
    else if (!quiz) M.push({ x: v.x, y: y > 0 ? -.35 : 0, t: 'x = ' + s(v.x), pos: y > 0 ? 'u' : 'o', col }, { x: v.x >= 0 ? -.4 : 0, y, t: 'f(x) = ' + s(y), pos: v.x >= 0 ? 'l' : 'r', col });
    return { spec: { x: { min: -6, max: 6, box: 2 }, y: { min: -5, max: 5, box: 2 }, graphs: [{ f: x => v.m * x + v.n, col: C.blau, w: 7 }],
      lines: (sx_ ? [{ x1: v.x, y1: 0, x2: v.x, y2: y, col, w: 5, dash: true }] : []).concat(sy_ ? [{ x1: v.x, y1: y, x2: 0, y2: y, col, w: 5, dash: true }] : []) }, marken: M,
      griffe: sx_ || sy_ ? [{ x: v.x, y, col, zieh: x => ({ x }) }] : [{ x: v.x, y: 0, col, zieh: x => ({ x }) }] };
  },
  text(v) { const y = wertAn(v);
    return `$${ein('f', v.m, v.n, v.x)}$\n` + (near(y, 0) ? `Der Funktionswert ist $0$: $x = ${z(v.x)}$ ist ${near(v.m, 0) ? 'wie jede andere Stelle ' : ''}eine Nullstelle.` : `Der Punkt $${P(v.x, y)}$ liegt auf der Geraden${Math.abs(y) > 5 ? ', aber außerhalb des Bildes' : ''}.\n` + (near(v.m, 0) ? 'Alle Punkte liegen gleich hoch. Es gibt keine Nullstelle.' : `Die Nullstelle liegt bei $x = ${z(null0(v))}$.`)) + '\nZiehe den Punkt an der Geraden entlang.'; },
  folge: [
    { v: {}, z: 'x', neu: 'Funktionswert', t: 'Wie groß ist $f(2)$?\nGesucht ist der Wert der Funktion bei $x = 2$.' },
    { v: {}, z: 's', t: 'Gehe von $x = 2$ senkrecht bis zur Geraden.' },
    { v: {}, t: 'Gehe dann waagerecht zur y-Achse.\nDort liest du $2$ ab.' },
    { v: {}, t: 'Jetzt rechnen wir es nach.\nSetze $2$ für $x$ ein.', r: ['$f(2) = 0{,}5 \\cdot 2 + 1$'] },
    { v: {}, t: 'Zuerst malnehmen, dann plus. Das Ergebnis passt zum Bild.', r: ['$= 1 + 1$', '$= 2$'] },
    { v: { x: 4 }, z: 'w', neu: 'Stelle gesucht', t: 'Jetzt andersherum: Für welches $x$ ist $f(x) = 3$?\nGehe bei $y = 3$ waagerecht zur Geraden.' },
    { v: { x: 4 }, t: 'Gehe dann senkrecht zur x-Achse.\nDort liest du $x = 4$ ab.' },
    { v: { x: 4 }, t: 'Jetzt rechnen wir es nach.\nSetze $3$ für $f(x)$ ein.', r: ['$3 = 0{,}5x + 1$ | $-1$'] },
    { v: { x: 4 }, t: 'Ziehe auf beiden Seiten $1$ ab.', r: ['$2 = 0{,}5x$ | ${:}\\,0{,}5$'] },
    { v: { x: 4 }, t: 'Teile beide Seiten durch $0{,}5$.', r: ['$x = 4$'] },
    { v: { x: -2 }, neu: 'Nullstelle', t: 'Hier schneidet die Gerade die x-Achse. Der Funktionswert ist $0$.\nDiese Stelle heißt Nullstelle.' },
    { v: { x: -2 }, t: 'So berechnest du sie: Setze $0$ für $f(x)$ ein.', r: ['$0 = 0{,}5x + 1$ | $-1$'] },
    { v: { x: -2 }, t: 'Ziehe auf beiden Seiten $1$ ab.', r: ['$-1 = 0{,}5x$ | ${:}\\,0{,}5$'] },
    { v: { x: -2 }, t: 'Teile beide Seiten durch $0{,}5$.\nAls Punkt schreibst du $N(-2|0)$.', r: ['$x = -2$'] },
    { v: { x: 3, m: 0, n: 2 }, neu: 'Keine Nullstelle', t: 'Diese Gerade ist waagerecht. Sie schneidet die x-Achse nie.\nDeshalb hat sie keine Nullstelle.' }],
  raetsel(zu) {
    const art = aus(zu, [0, 1, 2]), I = [-4, -3, -2, -1, 1, 2, 3, 4]; let m, n, x, y;
    do {
      m = aus(zu, [-2, -1, -.5, .5, 1, 2]); n = aus(zu, I); x = aus(zu, I);
      if (art === 0) x = -n / m; if (art === 2) n = -m * x; y = m * x + n;
    } while (Math.abs(x) > 5 || Math.abs(n) > 4 || Math.abs(y) > 4 || !Number.isInteger(n) || !Number.isInteger(y) || (art === 1 && y === 0));
    if (art === 2) return { t: `Die Gerade hat die Steigung $m = ${z(m)}$. Stelle $n$ so ein, dass ihre Nullstelle bei $x = ${x}$ liegt.`, v: { m, n: 0, x }, fest: ['m', 'x'], lob: `Das ist $f(x) = ${lin(m, n)}$.`,
      ok: v => near(v.n, n), tipp: v => `Bei $x = ${x}$ liegt die Gerade noch ${wertAn(v) > 0 ? 'über' : 'unter'} der x-Achse.` };
    return { t: art ? `Für welches $x$ ist $f(x) = ${z(y)}$? Schiebe den Punkt an die richtige Stelle.` : 'Schiebe den Punkt zur Nullstelle von $f$.', v: { m, n, x: 0 }, fest: ['m', 'n'], lob: `$${ein('f', m, n, x)}$`,
      ok: v => near(v.x, x), tipp: v => art ? `Noch nicht. Suche $${z(y)}$ auf der y-Achse und gehe von dort waagerecht zur Geraden.` : near(v.x, 0) ? 'Hier schneidet die Gerade die y-Achse. Gesucht ist der Schnittpunkt mit der x-Achse.' : 'Noch nicht. An der Nullstelle schneidet die Gerade die x-Achse, dort ist $f(x) = 0$.' };
  } };

/* ---------- 5 Schnittpunkt zweier Geraden: f(x) = x + 1 bleibt, g lässt sich verstellen ---------- */
const fw = x => x + 1, gw = (v, x) => v.m * x + v.n, sx = v => near(v.m, 1) ? null : (v.n - 1) / (1 - v.m);
const lage = v => near(v.n, 1) ? 'Beide Gleichungen sind gleich. Es ist dieselbe Gerade.' : 'Gleiche Steigung, aber verschiedenes $n$: Die Geraden sind parallel. Es gibt keinen Schnittpunkt.';
const schnitt = {
  worum: 'Gesucht ist der Punkt, in dem sich zwei Geraden schneiden. Dort haben beide für dasselbe $x$ denselben Wert.',
  rechnung(v) {
    const x = sx(v), k = 1 - v.m, gl0 = near(v.m, 0), L = [['Gleichsetzen', '$f(x) = g(x)$']], erste = `$x + 1 = ${lin(v.m, v.n)}$ | $${gl0 ? '-1' : weg(v.m, 1)}$\n`;
    if (x === null) { L.push(['Nach x auflösen', erste + (near(v.n, 1) ? '$1 = 1$\nDas stimmt immer. Es ist dieselbe Gerade.' : `$1 = ${z(v.n)}$\nDas stimmt nie. Es gibt keinen Schnittpunkt.`)]); return L; }
    L.push(['Nach x auflösen', erste + (gl0 ? '' : `$${vorz(k)}x + 1 = ${z(v.n)}$ | $-1$\n$${vorz(k)}x = ${z(v.n - 1)}$ | $${durch(k)}$\n`) + `$x = ${z(x)}$`]);
    L.push(['In f(x) einsetzen', `$${ein('f', 1, 1, x)}$`], ['Probe mit g(x)', `$${ein('g', v.m, v.n, x)}$`], ['Schnittpunkt', `$S${P(x, fw(x))}$`]);
    return L;
  },
  regler: [{ id: 'x', n: 'Stelle $x$', min: -5, max: 5, step: .25, v: 1 }, { id: 'm', n: 'Steigung von $g$', list: [-3, -1, 0, .5, 1, 1.5, 2, 3], v: -1 }, { id: 'n', n: '$n$ von $g$', min: -4, max: 4, step: 1, v: 3 }],
  leg: [[C.blau, '$f(x) = x + 1$'], [C.gruen, '$g(x) = mx + n$'], [C.rot, 'Unterschied an der Stelle $x$']],
  formel: v => `$f(x) = x + 1 \\qquad g(x) = ${lin(v.m, v.n)}$`,
  bild(v, o) {
    const a = fw(v.x), b = gw(v, v.x), t = near(a, b), da = sieht(o, 'x'), M = da ? [{ x: v.x, y: a + b > 0 ? -.35 : 0, t: 'x', pos: a + b > 0 ? 'u' : 'o', col: C.rot }] : [];
    const pt = (X, Y, y, c, r) => Math.abs(y) > 5 ? '' : `<circle cx="${X(v.x)}" cy="${Y(y)}" r="${r}" fill="${c}" stroke="#fff" stroke-width="3" pointer-events="none"/>`;
    if (da && t && !near(v.m, 1) && o.modus !== 'quiz') M.push({ x: v.x, y: a, t: `S(${s(v.x)}|${s(a)})`, pos: v.x > 2.5 ? 'l' : 'r', col: C.rot });
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -5, max: 5, box: 2 }, graphs: [{ f: fw, col: C.blau, w: 7 }, { f: x => gw(v, x), col: C.gruen, w: 7, dash: near(v.m, 1) && near(v.n, 1) }],
      lines: da ? [{ x1: v.x, y1: 0, x2: v.x, y2: Math.abs(a) < Math.abs(b) ? a : b, col: C.rot, w: 3, dash: true }, { x1: v.x, y1: a, x2: v.x, y2: b, col: C.rot, w: 10 }] : [] }, marken: M,
      vor: (X, Y) => !da ? '' : t ? pt(X, Y, a, C.rot, 15) : pt(X, Y, a, C.blau, 12) + pt(X, Y, b, C.gruen, 12),
      griffe: (o.schritt ? [] : [{ x: 0, y: v.n, col: C.gruen, zieh: (x, y) => ({ n: y }) }, { x: 2, y: gw(v, 2), col: C.gruen, zieh: (x, y) => ({ m: (y - v.n) / 2 }) }]).concat(da ? [{ x: v.x, y: 0, zieh: x => ({ x }) }] : []) };
  },
  text(v) { const a = fw(v.x), b = gw(v, v.x), x = sx(v);
    return `An der Stelle $x = ${z(v.x)}$: $f(x) ${gl(a)} ${z(a)}$ und $g(x) ${gl(b)} ${z(b)}$, also $f(x) ${near(a, b) ? '=' : a < b ? '<' : '>'} g(x)$.\n` + (x === null ? lage(v) : near(x, v.x) ? `Beide Werte sind gleich: Das ist der Schnittpunkt $S${P(x, a)}$.` : `Gleich groß sind sie bei $x = ${z(x)}$.`) + '\nZiehe am roten Punkt, um die Stelle zu ändern, oder an den grünen Punkten.'; },
  folge: [
    { v: { x: -2 }, z: '', neu: 'Im Bild', t: 'Hier siehst du zwei Geraden.\nWo schneiden sie sich?' },
    { v: { x: -2 }, t: 'Wir beginnen links, bei $x = -2$.\nDer rote Strich zeigt den Abstand der beiden Geraden.' },
    { v: { x: 0 }, t: 'Wir gehen nach rechts.\nDer Abstand wird kleiner.' },
    { v: { x: 1 }, t: 'Bei $x = 1$ ist kein Abstand mehr da.\nDas ist der Schnittpunkt $S(1|2)$.' },
    { v: { x: 1 }, neu: 'Rechnung', t: 'Im Schnittpunkt haben beide Geraden denselben Wert.\nDeshalb setzt du sie gleich.', r: ['$f(x) = g(x)$'] },
    { v: { x: 1 }, t: 'Schreibe für $f(x)$ und $g(x)$ die Terme auf.', r: ['$x + 1 = -x + 3$ | $+x$'] },
    { v: { x: 1 }, t: 'Addiere auf beiden Seiten $x$.', r: ['$2x + 1 = 3$ | $-1$'] },
    { v: { x: 1 }, t: 'Ziehe auf beiden Seiten $1$ ab.', r: ['$2x = 2$ | ${:}\\,2$'] },
    { v: { x: 1 }, t: 'Teile beide Seiten durch $2$.', r: ['$x = 1$'] },
    { v: { x: 1 }, t: 'Jetzt fehlt noch $y$. Setze $x = 1$ in $f(x)$ ein.\nDer Schnittpunkt ist $S(1|2)$.', leer: 1, r: ['$f(1) = 1 + 1$', '$= 2$'] },
    { v: { x: -1 }, neu: 'Größer oder kleiner', t: 'Links vom Schnittpunkt liegt $f$ unter $g$.\nDort ist $f(x) < g(x)$.' },
    { v: { x: 3 }, t: 'Rechts vom Schnittpunkt liegt $f$ über $g$.\nDort ist $f(x) > g(x)$.' },
    { v: { m: 1, n: 3, x: 1 }, neu: 'Parallele Geraden', t: 'Beide Geraden haben dieselbe Steigung $1$.\nDer Abstand ist überall gleich.' },
    { v: { m: 1, n: 3, x: 1 }, t: 'Setze wieder gleich und ziehe $x$ ab. Die letzte Zeile stimmt nie.\nEs gibt keinen Schnittpunkt.', r: ['$x + 1 = x + 3$ | $-x$', '$1 = 3$'] },
    { v: { m: 1, n: 1, x: 1 }, neu: 'Dieselbe Gerade', t: 'Jetzt sind auch die Zahlen ohne $x$ gleich.\nBeide Geraden liegen aufeinander.' }],
  raetsel(zu) {
    const art = aus(zu, [0, 1, 2]);
    if (art === 0) { const n = aus(zu, [-4, -3, -2, -1, 0, 2, 3, 4]);
      return { t: `Stelle $g$ so ein, dass $g$ parallel zu $f$ ist und die y-Achse in $${P(0, n)}$ schneidet.`, v: { m: -1, n: 1, x: 0 }, lob: `Das ist $g(x) = ${lin(1, n)}$.`,
        ok: v => near(v.m, 1) && near(v.n, n), tipp: v => near(v.m, 1) ? 'Die Steigung stimmt. Verschiebe $g$ noch, bis der Schnittpunkt mit der y-Achse passt.' : 'Noch nicht. Parallele Geraden haben dieselbe Steigung. Welche Steigung hat $f(x) = x + 1$?' }; }
    let m, n, x; do { m = aus(zu, [-3, -1, 0, .5, 2, 3]); x = aus(zu, [-4, -3, -2, -1, 1, 2, 3, 4].concat(art === 1 ? [] : [-1.5, -.5, .5, 1.5])); n = 1 + x * (1 - m); } while (Math.abs(n) > 4 || !Number.isInteger(n));
    if (art === 1) return { t: `$g$ hat die Steigung $${z(m)}$. Verschiebe $g$ so, dass sich beide Geraden bei $x = ${x}$ schneiden.`, v: { m, x, n: 1 }, fest: ['m', 'x'], lob: `$f(${x}) = ${z(fw(x))}$ und $g(${x}) = ${z(fw(x))}$`,
      ok: v => near(v.n, n), tipp: v => `Bei $x = ${x}$ liegt $g$ noch ${gw(v, x) > fw(x) ? 'über' : 'unter'} $f$.` };
    return { t: 'An welcher Stelle haben $f$ und $g$ denselben Wert? Setze die Gleichungen gleich und stelle $x$ ein.', v: { m, n, x: 0 }, fest: ['m', 'n'], lob: `Der Schnittpunkt ist $S${P(x, fw(x))}$.`,
      ok: v => near(v.x, x), tipp: v => `Bei $x = ${z(v.x)}$ ist $f(x) ${gl(fw(v.x))} ${z(fw(v.x))}$, aber $g(x) ${gl(gw(v, v.x))} ${z(gw(v, v.x))}$. Löse $x + 1 = ${lin(m, n)}$ nach $x$ auf.` };
  } };

/* ---------- 6 Kerze ---------- */
const hoehe = (v, t) => Math.max(0, v.h - v.r * t), ende = v => v.h / v.r;
const kerze = {
  worum: v => `Eine Kerze ist am Anfang $${z(v.h)}$ cm hoch. Jede Stunde wird sie $${z(v.r)}$ cm kürzer. Wann ist sie abgebrannt?`,
  rechnung(v) { const e = ende(v), y = hoehe(v, v.t);
    return [['Gleichung aufstellen', `Anfangshöhe: $n = ${z(v.h)}$\nJede Stunde weniger: $m = ${z(-v.r)}$\n$f(x) = ${lin(-v.r, v.h)}$`],
      [`Höhe nach ${s(v.t)} h`, v.t > e + 1e-9 ? 'Die Kerze ist schon abgebrannt. Die Gleichung gilt hier nicht mehr.' : `$f(${z(v.t)}) = ${z(-v.r)} \\cdot ${z(v.t)} + ${z(v.h)} ${gl(y)} ${z(y)}$`],
      ['Abgebrannt', `$0 = ${lin(-v.r, v.h)}$ | $${weg(v.h)}$\n$${z(-v.h)} = ${lin(-v.r, 0)}$ | $${durch(-v.r)}$\n$x ${gl(e)} ${z(e)}$`]]; },
  regler: [{ id: 't', n: 'Zeit $x$', min: 0, max: 8, step: .5, v: 0, e: 'h' }, { id: 'h', n: 'Anfangshöhe', min: 6, max: 12, step: 1, v: 12, e: 'cm' }, { id: 'r', n: 'weniger pro Stunde', list: [1.5, 2, 2.5, 3], v: 1.5, e: 'cm' }],
  leg: [[C.blau, 'Höhe der Kerze'], [C.rot, 'Änderung in einer Stunde']],
  formel: v => `$f(x) = ${lin(-v.r, v.h)}$ · in cm, $x$ in h`,
  bild(v, o) {
    const e = ende(v), y = hoehe(v, v.t), dr = sieht(o, 'd'), M = dr ? [{ x: 1, y: v.h - v.r / 2, t: s(-v.r) + ' cm', pos: 'r', col: C.rot }] : [];
    if (o.modus !== 'quiz' && v.t > 1.9) M.push({ x: v.t, y: y + 1.1, t: (near(y, rund(y)) ? '' : '≈ ') + s(y) + ' cm', pos: 'r' });
    return { spec: { x: { min: 0, max: 9, box: 2 }, y: { min: 0, max: 13, box: 1, every: 2 }, graphs: sieht(o, 'g') ? [{ f: x => v.h - v.r * x, from: 0, to: e, col: C.blau, w: 7 }] : [],
      lines: dr ? [{ x1: 0, y1: v.h, x2: 1, y2: v.h, col: C.rot, w: 6 }, { x1: 1, y1: v.h, x2: 1, y2: v.h - v.r, col: C.rot, w: 6 }] : [] }, marken: M,
      hinter(X, Y) {                                                          // die Kerze jetzt und blass zu jeder vollen Stunde davor; ihre Spitzen liegen auf der Geraden
        const k = (x, h, blass) => h <= 0 ? '' : `<rect x="${rund(X(x) - 20, 1)}" y="${Y(h)}" width="40" height="${-Y(h)}" rx="5" fill="${blass ? '#f6ead2' : '#e9c98a'}"/>`;
        let g = ''; for (let i = 0; i < v.t - .3; i++) g += k(i, hoehe(v, i), 1);
        const a = X(v.t), b = Y(y);
        return g + (y > 0 ? k(v.t, y) + `<path d="M${a} ${b}v-14" stroke="#444" stroke-width="5"/><path d="M${a} ${rund(b - 78, 1)}c26 30 26 66 0 66s-26 -36 0 -66z" fill="#f5a623"/><path d="M${a} ${rund(b - 48, 1)}c12 16 12 34 0 34s-12 -18 0 -34z" fill="#ffe48a"/>` : `<ellipse cx="${a}" cy="-5" rx="34" ry="8" fill="#e9c98a"/>`);
      },
      griffe: [{ x: 0, y: v.h, col: C.blau, zieh: (x, h) => ({ h }) }, { x: v.t, y: 0, col: '#2d69af', zieh: x => ({ t: x }) }] };
  },
  text(v) { const e = ende(v), y = hoehe(v, v.t);
    return (v.t > e + 1e-9 ? `Nach $${z(v.t)}$ Stunden ist die Kerze schon abgebrannt. Die Gleichung gilt nur, solange sie brennt.` : `Höhe nach $${z(v.t)}$ Stunden:\n$f(${z(v.t)}) = ${z(-v.r)} \\cdot ${z(v.t)} + ${z(v.h)} ${gl(y)} ${z(y)}$`) + `\nAbgebrannt ist sie nach ${near(e, rund(e)) ? '' : 'etwa '}$${z(e)}$ Stunden.\nZiehe an den blauen Punkten.`; },
  folge: [
    { v: {}, z: '', f: 'Höhe in cm, Zeit $x$ in Stunden', neu: 'Gleichung aufstellen', t: 'Eine Kerze ist am Anfang $12$ cm hoch.\nDas ist die Höhe bei $x = 0$, also $n$.', r: ['$n = 12$'] },
    { v: { t: 1 }, z: 'd', f: 'Höhe in cm, Zeit $x$ in Stunden', t: 'Nach einer Stunde ist sie $1{,}5$ cm kürzer.' },
    { v: { t: 1 }, z: 'd', f: 'Höhe in cm, Zeit $x$ in Stunden', t: 'Die Änderung in einer Stunde ist die Steigung.\nDie Kerze wird kürzer, deshalb ist $m$ negativ.', r: ['$m = -1{,}5$'] },
    { v: { t: 4 }, z: 'd', f: 'Höhe in cm, Zeit $x$ in Stunden', t: 'In jeder Stunde brennt gleich viel ab.' },
    { v: { t: 4 }, t: 'Deshalb liegen die Spitzen aller Kerzen auf einer Geraden. Das ist ihre Gleichung:', r: ['$f(x) = -1{,}5x + 12$'] },
    { v: { t: 8 }, neu: 'Wann ist sie abgebrannt?', t: 'Die Kerze ist abgebrannt, wenn ihre Höhe $0$ ist.\nGesucht ist also die Nullstelle.' },
    { v: { t: 8 }, t: 'Setze $0$ für $f(x)$ ein.', r: ['$0 = -1{,}5x + 12$ | $-12$'] },
    { v: { t: 8 }, t: 'Ziehe auf beiden Seiten $12$ ab.', r: ['$-12 = -1{,}5x$ | ${:}\\,(-1{,}5)$'] },
    { v: { t: 8 }, t: 'Teile beide Seiten durch $-1{,}5$.\nNach $8$ Stunden ist die Kerze abgebrannt.', r: ['$x = 8$'] },
    { v: { t: 4, r: 3 }, neu: 'Dünne Kerze', t: 'Diese Kerze verliert $3$ cm in jeder Stunde.\nDie Gerade fällt steiler.' },
    { v: { t: 4, h: 9 }, neu: 'Kurze Kerze', t: 'Diese Kerze ist am Anfang nur $9$ cm hoch. Sie verliert wieder $1{,}5$ cm in jeder Stunde.\nDie Gerade beginnt tiefer.' }],
  raetsel(zu) {
    const art = aus(zu, [0, 1, 2]); let h, r, t;
    if (art === 0) { [h, r] = aus(zu, [[6, 1.5], [6, 2], [6, 3], [8, 2], [9, 1.5], [9, 3], [10, 2], [10, 2.5], [12, 2], [12, 3]]);
      return { t: `Eine Kerze ist am Anfang $${h}$ cm hoch und nach $${h / r}$ Stunden abgebrannt. Stelle die Anfangshöhe ein und wie viel sie pro Stunde verliert.`, v: { h: h === 12 ? 11 : 12, r: r === 1.5 ? 2 : 1.5, t: 0 }, fest: ['t'], lob: `$${h} : ${h / r} = ${z(r)}$, also $f(x) = ${lin(-r, h)}$.`,
        ok: v => v.h === h && near(v.r, r), tipp: v => v.h !== h ? 'Noch nicht. Stelle zuerst die Anfangshöhe ein.' : `Die Anfangshöhe stimmt. $${h}$ cm müssen sich auf $${h / r}$ Stunden verteilen.` }; }
    do { h = aus(zu, [7, 8, 9, 10, 11, 12]); r = aus(zu, [1.5, 2, 2.5, 3]); t = aus(zu, [2, 3, 4, 6]); } while (h - r * t < 1 || (art === 2 && (t === 3 || (h === 12 && r === 1.5))));
    const y = z(h - r * t), u = t / 2;
    if (art === 1) return { t: `Die Kerze ist am Anfang $${h}$ cm hoch und verliert pro Stunde $${z(r)}$ cm. Nach wie vielen Stunden ist sie noch $${y}$ cm hoch?`, v: { h, r, t: 0 }, fest: ['h', 'r'], lob: `$f(${t}) = ${z(-r)} \\cdot ${t} + ${h} = ${y}$`,
      ok: v => near(v.t, t), tipp: v => `Da ist die Kerze ${v.t < t ? 'noch höher' : 'schon kürzer'} als $${y}$ cm.` };
    return { t: `Nach $${u}$ ${u === 1 ? 'Stunde' : 'Stunden'} ist eine Kerze noch $${z(h - r * u)}$ cm hoch, nach $${t}$ Stunden noch $${y}$ cm. Stelle die passende Kerze ein.`, v: { t: 0 }, lob: `Das ist $f(x) = ${lin(-r, h)}$.`,
      ok: v => v.h === h && near(v.r, r), tipp: v => near(v.r, r) ? 'Die Änderung pro Stunde stimmt. Wie hoch war die Kerze am Anfang, bei $x = 0$?' : `Noch nicht. Wie viele Zentimeter verliert die Kerze zwischen $${u}$ und $${t}$ Stunden? Teile durch die Anzahl der Stunden dazwischen.` };
  } };

const liste = [gerade, zeichnen, punkte, nullstelle, schnitt, kerze];
return { mount: (el, i, KM) => MTE.mount(el, liste[i], KM), liste, ende };
})();
if (typeof module !== 'undefined') module.exports = MTA;
