/* mathe-tonak · Suche nach Aufgabentypen und Themen (MTSU), auch mit Alltagswörtern und Tippfehlern. Läuft auf dem Gerät, nichts wird verschickt.
   finde(text, V, themen) -> { typen: [Stelle in V.typen], themen: [Thema aus themen.js] }.
   gruppen(text, V, themen, klassen, klasse) -> dasselbe je Klasse, die eigene zuerst, dann die Klassen daneben: [{ k, weit, typen, themen }], weit = Abstand. Braucht MTX und das Verzeichnis V (src/mein-bereich/verzeichnis.js). Browser und Node. */
var MTSU = (function (X) {
'use strict';
/* Ohne Umlaute, damit auch „Brueche“ und „Massstab“ gefunden werden */
function worte(s) { return s.toLowerCase().replace(/[äöüß]/g, c => ({ ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }[c])).match(/[a-z\d]+/g) || []; }
/* So sagen es Schüler, Eltern und andere Schulbücher. Links Wörter, rechts das Wichtigste zuerst: Aufgabentypen (7-LF29) oder Themen (T7, ohne Übungsblätter Tkreis).
   Ein Wort gilt auch als Anfang oder Teil eines längeren: „tarif“ findet „Stromtarif“. Mit = dahinter zählt nur das ganze Wort, sonst fände „hoch“ auch „Hochpunkt“. Geprüft mit test/daten/suche.js. */
const ALLTAG = `
handy tarif taxi mietwagen leihwagen fitness streaming netflix spotify abo vertrag angebot anbieter führerschein fahrschule: 7-LF74 7-LF64 9-E4
grundgebühr fixkosten kosten festpreis miete: 7-LF64 7-LF74
kerze wassertank badewanne schwimmbad pool regentonne taschengeld tank benzin wasserhahn sparschwein: 7-LF66 7-LF64
gerade geraden linear: 7-LF39 7-LF41 7-LF47 T7
geradengleichung: 7-LF47 7-LF41 7-LF45 T7
steigungsdreieck: 7-LF31 7-LF39
zuordnung proportional: 7-LF06
achsenabschnitt schnittstelle: 7-LF15 7-LF27
parallel: 7-LF55 3-L9p
senkrecht orthogonal normale: 3-L9n 19-E05 19-E06
schnittpunkt: 7-LF59 8-G03 7-LF57 7-LF27
schneidet schneiden: 7-LF29 7-LF59 8-G03 8-E07
xachse: 7-LF29 8-E07 8-E02
yachse: 7-LF27 8-C08
tabelle: 7-LF37 8-A10
straße gefälle rampe steigungswinkel: 3-L10 3-L11
lgs gleichungssystem: T9 9-C1 9-C2 9-C3
gauß drei=: 9-C5a 9-C5b 9-C5c
unbekannte: 9-C3 9-C2 9-C1 9-C5a T9
zweigleichungen: 9-C1 9-C2 9-C3 T9
altersrätsel tierrätsel zahlenrätsel rätsel hühner kaninchen eintrittskarten mischung mischungsaufgabe: 9-E4 9-E1
parabel quadratisch: T8 8-B09 8-B07 8-C01
normalparabel: 8-A04 8-B06 T8
nullstelle nullstellen: 7-LF29 8-E07 8-E04 8-E05 6-F09
scheitel scheitelform scheitelpunktform: 8-B07 8-D03 8-E04 8-C01
normalform allgemein: 8-D02 8-D03
gestreckt gestaucht streckung stauchung strecken stauchen öffnung breiter schmaler: 8-B03 8-B05
ergänzung: 8-D03
diskriminante: 8-E10 8-E01
mitternachtsformel abc abcformel pqformel lösungsformel: 8-E07 1-P 12-P
linearfaktor linearfaktorzerlegung faktorisieren produktform: 8-E15 8-E05 2-T5
passante berührpunkt: 8-G04
brücke tunnel torbogen: 8-H03 8-H05 8-H07
ball basketball volleyball wurf werfen torschuss weitsprung kugelstoßen flugbahn rakete springbrunnen wasserstrahl feuerwerk: 8-H08 8-H09
zaun gehege beet extremwertaufgabe optimierung: 8-H12 11-F02 11-F01
zielfunktion nebenbedingung schachtel karton: 11-F01 11-F02
umsatz erlös gewinnfunktion gewinn: 11-F03
nullprodukt: 1-N 8-E06
biquadratisch substituieren ersetzen: 1-S
polynomdivision horner hornerschema linearfaktor: 1-I
umstellen auflösen: 1-U 12-U 7-LF21
gleichung= gleichungen= gleichungslehre: T1 T12
lineargleichung: Tlineare-gleichungen 12-U 1-U
quadratwurzel wurzel: 2-T11 2-T12 Twurzeln
wurzelziehen: 8-E03 2-T11
sinus kosinus sin cos: 4-B01 4-B02 5-S1 5-S3
tangens tan: 4-B03 4-B04 4-B01
sohcahtoa seitenverhältnis: 4-A02 4-A01 4-B01
hypotenuse ankathete gegenkathete kathete: 4-A01 4-A02 4-B01 4-B02
rechtwinklig: 4-B01 4-B02 4-B03 4-A01
sinussatz: 4-C02 4-C03
kosinussatz: 4-D01 4-D02
dreieck: T4 4-D05
turm baum= leiter schatten leuchtturm höhenwinkel sehwinkel drachen: 4-B03 4-B04 4-B01
arcsin arccos arctan winkel: 4-B04 4-C03 4-D02
amplitude periode periodenlänge phasenverschiebung sinuskurve sinusfunktion kosinusfunktion welle bogenmaß einheitskreis: 5-S1 5-S2 T5
schwingung riesenrad ebbe flut gezeiten tide= wasserstand tageslänge sonnenaufgang sonnenuntergang temperaturverlauf: 5-S5 5-S1
wachstum exponentiell: T6 6-A05 6-B02
wachstumsfaktor wachstumsrate: 6-A02 6-A03
zins zinseszins sparen sparbuch geld geldanlage kapital sparkonto kredit: 6-B11 6-B05 Tprozentrechnung
bakterien virus corona infektion ansteckung bevölkerung einwohner population seerose algen schimmel: 6-B02 6-G04 6-B05
medikament radioaktiv zerfall koffein abbau wertverlust abschreibung c14: 6-B03 6-G05
halbwertszeit halbierung: 6-G05 6-G01
verdopplung verdoppeln: 6-G04 6-G01
exponentialgleichung: 6-F08 6-F07
log logarithmus logarithmieren: 6-F04 6-F03 6-F08
logarithmusgesetze logarithmengesetze: 6-F06
ln euler eulersche: T14 6-F03 6-F08
efunktion: T14 T6
grenzwert limes unendlich: 6-D03 11-A02 Tganzrational
bruch brüche bruchrechnen bruchrechnung nenner zähler: 2-T1 2-T8 Tbruchrechnung
pizza torte schokolade bruchteil anteil: Tbrueche 2-T1
kürzen erweitern: 2-T8 Terweitern-kuerzen
hauptnenner gleichnamig: Terweitern-kuerzen 2-T1
kehrwert: Tbruchrechnung 2-T1
klammer minusklammer klammerregeln distributivgesetz: 2-T3 2-T4 2-T6
ausmultiplizieren: 2-T4 2-T3 8-D02
ausklammern vorklammern: 2-T5 1-A 8-E05
binom binomisch: 2-T6 2-T7 Tbinomische-formeln
hochzahl hoch= exponent potenz potenzieren: 2-T9 2-T10 Tpotenzen
zehnerpotenz wissenschaftlich: Tpotenzen
vereinfachen zusammenrechnen termumformung: 2-T2 2-T3 T2
einsetzen: 9-C2 2-T13
gleichsetzen: 9-C1
äquivalenzumformung waagemodell waage=: Tlineare-gleichungen Teinfache-gleichungen
textaufgabe sachaufgabe anwendungsaufgabe: 7-LF64 9-E4 8-H03 6-B02 8-H08 8-H05
ableiten ableitung differenzieren differenzialrechnung: 10-D37 10-D35 T10
änderungsrate differenzenquotient durchschnittsgeschwindigkeit sekantensteigung: 10-D04 10-D03
differentialquotient differenzialquotient hmethode momentangeschwindigkeit momentan lokal=: 10-D16 10-D41 10-D12
verkettung verkettet innere= äußere=: 10-D51 10-D48
tangente tangentengleichung: 10-D63 10-D65
kurvendiskussion funktionsuntersuchung kurvenuntersuchung: T11 11-C02 11-D02 11-C01
randwert randwerte randextrema: 11-C03
vorzeichenwechsel: 11-C02 11-C01
extremstelle extremwert extrempunkt hochpunkt tiefpunkt maximum minimum extrema: 11-C02 8-C06 11-C03
steigend fallend monoton: 7-LF18 11-C01 8-C04
rechtskrümmung linkskrümmung konvex konkav krümmungsverhalten: 11-D01
terrassenpunkt: 11-D03
rekonstruktion steckbrief steckbriefaufgabe steckbriefaufgaben: 11-G03 11-G01 11-G04
parameter funktionenschar funktionsschar kurvenschar schar: 11-H02 11-H03 11-H01
ortskurve ortslinie: 11-H05
punktsymmetrisch achsensymmetrisch punktsymmetrie achsensymmetrie: 11-A03
grenzverhalten globalverhalten unendliche: 11-A02 14-D02
leitkoeffizient leitkoeffizienten: 11-A01
vielfachheit doppelte dreifache: 11-B02
ganzrational polynom polynomfunktion globalverhalten: Tganzrational
aufleiten stammfunktion aufleitung: 13-C02 13-C04 T13
integral integrieren integralrechnung hauptsatz: T13 13-D02 13-E02
flächenberechnung fläche= kurve=: 13-E02 13-F02 Tflaechen
rotationskörper rotationsvolumen rotiert: 13-H02 13-H03
mittelwert= durchschnittswert: 13-G01
integralfunktion: 13-D03
prozent rabatt mehrwertsteuer steuer skonto preisnachlass prozentwert grundwert prozentsatz: Tprozentrechnung 6-A02
dreisatz: Tproportional Tantiproportional
kreis pi umfang radius durchmesser kreisfläche: Tkreis Tkreisteile Tflaechen
bogenlänge kreisbogen tortenstück kreissektor kreisausschnitt: Tkreisteile
abcquadrat pythagoras: Tpythagoras
strahlensatz strahlensätze ähnlich maßstab landkarte: Taehnlichkeit
würfel quader oberfläche rauminhalt: Tquader
volumen: Tquader Tprismen Tpyramiden Tkugel
zylinder prisma dose=: Tprismen
kegel pyramide: Tpyramiden
fläche rechteck quadrat quadratmeter: Tflaechen Tvielecke
trapez parallelogramm raute vieleck: Tvielecke
konstruieren konstruktion geodreieck zirkel: Tdreiecke Twinkel
glücksrad münze münzwurf würfeln zufall chance: Tzufall Twahrscheinlichkeit Tbaumdiagramme T15
urne kugeln ziehen= pfadregel baum=: Tbaumdiagramme 15-C04
wahrscheinlichkeitsrechnung stochastik laplace: Twahrscheinlichkeit Tbaumdiagramme T15
lotto fakultät permutation möglichkeiten anordnungen: Tkombinatorik
vierfeldertafel: Tvierfeldertafel 15-D01 16-A03
bedingt bedingung=: T16 Tvierfeldertafel
bayes rückschluss: 16-C01 16-C02
sensitivität spezifität schnelltest fehlalarm: 16-D01 16-D02 16-D03
unabhängig abhängig unabhängigkeit: 16-E01 16-E02 16-E03
korrelation kausalität ursache: 16-E05
zufallsgröße zufallsvariable: 15-E01 15-E02 T17
erwartungswert: 15-F01 17-E01
glücksspiel fair einsatz=: 15-F04 15-F05
bernoulli bernoullikette binomialverteilung binomialkoeffizient treffer=: T17
sigma sigmaregel sigmaregeln: 17-E04 17-E05
histogramm: 17-D01 17-D02 15-E04
hypothese signifikanz signifikanzniveau: T18
alternativtest: 18-B04
ablehnungsbereich annahmebereich: 18-C01 18-C02 18-C03 18-C04
durchschnitt mittelwert median zentralwert boxplot quartil: Tstatistik
standardabweichung varianz streuung: 17-E02 Tstreumasse
diagramm säulendiagramm balkendiagramm strichliste: Tdaten
minuszahlen negativ schulden ganze= minus= vorzeichen=: Trationale-zahlen
kommazahl kommazahlen dezimalzahl: Tdezimalzahlen Tdezimalrechnung
schriftlich dividieren multiplizieren addieren subtrahieren teilen= malnehmen einmaleins kopfrechnen plus= geteilt= grundrechenarten punktrechnung: Tgrundrechenarten Tdezimalrechnung
primzahl teiler vielfache ggt kgv primfaktorzerlegung: Tteilbarkeit
runden aufrunden abrunden stellenwert zahlenstrahl: Tnatuerliche-zahlen Tdezimalzahlen
einheit= einheiten umrechnen kilometer liter gramm= kilogramm: Tgroessen Tzusammengesetzte-groessen
geschwindigkeit tempo dichte: Tzusammengesetzte-groessen
koordinatensystem: Tgeometrie
spiegeln spiegelung drehen drehung achsensymmetrie punktsymmetrie: Tsymmetrie 8-B13 6-D09
vektor vektorrechnung: T19
skalarprodukt: 19-E01 19-E02 19-E04
kreuzprodukt vektorprodukt: 19-G01 19-G02 19-G03
ortsvektor: 19-A04
verbindungsvektor gegenvektor: 19-A05
einheitsvektor normieren: 19-C07
linearkombination: 19-B04 19-D03 19-D04
kollinear lineare= linear=: 19-D01 19-D04
draufsicht seitenansicht schrägbild: 19-A02 19-A01
ebene normalenvektor koordinatenform: Tebenen
windschief geradengleichungen: Tgeraden
wurzelfunktion umkehrfunktion: Tumkehrfunktionen 6-H01
`.trim().split('\n').map(z => z.split(': ')).map(([w, k]) => ({ w: worte(w.replace(/\S+=/g, '')), ganz: worte((w.match(/\S+=/g) || []).join(' ')), k: k.split(' ') }));
/* Schreibweisen aus mehreren Wörtern oder Zeichen, die sonst auseinanderfielen */
const FEST = [[/cosinus/gi, 'kosinus'], [/\b([xy])[\s-]*achse\b/gi, ' $1achse '], [/\bpq[\s-]*formel/gi, ' pqformel '], [/\babc[\s-]*formel/gi, ' abcformel '], [/\bh[\s-]*methode/gi, ' hmethode '], [/\be[\s-]*funktion/gi, ' efunktion '], [/\b(2|zwei) gleichungen/gi, ' zweigleichungen '],
  [/m\s*[·*]?\s*x\s*\+\s*[nbtc]\b/gi, ' achsenabschnitt '], [/^\s*\d*\s*x\s*[+-]\s*\d*\s*y\s*=/gi, ' gleichungssystem '], [/^\s*-?\d*\s*x\s*([+-]\s*\d+)?\s*=[-+\dx\s]+$/gi, ' lineargleichung '], [/^\s*x\s*(²|\^2)\s*=\s*\d+\s*$/gi, ' wurzelziehen '], [/a\s*(²|\^2)\s*\+\s*b\s*(²|\^2)\s*=\s*c\s*(²|\^2)/gi, ' pythagoras '], [/\(\s*a\s*[+-]\s*b\s*\)\s*(²|\^2)/gi, ' binom '], [/\bf\s*['′’](\s*\(x\))?/gi, ' ableitung '], [/quadratische[nr]? gleichung(en)?/gi, ' pqformel '], [/punkt[\s-]*(vor|und)[\s-]*strich\S*/gi, ' punktrechnung '], [/wurzel ziehen/gi, ' wurzelziehen '], [/\bc[\s-]?14\b/gi, ' c14 ']];
const FUELL = new Set(worte('aufgabe aufgaben zu zum zur über der die das den dem ein eine einer einem einen und oder mit von in am im für wie man ich wir du es ist sind was wo wann üben übung übungen blatt blätter übungsblatt übungsblätter arbeitsblatt arbeitsblätter rechnen rechne rechnet aus ausrechnen berechnen berechne berechnet bestimmen lösen löse klasse mathe mathematik klassenarbeit arbeit klausur test thema themen hilfe brauche bei erklärung einfach schwer geht macht mache bitte nach auf durch ab soll kann muss mir mich hat haben gibt'));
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
/* wie gut passt ein gesuchtes Wort zu einem Wort im Namen: 1 Anfang, .8 mitten drin, .6 mit Tippfehler */
const tipp = w => w.length < 5 ? 0 : w.length < 9 ? 1 : 2;
function passt(w, z) {
  if (w.length < 2) return +(w === z); if (z.startsWith(w)) return 1; if (w.length > 4 && z.length > 4 && w.startsWith(z)) return w.length - z.length < 3 ? 1 : .6; if (w.length > 3 && z.includes(w)) return .8;
  const m = tipp(w); return m && w[0] === z[0] && (abstand(w, z, m) <= m || z.length > w.length && abstand(w, z.slice(0, w.length), m) <= m) ? .6 : 0;
}
const beste = (w, Z) => Z.reduce((m, z) => Math.max(m, passt(w, z)), 0);
/* Alltagswörter zu einem gesuchten Wort: Kennung -> Güte. Ganze Wörter zählen etwas mehr als Anfänge, kurze Wörter brauchen einen genauen Treffer */
function alltag(w) {
  const M = new Map; if (w.length < 2) return M;
  ALLTAG.forEach(a => { const g = a.ganz.includes(w) ? 1.1 : a.w.reduce((m, z) => Math.max(m, w === z ? 1.1 : z.length > 3 && w.includes(z) ? .9 : w.length > 2 && passt(w, z) > (w.length > 6 ? .5 : .8) ? passt(w, z) : 0), 0);
    if (g) a.k.forEach((k, j) => M.set(k, Math.max(M.get(k) || 0, g - .05 * j))); });
  return M;
}
function finde(text, V, themen, max = 8, rang) {
  text = String(text).slice(0, 80); const leer = { typen: [], themen: [], rang: [] };
  const formel = /[=^²³⁴√]|\d\s*[+\-−*/:·]\s*\(?\d/.test(text), Q = worte(FEST.reduce((s, [r, w]) => s.replace(r, w), text)).filter(w => !FUELL.has(w) && (w.length > 1 && !(formel && /\d/.test(w)) || w === 'e'));
  if (!Q.length && !formel) return leer;
  if (!V.suche) V.suche = V.typen.map((t, i) => ({ n: worte(t.name), t: worte(V.themen[t.t].titel), k: X.kennung(V, i), th: 'T' + V.themen[t.t].id }));
  const A = Q.map(alltag), mittel = w => { const da = w.filter(x => x), n = da.length / w.length; return n ? da.reduce((a, b) => a + b, 0) / da.length * (n === 1 ? 1 : .3 + .5 * n) : 0; };      // Passt ein Wort nicht, zählt der Treffer schwächer, geht aber nicht verloren
  const nah = new Map(X.treffer(formel && /=/.test(text) && !/[a-z]\s*\(|\by\b/i.test(text) ? 'Löse die Gleichung: ' + text : text, V).filter(x => x.p > .15).slice(0, 12).map(x => [x.i, x.p]));
  const typen = V.suche.map((s, i) => {
    const w = Q.map((w, j) => Math.max(beste(w, s.n), .85 * beste(w, s.t), A[j].get(s.k) || 0, .6 * (A[j].get(s.th) || 0)));
    return { i, p: mittel(w) + (formel ? 1 : .5) * (nah.get(i) || 0) - (V.typen[i].z ? .1 : 0) - (V.typen[i].w && !rang ? .3 : 0) };      // w: gibt es schon in Klasse 8 oder 9
  }).filter(x => x.p >= .3).sort((a, b) => b.p - a.p).filter((x, _, l) => !formel || x.p > .7 * l[0].p);      // Bei einer eingetippten Gleichung nur, was wirklich passt
  const alle = (themen || []).map(t => ({ t, p: Q.map((w, j) => Math.max(beste(w, worte(t.titel)), .7 * beste(w, worte(t.text)), A[j].get('T' + (t.id || t.slug)) || 0)) })).filter(x => x.p.some(p => p > .5)), voll = alle.filter(x => x.p.every(p => p > .5));
  const T = (voll.length ? voll : alle).map(x => ({ t: x.t, p: mittel(x.p) + (x.t.fertig ? .5 : 0) })).sort((a, b) => b.p - a.p);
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
