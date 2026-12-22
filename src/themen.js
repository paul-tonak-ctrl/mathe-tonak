/* mathe-tonak · Themenverzeichnis (Startseite, Blattnummern, Build)
   Aufbau: Klasse → Bereiche (Überschriften auf der Startseite) → Themen (Kacheln, je eine Seite).
   Die Adresse enthält nur Klasse und slug (…/10/gleichungen/), nicht den Bereich: Themen dürfen also
   später in einen anderen Bereich wandern, ohne dass Links und QR-Codes kaputtgehen.
   k: Teil der Adresse. Klasse 11 und 12 sind zusammengelegt (…/11-12/ableitungen/), weil nicht festliegt, was wann dran ist.
   id: Themen-Kennung in der Blattnummer (vor dem Bindestrich), nie ändern oder neu vergeben. Wird erst
       vergeben, wenn die Arbeit am Thema beginnt (Platzhalter ohne id verbrauchen keine Kennung).
   fertig: false = Kachel „in Arbeit“, es wird noch keine Seite gebaut.
   version: Generator-Version (ab 2 mit Buchstabe in der Blattnummer, #1b-482193); nur bei fertigen Themen.
   vorlage: Das Thema nutzt die Seite (app.html) eines anderen Themas mit, z. B. Klasse 8 die der Funktionen; gen.js und Test hat es selbst.
   eingefroren: true, sobald Schüler das Thema nutzen – dann meldet der Test jede Änderung an alten Blättern (siehe CLAUDE.md). */
var MT_THEMEN = {
  klassen: [
    { k: 8, titel: 'Klasse 8', bereiche: [
      { titel: 'Themen der Klasse 8', text: 'Der Stoff dieses Schuljahres', themen: [
        { id: 7, slug: 'lineare-funktionen', titel: 'Lineare Funktionen', text: 'Steigung, Graph zeichnen, Funktionsgleichung aufstellen, Nullstelle, Schnittpunkt, Sachaufgaben', fertig: true, version: 1, eingefroren: false, vorlage: 'funktionen' },
        { id: 9, slug: 'lgs', titel: 'Lineare Gleichungssysteme', text: 'Grafisch und rechnerisch lösen, Sonderfälle, Sachaufgaben und drei Variablen', fertig: true, version: 2, eingefroren: false }
      ] }
    ] },
    { k: 9, titel: 'Klasse 9', bereiche: [
      { titel: 'Themen der Klasse 9', text: 'Der Stoff dieses Schuljahres', themen: [
        { id: 8, slug: 'quadratische-funktionen', titel: 'Quadratische Funktionen', text: 'Parabeln zeichnen, Scheitelpunkt, Nullstellen und Schnittpunkte bestimmen, Funktionsgleichungen aufstellen und anwenden', fertig: true, version: 2, eingefroren: false }
      ] }
    ] },
    { k: 10, titel: 'Klasse 10', bereiche: [
      { titel: 'Themen der Klasse 10', text: 'Der Stoff dieses Schuljahres', themen: [
        { id: 1, slug: 'gleichungen',     titel: 'Gleichungen lösen',           text: 'Nullprodukt, Umstellen, Ausklammern, pq-Formel, Substitution, Horner-Schema', fertig: true, version: 1, eingefroren: false },
        { id: 4, slug: 'trigonometrie',   titel: 'Trigonometrie',               text: 'Rechtwinklige und allgemeine Dreiecke, Sinus- und Kosinussatz', fertig: false },
        { id: 5, slug: 'trig-funktionen', titel: 'Trigonometrische Funktionen', text: 'Zeichnen, ablesen, Rekonstruktion, Anwendungen', fertig: true, version: 1, eingefroren: false },
        { id: 6, slug: 'exponential',     titel: 'Exponentialfunktionen',       text: 'Wachstum und Abnahme, Graphen, Logarithmen und Anwendungen', fertig: true, version: 2, eingefroren: false }
      ] },
      { titel: 'Grundlagen', text: 'Wiederholung aus den Klassen 7 bis 9 – das brauchst du in jedem Thema', themen: [
        { id: 2, slug: 'terme',      titel: 'Terme und Rechenregeln',              text: 'Brüche, Klammern, Ausklammern, binomische Formeln, Bruchterme, Potenzen und Wurzeln, Termwerte', fertig: true, version: 1, eingefroren: false },
        { id: 3, slug: 'funktionen', titel: 'Lineare und quadratische Funktionen', text: 'Steigung, Scheitelpunkt, Nullstellen, Funktionsgleichungen aufstellen', fertig: true, version: 1, eingefroren: false }
      ] },
      { titel: 'Fit für die Oberstufe', text: 'Gezielt vorbereiten auf Klasse 11', themen: [
        { slug: 'oberstufe', titel: 'Oberstufen-Check', text: 'Gemischte Blätter zu dem, was in der Oberstufe am häufigsten fehlt (nach einer Umfrage unter Oberstufen-Lehrkräften)', fertig: false }
      ] }
    ] },
    { k: '11-12', titel: 'Klasse 11 und 12', bereiche: [
      { titel: 'Analysis', text: 'Ableitungen, Integrale und Exponentialfunktionen', themen: [
        { id: 10, slug: 'ableitungen', titel: 'Ableitungen',     text: 'Ableitungsregeln: Potenzen, Summen, Klammern, Brüche und Wurzeln ableiten', fertig: true, version: 1, eingefroren: false },
        { slug: 'kurven',       titel: 'Funktionsuntersuchung', text: 'Ganzrationale Funktionen, Extrem- und Wendepunkte, Monotonie', fertig: false },
        { slug: 'integrale',    titel: 'Integralrechnung',      text: 'Stammfunktionen, Flächen, Hauptsatz', fertig: false },
        { slug: 'e-funktion',   titel: 'e-Funktion',            text: 'Ableiten, Untersuchen, Wachstumsmodelle', fertig: false }
      ] },
      { titel: 'Analytische Geometrie', text: 'Rechnen im Raum: Vektoren, Geraden und Ebenen', themen: [
        { slug: 'vektoren',     titel: 'Vektoren',              text: 'Punkte im Raum, Rechnen mit Vektoren, Länge', fertig: false },
        { slug: 'geraden',      titel: 'Geraden',               text: 'Geradengleichungen, Punktprobe, Lagebeziehungen', fertig: false },
        { slug: 'ebenen',       titel: 'Ebenen',                text: 'Parameter- und Koordinatenform, Lagebeziehungen', fertig: false },
        { slug: 'abstaende',    titel: 'Abstände und Winkel',   text: 'Punkt–Ebene, Gerade–Gerade, Schnittwinkel', fertig: false }
      ] },
      { titel: 'Stochastik', text: 'Wahrscheinlichkeiten, Verteilungen und Tests', themen: [
        { slug: 'wahrscheinlichkeit', titel: 'Wahrscheinlichkeiten', text: 'Baumdiagramme, Pfadregeln, Vierfeldertafel', fertig: false },
        { slug: 'bedingt',      titel: 'Bedingte Wahrscheinlichkeit', text: 'Abhängigkeit, Unabhängigkeit, umgekehrte Baumdiagramme', fertig: false },
        { slug: 'binomial',     titel: 'Binomialverteilung',    text: 'Bernoulli-Ketten, Erwartungswert, Sigma-Regeln', fertig: false },
        { slug: 'tests',        titel: 'Hypothesentests',       text: 'Ein- und zweiseitige Tests, Fehler 1. und 2. Art', fertig: false }
      ] }
    ] }
  ]
};
/* Alle Themen als flache Liste, jeweils mit klasse und bereich */
MT_THEMEN.alle = function () {
  var out = [];
  MT_THEMEN.klassen.forEach(function (k) { k.bereiche.forEach(function (b) { b.themen.forEach(function (t) { out.push(Object.assign({ klasse: k.k, bereich: b.titel }, t)); }); }); });
  return out;
};
if (typeof module !== 'undefined') module.exports = MT_THEMEN;
