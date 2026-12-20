/* Animation Gleichungen lösen: die pq-Formel als Bild. Aufbau siehe shared/experiment.js.
   Das Koordinatensystem steckt mit in dieser Datei, weil die Seite selbst keins braucht. Wie überall auf der Seite ist x₁ die Lösung mit plus. */
/*@include shared/koord.js*/
/*@include shared/experiment.js*/
if (typeof module !== 'undefined') { var MTE = require('../../shared/experiment.js'); }
var MTA = (function () {
'use strict';
const { C, near, rund, z, s, pm, gl, sieht } = MTE;
const teil = v => { const m = -v.p / 2, D = m * m - v.q, w = near(D, 0) ? 0 : Math.sqrt(D); return { m, D, xs: D < -1e-9 ? [] : near(D, 0) ? [m] : [m + w, m - w], w }; };
const kl = x => x < 0 ? `(${z(x)})` : z(x);
const glied = p => near(p, 0) ? '' : (p > 0 ? ' + ' : ' - ') + (near(Math.abs(p), 1) ? '' : z(Math.abs(p))) + 'x';
const gleichung = v => `x^2${glied(v.p)}${pm(v.q)}`;
const unter = v => `${z(v.p * v.p / 4, 4)}${near(v.q, 0) ? '' : v.q < 0 ? ` + ${z(-v.q)}` : ` - ${z(v.q)}`}`;
const pq = {
  worum: 'Die Lösungen von $0 = x^2 + px + q$ sind die Nullstellen der Parabel. Hier siehst du, wo die zwei Teile der pq-Formel im Bild stecken.',
  regler: [{ id: 'p', n: '$p$', min: -4, max: 4, step: 1, v: -2 }, { id: 'q', n: '$q$', min: -5, max: 5, step: 1, v: -3 }],
  leg: [[C.blau, 'Parabel'], [C.gruen, 'Mitte $-\\frac{p}{2}$', 1], [C.rot, 'Abstand $\\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}$']],
  formel: v => `$0 = ${gleichung(v)}$`,
  bild(v, o) {
    const { m, xs, w } = teil(v), L = [], M = [];
    if (sieht(o, 'm')) { L.push({ x: m, dash: true, col: C.gruen, w: 5 }); }
    if (sieht(o, 'w') && w > 0) L.push({ x1: m - w, y1: 0, x2: m + w, y2: 0, col: C.rot, w: 9 });
    if (sieht(o, 'w') && w >= 1) for (const r of [1, -1]) M.push({ x: m + r * w / 2, y: 0, t: s(w), pos: 'o', col: C.rot });      // auf beiden Seiten gleich weit
    if (sieht(o, 'n')) xs.forEach((x, i) => M.push({ x, y: 0, t: xs.length > 1 ? 'x₁ x₂'.split(' ')[i] : 'x', pos: xs.length > 1 ? (i ? 'lo' : 'ro') : 'u', col: C.rot }));
    return { spec: { x: { min: -6, max: 6, box: 2 }, y: { min: -6, max: 6, box: 2 }, graphs: [{ f: x => x * x + v.p * x + v.q, col: C.blau, w: 7 }], lines: L }, marken: M, griffe: o.modus === 'zeig' ? [] : [{ x: 0, y: v.q, col: C.blau, zieh: (x, y) => ({ q: y }) }] };
  },
  text(v) {
    const { m, D, xs } = teil(v);
    return `Die Mitte liegt bei $-\\frac{p}{2} = ${z(m)}$.\nUnter der Wurzel steht $${unter(v)}$, das ist $${z(D, 4)}$.\n` +
      (!xs.length ? 'Die Zahl ist negativ. Es gibt keine Lösung.' : xs.length < 2 ? 'Der Abstand ist $0$. Es gibt nur eine Lösung.' : `Der Abstand ist $\\sqrt{${z(D, 4)}} ${gl(Math.sqrt(D))} ${z(Math.sqrt(D))}$. Es gibt zwei Lösungen.`);
  },
  folge: [
    { v: {}, z: '', neu: 'Zwei Lösungen', t: 'Wir lösen $0 = x^2 - 2x - 3$. Dazu gehört die Parabel im Bild.\nWo hat sie die Höhe $0$?' },
    { v: {}, z: 'n', t: 'An den beiden Stellen, wo sie die $x$-Achse schneidet. Das sind die Lösungen $x_1$ und $x_2$.' },
    { v: {}, z: 'nm', t: 'Genau in der Mitte liegt $-\\frac{p}{2}$. Das ist der erste Teil der pq-Formel. Hier ist $p = -2$.', r: ['$-\\frac{(-2)}{2} = 1$'] },
    { v: {}, z: 'nmw', t: 'Von der Mitte ist es zu beiden Lösungen gleich weit. Diesen Abstand liefert die Wurzel. Hier ist $q = -3$.', r: ['$\\sqrt{1^2 - (-3)} = \\sqrt{4} = 2$'] },
    { v: {}, z: 'nmw', t: 'Plus bedeutet: von der Mitte $2$ nach rechts.', r: ['$x_1 = 1 + 2 = 3$'] },
    { v: {}, z: 'nmw', t: 'Minus bedeutet: von der Mitte $2$ nach links.', r: ['$x_2 = 1 - 2 = -1$'] },
    { v: { q: 1 }, neu: 'Eine Lösung', t: 'Jetzt wird $q$ größer, die Parabel rutscht nach oben. Was passiert mit dem Abstand?', r: ['$\\sqrt{1^2 - 1} = \\sqrt{0} = 0$'], d: 'Er ist bei $q = 1$ auf $0$ geschrumpft. Beide Lösungen fallen zusammen. Es gibt nur noch eine.' },
    { v: { q: 3 }, neu: 'Keine Lösung', t: 'Und wenn $q$ noch größer wird?', r: ['$1^2 - 3 = -2$'], d: 'Die Parabel trifft die $x$-Achse nicht mehr. Unter der Wurzel steht eine negative Zahl. Es gibt keine Lösung.' }],
  raetsel(zu) {
    const G = []; for (let p = -4; p <= 4; p += 2) for (let q = -5; q <= 5; q++) { const t = teil({ p, q }); if (t.D > 0 && near(t.w, Math.round(t.w)) && !(p === -2 && q === -3)) G.push({ p, q }); }
    const g = G[Math.floor(zu() * G.length)], { xs, m, w } = teil(g);
    return { t: `Stelle $p$ und $q$ so ein, dass die Lösungen $x_1 = ${z(xs[0])}$ und $x_2 = ${z(xs[1])}$ sind.`, v: {}, lob: `Das ist $0 = ${gleichung(g)}$.`,
      ok: v => near(v.p, g.p) && near(v.q, g.q),
      tipp: v => !near(v.p, g.p) ? `Noch nicht. Suche zuerst die Mitte zwischen $${z(xs[1])}$ und $${z(xs[0])}$. Dort muss die grüne Linie stehen, das stellst du mit $p$ ein.` : `Die Mitte stimmt. Von dort muss es $${z(w)}$ nach links und rechts sein. Das stellst du mit $q$ ein.` };
  }
};
const liste = [pq];
return { mount: (el, i, KM) => MTE.mount(el, liste[i], KM), liste, teil };
})();
if (typeof module !== 'undefined') module.exports = MTA;
