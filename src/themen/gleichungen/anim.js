/* Animation Gleichungen lösen: wann es zwei, eine oder keine Lösung gibt. Aufbau siehe shared/experiment.js.
   Das Koordinatensystem steckt mit in dieser Datei, weil die Seite selbst keins braucht. Wie überall auf der Seite ist x₁ die Lösung mit plus. */
/*@include shared/koord.js*/
/*@include shared/experiment.js*/
if (typeof module !== 'undefined') { var MTE = require('../../shared/experiment.js'); }
var MTA = (function () {
'use strict';
const { C, near, z, pm, sieht } = MTE;
/* 0 = x² − 4x + q: q schiebt die Parabel nach oben, unter der Wurzel steht 4 − q. Mehr nicht (Paul, 20.12.2026: nur zeigen, wann es 2, 1 und 0 Lösungen gibt) */
const loesungen = q => q > 4 ? [] : near(q, 4) ? [2] : [2 + Math.sqrt(4 - q), 2 - Math.sqrt(4 - q)];
const N = ['keine Lösung', 'eine Lösung', 'zwei Lösungen'], gleichung = q => `x^2 - 4x${pm(q)}`;
const wurzel = q => `$2^2${pm(-q)} = ${z(4 - q)}$`;
const pq = {
  worum: 'Eine quadratische Gleichung hat zwei Lösungen, eine Lösung oder keine. An der Parabel siehst du, warum: Die Lösungen liegen dort, wo sie die $x$-Achse trifft.',
  regler: [{ id: 'q', n: '$q$', min: 0, max: 7, step: 1, v: 3 }],
  leg: [[C.blau, 'Parabel'], [C.rot, 'Lösungen']],
  formel: v => `$0 = ${gleichung(v.q)}$`,
  bild(v, o) {
    const xs = sieht(o, 'n') ? loesungen(v.q) : [];
    return { spec: { x: { min: -3, max: 7, box: 2 }, y: { min: -5, max: 6, box: 2 }, graphs: [{ f: x => x * x - 4 * x + v.q, col: C.blau, w: 7 }], lines: [] },
      marken: xs.map((x, i) => ({ x, y: 0, t: xs.length < 2 ? 'x' : i ? 'x₂' : 'x₁', pos: xs.length < 2 ? 'u' : i ? 'lo' : 'ro', col: C.rot })),
      vor: (X, Y) => xs.map(x => `<circle cx="${X(x)}" cy="${Y(0)}" r="14" fill="${C.rot}" stroke="#fff" stroke-width="3"/>`).join(''), griffe: [] };
  },
  text(v) { const n = loesungen(v.q).length;
    return `Die Parabel ${['trifft die $x$-Achse nicht', 'berührt die $x$-Achse an einer Stelle', 'schneidet die $x$-Achse an zwei Stellen'][n]}.\nEs gibt ${N[n]}.\nUnter der Wurzel steht ${['eine negative Zahl', 'genau $0$', 'eine positive Zahl'][n]}:\n${wurzel(v.q)}`; },
  folge: [
    { v: {}, z: '', neu: 'Zwei Lösungen', t: 'Zur Gleichung $0 = x^2 - 4x + 3$ gehört diese Parabel.\nWo trifft sie die $x$-Achse?' },
    { v: {}, z: 'n', t: 'An zwei Stellen. Es gibt also zwei Lösungen.' },
    { v: {}, z: 'n', t: 'In der pq-Formel steht dann unter der Wurzel eine positive Zahl.', r: [wurzel(3)] },
    { v: { q: 4 }, neu: 'Eine Lösung', t: 'Jetzt schieben wir die Parabel nach oben.', d: 'Sie berührt die $x$-Achse nur noch an einer Stelle. Es gibt eine Lösung.' },
    { v: { q: 4 }, t: 'Unter der Wurzel steht jetzt genau $0$.', r: [wurzel(4)] },
    { v: { q: 6 }, neu: 'Keine Lösung', t: 'Wir schieben sie noch weiter nach oben.', d: 'Sie trifft die $x$-Achse nicht mehr. Es gibt keine Lösung.' },
    { v: { q: 6 }, t: 'Unter der Wurzel steht jetzt eine negative Zahl. Daraus kannst du keine Wurzel ziehen.', r: [wurzel(6)] }],
  raetsel(zu) {
    const n = Math.floor(zu() * 3), starts = [0, 1, 2, 3, 4, 5, 6, 7].filter(q => loesungen(q).length !== n), q = starts[Math.floor(zu() * starts.length)];
    return { t: `Verschiebe die Parabel so, dass es ${['keine', 'genau eine', 'zwei'][n]} ${n === 2 ? 'Lösungen' : 'Lösung'} gibt.`, v: { q }, lob: `Jetzt gibt es ${N[n]}.`, ok: v => loesungen(v.q).length === n,
      tipp: v => `Noch nicht. Hier gibt es ${N[loesungen(v.q).length]}. Schiebe die Parabel weiter nach ${loesungen(v.q).length > n ? 'oben' : 'unten'}.` };
  }
};
const liste = [pq];
return { mount: (el, i, KM) => MTE.mount(el, liste[i], KM), liste, loesungen };
})();
if (typeof module !== 'undefined') module.exports = MTA;
