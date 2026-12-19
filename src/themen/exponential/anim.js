/* Animationen Exponentialfunktionen: Plus oder mal, Grenze erreichen, Kurve verändern, Logarithmus als Umkehrung.
   Aufbau siehe shared/experiment.js. Alle Werte gehören zu eigenen Beispielen, nie zur aktuellen Aufgabe. */
/*@include shared/experiment.js*/
/*@include shared/lernkurve.js*/
if (typeof module !== 'undefined') { var MTE = require('../../shared/experiment.js'); }
var MTA = (function () {
'use strict';
const { C, near, rund, z, s, pm, gl, sieht } = MTE;
const aus = (zufall, l) => l[Math.floor(zufall() * l.length)];

/* ---------- 1 Plus oder mal? ---------- */
const mal = (v, x) => 10 * Math.pow(v.b, x), plus = (v, x) => 10 + v.p * x;
/* erste Woche, in der Blau mehr hat (höchstens 6), sonst 0 */
const vorn = v => { for (let x = 1; x <= 6; x++) if (mal(v, x) > plus(v, x) + 1e-9) return x; return 0; };
const geld = { grund: 10,
  worum: v => `In deiner Spardose sind $10$ €. Du hast zwei Angebote. Orange: Jede Woche kommen $${z(v.p)}$ € dazu. Blau: Jede Woche kommen $${z((v.b - 1) * 100)}\\,\\%$ von dem dazu, was schon in der Dose ist.`,
  regler: [{ id: 'w', n: 'Woche', min: 0, max: 6, step: 1, v: 0 }, { id: 'b', n: 'Blau: mal', min: 1.1, max: 1.8, step: .1, v: 1.5 }, { id: 'p', n: 'Orange: plus', min: 5, max: 15, step: 5, v: 10, e: '€' }],
  leg: [[C.blau, 'Blau: jede Woche mal'], [C.rot, 'Orange: jede Woche plus']],
  formel: v => `Blau: $f(x) = 10 \\cdot ${z(v.b)}^x$ \u2003 Orange: $g(x) = 10 + ${z(v.p)}x$`,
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
    return { spec: { x: { min: 0, max: 6.5, box: 3, name: 'Wochen' }, y: { min: 0, max: 120, step: 20, box: 2, name: 'Euro' }, lines: L, points: P } };
  },
  unter(v) {
    const w = Math.floor(v.w + 1e-9), W = [0, 1, 2, 3, 4, 5, 6], kl = x => x === w ? ' class="akt"' : '';
    const zeile = (n, f) => `<tr><th scope="row">${n}</th>${W.map(x => `<td${kl(x)}>${x <= w ? s(f(x)) + `<small>${x ? '+' + s(f(x) - f(x - 1)) : 'Start'}</small>` : '&nbsp;<small>&nbsp;</small>'}</td>`).join('')}</tr>`;
    return `<table><tr><th scope="row">Woche</th>${W.map(x => `<th${kl(x)}>${x}</th>`).join('')}</tr>${zeile('Blau (€)', x => mal(v, x))}${zeile('Orange (€)', x => plus(v, x))}</table>`;
  },
  text(v) { const a = mal(v, v.w), b = plus(v, v.w), k = vorn(v);
    return `Woche $${v.w}$: Blau hat $${z(a)}$ €, Orange $${z(b)}$ €.${near(a, b) ? ' Beide haben gleich viel.' : a > b ? ' Blau liegt vorn.' : ' Orange liegt vorn.'}\n` + (v.w ? `In dieser Woche kamen bei Blau $${z(a - mal(v, v.w - 1))}$ € dazu, bei Orange $${z(v.p)}$ €.\n` : '') + (k ? `Blau liegt ab Woche $${k}$ vorn.` : 'In diesen sechs Wochen holt Blau Orange nicht ein. Später passiert es trotzdem.'); },
  folge: [
    { v: {}, neu: 'Zwei Angebote', f: '', t: 'Beide Angebote beginnen mit $10$ €.\nSchätze: Bei welchem hast du nach $6$ Wochen mehr Geld?' },
    { v: { w: 1 }, f: '', t: 'Eine Woche vergeht. Bei Orange kommen $10$ € dazu.\nBei Blau kommt die Hälfte von $10$ € dazu, das sind $5$ €.', d: 'Orange hat jetzt $20$ €, Blau $15$ €. Der dicke Strich zeigt, was dazukam.' },
    { v: { w: 1 }, f: '', t: 'Blau geht auch in einem Schritt. $50\\,\\%$ mehr heißt: Aus $100\\,\\%$ werden $150\\,\\%$.\nDas ist dasselbe wie mal $1{,}5$.', r: ['$10 \\cdot 1{,}5 = 15$'] },
    { v: { w: 2 }, f: '', t: 'Die zweite Woche. Orange bekommt wieder $10$ €. Blau bekommt die Hälfte von $15$ €.', r: ['$15 \\cdot 1{,}5 = 22{,}5$'], d: 'Blau hat $7{,}50$ € bekommen. In der ersten Woche waren es nur $5$ €.' },
    { v: { w: 3 }, f: '', t: 'Die dritte Woche. Achte auf die dicken Striche.', r: ['$22{,}5 \\cdot 1{,}5 = 33{,}75$'], d: 'Blau bekommt jetzt $11{,}25$ € und damit mehr als Orange. Insgesamt liegt Orange aber noch vorn.' },
    { v: { w: 4 }, f: '', leer: 1, t: 'Die vierte Woche. Überholt Blau?', d: 'Ja, ganz knapp. Blau hat etwa $50{,}63$ €, Orange $50$ €.' },
    { v: { w: 6 }, f: '', t: 'Wir warten noch zwei Wochen.', d: 'Blau hat etwa $113{,}91$ €, Orange $70$ €. Orange bekommt immer gleich viel, Blau jede Woche mehr.' },
    { v: { w: 6 }, neu: 'Gleichungen aufstellen', f: '', t: 'Orange: Am Anfang sind es $10$ €. Nach $x$ Wochen kamen $x$-mal $10$ € dazu.\nDas ist lineares Wachstum.', r: ['$g(x) = 10 + 10x$'] },
    { v: { w: 6 }, f: '', leer: 1, t: 'Blau: Am Anfang sind es $10$ €. Nach $3$ Wochen wurde dreimal mit $1{,}5$ malgenommen.', r: ['$f(3) = 10 \\cdot 1{,}5 \\cdot 1{,}5 \\cdot 1{,}5$', '$= 10 \\cdot 1{,}5^3$'] },
    { v: { w: 6 }, f: '', leer: 1, t: 'Nach $x$ Wochen steht deshalb $x$ in der Hochzahl.\nDas ist exponentielles Wachstum.', r: ['$f(x) = 10 \\cdot 1{,}5^x$'] },
    { v: { w: 6, b: 1.2 }, neu: 'Kleinerer Faktor', t: 'Was passiert, wenn Blau jede Woche nur $20\\,\\%$ dazubekommt? Der Faktor ist dann $1{,}2$.', d: 'Nach $6$ Wochen liegt Blau noch weit hinten. Auch jetzt wird der Zuwachs jede Woche größer, deshalb überholt Blau später doch noch.' }],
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
  worum: v => `Ein Medikament wird im Körper abgebaut. Am Anfang sind $80$ mg im Blut. Nach jeder Stunde sind noch $${z(v.b * 100)}\\,\\%$ davon übrig. Ab welcher vollen Stunde sind es ${v.unter ? 'weniger als' : 'höchstens'} $${z(v.g)}$ mg?`,
  regler: [{ id: 't', n: 'Stunde', min: 0, max: 8, step: 1, v: 0 }, { id: 'g', n: 'Grenze', min: 5, max: 75, step: 5, v: 20, e: 'mg' }, { id: 'b', n: 'Faktor', min: .5, max: .9, step: .1, v: .5 }],
  wahl: [{ id: 'unter', n: 'Gesucht', o: [[0, 'höchstens'], [1, 'unter']], v: 0 }, { id: 'kurve', n: 'Anzeige', o: [[0, 'volle Stunden'], [1, 'Kurve']], v: 0 }],
  leg: [[C.blau, 'Menge im Blut'], [C.rot, 'Grenze', 1]],
  formel: v => `$f(x) = 80 \\cdot ${z(v.b)}^x$ · in mg, $x$ in Stunden`,
  bild(v, o) {
    const quiz = o.modus === 'quiz', P = [], y = rest(v, v.t);
    for (let x = 0; x <= (o.schritt ? v.t + 1e-9 : 8); x++) P.push({ x, y: rest(v, x), col: !quiz && zaehlt(v, rest(v, x)) ? C.gruen : C.blau });
    const tx = treff(v), M = [{ x: 8, y: v.g, t: 'Grenze', pos: 'lo', col: C.rot }, { x: v.t, y, t: quiz ? '' : s(y), pos: 'ro', col: C.blau }];
    return { spec: { x: { min: 0, max: 8.5, box: 2, name: 'Stunden' }, y: { min: 0, max: 90, step: 10, box: 1, name: 'mg' }, points: P, graphs: v.kurve ? [{ f: x => rest(v, x), to: 8, col: C.blau, w: 6 }] : [],
      lines: [{ y: v.g, dash: true, col: C.rot, w: 6 }, { x1: v.t, x2: v.t, y1: 0, y2: y, col: '#2d69af', w: 5 }].concat(v.kurve && !quiz && tx <= 8 ? [{ x1: tx, x2: tx, y1: 0, y2: v.g, col: C.rot, dash: true, w: 4 }] : []) }, marken: M,
      hinter: (X, Y) => `<rect x="0" y="${Y(v.g)}" width="${X(8.5)}" height="${-Y(v.g)}" fill="#e4f2ec"/>`,
      griffe: [{ x: v.t, y, col: '#2d69af', zieh: x => ({ t: x }) }, { x: 8.5, y: v.g, zieh: (x, h) => ({ g: h }) }] };
  },
  text(v) { const y = rest(v, v.t), k = erste(v), x = treff(v);
    return `Nach $${v.t}$ Stunden: $f(${v.t}) ${gl(y)} ${z(y)}$ mg. Das ist ${zaehlt(v, y) ? '' : 'noch nicht '}${v.unter ? 'unter' : 'höchstens'} $${v.g}$ mg.\n` + (v.kurve ? `Die Kurve erreicht $${v.g}$ mg bei $x ${gl(x)} ${z(x)}$.\n` : '') + (k <= 8 ? `Erste volle Stunde: $${k}$.` : 'In den ersten $8$ Stunden wird die Grenze nicht erreicht.'); },
  folge: [
    { v: {}, neu: 'Höchstens 20 mg', f: '', t: 'Am Anfang sind es $80$ mg.\nDie orange Linie ist die Grenze. Im grünen Bereich ist es höchstens $20$ mg.' },
    { v: { t: 1 }, f: '', t: 'Eine Stunde vergeht. Die Hälfte von $80$ mg ist noch da.', r: ['$80 \\cdot 0{,}5 = 40$'], d: '$40$ mg sind noch zu viel. Der Punkt liegt über der Grenze.' },
    { v: { t: 2 }, f: '', t: 'Noch eine Stunde. Jetzt ist die Hälfte von $40$ mg da.', r: ['$40 \\cdot 0{,}5 = 20$'], d: 'Das sind genau $20$ mg. „Höchstens $20$“ heißt: $20$ oder weniger. Die Antwort ist: ab Stunde $2$.' },
    { v: { t: 2 }, f: '', leer: 1, t: 'Jetzt die Gleichung. Nach $2$ Stunden wurde zweimal mit $0{,}5$ malgenommen.', r: ['$f(2) = 80 \\cdot 0{,}5 \\cdot 0{,}5$', '$= 80 \\cdot 0{,}5^2$', '$= 20$'] },
    { v: { t: 2 }, f: '', leer: 1, t: 'Nach $x$ Stunden steht $x$ in der Hochzahl.', r: ['$f(x) = 80 \\cdot 0{,}5^x$'] },
    { v: { t: 2, unter: 1 }, neu: 'Weniger als 20 mg', t: 'Jetzt ist die Frage etwas anders: Ab wann sind es weniger als $20$ mg?\nGenau $20$ mg zählen dann nicht mehr.' },
    { v: { t: 3, unter: 1 }, t: 'Also müssen wir noch eine Stunde warten.', r: ['$f(3) = 80 \\cdot 0{,}5^3 = 10$'], d: '$10$ mg sind weniger als $20$ mg. Die Antwort ist: ab Stunde $3$.' },
    { v: { t: 1, g: 30 }, neu: 'Zwischen zwei Stunden', t: 'Die Grenze ist jetzt $30$ mg. Nach $1$ Stunde sind es $40$ mg.\nDas ist noch zu viel.' },
    { v: { t: 2, g: 30 }, t: 'Wir gehen eine Stunde weiter.', d: 'Nach $2$ Stunden sind es $20$ mg. Das ist weniger als $30$ mg. Die Antwort ist: ab Stunde $2$.' },
    { v: { t: 2, g: 30, kurve: 1 }, t: 'Auch zwischen den vollen Stunden wird das Medikament abgebaut. Das zeigt die Kurve.', d: 'Die Grenze wird bei $x \\approx 1{,}42$ erreicht. Gesucht ist eine volle Stunde, deshalb rundest du auf $2$ auf.' },
    { v: { t: 4, g: 30, b: .8, kurve: 1 }, neu: 'Langsamer Abbau', t: 'Jetzt sind nach jeder Stunde noch $80\\,\\%$ da. Der Faktor ist $0{,}8$.\nNach $4$ Stunden sind es noch zu viel:', r: ['$f(4) = 80 \\cdot 0{,}8^4$', '$\\approx 32{,}77$'] },
    { v: { t: 5, g: 30, b: .8, kurve: 1 }, leer: 1, t: 'Wir warten noch eine Stunde.', r: ['$f(5) = 80 \\cdot 0{,}8^5$', '$\\approx 26{,}21$'], d: 'Die Antwort ist: ab Stunde $5$.' }],
  raetsel(zu) {
    let v, k; do { v = { b: aus(zu, [.5, .5, .6, .7, .8]), g: aus(zu, [5, 10, 15, 20, 25, 30, 40, 50]), unter: aus(zu, [0, 1]) }; k = erste(v); } while (k < 1 || k > 8);
    return { t: `Ab welcher vollen Stunde sind es ${v.unter ? 'weniger als' : 'höchstens'} $${v.g}$ mg? Stelle die Stunde ein.`, v: Object.assign({ t: 0, kurve: 0 }, v), fest: ['g', 'b', 'unter'], lob: `$80 \\cdot ${z(v.b)}^{${k}} ${gl(rest(v, k))} ${z(rest(v, k))}$`,
      ok: w => near(w.t, k), tipp: w => w.t > k ? 'Das stimmt schon, es gibt aber eine frühere Stunde.' : near(rest(v, w.t), v.g) ? 'Genau die Grenze. Bei „weniger als“ zählt sie nicht mit.' : `Nach $${w.t}$ ${w.t === 1 ? 'Stunde' : 'Stunden'} ist es noch zu viel.` };
  } };

/* ---------- 3 Kurve verändern ---------- */
const exp = v => x => v.a * Math.pow(v.b, x) + v.c;
const expTex = v => (near(v.a, 1) ? '' : near(v.a, -1) ? '-' : z(v.a) + ' \\cdot ') + z(v.b) + '^x' + pm(v.c);
const kurve = {
  worum: 'Viele Exponentialfunktionen haben die Form $f(x) = a \\cdot b^x + c$. Hier siehst du, was jede der drei Zahlen mit der Kurve macht. Grau bleibt zum Vergleich $2^x$ stehen.',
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
  text: v => `Der Startwert ist $f(0) = ${z(v.a + v.c)}$. Die Asymptote ist $y = ${z(v.c)}$. Der Abstand zur Asymptote wird bei jedem Schritt nach rechts mit $${z(v.b)}$ malgenommen. Die Kurve ${(v.b - 1) * v.a > 0 ? 'steigt' : 'fällt'}.\nZiehe an den Punkten oder an der Asymptote.`,
  folge: [
    { v: {}, neu: 'Ausgangskurve', t: 'Das ist die Kurve $f(x) = 2^x$.\nWie hoch ist sie bei $x = 0$?', r: ['$2^0 = 1$'] },
    { v: {}, t: 'Gehe einen Schritt nach rechts zu $x = 1$.\nDie Höhe hat sich verdoppelt.', r: ['$2^1 = 2$'] },
    { v: {}, leer: 1, t: 'Gehe jetzt nach links. Bei jedem Schritt halbiert sich die Höhe.\nDie Kurve kommt der x-Achse immer näher, erreicht sie aber nie.' },
    { v: { a: 3 }, neu: 'Was macht a?', t: 'Wir nehmen alle Höhen mal $3$. Wie hoch ist die Kurve dann bei $x = 0$?', r: ['$3 \\cdot 2^0 = 3$'], d: 'Die Kurve schneidet die y-Achse jetzt bei $3$. Solange nichts dazugezählt wird, ist $a$ der Startwert.' },
    { v: { a: 3, b: .5 }, neu: 'Was macht b?', t: 'Wir ändern nur den Faktor $b$. Er ist jetzt $0{,}5$ statt $2$. Steigt die Kurve dann noch?', r: ['$3 \\cdot 0{,}5 = 1{,}5$'], d: 'Nein, sie fällt. Bei jedem Schritt nach rechts halbiert sich die Höhe.' },
    { v: { a: 3, b: .5, c: -2 }, neu: 'Was macht c?', t: 'Mit $c = -2$ ziehen wir von jeder Höhe $2$ ab. Was passiert mit der Kurve?', d: 'Sie rutscht um $2$ nach unten und nähert sich jetzt der grünen Geraden $y = -2$. Diese Gerade heißt Asymptote.' },
    { v: { a: 3, b: .5, c: -2 }, t: 'Auch der Startwert hat sich geändert. Von der $3$ wird $2$ abgezogen.', r: ['$f(0) = 3 \\cdot 0{,}5^0 - 2$', '$= 3 - 2$', '$= 1$'] },
    { v: { a: 3, b: .5, c: 1 }, leer: 1, t: 'Jetzt ist $c = 1$. Wo liegt dann die Asymptote?', d: 'Bei $y = 1$. Die ganze Kurve liegt über dieser Geraden.' },
    { v: { a: -2, b: .5, c: 3 }, neu: 'Negatives a', t: 'Hier ist $a = -2$ und die Asymptote ist $y = 3$.\nBei negativem $a$ liegt die Kurve unter der Asymptote.' },
    { v: { a: -2, b: .5, c: 3 }, t: 'Der Abstand zur Asymptote halbiert sich bei jedem Schritt: erst $2$, dann $1$.\nDeshalb steigt diese Kurve, obwohl $b$ kleiner als $1$ ist.' }],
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
  worum: 'Vorwärts fragst du: Was ergibt $2^3$? Rückwärts fragst du: $2$ hoch welche Zahl ergibt $8$? Diese gesuchte Hochzahl heißt Logarithmus.',
  regler: [{ id: 'x', n: 'Hochzahl $x$', min: -3, max: 3, step: 1, v: 1 }, { id: 'b', n: 'Basis', min: 2, max: 3, step: 1, v: 2 }, { id: 'k', n: 'Umklappen', min: 0, max: 1, step: .1, v: 1 }],
  leg: [[C.blau, 'hoch nehmen'], [C.rot, 'Logarithmus'], [C.grau, '$y = x$', 1]],
  formel: v => `Blau: $f(x) = ${z(v.b)}^x$ \u2003 Orange: $g(x) = \\log_{${z(v.b)}}(x)$`,
  bild(v, o) {
    const f = x => Math.pow(v.b, x), y = f(v.x), q = o.modus === 'quiz', hin = (x, h) => [x + (h - x) * v.k, h + (x - h) * v.k];
    const [u, w] = hin(v.x, y), M = [{ x: v.x, y, t: 'P', pos: 'lo', col: C.blau }, { x: u, y: w, t: v.k > .99 ? 'Q' : '', pos: 'ru', col: C.rot }];
    return { spec: { x: { min: -4, max: 9, box: 2 }, y: { min: -4, max: 9, box: 2 }, graphs: [{ f: x => x, col: C.grau, dash: true }, { f, col: C.blau, w: 7 }],
      lines: [{ x1: v.x, x2: v.x, y1: 0, y2: y, col: C.blau, dash: true }, { x1: 0, x2: v.x, y1: y, y2: y, col: C.blau, dash: true }, { x1: v.x, y1: y, x2: u, y2: w, col: C.grau, w: 4 }].concat(v.k > .99 ? [{ x1: y, x2: y, y1: 0, y2: v.x, col: C.rot, dash: true }, { x1: 0, x2: y, y1: v.x, y2: v.x, col: C.rot, dash: true }] : []) },
      marken: M, griffe: [{ x: v.x, y, col: C.blau, zieh: (x, h) => ({ x: h > 1.5 ? Math.log(h) / Math.log(v.b) : x }) }],
      vor(X, Y) { if (o.schritt && v.k < .01) return '';                       // die ganze Kurve klappt Punkt für Punkt um die Gerade y = x
        let d = '', an = false; for (let t = -4; t <= 3.3; t += .04) { const [a, c] = hin(t, f(t)), in_ = a >= -4 && a <= 9 && c >= -4 && c <= 9; if (in_) d += (an ? 'L' : 'M') + X(a) + ' ' + Y(c); an = in_; }
        const da = Math.max(u, w) <= 9 && Math.min(u, w) >= -4;
        return `<path d="${d}" fill="none" stroke="${C.rot}" stroke-width="7" stroke-linecap="round"/>` + (da ? `<circle cx="${X(u)}" cy="${Y(w)}" r="14" fill="${C.rot}" stroke="#fff" stroke-width="4"/>` : '');
      } };
  },
  text(v) { const w = potenz(v.b, v.x);
    return `$${v.b}^{${v.x}} = ${w}$\nUmgekehrt: $${v.b}$ hoch wie viel ergibt $${w}$?\n$${logTex(v.b, v.x)} = ${v.x}$\nDie Punkte sind $P(${v.x}|${w})$ und $Q(${w}|${v.x})$.` + (Math.pow(v.b, v.x) > 9 ? '\nDer Punkt liegt oben außerhalb des Bildes.' : ' Ziehe an $P$.'); },
  folge: [
    { v: { x: 2, k: 0 }, neu: 'Vorwärts fragen', f: '$f(x) = 2^x$', t: 'Stell dir ein Bakterium vor. Jede Stunde gibt es doppelt so viele.\nWie viele sind es nach $2$ Stunden?', r: ['$2^2 = 4$'] },
    { v: { x: 3, k: 0 }, f: '$f(x) = 2^x$', t: 'Und nach $3$ Stunden?', r: ['$2^3 = 8$'], d: 'Es sind $8$ Bakterien. Im Bild ist das der Punkt $P(3|8)$.' },
    { v: { x: 3, k: 0 }, neu: 'Rückwärts fragen', f: '$f(x) = 2^x$', t: 'Jetzt andersherum: Nach wie vielen Stunden sind es $8$ Bakterien?\nGesucht ist die Hochzahl.', r: ['$2^x = 8$'] },
    { v: { x: 3, k: 0 }, f: '$f(x) = 2^x$', t: 'Diese Hochzahl heißt Logarithmus. Du liest: Logarithmus von $8$ zur Basis $2$.', r: ['$x = \\log_2(8)$', '$= 3$'] },
    { v: { x: 3, k: 1 }, neu: 'Im Bild', t: 'Beim Rückwärtsfragen tauschen $x$ und $y$ ihre Plätze. Aus $P(3|8)$ wird $Q(8|3)$.\nDafür klappen wir die Kurve um die graue Gerade.', d: 'Die orange Kurve ist der Logarithmus. Unten liest du die Anzahl ab, links die Stunden.' },
    { v: { x: 0, k: 1 }, neu: 'Besondere Werte', t: 'Was ist $\\log_2(1)$?\nFrage dich: $2$ hoch wie viel ergibt $1$?', r: ['$2^0 = 1$', '$\\log_2(1) = 0$'], d: 'Die orange Kurve schneidet die x-Achse bei $1$.' },
    { v: { x: -1, k: 1 }, leer: 1, t: 'Was ist $\\log_2(0{,}5)$?\nFrage dich: $2$ hoch wie viel ergibt $0{,}5$?', r: ['$2^{-1} = 0{,}5$', '$\\log_2(0{,}5) = -1$'], d: 'Bei Zahlen zwischen $0$ und $1$ ist der Logarithmus negativ.' },
    { v: { x: -3, k: 1 }, leer: 1, t: 'Wir gehen auf der blauen Kurve noch weiter nach links. Wird $2^x$ irgendwann $0$?', d: 'Nein, $2^x$ ist immer größer als $0$. Deshalb gibt es den Logarithmus nur für Zahlen größer als $0$.' }],
  raetsel(zu) {
    const [b, x] = aus(zu, [[2, -2], [2, -1], [2, 0], [2, 1], [2, 2], [2, 3], [3, -1], [3, 0], [3, 1], [3, 2]]);
    return { t: `Wie groß ist $${logTex(b, x)}$? Stelle die passende Hochzahl $x$ ein.`, v: { b, x: x === 1 ? 2 : 1, k: 1 }, fest: ['b', 'k'], lob: `$${b}^{${x}} = ${potenz(b, x)}$`,
      ok: v => near(v.x, x), tipp: v => `$${b}^{${v.x}} = ${potenz(b, v.x)}$. Das ist zu ${v.x > x ? 'groß' : 'klein'}.` };
  } };

/* ---------- 5 Verdopplung und Halbwertszeit ---------- */
/* Beispiel 0: 4 Bakterien, alle T Stunden doppelt so viele · Beispiel 1: 64 mg, alle T Stunden noch die Hälfte */
const menge = (v, t) => v.art ? 64 * Math.pow(.5, t / v.T) : 4 * Math.pow(2, t / v.T);
const std = T => T === 1 ? 'Jede Stunde' : `Alle $${T}$ Stunden`, stunden = t => `$${z(t)}$ ${near(t, 1) ? 'Stunde' : 'Stunden'}`;
const perTex = v => (v.art ? '64 \\cdot 0{,}5' : '4 \\cdot 2') + (near(v.T, 1) ? '^x' : `^{\\frac{x}{${z(v.T)}}}`);
const zeit = {
  worum: v => v.art ? `Ein Stoff zerfällt. Am Anfang sind es $64$ mg. ${std(rund(v.T))} ist nur noch die Hälfte da. Diese Zeit heißt Halbwertszeit.`
    : `Am Anfang sind $4$ Bakterien in einer Schale. ${std(rund(v.T))} sind es doppelt so viele. Diese Zeit heißt Verdopplungszeit.`,
  regler: [{ id: 't', n: 'Vergangen', min: 0, max: 12, step: 1, v: 0, e: 'h' }, { id: 'T', n: 'Verdoppelt / halbiert nach', min: 1, max: 4, step: 1, v: 3, e: 'h' }],
  wahl: [{ id: 'art', n: 'Beispiel', o: [[0, 'Bakterien'], [1, 'Zerfall']], v: 0 }],
  leg: [[C.blau, 'Anzahl oder Menge'], [C.rot, 'je eine Verdopplung oder Halbierung', 1]],
  formel: v => `$f(x) = ${perTex(v)}$`,
  bild(v, o) {
    const f = t => menge(v, t), y = f(v.t), L = [], n = Math.floor(v.t / v.T + 1e-9), P = [{ x: 0, y: f(0), col: C.blau }];
    for (let k = 1; k <= n; k++) { const x = k * v.T, h = f(x); if (h <= 70) { L.push({ x1: x, x2: x, y1: 0, y2: h, col: C.rot, dash: true, w: 5 }); P.push({ x, y: h, col: C.rot }); } }
    return { spec: { x: { min: 0, max: 13, box: 2, name: 'Stunden' }, y: { min: 0, max: 70, step: 10, box: 2, name: v.art ? 'mg' : 'Bakterien' }, graphs: [{ f, from: 0, to: o.schritt && o.schritt.z !== 'k' ? Math.max(v.t, .02) : 13, col: C.blau, w: 7 }], lines: L, points: P },
      marken: o.modus === 'quiz' ? [] : [{ x: v.t, y, t: (near(y, rund(y)) ? '' : '≈ ') + s(y), pos: 'ro', col: C.blau }], griffe: [{ x: v.t, y, col: C.blau, zieh: x => ({ t: x }) }] };
  },
  unter(v) {                                                                  // ein Punkt je Bakterium bzw. je mg
    const m = menge(v, v.t), n = Math.min(64, Math.round(m)); let p = '';
    for (let i = 0; i < 64; i++) p += `<circle cx="${10 + i % 32 * 20}" cy="${10 + Math.floor(i / 32) * 20}" r="7.5" fill="${i < n ? C.blau : 'none'}" stroke="${i < n ? C.blau : '#c6d3e4'}" stroke-width="1.5"/>`;
    return `<div style="font-size:14px;margin-top:6px">${v.art ? 'Jeder Punkt ist 1 mg' : 'Jeder Punkt ist 1 Bakterium'}${m > 64.5 ? ' (hier ist nur Platz für 64)' : ''}</div><svg viewBox="0 0 640 40" width="100%" style="display:block" aria-hidden="true">${p}</svg>`;
  },
  text(v) { const y = menge(v, v.t), q = v.t / v.T, h = Number.isInteger(q) ? q : `\\frac{${v.t}}{${v.T}}`;
    return `${v.art ? 'Halbwertszeit' : 'Verdopplungszeit'}: ${stunden(v.T)}.\nNach ${stunden(v.t)}:\n$f(${v.t}) = ${v.art ? '64 \\cdot 0{,}5' : '4 \\cdot 2'}^{${h}} ${gl(y)} ${z(y)}$\n` + (Number.isInteger(q) ? `Es wurde $${q}$-mal ${v.art ? 'halbiert' : 'verdoppelt'}. ` : '') + 'Ziehe am Punkt.'; },
  folge: [
    { v: {}, neu: 'Verdopplungszeit', f: '', t: 'Am Anfang sind es $4$ Bakterien.\nDie Punkte unter dem Bild zeigen, wie viele es gerade sind.' },
    { v: { t: 3 }, f: '', t: 'Jetzt vergehen $3$ Stunden.\nWie viele Bakterien sind es dann?', r: ['$4 \\cdot 2 = 8$'], d: 'Die Anzahl hat sich einmal verdoppelt.' },
    { v: { t: 6 }, f: '', t: 'Es vergehen noch einmal $3$ Stunden.', r: ['$8 \\cdot 2 = 16$'], d: 'Nach $6$ Stunden hat sich die Anzahl zweimal verdoppelt.' },
    { v: { t: 6 }, f: '', leer: 1, t: 'Das geht auch in einem Schritt. Wie oft passt die Verdopplungszeit in $6$ Stunden?', r: ['$6 : 3 = 2$'] },
    { v: { t: 6 }, f: '', t: 'Also wird zweimal verdoppelt. Das schreibst du als Hochzahl.', r: ['$4 \\cdot 2^2 = 16$'] },
    { v: { t: 12 }, f: '', leer: 1, t: 'Wie viele Bakterien sind es nach $12$ Stunden?\nRechne wieder zuerst aus, wie oft verdoppelt wird.', r: ['$12 : 3 = 4$', '$4 \\cdot 2^4 = 64$'], d: 'Es wurde viermal verdoppelt.' },
    { v: { t: 12 }, f: '', leer: 1, t: 'Für eine beliebige Zeit $x$ teilst du $x$ durch $3$.\nDas ist die Hochzahl.', r: ['$f(x) = 4 \\cdot 2^{\\frac{x}{3}}$'] },
    { v: { art: 1 }, neu: 'Halbwertszeit', gleich: 1, f: '', t: 'Jetzt wird es weniger statt mehr. Ein Stoff zerfällt.\nAm Anfang sind es $64$ mg, jeder Punkt ist $1$ mg.' },
    { v: { art: 1, t: 3 }, f: '', t: 'Es vergehen $3$ Stunden. Wie viel ist noch da?', r: ['$64 \\cdot 0{,}5 = 32$'], d: 'Die Hälfte ist zerfallen, $32$ mg sind noch da.' },
    { v: { art: 1, t: 6 }, f: '', t: 'Es vergehen noch einmal $3$ Stunden.\nVorsicht: Danach ist nicht alles weg.', r: ['$32 \\cdot 0{,}5 = 16$'], d: 'Jetzt ist die Hälfte von $32$ mg zerfallen. Es bleiben $16$ mg.' },
    { v: { art: 1, t: 6 }, f: '', leer: 1, t: 'In einem Schritt: Wie oft wird in $6$ Stunden halbiert?', r: ['$6 : 3 = 2$', '$64 \\cdot 0{,}5^2 = 16$'] },
    { v: { art: 1, t: 6 }, f: '', leer: 1, t: 'Für eine beliebige Zeit $x$ ist die Hochzahl wieder $x$ durch $3$.', r: ['$f(x) = 64 \\cdot 0{,}5^{\\frac{x}{3}}$'] },
    { v: { art: 1, t: 6, T: 2 }, z: 'k', neu: 'Kürzere Halbwertszeit', t: 'Wie ändert sich die Kurve, wenn die Halbwertszeit nur $2$ Stunden beträgt?', r: ['$6 : 2 = 3$', '$64 \\cdot 0{,}5^3 = 8$'], d: 'In $6$ Stunden wird jetzt dreimal halbiert. Der Stoff zerfällt schneller.' }],
  raetsel(zu) {
    const art = aus(zu, [0, 1]), T = aus(zu, [1, 2, 3, 4]), k = aus(zu, [1, 2, 3].filter(n => n * T <= 12)), t = k * T, y = menge({ art, T }, t), w = art ? 'Halbwertszeit' : 'Verdopplungszeit', was = art ? 'mg' : 'Bakterien';
    const weg = `Von $${art ? 64 : 4}$ auf $${y}$ wird $${k}$-mal ${art ? 'halbiert' : 'verdoppelt'}.`;
    if (zu() < .5) return { t: `Nach ${stunden(t)} sind es $${y}$ ${was}. Wie lang ist die ${w}? Stelle sie ein.`, v: { art, t, T: T === 1 ? 2 : 1 }, fest: ['art', 't'], lob: weg + ` Die ${w} ist $${T}$ h.`,
      ok: v => near(v.T, T), tipp: () => `Noch nicht. Wie oft musst du $${art ? 64 : 4}$ ${art ? 'halbieren' : 'verdoppeln'}, bis du bei $${y}$ bist? Teile ${stunden(t)} durch diese Zahl.` };
    return { t: `Die ${w} ist ${stunden(T)}. Nach welcher Zeit sind es $${y}$ ${was}? Stelle die Zeit ein.`, v: { art, T, t: 0 }, fest: ['art', 'T'], lob: weg,
      ok: v => near(v.t, t), tipp: v => v.t > t ? 'Das ist zu spät. Gehe ein Stück zurück.' : `Das ist zu früh. Wie oft musst du noch ${art ? 'halbieren' : 'verdoppeln'}?` };
  } };

/* ---------- 6 Zwei Prognosen ---------- */
const { film, bild } = (typeof module === 'undefined' ? lernkurve : require('../../shared/lernkurve.js'))(MTE);
const prognose = film('Tage', [0, 1, 2, 3, 4, 5, 6], ['Prognose Blau: jeden Tag doppelt', 'Prognose Grün: jeden Tag 3 dazu'],
  p => 'Blau: $f(x) = 2^x$ \u2003 Grün: $g(x) = 1 + 3x$',
  (p, o) => bild([0, 7, 1, 3, 'Tage'], [0, 70, 5, 1, 'Tausend Aufrufe'], [x => 2 ** x, x => 1 + 3 * x], [p, 2 ** p], {
    bis: o && o.schritt ? p : undefined, lines: [{ x1: p, x2: p, y1: 1 + 3 * p, y2: 2 ** p, col: C.rot, w: 5 }], vor: (X, Y) => `<circle cx="${X(p)}" cy="${Y(1 + 3 * p)}" r="13" fill="${C.gruen}" stroke="#fff" stroke-width="4"/>` }),
  p => `Nach ${p === 1 ? '$1$ Tag' : `$${p}$ Tagen`}:\n$f(${p}) = 2^{${p}} = ${2 ** p}$\n$g(${p}) = 1 + 3 \\cdot ${p} = ${1 + 3 * p}$\n` + (p === 0 ? 'Beide beginnen gleich.' : p < 4 ? 'Grün liegt vorn.' : 'Blau liegt vorn.'),
  [{ p: 0, neu: 'Zwei Vorhersagen', f: '', t: 'Am Anfang hat das Video $1$ Tausend Aufrufe. Darin sind sich beide einig.\nWas glaubst du: Wer sagt nach $6$ Tagen mehr Aufrufe voraus?' },
    { p: 1, f: '', t: 'Ein Tag vergeht.\nBlau verdoppelt, Grün rechnet $3$ dazu.', r: ['$f(1) = 1 \\cdot 2 = 2$', '$g(1) = 1 + 3 = 4$'], d: 'Grün liegt vorn.' },
    { p: 2, f: '', leer: 1, t: 'Der zweite Tag. Wieder verdoppelt Blau, und Grün rechnet $3$ dazu.', r: ['$f(2) = 2 \\cdot 2 = 4$', '$g(2) = 4 + 3 = 7$'], d: 'Grün liegt immer noch vorn.' },
    { p: 3, f: '', leer: 1, t: 'Der dritte Tag.', r: ['$f(3) = 4 \\cdot 2 = 8$', '$g(3) = 7 + 3 = 10$'], d: 'Blau holt auf. Der orange Strich zeigt den Unterschied, es sind nur noch $2$ Tausend.' },
    { p: 4, f: '', leer: 1, t: 'Der vierte Tag. Überholt Blau?', r: ['$f(4) = 8 \\cdot 2 = 16$', '$g(4) = 10 + 3 = 13$'], d: 'Ja. Ab jetzt liegt Blau vorn.' },
    { p: 4, neu: 'Gleichungen aufstellen', f: '', t: 'Blau: Nach $x$ Tagen wurde $x$-mal verdoppelt. Die Zahl der Tage steht also in der Hochzahl.', r: ['$f(x) = 2^x$'] },
    { p: 4, f: '', t: 'Grün: Am Anfang ist es $1$. Nach $x$ Tagen kam $x$-mal die $3$ dazu.', r: ['$g(x) = 1 + 3x$'] },
    { p: 6, neu: 'Nach 6 Tagen', t: 'Setze jetzt $6$ für $x$ ein.', r: ['$f(6) = 2^6 = 64$', '$g(6) = 1 + 3 \\cdot 6 = 19$'], d: 'Blau sagt $64$ Tausend Aufrufe voraus, Grün nur $19$ Tausend.' },
    { p: 6, leer: 1, t: 'An den ersten drei Tagen lagen beide nah beieinander.\nAus wenigen Werten am Anfang erkennst du also oft nicht, welche Vorhersage stimmt.' }],
  p => { const D = 2 ** p - 1 - 3 * p; return `Nach wie vielen Tagen ${D > 0 ? `liegt Blau um $${D}$ Tausend vor Grün` : `liegt Grün um $${-D}$ Tausend vor Blau`}?` + (p === 1 || p === 3 ? ` Suche den ${p === 1 ? 'früheren' : 'späteren'} der beiden Tage.` : ''); },
  p => `Noch nicht. Nach $${p}$ Tagen sagt Blau $${2 ** p}$ voraus und Grün $${1 + 3 * p}$. Vergleiche den Unterschied mit dem gesuchten.`,
  { worum: 'Wie oft wird ein neues Video angesehen? Es gibt zwei Vorhersagen (Prognosen), beide in Tausend Aufrufen. Blau: Die Zahl verdoppelt sich jeden Tag. Grün: Jeden Tag kommen $3$ Tausend dazu.' });

/* ---------- 7 Zwei Wachstumsmodelle ---------- */
const modelle = {
  worum: v => `Zwei Arten von Bakterien. Blau: am Anfang $1$, jede Stunde viermal so viele. Grün: am Anfang $${z(v.p)}$, jede Stunde doppelt so viele. Wann sind es gleich viele?`,
  regler: [{ id: 'x', n: 'Stunden', min: 0, max: 4, step: 1, v: 0 }, { id: 'p', n: 'Grün am Anfang', list: [1, 2, 4, 8], v: 4 }],
  leg: [[C.blau, 'Blau: jede Stunde mal 4'], [C.gruen, 'Grün: jede Stunde mal 2']],
  formel: v => `Blau: $f(x) = 4^x$ \u2003 Grün: $g(x) = ${near(v.p, 1) ? '' : z(v.p) + ' \\cdot '}2^x$`,
  bild(v, o) {
    const f = x => Math.pow(4, x), g = x => v.p * Math.pow(2, x), to = o.schritt ? Math.max(v.x, .02) : 4, gleich = near(f(v.x), g(v.x));
    return { spec: { x: { min: 0, max: 4, box: 5, name: 'Stunden' }, y: { min: 0, max: 72, step: 8, box: 2, name: 'Bakterien' }, graphs: [{ f: g, from: 0, to, col: C.gruen, w: 7 }, { f, from: 0, to, col: C.blau, w: 7 }], lines: [{ x1: v.x, x2: v.x, y1: 0, y2: Math.min(72, Math.max(f(v.x), g(v.x))), col: C.rot, dash: true, w: 4 }], points: [{ x: v.x, y: g(v.x), col: C.gruen }, { x: v.x, y: f(v.x), col: gleich ? C.rot : C.blau }] },
      marken: gleich && o.modus !== 'quiz' ? [{ x: v.x, y: f(v.x), t: 'gleich viele', pos: 'lo', col: C.rot }] : [], griffe: [{ x: v.x, y: 0, col: C.rot, zieh: x => ({ x }) }] };
  },
  unter(v) {
    const w = Math.floor(v.x + 1e-9), X = [0, 1, 2, 3, 4], kl = x => x === w ? ' class="akt"' : '';
    const zeile = (n, f) => `<tr><th scope="row">${n}</th>${X.map(x => `<td${kl(x)}>${x <= w ? s(f(x)) : '&nbsp;'}</td>`).join('')}</tr>`;
    return `<table><tr><th scope="row">Stunde</th>${X.map(x => `<th${kl(x)}>${x}</th>`).join('')}</tr>${zeile('Blau', x => 4 ** x)}${zeile('Grün', x => rund(v.p) * 2 ** x)}</table>`;
  },
  text: v => { const a = 4 ** v.x, b = v.p * 2 ** v.x; return `Nach ${stunden(v.x)}:\n$f(${v.x}) = 4^{${v.x}} = ${a}$\n$g(${v.x}) = ${v.p} \\cdot 2^{${v.x}} = ${b}$\n` + (a === b ? 'Es sind gleich viele.' : a > b ? 'Blau liegt vorn.' : 'Grün liegt vorn.'); },
  folge: [
    { v: {}, neu: 'Stunde für Stunde', f: '', t: 'Am Anfang gibt es $1$ blaues und $4$ grüne Bakterien.\nGrün hat also einen Vorsprung.' },
    { v: { x: 1 }, f: '', t: 'Eine Stunde vergeht. Blau wird viermal so viel, Grün doppelt so viel.', r: ['$f(1) = 1 \\cdot 4 = 4$', '$g(1) = 4 \\cdot 2 = 8$'], d: 'Grün hat noch mehr, aber Blau holt auf.' },
    { v: { x: 2 }, f: '', leer: 1, t: 'Noch eine Stunde.', r: ['$f(2) = 4 \\cdot 4 = 16$', '$g(2) = 8 \\cdot 2 = 16$'], d: 'Nach $2$ Stunden sind es gleich viele, nämlich je $16$.' },
    { v: { x: 2 }, neu: 'Mit einer Gleichung', t: 'Das kannst du auch ausrechnen. Gleich viele heißt: Beide Terme sind gleich.', r: ['$4^x = 4 \\cdot 2^x$'] },
    { v: { x: 2 }, t: '$4$ ist $2 \\cdot 2$. Deshalb kannst du $4^x$ als $2^x \\cdot 2^x$ schreiben.', r: ['$2^x \\cdot 2^x = 4 \\cdot 2^x$ | ${:}\\,2^x$'] },
    { v: { x: 2 }, t: 'Teile beide Seiten durch $2^x$.', r: ['$2^x = 4$'] },
    { v: { x: 2 }, t: '$2$ hoch wie viel ergibt $4$?', r: ['$x = 2$'] },
    { v: { x: 2, p: 8 }, neu: 'Größerer Vorsprung', t: 'Jetzt beginnt Grün mit $8$ statt $4$ Bakterien. Dauert es länger, bis Blau aufholt?', r: ['$2^x = 8$', '$x = 3$'], d: 'Nach $2$ Stunden liegt Grün noch vorn. Die Rechnung sagt: Es dauert $3$ Stunden.' },
    { v: { x: 3, p: 8 }, t: 'Wir schauen nach, ob das stimmt.', d: 'Nach $3$ Stunden sind es je $64$. Der doppelte Vorsprung hat genau eine Stunde gebracht.' }],
  raetsel(zu) {
    const n = aus(zu, [1, 2, 3]), q = 2 ** n;
    if (zu() < .5) return { t: `Nach genau ${stunden(n)} sollen es gleich viele sein. Mit wie vielen Bakterien muss Grün beginnen?`, v: { x: n, p: n === 1 ? 4 : 1 }, fest: ['x'], lob: `Nach ${stunden(n)} sind es beide Male $${4 ** n}$.`,
      ok: v => near(v.p, q), tipp: v => v.p < q ? 'Jetzt liegt Blau schon vorn. Grün braucht mehr Vorsprung.' : 'Jetzt liegt Grün noch vorn. Der Vorsprung ist zu groß.' };
    return { t: `Grün beginnt mit $${q}$ Bakterien. Nach wie vielen Stunden sind es gleich viele?`, v: { p: q, x: 0 }, fest: ['p'], lob: `Es sind beide Male $${4 ** n}$.`,
      ok: v => near(v.x, n), tipp: v => v.x > n ? 'Blau liegt schon vorn. Gehe zurück.' : 'Grün liegt noch vorn. Warte länger.' };
  } };

/* ---------- 8 Umkehrgraph ---------- */
const hoch = p => z(2 ** p), sh = p => s(2 ** p);
const spiegel = film('Stelle $x$ von $P$', [-2, -1, 0, 1, 2], ['$f(x) = 2^x$', '$g(x) = \\log_2(x)$'],
  p => 'Blau: $f(x) = 2^x$ \u2003 Grün: $g(x) = \\log_2(x)$',
  (p, o) => { const q = sieht(o, 'Q'), b = bild([-3, 6], [-3, 6], sieht(o, 'g') ? [x => 2 ** x, x => Math.log2(x)] : [x => 2 ** x], [p, 2 ** p], {
    lines: (sieht(o, 's') ? [{ x1: -3, y1: -3, x2: 6, y2: 6, dash: true, col: C.grau }] : []).concat(q ? [{ x1: p, y1: 2 ** p, x2: 2 ** p, y2: p, col: C.rot, w: 4 }] : []),
    marken: [{ x: p, y: 2 ** p, t: 'P', pos: 'lo' }].concat(q ? [{ x: 2 ** p, y: p, t: 'Q', pos: 'ru', col: C.gruen }] : []),
    vor: (X, Y) => q ? `<circle cx="${X(2 ** p)}" cy="${Y(p)}" r="13" fill="${C.gruen}" stroke="#fff" stroke-width="4"/>` : '' }); return b; },
  p => `Auf der blauen Kurve liegt $P(${p}|${hoch(p)})$.\nVertausche die beiden Zahlen. Dann hast du $Q(${hoch(p)}|${p})$ auf der grünen Kurve.\nZiehe am Punkt $P$.`,
  [{ p: 1, z: '', neu: 'Ein Punkt', t: 'Auf der blauen Kurve liegt der Punkt $P(1|2)$.\nDenn für $x = 1$ gilt:', r: ['$2^1 = 2$'] },
    { p: 1, z: 'Q', t: 'Vertausche jetzt die beiden Zahlen von $P$.\nAus $P(1|2)$ wird der neue Punkt $Q(2|1)$.' },
    { p: 1, z: 'Qs', t: 'Wo liegt $Q$, wenn du $P$ kennst?\nDie graue Gerade hilft dir. Auf ihr sind $x$ und $y$ gleich.', d: 'Die Gerade wirkt wie ein Spiegel: $P$ und $Q$ sind gleich weit von ihr entfernt.' },
    { p: 2, z: 'Qs', neu: 'Weitere Punkte', t: 'Wir schieben $P$ auf der Kurve nach rechts.', r: ['$2^2 = 4$'], d: 'Aus $P(2|4)$ wird $Q(4|2)$.' },
    { p: 0, z: 'Qs', leer: 1, t: 'Und jetzt auf die y-Achse, zu $x = 0$.', r: ['$2^0 = 1$'], d: 'Aus $P(0|1)$ wird $Q(1|0)$. Dieser Punkt liegt auf der x-Achse.' },
    { p: 0, leer: 1, t: 'Das kannst du mit jedem Punkt der blauen Kurve machen. Dann entsteht eine neue Kurve.', d: 'Die grüne Kurve heißt Umkehrfunktion von $2^x$. Es ist der Logarithmus.', r: ['$g(x) = \\log_2(x)$'] },
    { p: -2, leer: 1, t: 'Schiebe $P$ weit nach links. Die Höhe von $P$ wird immer kleiner, aber nie $0$.', d: '$Q$ kommt der y-Achse immer näher und erreicht sie nie. Deshalb gibt es $\\log_2(x)$ nur für $x$ größer als $0$.' }],
  p => `Verschiebe $P$ so, dass der Punkt $Q(${hoch(p)}|y)$ entsteht.`,
  p => `Noch nicht. Jetzt ist $Q(${hoch(p)}|${p})$. Die erste Zahl von $Q$ ist die Höhe von $P$.`,
  { worum: 'Bei jedem Punkt der blauen Kurve $2^x$ vertauschen wir die beiden Zahlen. So entsteht Punkt für Punkt eine zweite Kurve, der Logarithmus.' });

/* ---------- 9 Zinseszins: gestapelte Säulen nach Pauls Unterrichtsanimation „Zinsen auf Zinsen“ ---------- */
const konto = (v, j) => 1000 * Math.pow(1 + v.p / 100, j), q1 = p => z(1 + p / 100);
const euro = x => (near(x, Math.round(x)) ? String(Math.round(x)) : x.toFixed(2)).replace('.', '{,}'), euroS = x => euro(x).replace('{,}', ',');
const ca = x => near(x * 100, Math.round(x * 100)) ? '' : 'etwa ', jahre = j => j === 1 ? '$1$ Jahr' : `$${j}$ Jahren`;
const zinsen = {
  worum: v => `Lena legt $1000$ € bei einer Bank an und hebt nichts ab. Jedes Jahr bekommt sie $${z(v.p)}\\,\\%$ Zinsen. Wie viel Geld ist nach einigen Jahren auf dem Konto?`,
  regler: [{ id: 'j', n: 'Jahre', min: 0, max: 30, step: 1, v: 0 }, { id: 'p', n: 'Zinssatz', min: 1, max: 6, step: 1, v: 5, e: '%' }],
  leg: [[C.grau, 'Startkapital'], [C.blau, 'Zinsen auf das Startkapital'], [C.rot, 'Zinsen auf Zinsen']],
  formel: v => `$K(x) = 1000 \\cdot ${q1(v.p)}^x$`,
  bild(v, o) {
    const n = Math.ceil(v.j - 1e-9), K = konto(v, v.j), lin = 10 * v.p;
    return { spec: { x: { min: 0, max: 35, step: 5, box: 4, name: 'Jahre' }, y: { min: 0, max: 6000, step: 1000, box: 3, name: 'Euro' }, lines: sieht(o, 'l') ? [{ x1: 0, y1: 1000, x2: 30, y2: 1000 + 30 * lin, col: C.gruen, dash: true, w: 5 }] : [] },
      hinter(X, Y) {                                                           // Säulen: Startkapital, Zinsen darauf, Zinsen auf Zinsen
        const k = (i, a, b, c) => b > a ? `<rect x="${rund(X(i + (i ? -.36 : 0)), 1)}" y="${rund(Y(b), 1)}" width="${rund(X(i ? .72 : .36), 1)}" height="${rund(Y(a) - Y(b), 1)}" fill="${c}"/>` : ''; let g = '';
        for (let i = 0; i <= n; i++) { const j = Math.min(i, v.j), a = 1000 + lin * j; g += k(i, 0, 1000, C.grau) + k(i, 1000, a, C.blau) + k(i, a, konto(v, j), C.rot); }
        return g; },
      marken: [{ x: v.j, y: K, t: euroS(K) + ' €', pos: v.j > 5 ? 'lo' : 'ro', col: C.blau }].concat(sieht(o, 'l') ? [{ x: 30, y: 1000 + 30 * lin, t: euroS(1000 + 30 * lin) + ' €', pos: 'ru', col: C.gruen }] : []),
      griffe: [{ x: v.j, y: K, col: C.blau, zieh: x => ({ j: x }) }] };
  },
  unter(v) { const j = Math.floor(v.j + 1e-9), K = konto(v, j), l = 10 * v.p * j;
    return `<table><tr><th scope="col">Jahr</th><th scope="col">Start</th><th scope="col">Zinsen</th><th scope="col">Zinsen auf Zinsen</th><th scope="col">Konto</th></tr><tr><td>${j}</td><td>1000 €</td><td>${euroS(l)} €</td><td>${euroS(Math.max(0, K - 1000 - l))} €</td><td class="akt">${euroS(K)} €</td></tr></table>`; },
  text(v) { const K = konto(v, v.j), l = 10 * v.p * v.j;
    return `Nach ${jahre(v.j)}:\n$K(${v.j}) = 1000 \\cdot ${q1(v.p)}^{${v.j}} ${ca(K) ? '\\approx' : '='} ${euro(K)}$\nDavon sind ${ca(K)}$${euro(Math.max(0, K - 1000 - l))}$ € Zinsen auf Zinsen.\nZiehe am Punkt oder ändere den Zinssatz.`; },
  folge: [
    { v: {}, z: '', neu: 'Jahr für Jahr', f: '', t: 'Am Anfang liegen $1000$ € auf dem Konto. Das ist das Startkapital, die graue Säule.' },
    { v: { j: 1 }, z: '', f: '', t: 'Ein Jahr vergeht. Lena bekommt $5\\,\\%$ von $1000$ € dazu.', r: ['$1000 \\cdot 0{,}05 = 50$', '$1000 + 50 = 1050$'], d: 'Auf dem Konto sind $1050$ €. Die Tabelle unter dem Bild zeigt es genau.' },
    { v: { j: 1 }, z: '', f: '', leer: 1, t: 'Das geht auch in einem Schritt. Aus $100\\,\\%$ werden $105\\,\\%$. Das heißt: mal $1{,}05$.', r: ['$1000 \\cdot 1{,}05 = 1050$'] },
    { v: { j: 2 }, z: '', f: '', t: 'Im zweiten Jahr liegen schon $1050$ € auf dem Konto. Lena bekommt also $5\\,\\%$ von $1050$ €.', r: ['$1050 \\cdot 1{,}05 = 1102{,}50$'], d: 'Diesmal sind es $52{,}50$ € Zinsen, $2{,}50$ € mehr als im ersten Jahr.' },
    { v: { j: 2 }, z: '', f: '', leer: 1, t: 'Woher kommen die $2{,}50$ €? Es sind $5\\,\\%$ von den $50$ € Zinsen aus dem ersten Jahr.\nZinsen auf Zinsen nennt man Zinseszins.', r: ['$50 \\cdot 0{,}05 = 2{,}50$'] },
    { v: { j: 10 }, z: '', neu: 'Viele Jahre', f: '', t: 'Lena lässt das Geld $10$ Jahre liegen. Achte auf den orangen Teil der Säulen.', d: 'Orange sind die Zinsen auf Zinsen. Es sind jetzt etwa $128{,}89$ €.' },
    { v: { j: 30 }, z: '', f: '', t: 'Und nach $30$ Jahren?', d: 'Der orange Teil ist jetzt größer als der blaue. Auf dem Konto sind etwa $4321{,}94$ €.' },
    { v: { j: 30 }, f: '', t: 'Wie viel hätte Lena ohne Zinseszins? Dann kämen jedes Jahr genau $50$ € dazu.', r: ['$1000 + 30 \\cdot 50 = 2500$'], d: 'Das zeigt die grüne Linie. Durch den Zinseszins hat Lena etwa $1821{,}94$ € mehr.' },
    { v: { j: 30 }, neu: 'Gleichung aufstellen', f: '', t: 'Jedes Jahr wird mit $1{,}05$ malgenommen. Nach $2$ Jahren also zweimal.', r: ['$K(2) = 1000 \\cdot 1{,}05 \\cdot 1{,}05$', '$= 1000 \\cdot 1{,}05^2$'] },
    { v: { j: 30 }, f: '', leer: 1, t: 'Nach $x$ Jahren wurde $x$-mal malgenommen. Das $x$ steht in der Hochzahl.', r: ['$K(x) = 1000 \\cdot 1{,}05^x$'] },
    { v: { j: 30, p: 3 }, neu: 'Kleinerer Zinssatz', t: 'Was ändert sich, wenn die Bank nur $3\\,\\%$ zahlt?', r: ['$K(30) = 1000 \\cdot 1{,}03^{30}$', '$\\approx 2427{,}26$'], d: 'Nach $30$ Jahren sind es fast $1900$ € weniger als bei $5\\,\\%$.' }],
  raetsel(zu) {
    if (zu() < .5) { const p = aus(zu, [2, 3, 4, 5, 6]), j = aus(zu, [10, 20, 30]), K = konto({ p }, j);
      return { t: `Nach $${j}$ Jahren sollen ${ca(K)}$${euro(K)}$ € auf dem Konto sein. Welcher Zinssatz passt? Stelle ihn ein.`, v: { j, p: 1 }, fest: ['j'], lob: `Es sind $${p}\\,\\%$.`,
        ok: v => near(v.p, p), tipp: v => v.p < p ? 'Das ist zu wenig Geld. Der Zinssatz muss größer sein.' : 'Das ist zu viel Geld. Der Zinssatz muss kleiner sein.' }; }
    let p, j, N; do { p = aus(zu, [2, 3, 4, 5, 6]); j = 5 + Math.floor(zu() * 24); N = Math.floor(konto({ p }, j) / 100) * 100; } while (konto({ p }, j - 1) > N || konto({ p }, j) < N + .01);
    return { t: `Nach wie vielen vollen Jahren sind zum ersten Mal mehr als $${N}$ € auf dem Konto?`, v: { p, j: 0 }, fest: ['p'], lob: `Nach $${j}$ Jahren sind es ${ca(konto({ p }, j))}$${euro(konto({ p }, j))}$ €.`,
      ok: v => near(v.j, j), tipp: v => v.j < j ? 'Das ist noch zu wenig Geld. Warte länger.' : 'Das stimmt schon, es gibt aber ein früheres Jahr.' };
  } };

const liste = [geld, grenze, kurve, umkehr, zeit, prognose, modelle, spiegel, zinsen];
return { mount: (el, i, KM) => MTE.mount(el, liste[i], KM), liste, mal, plus, vorn, rest, erste, treff, exp, menge, konto };
})();
if (typeof module !== 'undefined') module.exports = MTA;
