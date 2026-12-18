/* Animationen Exponentialfunktionen: Plus oder mal, Grenze erreichen, Kurve verändern, Logarithmus als Umkehrung.
   Aufbau siehe shared/experiment.js. Alle Werte gehören zu eigenen Beispielen, nie zur aktuellen Aufgabe. */
/*@include shared/experiment.js*/
if (typeof module !== 'undefined') { var MTE = require('../../shared/experiment.js'); }
var MTA = (function () {
'use strict';
const { C, near, rund, z, s, pm, gl } = MTE;
const aus = (zufall, l) => l[Math.floor(zufall() * l.length)];

/* ---------- 1 Plus oder mal? ---------- */
const mal = (v, x) => 10 * Math.pow(v.b, x), plus = (v, x) => 10 + v.p * x;
/* erste Woche, in der Blau mehr hat (höchstens 6), sonst 0 */
const vorn = v => { for (let x = 1; x <= 6; x++) if (mal(v, x) > plus(v, x) + 1e-9) return x; return 0; };
const geld = { grund: 10,
  regler: [{ id: 'w', n: 'Woche', min: 0, max: 6, step: 1, v: 0 }, { id: 'b', n: 'Blau: mal', min: 1.1, max: 1.8, step: .1, v: 1.5 }, { id: 'p', n: 'Orange: plus', min: 5, max: 15, step: 5, v: 10, e: '€' }],
  leg: [[C.blau, 'immer mal'], [C.rot, 'immer plus']],
  formel: v => `$f(x) = 10 \\cdot ${z(v.b)}^x \\qquad g(x) = 10 + ${z(v.p)}x$`,
  bild(v) {
    const L = [], P = [], k = Math.ceil(v.w - 1e-9);
    [[x => mal(v, x), C.blau, -.05], [x => plus(v, x), C.rot, .05]].forEach(([f, col, r]) => {
      for (let j = 0; j <= k; j++) {
        const t = j < k ? 1 : v.w - (k - 1);                                   // Anteil des letzten Schritts, erst nach rechts, dann nach oben
        if (j) { const u = Math.min(1, 2 * t), o = Math.max(0, 2 * t - 1), a = f(j - 1), e = f(j);
          L.push({ x1: j - 1, y1: a, x2: j - 1 + u, y2: a, col, w: 3, dash: true }); if (o) L.push({ x1: j + r, y1: a, x2: j + r, y2: a + (e - a) * o, col, w: 13 }); }
        if (!j || t > .999) P.push({ x: j, y: f(j), col });
      }
    });
    return { spec: { x: { min: 0, max: 6.5, box: 3 }, y: { min: 0, max: 120, step: 20, box: 2 }, lines: L, points: P } };
  },
  unter(v) {
    const w = Math.floor(v.w + 1e-9), W = [0, 1, 2, 3, 4, 5, 6], kl = x => x === w ? ' class="akt"' : '';
    const zeile = (n, f) => `<tr><th scope="row">${n}</th>${W.map(x => `<td${kl(x)}>${x <= w ? s(f(x)) + `<small>${x ? '+' + s(f(x) - f(x - 1)) : 'Start'}</small>` : '&nbsp;<small>&nbsp;</small>'}</td>`).join('')}</tr>`;
    return `<table><tr><th scope="row">Woche</th>${W.map(x => `<th${kl(x)}>${x}</th>`).join('')}</tr>${zeile('Blau (€)', x => mal(v, x))}${zeile('Orange (€)', x => plus(v, x))}</table>`;
  },
  text(v) { const a = mal(v, v.w), b = plus(v, v.w), k = vorn(v);
    return `Woche $${v.w}$: Blau hat $${z(a)}$ €, Orange $${z(b)}$ €.${near(a, b) ? ' Beide haben gleich viel.' : a > b ? ' Blau liegt vorn.' : ' Orange liegt vorn.'}\n` + (v.w ? `In dieser Woche kamen bei Blau $${z(a - mal(v, v.w - 1))}$ € dazu, bei Orange $${z(v.p)}$ €.\n` : '') + (k ? `Blau liegt ab Woche $${k}$ vorn.` : 'In diesen sechs Wochen holt Blau Orange nicht ein. Später passiert es trotzdem.'); },
  folge: [
    { v: {}, t: 'Zwei Vorschläge für dein Taschengeld, beide starten mit $10$ €.\nOrange: jede Woche $10$ € mehr. Blau: jede Woche $50\\,\\%$ mehr, also mal $1{,}5$.\nWas würdest du nehmen?' },
    { v: { w: 1 }, t: 'Orange: $10 + 10 = 20$. Blau: $10 \\cdot 1{,}5 = 15$.\nOrange liegt vorn. Der dicke Strich zeigt, wie viel in dieser Woche dazukommt.' },
    { v: { w: 2 }, t: 'Blau: $15 \\cdot 1{,}5 = 22{,}5$. Orange: $20 + 10 = 30$.\nDie $50\\,\\%$ gehören jetzt zu $15$ €, nicht mehr zu $10$ €. Deshalb kommen bei Blau diesmal $7{,}50$ € dazu statt $5$ €.' },
    { v: { w: 3 }, t: 'Bei Blau kommen jetzt $11{,}25$ € dazu. Das ist zum ersten Mal mehr als bei Orange.\nVorn liegt Orange trotzdem noch.' },
    { v: { w: 4 }, t: 'In Woche $4$ überholt Blau: etwa $50{,}63$ € gegen $50$ €.' },
    { v: { w: 6 }, t: 'Nach $6$ Wochen hat Blau etwa $113{,}91$ €, Orange $70$ €.\nImmer plus ergibt gleich hohe Stufen. Immer mal ergibt Stufen, die selbst wachsen. Das ist exponentielles Wachstum.' },
    { v: { w: 6, b: 1.2 }, t: 'Mit nur $20\\,\\%$ pro Woche liegt Blau nach $6$ Wochen noch weit hinten. Auch hier werden die Stufen immer höher.\nAuf lange Sicht überholt Blau trotzdem, es dauert nur länger.' }],
  raetsel(zu) {
    const p = aus(zu, [5, 10, 15]); let k; do k = vorn({ b: aus(zu, [1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8]), p }); while (k < 2);
    return { t: `Orange bekommt jede Woche $${p}$ € dazu. Stelle den Faktor von Blau so ein, dass Blau in Woche $${k}$ zum ersten Mal mehr hat.`, v: { p, b: 1.1, w: k }, fest: ['p'], lob: 'In der Tabelle siehst du beide Wochen nebeneinander.',
      ok: v => vorn(v) === k, tipp: v => { const n = vorn(v); return n && n < k ? `Blau liegt schon in Woche $${n}$ vorn. Nimm einen kleineren Faktor.` : `In Woche $${k}$ liegt Blau noch nicht vorn. Nimm einen größeren Faktor.`; } };
  } };

/* ---------- 2 Grenze erreichen ---------- */
const rest = (v, x) => 80 * Math.pow(v.b, x), zaehlt = (v, y) => v.unter ? y < v.g - 1e-9 : y <= v.g + 1e-9;
const erste = v => { let x = 0; while (!zaehlt(v, rest(v, x))) x++; return x; };
const treff = v => Math.log(v.g / 80) / Math.log(v.b);
const grenze = {
  regler: [{ id: 't', n: 'Stunde', min: 0, max: 8, step: 1, v: 0 }, { id: 'g', n: 'Grenze', min: 5, max: 75, step: 5, v: 20, e: 'mg' }, { id: 'b', n: 'Faktor', min: .5, max: .9, step: .1, v: .5 }],
  wahl: [{ id: 'unter', n: 'Gesucht', o: [[0, 'höchstens'], [1, 'unter']], v: 0 }, { id: 'kurve', n: 'Anzeige', o: [[0, 'volle Stunden'], [1, 'Kurve']], v: 0 }],
  leg: [[C.blau, 'Menge im Blut'], [C.rot, 'Grenze', 1]],
  formel: v => `$f(x) = 80 \\cdot ${z(v.b)}^x$ · in mg, $x$ in Stunden`,
  bild(v, o) {
    const quiz = o.modus === 'quiz', P = [], y = rest(v, v.t);
    for (let x = 0; x <= 8; x++) P.push({ x, y: rest(v, x), col: !quiz && zaehlt(v, rest(v, x)) ? C.gruen : C.blau });
    const tx = treff(v), M = [{ x: 8, y: v.g, t: 'Grenze', pos: 'lo', col: C.rot }, { x: v.t, y, t: quiz ? '' : s(y), pos: 'ro', col: C.blau }];
    return { spec: { x: { min: 0, max: 8.5, box: 2 }, y: { min: 0, max: 90, step: 10, box: 1 }, points: P, graphs: v.kurve ? [{ f: x => rest(v, x), to: 8, col: C.blau, w: 6 }] : [],
      lines: [{ y: v.g, dash: true, col: C.rot, w: 6 }, { x1: v.t, x2: v.t, y1: 0, y2: y, col: '#2d69af', w: 5 }].concat(v.kurve && !quiz && tx <= 8 ? [{ x1: tx, x2: tx, y1: 0, y2: v.g, col: C.rot, dash: true, w: 4 }] : []) }, marken: M,
      hinter: (X, Y) => `<rect x="0" y="${Y(v.g)}" width="${X(8.5)}" height="${-Y(v.g)}" fill="#e4f2ec"/>`,
      griffe: [{ x: v.t, y, col: '#2d69af', zieh: x => ({ t: x }) }, { x: 8.5, y: v.g, zieh: (x, h) => ({ g: h }) }] };
  },
  text(v) { const y = rest(v, v.t), k = erste(v), x = treff(v);
    return `Nach $${v.t}$ Stunden: $f(${v.t}) ${gl(y)} ${z(y)}$ mg. Das ist ${zaehlt(v, y) ? '' : 'noch nicht '}${v.unter ? 'unter' : 'höchstens'} $${v.g}$ mg.\n` + (v.kurve ? `Die Kurve erreicht $${v.g}$ mg bei $x ${gl(x)} ${z(x)}$.\n` : '') + (k <= 8 ? `Erste volle Stunde: $${k}$.` : 'In den ersten $8$ Stunden wird die Grenze nicht erreicht.'); },
  folge: [
    { v: {}, t: 'Ein Medikament wird im Körper abgebaut. Am Anfang sind es $80$ mg, jede Stunde halbiert sich die Menge.\nAb welcher vollen Stunde sind es höchstens $20$ mg? Der grüne Bereich zeigt, was zählt.' },
    { v: { t: 1 }, t: 'Nach $1$ Stunde: $80 \\cdot 0{,}5 = 40$ mg. Das ist noch zu viel.' },
    { v: { t: 2 }, t: 'Nach $2$ Stunden: $80 \\cdot 0{,}5^2 = 20$ mg. Das sind genau $20$ mg.\n„Höchstens $20$“ schließt die $20$ mit ein. Die Antwort ist also: ab Stunde $2$.' },
    { v: { t: 3, unter: 1 }, t: 'Bei „unter $20$“ zählt die $20$ nicht mit. Dann reicht Stunde $2$ nicht.\nErst nach $3$ Stunden sind es mit $10$ mg weniger als $20$ mg.\nAchte deshalb genau auf das Wort in der Aufgabe.' },
    { v: { t: 2, g: 30, kurve: 1 }, t: 'Das Medikament wird durchgehend abgebaut, auch zwischen den vollen Stunden. Die Kurve erreicht $30$ mg bei $x \\approx 1{,}42$.\nFür volle Stunden rundest du auf: Nach $1$ Stunde ist es noch zu viel, nach $2$ Stunden passt es.' },
    { v: { t: 5, g: 30, b: .8, kurve: 1 }, t: 'Baut der Körper pro Stunde nur $20\\,\\%$ ab, ist der Faktor $0{,}8$. Die Kurve fällt langsamer.\nNach $4$ Stunden sind es noch etwa $32{,}77$ mg, nach $5$ Stunden etwa $26{,}21$ mg. Also ab Stunde $5$.' }],
  raetsel(zu) {
    let v, k; do { v = { b: aus(zu, [.5, .5, .6, .7, .8]), g: aus(zu, [5, 10, 15, 20, 25, 30, 40, 50]), unter: aus(zu, [0, 1]) }; k = erste(v); } while (k < 1 || k > 8);
    return { t: `Ab welcher vollen Stunde sind es ${v.unter ? 'weniger als' : 'höchstens'} $${v.g}$ mg? Stelle die Stunde ein.`, v: Object.assign({ t: 0, kurve: 0 }, v), fest: ['g', 'b', 'unter'], lob: `$80 \\cdot ${z(v.b)}^{${k}} ${gl(rest(v, k))} ${z(rest(v, k))}$`,
      ok: w => near(w.t, k), tipp: w => w.t > k ? 'Das stimmt schon, es gibt aber eine frühere Stunde.' : near(rest(v, w.t), v.g) ? 'Genau die Grenze. Bei „weniger als“ zählt sie nicht mit.' : `Nach $${w.t}$ ${w.t === 1 ? 'Stunde' : 'Stunden'} ist es noch zu viel.` };
  } };

/* ---------- 3 Kurve verändern ---------- */
const exp = v => x => v.a * Math.pow(v.b, x) + v.c;
const expTex = v => (near(v.a, 1) ? '' : near(v.a, -1) ? '-' : z(v.a) + ' \\cdot ') + z(v.b) + '^x' + pm(v.c);
const kurve = {
  regler: [{ id: 'a', n: '$a$', list: [-3, -2, -1, 1, 2, 3, 4], v: 1 }, { id: 'b', n: '$b$', list: [.25, .5, .75, 1.25, 1.5, 2, 3], v: 2 }, { id: 'c', n: '$c$', min: -3, max: 3, step: 1, v: 0 }],
  leg: [[C.blau, 'deine Kurve'], [C.grau, '$2^x$', 1], [C.gruen, 'Asymptote', 1]],
  formel: v => `$f(x) = ${expTex(v)}$`,
  bild(v, o) {
    const f = exp(v), g = [{ f: x => 2 ** x, col: C.grau, dash: true }, { f, col: C.blau, w: 7 }], L = [{ y: v.c, dash: true, col: C.gruen, w: 5 }], M = [];
    if (o.ziel) g.unshift({ f: exp(o.ziel), col: C.ziel, w: 18 });
    else { for (const x of [0, 1]) L.push({ x1: x, x2: x, y1: v.c, y2: f(x), col: C.rot, w: 8 });      // Abstände zur Asymptote: a und a · b
      M.push({ x: 0, y: v.c + v.a / 2, t: s(Math.abs(v.a)), pos: 'l', col: C.rot }, { x: 1, y: v.c + v.a * v.b / 2, t: s(Math.abs(v.a * v.b)), pos: 'r', col: C.rot }); }
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -5, max: 7, box: 2 }, graphs: g, lines: L }, marken: M,
      griffe: [{ x: 0, y: f(0), zieh: (x, y) => ({ a: near(y, v.c) ? v.a : y - v.c }) }, { x: 1, y: f(1), zieh: (x, y) => ({ b: (y - v.c) / v.a }) }, { x: -4, y: v.c, col: C.gruen, zieh: (x, y) => ({ c: y }) }] };
  },
  text: v => `Startwert $f(0) = a + c = ${z(v.a)}${v.c < 0 ? ` + (${z(v.c)})` : ` + ${z(v.c)}`} = ${z(v.a + v.c)}$, Asymptote $y = ${z(v.c)}$.\nDer Abstand zur Asymptote wird bei jedem Schritt nach rechts mit $${z(v.b)}$ malgenommen. Die Kurve ${(v.b - 1) * v.a > 0 ? 'steigt' : 'fällt'}.\nZiehe an den Punkten oder an der Asymptote.`,
  folge: [
    { v: {}, t: 'Das ist $f(x) = 2^x$. Bei $x = 0$ ist $2^0 = 1$, das ist der Startwert.\nBei jedem Schritt nach rechts verdoppelt sich die Höhe. Nach links kommt die Kurve der x-Achse immer näher, erreicht sie aber nie.' },
    { v: { a: 3 }, t: 'Der Faktor $a = 3$ ist der Startwert: $f(0) = 3 \\cdot 2^0 = 3$.\nEinen Schritt weiter ist es das Doppelte, also $6$.' },
    { v: { a: 3, b: .5 }, t: 'Bei $b = 0{,}5$ halbiert sich die Höhe mit jedem Schritt: $3$, dann $1{,}5$.\nEin Faktor zwischen $0$ und $1$ lässt die Kurve fallen.' },
    { v: { a: 3, b: .5, c: -2 }, t: 'Mit $c = -2$ rutscht alles um $2$ nach unten. Die Kurve nähert sich jetzt der Geraden $y = -2$. Das ist die Asymptote.\nDer Startwert ist $f(0) = 3 - 2 = 1$, nicht mehr $3$.' },
    { v: { a: 3, b: .5, c: 1 }, t: 'Mit $c = 1$ liegt die Asymptote bei $y = 1$. Halbiert wird immer nur der Abstand zur Asymptote: erst $3$, dann $1{,}5$.\nDie Höhen selbst sind $4$ und $2{,}5$.' },
    { v: { a: -2, b: .5, c: 3 }, t: 'Bei negativem $a$ liegt die Kurve unter der Asymptote. Der Abstand wird auch hier halbiert: $2$, dann $1$.\nDeshalb steigt die Kurve, obwohl $b$ kleiner als $1$ ist.' }],
  raetsel(zu) {
    let g; do g = { a: aus(zu, [-2, -1, 1, 1, 2, 3]), b: aus(zu, [.5, .5, 1.5, 2, 2, 3]), c: aus(zu, [-3, -2, -1, 0, 1, 2]) }; while (exp(g)(0) > 5 || near(g.c, 0) && near(g.a, 1) && near(g.b, 2));
    return { t: 'Stelle $a$, $b$ und $c$ so ein, dass deine blaue Kurve genau auf der breiten orangen liegt.', v: {}, ziel: g, auto: true, lob: `Das ist $f(x) = ${expTex(g)}$.`,
      ok: v => near(v.a, g.a) && near(v.b, g.b) && near(v.c, g.c),
      tipp: v => !near(v.c, g.c) ? 'Noch nicht. Welcher waagerechten Geraden nähert sich die orange Kurve? Stelle zuerst $c$ ein.' : !near(v.a, g.a) ? 'Die Asymptote stimmt. Vergleiche jetzt die Punkte auf der y-Achse und stelle $a$ ein.' : 'Asymptote und Startwert stimmen. Vergleiche jetzt die Höhen bei $x = 1$ und stelle $b$ ein.' };
  } };

/* ---------- 4 Logarithmus als Umkehrung ---------- */
/* b hoch x genau: ganze Zahl, abbrechende Dezimalzahl oder Bruch */
const potenz = (b, x) => x >= 0 ? z(Math.pow(b, x)) : b === 2 ? z(Math.pow(b, x), 3) : `\\frac{1}{${Math.pow(b, -x)}}`;
const logTex = (b, x) => `\\log_{${b}}${potenz(b, x).includes('frac') ? `\\left(${potenz(b, x)}\\right)` : `(${potenz(b, x)})`}`;
const umkehr = {
  regler: [{ id: 'x', n: 'Hochzahl $x$', min: -3, max: 3, step: 1, v: 1 }, { id: 'b', n: 'Basis', min: 2, max: 3, step: 1, v: 2 }, { id: 'k', n: 'Umklappen', min: 0, max: 1, step: .1, v: 1 }],
  leg: [[C.blau, 'hoch nehmen'], [C.rot, 'Logarithmus'], [C.grau, '$y = x$', 1]],
  formel: v => `$f(x) = ${z(v.b)}^x \\qquad g(x) = \\log_{${z(v.b)}}(x)$`,
  bild(v, o) {
    const f = x => Math.pow(v.b, x), y = f(v.x), q = o.modus === 'quiz', hin = (x, h) => [x + (h - x) * v.k, h + (x - h) * v.k];
    const [u, w] = hin(v.x, y), M = [{ x: v.x, y, t: 'P', pos: 'lo', col: C.blau }, { x: u, y: w, t: v.k > .99 ? 'Q' : '', pos: 'ru', col: C.rot }];
    return { spec: { x: { min: -4, max: 9, box: 2 }, y: { min: -4, max: 9, box: 2 }, graphs: [{ f: x => x, col: C.grau, dash: true }, { f, col: C.blau, w: 7 }],
      lines: [{ x1: v.x, x2: v.x, y1: 0, y2: y, col: C.blau, dash: true }, { x1: 0, x2: v.x, y1: y, y2: y, col: C.blau, dash: true }, { x1: v.x, y1: y, x2: u, y2: w, col: C.grau, w: 4 }].concat(v.k > .99 ? [{ x1: y, x2: y, y1: 0, y2: v.x, col: C.rot, dash: true }, { x1: 0, x2: y, y1: v.x, y2: v.x, col: C.rot, dash: true }] : []) },
      marken: M, griffe: [{ x: v.x, y, col: C.blau, zieh: (x, h) => ({ x: h > 1.5 ? Math.log(h) / Math.log(v.b) : x }) }],
      vor(X, Y) {                                                             // die ganze Kurve klappt Punkt für Punkt um die Gerade y = x
        let d = '', an = false; for (let t = -4; t <= 3.3; t += .04) { const [a, c] = hin(t, f(t)), in_ = a >= -4 && a <= 9 && c >= -4 && c <= 9; if (in_) d += (an ? 'L' : 'M') + X(a) + ' ' + Y(c); an = in_; }
        const da = Math.max(u, w) <= 9 && Math.min(u, w) >= -4;
        return `<path d="${d}" fill="none" stroke="${C.rot}" stroke-width="7" stroke-linecap="round"/>` + (da ? `<circle cx="${X(u)}" cy="${Y(w)}" r="14" fill="${C.rot}" stroke="#fff" stroke-width="4"/>` : '');
      } };
  },
  text(v) { const w = potenz(v.b, v.x);
    return `$${v.b}^{${v.x}} = ${w}$, also $P(${v.x}|${w})$.\nUmgekehrt gefragt: $${v.b}$ hoch wie viel ergibt $${w}$? Antwort: $${logTex(v.b, v.x)} = ${v.x}$, also $Q(${w}|${v.x})$.` + (Math.pow(v.b, v.x) > 9 ? '\nDer Punkt liegt oben außerhalb des Bildes.' : '\nZiehe am Punkt $P$.'); },
  folge: [
    { v: { x: 2, k: 0 }, t: 'Blau ist $f(x) = 2^x$. Du gibst die Hochzahl vor und bekommst das Ergebnis: $2^2 = 4$.\nDas ist der Punkt $P(2|4)$.' },
    { v: { x: 2, k: 1 }, t: 'Jetzt andersherum: $2$ hoch wie viel ergibt $4$? Dabei tauschen $x$ und $y$ die Plätze, aus $P(2|4)$ wird $Q(4|2)$.\nIm Bild klappt die Kurve um die Gerade $y = x$.' },
    { v: { x: 3, k: 1 }, t: 'Die orange Kurve ist der Logarithmus. $\\log_2(8)$ fragt: $2$ hoch wie viel ergibt $8$?\nWeil $2^3 = 8$ ist, gilt $\\log_2(8) = 3$.' },
    { v: { x: 0, k: 1 }, t: '$2^0 = 1$, also ist $\\log_2(1) = 0$.\nDas klappt bei jeder Basis. Deshalb geht jede Logarithmuskurve durch $(1|0)$.' },
    { v: { x: -1, k: 1 }, t: '$2^{-1} = 0{,}5$, also ist $\\log_2(0{,}5) = -1$.\nBei Zahlen zwischen $0$ und $1$ ist der Logarithmus negativ.' },
    { v: { x: -3, k: 1 }, t: '$2^x$ wird nie $0$ und nie negativ. Deshalb gibt es den Logarithmus nur für Zahlen größer als $0$.\nDie blaue Kurve nähert sich der x-Achse, die orange der y-Achse.' }],
  raetsel(zu) {
    const [b, x] = aus(zu, [[2, -2], [2, -1], [2, 0], [2, 1], [2, 2], [2, 3], [3, -1], [3, 0], [3, 1], [3, 2]]);
    return { t: `Wie groß ist $${logTex(b, x)}$? Stelle die passende Hochzahl $x$ ein.`, v: { b, x: x === 1 ? 2 : 1, k: 1 }, fest: ['b', 'k'], lob: `$${b}^{${x}} = ${potenz(b, x)}$`,
      ok: v => near(v.x, x), tipp: v => `$${b}^{${v.x}} = ${potenz(b, v.x)}$. Das ist zu ${v.x > x ? 'groß' : 'klein'}.` };
  } };

const liste = [geld, grenze, kurve, umkehr];
return { mount: (el, i, KM) => MTE.mount(el, liste[i], KM), liste, mal, plus, vorn, rest, erste, treff, exp };
})();
if (typeof module !== 'undefined') module.exports = MTA;
