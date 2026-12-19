/* Animationen Quadratische Funktionen: Parabel verändern, Schnittpunkte, Durchfahrt. Aufbau siehe shared/experiment.js.
   Alle Werte gehören zu eigenen Beispielen, nie zur aktuellen Aufgabe. */
/*@include shared/experiment.js*/
/*@include shared/lernkurve.js*/
if (typeof module !== 'undefined') { var MTE = require('../../shared/experiment.js'); }
var MTA = (function () {
'use strict';
const { C, near, rund, z, s, pm, gl } = MTE;
const aus = (zufall, l) => l[Math.floor(zufall() * l.length)];
const vorz = a => near(a, 1) ? '' : near(a, -1) ? '-' : z(a);

/* ---------- 1 Parabel verändern ---------- */
const par = v => x => v.a * (x - v.d) ** 2 + v.e;
const parTex = v => `${vorz(v.a)}${near(v.d, 0) ? 'x^2' : `(x${pm(-v.d)})^2`}${pm(v.e)}`;
const oeff = a => `${a > 0 ? 'nach oben' : 'nach unten'} geöffnet${near(Math.abs(a), 1) ? '' : Math.abs(a) < 1 ? ' und breiter als die Normalparabel' : ' und schmaler als die Normalparabel'}`;
const hoch = a => `$${z(Math.abs(a))}$ ${a > 0 ? 'nach oben' : 'nach unten'}`;
const parabel = {
  regler: [{ id: 'a', n: '$a$', list: [-2, -1.5, -1, -.5, .5, 1, 1.5, 2], v: 1 }, { id: 'd', n: '$d$', min: -3, max: 3, step: .5, v: 0 }, { id: 'e', n: '$e$', min: -3, max: 4, step: .5, v: 0 }],
  leg: [[C.blau, 'deine Parabel'], [C.grau, 'Normalparabel $x^2$', 1]],
  formel: v => `$f(x) = ${parTex(v)}$`,
  bild(v, o) {
    const f = par(v), g = [{ f: x => x * x, col: C.grau, dash: true }, { f, col: C.blau, w: 7 }], L = [{ x: v.d, dash: true, col: '#2d69af', w: 3 }], M = [{ x: v.d, y: v.e, t: 'S', pos: v.a > 0 && !near(v.e, 0) ? 'lu' : 'lo', col: C.rot }];
    if (o.ziel) g.unshift({ f: par(o.ziel), col: C.ziel, w: 18 });
    else {                                                                    // von S aus 1 nach rechts, a nach oben
      L.push({ x1: v.d, y1: v.e, x2: v.d + 1, y2: v.e, col: C.rot, w: 6 }, { x1: v.d + 1, y1: v.e, x2: v.d + 1, y2: v.e + v.a, col: C.rot, w: 6 });
      M.push({ x: v.d + 1, y: v.e + v.a / 2, t: s(v.a), pos: 'r', col: C.rot });
    }
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -4, max: 6, box: 2 }, graphs: g, lines: L }, marken: M, griffe: [{ x: v.d, y: v.e, zieh: (x, y) => ({ d: x, e: y }) }] };
  },
  text: v => `Scheitelpunkt $S(${z(v.d)}|${z(v.e)})$, ${oeff(v.a)}.\nVon $S$ aus $1$ nach rechts geht es ${hoch(v.a)}, bei $2$ nach rechts ${hoch(4 * v.a)}.\nZiehe am Punkt $S$ oder benutze die Regler.`,
  folge: [
    { v: {}, t: 'Das ist die Normalparabel $f(x) = x^2$. Ihr tiefster Punkt ist der Scheitelpunkt $S(0|0)$.\nVon $S$ aus geht es $1$ nach rechts und $1$ nach oben. Bei $2$ nach rechts sind es $4$ nach oben.' },
    { v: { e: 2 }, t: 'Jetzt kommt überall $2$ dazu: Die ganze Parabel rutscht um $2$ nach oben. Der Scheitelpunkt ist $S(0|2)$.\nDie Form bleibt gleich.' },
    { v: { d: 2 }, t: 'In der Klammer steht $x - 2$. Trotzdem rutscht die Parabel nach rechts.\nDer Grund: Die Klammer ist bei $x = 2$ null. Dort liegt jetzt der Scheitelpunkt $S(2|0)$.' },
    { v: { d: -2 }, t: 'Bei $x + 2$ ist die Klammer für $x = -2$ null. Die Parabel rutscht also nach links, der Scheitelpunkt ist $S(-2|0)$.' },
    { v: { a: .5 }, t: 'Der Faktor $a = 0{,}5$ halbiert jede Höhe. Von $S$ aus $1$ nach rechts geht es nur noch $0{,}5$ nach oben.\nDie Parabel wird breiter.' },
    { v: { a: -1 }, t: 'Bei negativem $a$ klappt die Parabel nach unten. Der Scheitelpunkt ist jetzt der höchste Punkt.' },
    { v: { a: -.5, d: 1, e: 3 }, t: 'Alles zusammen: Den Scheitelpunkt $S(1|3)$ liest du direkt ab, bei $d$ dreht sich das Vorzeichen um.\nDanach sagt $a = -0{,}5$, wie es von $S$ aus weitergeht: $1$ nach rechts, $0{,}5$ nach unten.' }],
  raetsel(zu) {
    let g; do g = { a: aus(zu, [-2, -1, -1, -.5, .5, 1, 2]), d: aus(zu, [-3, -2, -1, 0, 1, 2, 3]), e: aus(zu, [-2, -1, 0, 1, 2, 3]) }; while (near(g.d, 0) && near(g.e, 0));
    return { t: 'Stelle $a$, $d$ und $e$ so ein, dass deine blaue Parabel genau auf der breiten orangen liegt.', v: {}, ziel: g, auto: true, lob: `Das ist $f(x) = ${parTex(g)}$.`,
      ok: v => near(v.a, g.a) && near(v.d, g.d) && near(v.e, g.e),
      tipp: v => !(near(v.d, g.d) && near(v.e, g.e)) ? 'Noch nicht. Suche zuerst den Scheitelpunkt der orangen Parabel und schiebe $S$ dorthin.' : v.a * g.a < 0 ? 'Der Scheitelpunkt stimmt. Die orange Parabel ist aber in die andere Richtung geöffnet.' : 'Der Scheitelpunkt stimmt. Gehe von dort $1$ nach rechts: Wie weit geht es bis zur orangen Parabel nach oben oder unten? Das ist $a$.' };
  } };

/* ---------- 2 Schnittpunkte ---------- */
const schnitt = v => { const h = v.m / 2, r = h * h + 2 + v.n; return { r, xs: near(r, 0) ? [h] : r < 0 ? [] : [h - Math.sqrt(r), h + Math.sqrt(r)] }; };
const gerade = v => near(v.m, 0) ? z(v.n) : vorz(v.m) + 'x' + pm(v.n);
const nullForm = v => `0 = x^2${near(v.m, 0) ? '' : (v.m > 0 ? ' - ' : ' + ') + (near(Math.abs(v.m), 1) ? '' : z(Math.abs(v.m))) + 'x'}${pm(-2 - v.n)}`;
/* Rechnung zur eingestellten Geraden; x₁ ist wie im Bild die linke Stelle. Gerundet wird nur die Anzeige. */
const rechne = v => {
  const { r, xs } = schnitt(v), h = v.m / 2, q = -2 - v.n, gleich = near(v.m, 0), kl = x => x < 0 ? `(${z(x)})` : z(x), g = x => v.m * x + v.n;
  const L = [['Gleichsetzen', `$f(x) = g(x)$\n$x^2 - 2 = ${gerade(v)}$ | $${gleich ? '+2' : (v.m < 0 ? '+' : '') + gerade({ m: -v.m, n: -v.n })}$`]];
  if (gleich) L.push(['Nach x² umstellen', `$x^2 = ${z(-q)}$` + (xs.length > 1 ? `\n$x_{1,2} = \\pm\\sqrt{${z(-q)}}$` : '')]);
  else L.push(['Alles auf eine Seite', `$${nullForm(v)}$`], ['pq-Formel', `$p = ${z(-v.m)}$ und $q = ${z(q)}$\n$x_{1,2} = -\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}$\n$x_{1,2} = ${z(h)} \\pm \\sqrt{${kl(-h)}^2${pm(-q)}}$\n$x_{1,2} = ${z(h)} \\pm \\sqrt{${z(r, 4)}}$`]);
  if (!xs.length) { L.push(['Ergebnis', gleich ? 'Ein Quadrat ist nie negativ. Es gibt keinen Schnittpunkt.' : 'Unter der Wurzel steht eine negative Zahl. Es gibt keinen Schnittpunkt.']); return L; }
  const ein = xs.length < 2, rundet = xs.some(x => !near(x, rund(x)));
  L.push([ein ? 'Schnittstelle' : 'Schnittstellen', xs.map((x, i) => `$x_${i + 1} = ${gleich || ein ? '' : `${z(h)} ${i ? '+' : '-'} \\sqrt{${z(r, 4)}} ${gl(x)} `}${gleich && !near(x, rund(x)) ? `${i ? '' : '-'}\\sqrt{${z(-q)}} \\approx ` : ''}${z(x)}$`).join('\n')]);
  L.push(['In g(x) einsetzen', gleich ? `Überall ist $g(x) = ${z(v.n)}$.` : xs.map((x, i) => near(x, rund(x)) ? `$y_${i + 1} = g(${z(x)}) ${near(Math.abs(v.m), 1) && near(v.n, 0) ? '' : `= ${near(v.m, 1) ? z(x) : near(v.m, -1) ? '-' + kl(x) : `${z(v.m)} \\cdot ${kl(x)}`}${pm(v.n)} `}${gl(g(x))} ${z(g(x))}$` : `$y_${i + 1} = ${gerade(v).replace('x', 'x_' + (i + 1))} ${gl(g(x))} ${z(g(x))}$`).join('\n') + (rundet ? '\nRechne mit dem ungerundeten Wert weiter.' : '')]);
  L.push([ein ? 'Berührpunkt' : 'Schnittpunkte', xs.map((x, i) => `$S_${i + 1}(${z(x)}|${z(g(x))})$`).join(' und ') + (rundet ? ' (gerundet)' : '')]);
  return L;
};
const schnitte = {
  rechnung: rechne,
  regler: [{ id: 'm', n: 'Steigung $m$', min: -2, max: 2, step: .5, v: 0 }, { id: 'n', n: 'Höhe $n$', min: -4, max: 4, step: .25, v: 2 }],
  leg: [[C.blau, '$f(x) = x^2 - 2$'], [C.gruen, '$g(x) = mx + n$']],
  formel: v => `$f(x) = x^2 - 2 \\qquad g(x) = ${gerade(v)}$`,
  bild(v) {
    const { xs } = schnitt(v), L = [], M = [], g = x => v.m * x + v.n;
    xs.forEach((x, i) => { L.push({ x1: x, y1: 0, x2: x, y2: g(x), dash: true, col: C.rot, w: 4 }); M.push({ x, y: 0, t: i ? 'x₂' : 'x₁', pos: g(x) > 0 ? 'u' : 'o', col: C.rot }); });
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -5, max: 6, box: 2 }, graphs: [{ f: x => x * x - 2, col: C.blau, w: 7 }, { f: g, col: C.gruen, w: 7 }], lines: L }, marken: M,
      vor: (X, Y) => xs.map(x => g(x) > 6 ? '' : `<circle cx="${X(x)}" cy="${Y(g(x))}" r="13" fill="${C.rot}" stroke="#fff" stroke-width="3"/>`).join(''),
      griffe: [{ x: 0, y: v.n, col: C.gruen, zieh: (x, y) => ({ n: y }) }, { x: 3, y: g(3), col: C.gruen, zieh: (x, y) => ({ m: (y - v.n) / 3 }) }] };
  },
  text(v) { const { r, xs } = schnitt(v);
    return `Gleichsetzen und alles auf eine Seite:\n$${nullForm(v)}$\nUnter der Wurzel der pq-Formel steht $${z(r, 4)}$.\n` + (xs.length > 1 ? `Das ist positiv, also zwei Schnittpunkte: $x_1 ${gl(xs[0])} ${z(xs[0])}$ und $x_2 ${gl(xs[1])} ${z(xs[1])}$.` : xs.length ? `Die Gerade berührt die Parabel nur bei $x_1 = ${z(xs[0])}$.` : 'Das ist negativ, es gibt keinen Schnittpunkt.') + '\nZiehe die grünen Punkte.'; },
  folge: [
    { v: { n: 2 }, neu: 'Waagerechte Gerade', t: 'Die Gerade $g(x) = 2$ schneidet die Parabel zweimal.\nWo liegen die Schnittpunkte?' },
    { v: { n: 2 }, t: 'In den Schnittpunkten sind beide Funktionswerte gleich. Deshalb setzt du gleich.', r: ['$x^2 - 2 = 2$ | $+2$'] },
    { v: { n: 2 }, t: 'Welche Zahlen ergeben quadriert $4$?\nEs gibt zwei Lösungen.', r: ['$x^2 = 4$', '$x_1 = -2$', '$x_2 = 2$'] },
    { v: { n: -1 }, leer: 1, t: 'Die Gerade sinkt, die Schnittpunkte rücken zusammen.\nEs sind immer noch zwei Lösungen.', r: ['$x^2 - 2 = -1$ | $+2$', '$x^2 = 1$', '$x_1 = -1$', '$x_2 = 1$'] },
    { v: { n: -2 }, leer: 1, t: 'Jetzt berührt die Gerade die Parabel im Scheitelpunkt.\nAus zwei Schnittpunkten ist einer geworden.', r: ['$x^2 - 2 = -2$ | $+2$', '$x^2 = 0$', '$x_1 = 0$'] },
    { v: { n: -3 }, leer: 1, t: 'Noch tiefer gibt es keinen gemeinsamen Punkt.\nEin Quadrat ist nie negativ, also gibt es keine Lösung.', r: ['$x^2 - 2 = -3$ | $+2$', '$x^2 = -1$'] },
    { v: { m: 1, n: 0 }, neu: 'Schräge Gerade', t: 'Schräge Geraden gehen genauso.\nSetze gleich und bringe alles auf eine Seite.', r: ['$x^2 - 2 = x$ | $-x$', '$0 = x^2 - x - 2$'] },
    { v: { m: 1, n: 0 }, t: 'Jetzt hilft die pq-Formel mit $p = -1$ und $q = -2$.', r: ['$x_{1,2} = 0{,}5 \\pm \\sqrt{(-0{,}5)^2 + 2}$', '$x_{1,2} = 0{,}5 \\pm \\sqrt{2{,}25}$'] },
    { v: { m: 1, n: 0 }, leer: 1, t: 'Unter der Wurzel steht eine positive Zahl. Also gibt es zwei Schnittpunkte.', r: ['$x_{1,2} = 0{,}5 \\pm 1{,}5$', '$x_1 = 0{,}5 - 1{,}5 = -1$', '$x_2 = 0{,}5 + 1{,}5 = 2$'] },
    { v: { m: 2, n: -3 }, neu: 'Gerade berührt', t: 'Diese Gerade ist steiler und berührt die Parabel.\nSetze wieder gleich.', r: ['$x^2 - 2 = 2x - 3$ | $-2x + 3$', '$0 = x^2 - 2x + 1$'] },
    { v: { m: 2, n: -3 }, t: 'Unter der Wurzel steht $0$. Also gibt es nur eine Lösung.', r: ['$x_{1,2} = 1 \\pm \\sqrt{(-1)^2 - 1}$', '$x_{1,2} = 1 \\pm \\sqrt{0}$', '$x_1 = 1$'] }],
  raetsel(zu) {
    const art = aus(zu, [0, 1, 2]), lage = v => schnitt(v).r;
    if (art === 0) { const m = aus(zu, [-2, -1, 1, 2]);
      return { t: `Die Gerade hat die Steigung $m = ${z(m)}$. Verschiebe sie so, dass sie die Parabel nur berührt.`, v: { m, n: 2 }, fest: ['m'], lob: `Bei $n = ${z(-2 - m * m / 4)}$ steht unter der Wurzel $0$.`,
        ok: v => near(v.m, m) && near(lage(v), 0), tipp: v => lage(v) > 0 ? 'Es gibt noch zwei Schnittpunkte. Schiebe die Gerade tiefer.' : 'Es gibt keinen gemeinsamen Punkt mehr. Schiebe die Gerade höher.' }; }
    if (art === 1) { let p, q; do { p = aus(zu, [-2, -1, 0, 1, 2]); q = aus(zu, [-2, -1, 0, 1, 2]); } while (p >= q || p === -q || Math.abs(p + q) > 2);
      return { t: `Stelle $m$ und $n$ so ein, dass sich Gerade und Parabel bei $x_1 = ${p}$ und $x_2 = ${q}$ schneiden.`, v: {}, lob: `Die Gerade ist $g(x) = ${gerade({ m: p + q, n: -2 - p * q })}$.`,
        ok: v => near(v.m, p + q) && near(v.n, -2 - p * q), tipp: () => `Noch nicht. Lies an der Parabel die Höhen bei $x = ${p}$ und $x = ${q}$ ab. Durch diese beiden Punkte muss die Gerade gehen.` }; }
    const m = aus(zu, [-2, -1, 0, 1, 2]), n = -2 - m * m / 4;
    return { t: `Die Gerade hat die Steigung $m = ${m}$. Welches ist die größte einstellbare Höhe $n$, bei der es keinen gemeinsamen Punkt gibt?`, v: { m, n: 0 }, fest: ['m'], lob: `Schon bei $n = ${z(n)}$ berührt die Gerade die Parabel.`,
      ok: v => near(v.m, m) && near(v.n, n - .25), tipp: v => lage(v) > -1e-9 ? 'Hier gibt es noch einen gemeinsamen Punkt.' : 'Kein gemeinsamer Punkt, das stimmt. Es geht aber noch etwas höher.' };
  } };

/* ---------- 3 Durchfahrt ---------- */
const bogen = x => 4 - x * x / 4;
const platz = v => { const l = v.u - v.b / 2, r = v.u + v.b / 2; return { l, r, eng: Math.abs(l) > Math.abs(r) + 1e-9 ? l : r, frei: Math.min(bogen(l), bogen(r)) - v.h }; };
const durchfahrt = {
  regler: [{ id: 'u', n: 'Nach rechts', min: -2.5, max: 2.5, step: .25, v: 0, e: 'm' }, { id: 'b', n: 'Breite', min: 1.5, max: 3, step: .5, v: 2, e: 'm' }, { id: 'h', n: 'Höhe', min: 2, max: 4, step: .25, v: 3, e: 'm' }],
  leg: [[C.blau, 'Bogen'], [C.rot, 'Höhe des Bogens über den Ecken', 1]],
  formel: () => '$h(x) = -0{,}25x^2 + 4$ · Maße in m',
  bild(v, o) {
    const p = platz(v), passt = p.frei > -1e-9, quiz = o.modus === 'quiz', col = quiz ? '#4a6285' : passt ? C.gruen : C.warn;
    return { spec: { x: { min: -5, max: 5, box: 3 }, y: { min: 0, max: 5, box: 3 }, graphs: [{ f: bogen, from: -4, to: 4, col: C.blau, w: 8 }],
      lines: [p.l, p.r].map(x => ({ x1: x, x2: x, y1: v.h, y2: bogen(x), col: C.rot, w: 6, dash: true })), points: [p.l, p.r].map(x => ({ x, y: bogen(x), col: C.rot })) },
      marken: quiz ? [] : [{ x: p.eng, y: bogen(p.eng), t: near(p.frei, 0) ? 'passt genau' : (near(p.frei, rund(p.frei)) ? '' : '≈ ') + s(Math.abs(p.frei)) + (passt ? ' m frei' : ' m zu hoch'), pos: p.eng < 0 ? 'lo' : 'ro', col }],
      griffe: [{ x: v.u, y: v.h, col, zieh: (x, y) => ({ u: x, h: y }) }],
      hinter(X, Y) {                                                          // Mauer um den Bogen, Fahrzeug von vorn
        let d = `M${X(-4)} ${Y(0)}H${X(-5)}V${Y(5)}H${X(5)}V${Y(0)}H${X(4)}`; for (let i = 40; i >= -40; i--) d += `L${X(i / 10)} ${Y(bogen(i / 10))}`;
        const x = X(p.l), w = X(v.b), y = Y(v.h), H = -y, k = w / 10, q = (a, b, c, e, f, r) => `<rect x="${rund(a, 1)}" y="${rund(b, 1)}" width="${rund(c, 1)}" height="${rund(e, 1)}" rx="${r || 0}" fill="${f}"/>`;
        return `<path d="${d}Z" fill="#e2ddd5"/>` + q(x + k * .6, -k * 1.4, k * 1.8, k * 1.4, '#222', 6) + q(x + w - k * 2.4, -k * 1.4, k * 1.8, k * 1.4, '#222', 6)
          + q(x, y, w, H - k * .7, col) + q(x + k, y + H * .3, w - 2 * k, H * .28, '#dbe9f6', 10) + q(x + k, -k * 2.4, k * 1.5, k, '#ffe9a8', 8) + q(x + w - k * 2.5, -k * 2.4, k * 1.5, k, '#ffe9a8', 8) + q(x + w / 2 - k * 1.5, -k * 2.1, k * 3, k * .8, '#fff', 4);
      } };
  },
  text(v) { const p = platz(v), x = p.eng, f = Math.abs(p.frei);
    return (near(v.u, 0) ? `Die oberen Ecken liegen bei $x = ${z(p.l)}$ und $x = ${z(p.r)}$.` : `Entscheidend ist die Ecke bei $x = ${z(x)}$, dort ist der Bogen niedriger.`) + `\n$h(${z(x)}) ${gl(bogen(x))} ${z(bogen(x))}$, das Fahrzeug ist $${z(v.h)}$ m hoch.\n` + (near(f, 0) ? 'Es passt genau, ohne Spielraum.' : p.frei > 0 ? `Es passt, ${near(f, rund(f)) ? '' : 'etwa '}$${z(f)}$ m sind frei.` : `Es passt nicht, ${near(f, rund(f)) ? '' : 'etwa '}$${z(f)}$ m fehlen.`) + '\nZiehe das Fahrzeug am Punkt oben.'; },
  folge: [
    { v: {}, t: 'Passt das Fahrzeug durch den Bogen? Es ist $2$ m breit und $3$ m hoch.\nIn der Mitte ist der Bogen $4$ m hoch. Entscheidend sind aber die oberen Ecken, denn zum Rand hin wird der Bogen niedriger.' },
    { v: {}, t: 'Das Fahrzeug fährt genau in der Mitte. Also liegen die Ecken bei $x = -1$ und $x = 1$.\n$h(1) = -0{,}25 \\cdot 1^2 + 4 = 3{,}75$\nDort ist der Bogen höher als $3$ m, es passt.' },
    { v: { u: 1 }, t: 'Fährt es $1$ m weiter rechts, liegt die rechte Ecke bei $x = 2$.\n$h(2) = -0{,}25 \\cdot 2^2 + 4 = 3$\nDas ist genau die Höhe des Fahrzeugs. Es passt ohne Spielraum.' },
    { v: { u: 1.5 }, t: 'Noch weiter rechts liegt die Ecke bei $x = 2{,}5$.\n$h(2{,}5) \\approx 2{,}44$\nDer Bogen ist dort niedriger als $3$ m: Es passt nicht.' },
    { v: { h: 3.5 }, t: 'Zurück in der Mitte, aber mit höherer Ladung: $3{,}5$ m.\nWegen $h(1) = 3{,}75$ bleiben noch $0{,}25$ m Platz.' },
    { v: { h: 3.5, b: 3 }, t: 'Ein breiteres Fahrzeug hat seine Ecken weiter außen, hier bei $x = 1{,}5$.\n$h(1{,}5) \\approx 3{,}44$\nBei $3{,}5$ m Höhe passt es nicht mehr. Setze also immer die Stelle der Ecke ein, nicht die Mitte.' }],
  raetsel(zu) {
    const b = aus(zu, [1.5, 2, 2.5, 3]);
    if (zu() < .5) { const u = aus(zu, [0, 0, .5, 1]), x = u + b / 2, h = Math.floor(bogen(x) * 4 + 1e-9) / 4;
      return { t: `Das Fahrzeug ist $${z(b)}$ m breit und fährt ${u ? `$${z(u)}$ m rechts von der Mitte` : 'genau in der Mitte'}. Stelle die größte Höhe ein, mit der es noch durchpasst.`, v: { u, b, h: 2 }, fest: ['u', 'b'], lob: `$h(${z(x)}) ${gl(bogen(x))} ${z(bogen(x))}$, also passen $${z(h)}$ m.`,
        ok: v => near(v.h, h), tipp: v => v.h > h ? `Zu hoch. Rechne nach, wie hoch der Bogen bei $x = ${z(x)}$ ist.` : 'Das passt, es geht aber noch höher.' }; }
    const h = aus(zu, [2, 2.5, 3]); let u = 0; while (platz({ u: u + .25, b, h }).frei > -1e-9) u += .25;
    return { t: `Das Fahrzeug ist $${z(b)}$ m breit und $${z(h)}$ m hoch. Stelle ein, wie weit es höchstens nach rechts fahren darf.`, v: { b, h, u: -1 }, fest: ['b', 'h'], lob: `Die rechte Ecke liegt dann bei $x = ${z(u + b / 2)}$.`,
      ok: v => near(v.u, u), tipp: v => v.u > u ? 'Hier stößt die rechte Ecke an den Bogen.' : 'Es geht noch weiter nach rechts.' };
  } };


const {film,bild}=(typeof module==='undefined'?lernkurve:require('../../shared/lernkurve.js'))(MTE);
const feld=(X,Y,x,y,w,h,col)=>'<rect x="'+X(x)+'" y="'+Y(y+h)+'" width="'+(X(x+w)-X(x))+'" height="'+(Y(y)-Y(y+h))+'" fill="'+col+'" fill-opacity=".26" stroke="'+col+'" stroke-width="3"/>';
const ergaenzen=film('Streifenbreite',[0,1,2,3,4],['Grundquadrat','zwei Streifen'],
  p=>'$x^2'+(p?' + '+z(2*p)+'x':'')+'=(x'+pm(p)+')^2'+pm(-p*p)+'$',
  p=>bild([-1,9],[-1,9],[],[4+p,4,x=>x-4],{
    hinter:(X,Y)=>feld(X,Y,0,0,4,4,C.blau)+feld(X,Y,4,0,p,4,C.gruen)+feld(X,Y,0,4,4,p,C.gruen)+feld(X,Y,4,4,p,p,C.rot),
    marken:[{x:2,y:2,t:'x²',pos:'o'},...(p?[{x:4+p/2,y:4+p/2,t:s(p*p),col:C.rot,pos:'u'}]:[])]}),
  p=>'Die beiden grünen Streifen sind je '+s(p)+' breit. Das orange Eckstück hat Fläche '+s(p*p)+'. Ziehe es nach rechts. Was musst du wieder abziehen?',
  [[0,'Das blaue Quadrat hat Seitenlänge x. Im Bild ist x gleich 4.'],[1,'Verteile 2x auf zwei Streifen der Breite 1. Im großen Quadrat fehlt die Ecke.'],[2,'Für 4x ist jeder Streifen 2 breit. Die zusätzliche Ecke hat Fläche 4. Ziehe diese wieder ab.'],[3,'Für 6x ergänzt du 9. Die Hälfte des Faktors vor x ist die Streifenbreite.']],
  p=>'Ergänze $x^2+'+2*p+'x$ zu einem Quadrat. Stelle die passende Streifenbreite ein.',
  ()=> 'Verteile den Faktor vor x gleichmäßig auf zwei Streifen.');

const schritte=film('Abstand',[0,1,2,3,4],['Normalparabel','Höhenschritte'],
  p=>'$f(x)=x^2,\\quad f('+z(p)+')='+z(p*p)+'$',
  p=>{
    const lines=[];
    for(let i=0;i<p;i++){
      const b=Math.min(i+1,p);
      lines.push({x1:i,y1:i*i,x2:b,y2:i*i,col:C.gruen,w:5},{x1:b,y1:i*i,x2:b,y2:b*b,col:C.gruen,w:6});
    }
    return bild([-5,5],[-2,18,2],[x=>x*x],[p,p*p],{lines,vor:(X,Y)=>'<circle cx="'+X(-p)+'" cy="'+Y(p*p)+'" r="10" fill="'+C.rot+'"/>'});
  },p=>'Bei Abstand '+s(p)+' ist die Höhe '+s(p*p)+'. '+(p?'Der letzte Schritt nach oben misst '+s(2*p-1)+'.':'Beginne im Scheitelpunkt.')+' Links gilt dieselbe Regel.',
  [[0,'Beginne im Scheitelpunkt.'],[1,'Eine Einheit nach rechts, eine nach oben.'],[2,'Noch eine nach rechts, diesmal drei nach oben. Die Höhe ist jetzt 4.'],[3,'Der nächste Höhensprung beträgt fünf. Die ungeraden Zahlen liefern die Quadratzahlen.']],
  p=>'Bei welchem Abstand beträgt der letzte Höhensprung '+(2*p-1)+'?',
  ()=> 'Vergleiche zwei benachbarte Quadratzahlen.');

const faktoren=film('Zweite Nullstelle',[-2,-1,0,1,2,3],['Produkt','Symmetrieachse'],
  p=>'$f(x)=(x+2)(x'+pm(-p)+')$',
  p=>bild([-5,5],[-8,4], [x=>(x+2)*(x-p)],[p,0],{lines:[{x:(p-2)/2,col:C.gruen,dash:true}],marken:[{x:-2,y:0,t:'x₁',pos:'lo'},{x:p,y:0,t:'x₂',pos:'ru',col:C.rot}]}),
  p=>'Die erste Nullstelle bleibt bei −2. Die zweite liegt bei '+s(p)+'. Die Symmetrieachse verläuft genau in der Mitte bei '+s((p-2)/2)+'.',
  [[-2,'Beide Faktoren sind gleich. Die Parabel berührt die x-Achse.'],[0,'Ziehe die zweite Nullstelle in den Ursprung. Der zweite Faktor ist jetzt x.'],[2,'Die Nullstellen liegen symmetrisch zum Ursprung. Die y-Achse ist die Symmetrieachse.']],
  p=>'Lege die Symmetrieachse auf $x='+z((p-2)/2)+'$.',
  ()=> 'Spiegle die feste Nullstelle an der gesuchten Achse.');

const paar=film('Höhe von g',[-2,0,1,2,3,4],['f nach oben','g nach unten'],
  p=>'$f(x)=x^2,\\quad g(x)=-x^2'+pm(p)+'$',
  p=>bild([-5,5],[-4,6],[x=>x*x,x=>p-x*x],[0,p,(x,y)=>y],{
    marken:(p>0?[-1,1]:p===0?[0]:[]).map((w,i)=>({x:w*Math.sqrt(p/2),y:p/2,t:'S'+(i?'₂':'₁'),pos:i?'ro':'lo'}))}),
  p=>p<0?'Keine gemeinsamen Punkte. g liegt überall unter f.':p===0?'Beide berühren sich im Ursprung.':'Gleichsetzen ergibt $2x^2='+z(p)+'$. Beide Schnittpunkte liegen auf Höhe '+s(p/2)+'.',
  [[-2,'Die Graphen sind getrennt. Ziehe den Scheitelpunkt von g nach oben.'],[0,'Im Ursprung stimmen beide Höhen erstmals überein.'],[2,'Jetzt entstehen zwei Schnittpunkte. Die x-Werte sind entgegengesetzt.'],[4,'Beide Schnittpunkte wandern nach außen und nach oben.']],
  p=>'Stelle die gemeinsame Höhe '+s(p/2)+' der Schnittpunkte ein.',
  ()=> 'Addiere die beiden Funktionsterme. Die Quadrate fallen weg.');

const flaeche=film('Tiefe in m',[1,2,3,4,5,6,7,8,9],['Fläche in m²','Grundriss in m'],
  p=>'$A(x)=x(20-2x)$',
  p=>bild([-1,11,1,2],[-10,60,10,3],[x=>x*(20-2*x)],[p,p*(20-2*p)],{
    lines:[{x:p,dash:true}],hinter:(X,Y)=>feld(X,Y,0,0,(20-2*p)/2,p*10/3,C.gruen)}),
  p=>'Tiefe '+s(p)+' m, Breite '+s(20-2*p)+' m. Fläche '+s(p*(20-2*p))+' m². Im grünen Grundriss entspricht ein Kästchen 1 m.',
  [[1,'20 m Zaun reichen für drei Seiten. Die vierte Seite liegt an der Mauer. Der Punkt zeigt die Fläche.'],[3,'Jeder Meter mehr Tiefe kostet zwei Meter Breite. Die Fläche wächst zunächst.'],[5,'Der Scheitelpunkt liegt bei 5. Mit 5 m Tiefe und 10 m Breite sind es 50 m².'],[7,'Jetzt geht mehr Breite verloren, als die zusätzliche Tiefe ausgleicht.']],
  p=>'Finde die Tiefe bei einer Grundstücksbreite von '+(20-2*p)+' m.',
  ()=> 'Ziehe die Breite von 20 ab. Der Rest reicht für zwei gleich lange Seiten.');

const liste = [parabel, schnitte, durchfahrt, ergaenzen, schritte, faktoren, paar, flaeche];
return { mount: (el, i, KM) => MTE.mount(el, liste[i], KM), liste, par, schnitt, platz, bogen };
})();
if (typeof module !== 'undefined') module.exports = MTA;
