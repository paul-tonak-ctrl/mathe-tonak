/* mathe-tonak · Suche nach Aufgabentypen und Themen (MTSU), auch mit Alltagswörtern und Tippfehlern. Läuft auf dem Gerät, nichts wird verschickt.
   finde(text, V, themen) -> { typen: [Stelle in V.typen], themen: [Thema aus themen.js] }.
   gruppen(text, V, themen, klassen, klasse) -> dasselbe je Klasse, die eigene zuerst, dann die Klassen daneben: [{ k, weit, typen, themen }], weit = Abstand. Braucht MTX und das Verzeichnis V (src/mein-bereich/verzeichnis.js). Browser und Node. */
var MTSU = (function (X) {
'use strict';
/* So sagen es Schüler und Eltern. Links Wortanfänge, rechts Kennungen der Aufgabentypen */
const ALLTAG = [
  ['handy tarif taxi fitness streaming angebot', '7-LF74 7-LF64 9-E4'], ['kerze wassertank taschengeld', '7-LF66 7-LF64'], ['gerade', '7-LF39 7-LF41 7-LF47'], ['parabel', '8-B09 8-B07 8-C01'],
  ['zins sparen sparbuch geldanlage kapital', '6-B05 6-B11'], ['bakterie virus bevölkerung einwohner seerose', '6-B02 6-G04 6-B05'], ['medikament radioaktiv zerfall koffein', '6-G05 6-B03'], ['log', '6-F04 6-F03 6-F08'],
  ['brücke bogen tunnel', '8-H03 8-H05 8-H07'], ['ball wurf werfen fußball rakete springbrunnen', '8-H08 8-H09'], ['zaun gehege beet', '8-H12'],
  ['straße gefälle rampe', '3-L10 3-L11'], ['riesenrad ebbe flut gezeiten wasserstand', '5-S5'], ['turm baum leiter schatten', '4-B03 4-B04'],
  ['mitternachtsformel abc', '8-E07 1-P'], ['textaufgabe sachaufgabe anwendungsaufgabe', '7-LF64 9-E4 8-H03 6-B02'], ['hochzahl', '2-T9 2-T10'], ['klammer', '2-T3 2-T4 2-T6'], ['bruch brüche', '2-T1 2-T8'],
  ['unbekannte', '9-C3 9-C2 9-C1'], ['kurvendiskussion', '11-C02 11-D02 11-C01'], ['randwert randwerte randextrema', '11-C03'], ['vorzeichenwechsel', '11-C02 11-C01'], ['tierrätsel eintrittskarten', '9-E4 9-E1'], ['extremstelle extrempunkt hochpunkt tiefpunkt maximum minimum', '11-C02 8-C06 11-C03'], ['sinus kosinus tangens', '4-B01 4-B02 5-S1 5-S3']
].map(([w, k]) => ({ w: w.split(' '), k: k.split(' ') }));
const FUELL = new Set('aufgabe aufgaben zu zum zur über der die das den dem ein eine einer und oder mit von in am im für wie man ich wir üben übung übungen blatt blätter übungsblatt übungsblätter arbeitsblatt rechnen berechnen berechne lösen klasse mathe'.split(' '));
/* Zahl der Änderungen von a nach b, hört bei mehr als m auf */
function abstand(a, b, m) {
  if (Math.abs(a.length - b.length) > m) return m + 1;
  let v = Array.from({ length: b.length + 1 }, (_, i) => i), vv;
  for (let i = 1; i <= a.length; i++) {
    const n = [i]; for (let j = 1; j <= b.length; j++) { n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n[j] = Math.min(n[j], vv[j - 2] + 1); }
    vv = v; v = n;
  }
  return v[b.length];
}
const worte = s => s.toLowerCase().match(/[a-zäöüß\d]+/g) || [];
/* wie gut passt ein gesuchtes Wort zu einem Wort im Namen: 1 Anfang, .8 mitten drin, .6 mit Tippfehler */
const tipp = w => w.length < 5 ? 0 : w.length < 9 ? 1 : 2;
function passt(w, z) {
  if (w.length < 2) return +(w === z); if (z.startsWith(w)) return 1; if (w.length > 4 && z.length > 4 && w.startsWith(z)) return w.length - z.length < 3 ? 1 : .6; if (w.length > 3 && z.includes(w)) return .8;
  const m = tipp(w); return m && w[0] === z[0] && (abstand(w, z, m) <= m || z.length > w.length && abstand(w, z.slice(0, w.length), m) <= m) ? .6 : 0;
}
const beste = (w, Z) => Z.reduce((m, z) => Math.max(m, passt(w, z)), 0);
function finde(text, V, themen, max = 8, rang) {
  const Q = worte(String(text).slice(0, 80)).filter(w => !FUELL.has(w) && (w.length > 1 || w === 'e')); if (!Q.length) return { typen: [], themen: [], rang: [] };
  if (!V.suche) V.suche = V.typen.map((t, i) => ({ n: worte(t.name), t: worte(V.themen[t.t].titel), k: X.kennung(V, i) }));
  const alltag = new Map; Q.forEach(w => ALLTAG.forEach(a => { if (w.length > 2 && a.w.some(z => passt(w, z) > (w.length > 6 ? .5 : .8))) a.k.forEach((k, j) => alltag.set(k, Math.max(alltag.get(k) || 0, (1.1 - .05 * j) * (.6 + .4 / Q.length)))); }));
  const nah = new Map(X.treffer(text, V).filter(x => x.p > .15).slice(0, 12).map(x => [x.i, x.p]));
  const typen = V.suche.map((s, i) => {
    const w = Q.map(w => Math.max(beste(w, s.n), .85 * beste(w, s.t))), name = w.every(x => x) ? w.reduce((a, b) => a + b, 0) / w.length : 0;
    return { i, p: Math.max(name, alltag.get(s.k) || 0) + .5 * (nah.get(i) || 0) - (V.typen[i].z ? .1 : 0) - (V.typen[i].w && !rang ? .3 : 0) };      // w: gibt es schon in Klasse 8 oder 9
  }).filter(x => x.p >= .3).sort((a, b) => b.p - a.p);
  const T = (themen || []).map(t => ({ t, p: Q.map(w => Math.max(beste(w, worte(t.titel)), .7 * beste(w, worte(t.text)))) })).filter(x => x.p.every(p => p > .5)).map(x => ({ t: x.t, p: x.p.reduce((a, b) => a + b, 0) / Q.length + (x.t.fertig ? .5 : 0) })).sort((a, b) => b.p - a.p);
  if (rang) return { typen, themen: T };
  return { typen: typen.filter(x => x.p > typen[0].p * .5).slice(0, max).map(x => x.i), themen: T.slice(0, 4).map(x => x.t) };
}
/* Je Klasse höchstens acht Aufgabentypen in der eigenen, vier in den anderen.
   Was ein Thema nur wiederholt (w), erscheint erst ab der Klasse dieses Themas. */
function gruppen(text, V, themen, klassen, klasse) {
  const r = finde(text, V, themen, 0, true), best = r.typen.length ? r.typen[0].p : 0, eigen = klassen.findIndex(k => String(k) === String(klasse)), wo = k => klassen.findIndex(x => String(x) === String(k));
  return klassen.map((k, i) => {
    const weit = Math.abs(i - eigen);
    return { k, weit, i,
      typen: r.typen.filter(x => String(V.themen[V.typen[x.i].t].klasse) === String(k) && !(V.typen[x.i].w && eigen < i) && x.p > best * (weit ? .5 : .4)).slice(0, weit ? 4 : 8).map(x => x.i),
      themen: r.themen.filter(x => wo(x.t.klasse) === i).map(x => x.t) };
  }).map(g => { const F = g.themen.filter(t => t.fertig); return { ...g, themen: F.concat(g.themen.filter(t => !t.fertig).slice(0, 3)) }; })
    .filter(g => g.typen.length || g.themen.length).sort((a, b) => a.weit - b.weit || a.i - b.i);
}
return { finde, gruppen, abstand, ALLTAG };
})(typeof MTX !== 'undefined' ? MTX : require('./scannen.js'));
if (typeof module !== 'undefined') module.exports = MTSU;
