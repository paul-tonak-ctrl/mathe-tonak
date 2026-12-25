/* Alle Animationen für die Seite „Animationen“. Nur beim Bauen und im Test.
   Je Thema (Kennung) in der Reihenfolge der Knöpfe über dem Blatt: der Titel kommt von dort, hier stehen ein Satz, der Aufgabentyp für „Dazu üben“ und ein kleines Bild.
   Bild: Ausschnitt [x von, x bis, y von, y bis], Kurven [Funktion, Farbe b blau, o orange, g grau], Punkte [x, y].
   Neue Animation: Zeile hier ergänzen, der Test meldet fehlende. */
const THEMEN = require('../themen.js'), MTX = require('../shared/scannen.js'), fs = require('fs'), path = require('path');
const E = [-3, 3, -2.4, 2.4], P = [-3, 3, -1, 3.8], W = [-.4, 5, -.6, 4];
const LISTE = {
  7: [
    ['Drehe und verschiebe eine Gerade und sieh, welche Zahl was bewirkt.', '7-LF39', E, [[x => x / 2, 'g'], [x => x + 1, 'b']], [[0, 1]]],
    ['So kommst du ohne Wertetabelle von der Gleichung zur Geraden.', '7-LF39', E, [[x => x - 1, 'b']], [[0, -1], [1, 0]]],
    ['Zwei Punkte sind gegeben. Wie steil ist die Gerade dazwischen?', '7-LF32', E, [[x => .75 * x, 'b']], [[-2, -1.5], [2, 1.5]]],
    ['Finde zu einem x den y-Wert und umgekehrt.', '7-LF29', E, [[x => -x + 1, 'b']], [[1, 0]]],
    ['Wo haben zwei Geraden für dasselbe x denselben Wert?', '7-LF59', E, [[x => x - .5, 'b'], [x => -x / 2 + 1, 'o']], [[1, .5]]],
    ['Eine Kerze brennt ab. Wann ist sie aus?', '7-LF66', W, [[x => x < 4.6 ? 3.45 - .75 * x : NaN, 'b']], [[4.6, 0]]]
  ],
  8: [
    ['Verschiebe, strecke und spiegele eine Parabel mit drei Reglern.', '8-B07', P, [[x => x * x, 'g'], [x => (x - 1) ** 2 + 1, 'b']], [[1, 1]]],
    ['Eine Gerade trifft eine Parabel zweimal, einmal oder gar nicht.', '8-G03', P, [[x => x * x - .6, 'b'], [x => x / 2 + 1, 'o']], [[-1.04, .48], [1.54, 1.77]]],
    ['Passt das Fahrzeug durch den Torbogen?', '8-H07', P, [[x => 3 - x * x / 2, 'b']], [[-1.2, 2.28], [1.2, 2.28]]],
    ['Lege ein Quadrat und sieh, was zur binomischen Formel noch fehlt.', '8-D03', P, [[x => (x + 1) ** 2 - .6, 'b']], [[-1, -.6]]],
    ['Zeichne eine Parabel vom Scheitelpunkt aus, ganz ohne Wertetabelle.', '8-B08', P, [[x => x * x - .5, 'b']], [[0, -.5], [1, .5], [-1, .5]]],
    ['Lies die Nullstellen direkt an den Klammern ab.', '8-E15', [-3, 3, -2.6, 2.2], [[x => (x + 1.5) * (x - 1.5), 'b']], [[-1.5, 0], [1.5, 0]]],
    ['Wo schneiden sich zwei Parabeln, und wie rechnest du es aus?', '8-G06', P, [[x => x * x, 'b'], [x => 3 - x * x / 2, 'o']], [[-1.41, 2], [1.41, 2]]],
    ['Mit 20 m Zaun soll ein möglichst großes Beet entstehen.', '8-H12', W, [[x => 3.4 - .6 * (x - 2.3) ** 2, 'b']], [[2.3, 3.4]]],
    ['Der Scheitelpunkt und die Öffnung verraten, wie viele Nullstellen es gibt.', '8-E01', [-3, 3, -2.6, 2.2], [[x => x * x - 1.6, 'b'], [x => x * x + .5, 'g']], [[-1.26, 0], [1.26, 0]]]
  ],
  1: [['An der Parabel siehst du, warum eine quadratische Gleichung zwei, eine oder keine Lösung hat.', '1-P', [-3, 3, -2.6, 2.2], [[x => x * x - 1.2, 'b'], [x => x * x + .7, 'g']], [[-1.1, 0], [1.1, 0]]]],
  5: [
    ['Verstelle die Sinuskurve und stelle einen fremden Graphen nach.', '5-S1', [-.4, 6.6, -2.4, 2.4], [[x => Math.sin(x), 'g'], [x => 1.7 * Math.sin(x + .8) + .2, 'b']], []],
    ['Der Einheitskreis zeigt, warum sin(x) = c mehrere Lösungen hat.', '5-S3', [-.4, 6.6, -1.8, 1.8], [[x => Math.sin(x), 'b'], [() => .5, 'o']], [[.52, .5], [2.62, .5]]]
  ],
  6: [
    ['Jede Woche der gleiche Betrag oder jede Woche Prozente dazu: Was lohnt sich mehr?', '6-A05', W, [[x => 1 + x / 2, 'o'], [x => .6 * 1.5 ** x, 'b']], []],
    ['Ein Medikament wird abgebaut. Wann ist es unter der Grenze?', '6-G09', W, [[x => 3.6 * .65 ** x, 'b'], [() => 1, 'o']], [[2.97, 1]]],
    ['Was machen Startwert, Basis und Verschiebung mit der Kurve?', '6-D07', P, [[x => 2 ** x, 'g'], [x => 1.5 ** x + 1, 'b']], []],
    ['2 hoch welche Zahl ergibt 8? Genau das fragt der Logarithmus.', '6-F04', W, [[x => .45 * 2 ** x, 'b']], [[3, 3.6]]],
    ['Wie lange dauert es, bis sich etwas verdoppelt oder halbiert?', '6-G01', W, [[x => 3.6 * .5 ** (x / 1.6), 'b']], [[0, 3.6], [1.6, 1.8], [3.2, .9]]],
    ['Zwei Vorhersagen für ein Video. Welche liegt am Ende vorne?', '6-G11', W, [[x => .4 * 1.7 ** x, 'b'], [x => .5 + .6 * x, 'o']], []],
    ['Zwei Arten von Bakterien wachsen verschieden schnell. Wann sind es gleich viele?', '6-G10', W, [[x => .3 * 1.8 ** x, 'b'], [x => 1.3 * 1.2 ** x, 'o']], [[3.62, 2.51]]],
    ['Aus der Kurve wird Punkt für Punkt der Logarithmus.', '6-H02', [-3, 3.6, -2.6, 2.7], [[x => 2 ** x, 'b'], [x => x > .02 ? Math.log2(x) : NaN, 'o'], [x => x, 'g']], []],
    ['Lena legt 1000 € an. Was machen die Zinsen auf die Zinsen aus?', '6-B11', W, [[x => 1 + .3 * x, 'g'], [x => 1.3 ** x, 'b']], []]
  ]
};
const AUCH = { 7: { klasse: 10, titel: 'Lineare und quadratische Funktionen' } };        // dieselben Animationen gibt es dort über dem Blatt
const FARBE = { b: '#2d69af', o: '#d9730d', g: '#a9b1bd' };
function bild([a, b, c, d], K, P) {
  const X = x => +((x - a) / (b - a) * 104).toFixed(1), Y = y => +((d - y) / (d - c) * 84).toFixed(1);
  const weg = f => { let s = '', an = false; for (let i = 0; i <= 52; i++) { const x = a + (b - a) * i / 52, y = f(x); if (!Number.isFinite(y) || y > d + 1 || y < c - 1) { an = false; continue; } s += (an ? 'L' : 'M') + X(x) + ' ' + Y(y); an = true; } return s; };
  return `<svg viewBox="0 0 104 84" aria-hidden="true"><path d="M0 ${Y(0)}H104M${X(0)} 0V84" stroke="#c4cad3" stroke-width="1.2"/>` + K.map(([f, z]) => `<path d="${weg(f)}" fill="none" stroke="${FARBE[z]}" stroke-width="2.6" stroke-linejoin="round"/>`).join('') + P.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="${FARBE.o}" stroke="#fff" stroke-width="1.4"/>`).join('') + '</svg>';
}
/* Titel der Knöpfe über dem Blatt, bei Gleichungen steht der Knopf unter „Verstehen“ */
function titel(slug) {
  const s = fs.readFileSync(path.join(__dirname, '../themen', slug, 'app.html'), 'utf8'), z = /<div class="ani" id="ani">(.*?)<\/div>/s.exec(s);
  return z ? [...z[1].matchAll(/<button[^>]*>(.*?)<\/button>/g)].map(m => m[1]) : [...new Set([...s.matchAll(/MTH\.film\(\{title:'([^']+)'/g)].map(m => m[1]))];
}
/* alle Animationen: { t Thema, i Nummer, titel, satz, typ, bild }, nach Klasse */
function alle() {
  return THEMEN.alle().filter(t => t.fertig && LISTE[t.id]).flatMap(t => titel(t.slug).map((n, i) => { const x = LISTE[t.id][i]; return { t, i, titel: n, satz: x && x[0], typ: x && x[1], bild: x && bild(x[2], x[3], x[4]) }; }));
}
/* Erst die Klasse, dann die Themen zum Aufklappen, darin die Animationen (Paul, 25.12.2026). Welche Klasse zu sehen ist, regelt die Seite */
function html(V, base) {
  const A = alle(), nr = new Map(V.typen.map((_, i) => [MTX.kennung(V, i), i])), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const karte = x => {
    const t = x.t, y = V.typen[nr.get(x.typ)], d = y.n[1] !== null ? 1 : 2, url = `${base}${t.klasse}/${t.slug}/`;
    return `<li>${x.bild}<h3>${esc(x.titel)}</h3><p>${esc(x.satz)}</p><div class="w2"><a href="${url}?film=${x.i}" aria-label="${esc(x.titel)}: ansehen">Ansehen</a><a href="${url}" data-a="${url}?nr=${t.id}${t.version > 1 ? String.fromCharCode(96 + t.version) : ''}-" data-n="${y.n[d]} ${y.v}" aria-label="${esc(x.titel)}: dazu üben">Dazu üben</a></div></li>`;
  };
  return THEMEN.klassen.map(k => {
    const T = [...new Set(A.map(x => x.t))].filter(t => String(t.klasse) === String(k.k)), W = Object.entries(AUCH).filter(([, a]) => String(a.klasse) === String(k.k));
    const thema = t => { const L = A.filter(x => x.t === t); return `<details class="ag" name="a${k.k}" id="a${t.id}"><summary><b>${t.titel}</b><span>${L.length === 1 ? 'Eine Animation' : L.length + ' Animationen'}</span></summary><ul class="af">${L.map(karte).join('')}</ul></details>`; };
    const auch = ([id, a]) => { const t = THEMEN.alle().find(t => t.id === +id), n = A.filter(x => x.t === t).length; return `<a class="ag" href="#a${id}" data-k="${t.klasse}"><b>${a.titel}</b><span>${n} Animationen, dieselben wie in Klasse ${t.klasse}</span></a>`; };
    return `  <section class="ak" data-k="${k.k}" aria-label="${k.titel}">${T.map(thema).join('')}${W.map(auch).join('')}${T.length || W.length ? '' : `<p class="leer">Für ${k.titel} gibt es noch keine Animationen, sie sind in Arbeit.</p>`}</section>`;
  }).join('\n');
}
module.exports = { LISTE, alle, html, titel };
