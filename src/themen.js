/* mathe-tonak · Themenverzeichnis (Startseite, Blattnummern, Build)
   Aufbau: Klasse → Bereiche (Überschriften auf der Startseite) → Themen (Kacheln, je eine Seite).
   Die Adresse enthält nur Klasse und slug (…/10/gleichungen/), nicht den Bereich: Themen dürfen also
   später in einen anderen Bereich wandern, ohne dass Links und QR-Codes kaputtgehen.
   k: Teil der Adresse. Klasse 11 und 12 sind zusammengelegt (…/11-12/ableitungen/), weil nicht festliegt, was wann dran ist.
   id: Themen-Kennung in der Blattnummer (vor dem Bindestrich), nie ändern oder neu vergeben. Wird erst
       vergeben, wenn die Arbeit am Thema beginnt (Platzhalter ohne id verbrauchen keine Kennung).
   fertig: false = Kachel „in Arbeit“, es wird noch keine Seite gebaut.
   version: Generator-Version (ab 2 mit Buchstabe in der Blattnummer, #1b-482193); nur bei fertigen Themen.
   schon: freiwillig bei fertig: false, [[Blattnummer, Text], …]: Blätter der Stufe Basis aus einem anderen Thema, die schon passen (Link auf der Kachel).
   vorlage: Das Thema nutzt die Seite (app.html) eines anderen Themas mit, z. B. Klasse 9 die der Gleichungen aus Klasse 10; gen.js und Test hat es selbst.
   eingefroren: true, sobald Schüler das Thema nutzen – dann meldet der Test jede Änderung an alten Blättern (siehe CLAUDE.md). */
var MT_THEMEN = {
  klassen: [
    { k: 5, titel: 'Klasse 5', bereiche: [
      { titel: 'Themen der Klasse 5', text: 'Hier gibt es noch keine Übungsblätter, die Themen sind in Arbeit', themen: [
        { slug: 'daten', titel: 'Daten und Diagramme', text: 'Tabellen, Säulen- und Balkendiagramme, Minimum, Maximum, Spannweite', fertig: false },
        { slug: 'natuerliche-zahlen', titel: 'Natürliche Zahlen', text: 'Große Zahlen, Stellenwerttafel, Zahlenstrahl, Vergleichen, Runden', fertig: false },
        { slug: 'grundrechenarten', titel: 'Rechnen mit natürlichen Zahlen', text: 'Schriftliches Rechnen, Überschlag, Rechengesetze, Klammern', fertig: false },
        { slug: 'teilbarkeit', titel: 'Teilbarkeit und Primzahlen', text: 'Teiler, Vielfache, Teilbarkeitsregeln, Primzahlen, Quadratzahlen', fertig: false },
        { slug: 'geometrie', titel: 'Geometrische Grundlagen', text: 'Punkte, Geraden, Strecken, Parallelen, Senkrechten, Koordinatensystem', fertig: false },
        { slug: 'symmetrie', titel: 'Symmetrie und Abbildungen', text: 'Achsensymmetrie, Spiegelung, Verschiebung, Drehung', fertig: false },
        { slug: 'flaechen', titel: 'Flächeninhalt und Umfang', text: 'Längen- und Flächeneinheiten, Rechteck, Quadrat, zusammengesetzte Figuren', fertig: false },
        { slug: 'brueche', titel: 'Brüche kennenlernen', text: 'Zähler, Nenner, Bruchteile, gemischte Zahlen, Zahlenstrahl, Vergleichen', fertig: false },
        { slug: 'winkel', titel: 'Kreise, Winkel und Dreiecke', text: 'Radius, Durchmesser, Winkel messen, Winkelarten, Dreiecksarten', fertig: false }
      ] }
    ] },
    { k: 6, titel: 'Klasse 6', bereiche: [
      { titel: 'Themen der Klasse 6', text: 'Hier gibt es noch keine Übungsblätter, die Themen sind in Arbeit', themen: [
        { slug: 'erweitern-kuerzen', titel: 'Brüche erweitern und kürzen', text: 'Erweitern, Kürzen, gleichnamige Brüche, Hauptnenner, Vergleichen', fertig: false },
        { slug: 'bruchrechnung', titel: 'Rechnen mit Brüchen', text: 'Addition, Subtraktion, Multiplikation, Division, Kehrwert', fertig: false },
        { slug: 'quader', titel: 'Würfel und Quader', text: 'Netze, Schrägbilder, Oberflächeninhalt, Volumen, Volumeneinheiten', fertig: false },
        { slug: 'dezimalzahlen', titel: 'Dezimalzahlen', text: 'Stellenwerttafel, Zahlenstrahl, Brüche umwandeln, Vergleichen, Runden', fertig: false },
        { slug: 'dezimalrechnung', titel: 'Rechnen mit Dezimalzahlen', text: 'Addition, Subtraktion, Multiplikation, Division, Überschlag', fertig: false },
        { slug: 'groessen', titel: 'Größen und Einheiten', text: 'Länge, Masse, Zeit, Hohlmaße, Einheiten umrechnen', fertig: false },
        { slug: 'proportional', titel: 'Proportionale Zuordnungen', text: 'Wertetabellen, Schaubilder, Proportionalität, Dreisatz', fertig: false },
        { slug: 'einfache-gleichungen', titel: 'Terme und einfache Gleichungen', text: 'Platzhalter, Variablen, Zahlenterme, Zahlenfolgen, Waagemodell', fertig: false },
        { slug: 'zufall', titel: 'Zufall und Häufigkeiten', text: 'Zufallsexperimente, absolute und relative Häufigkeit, Gewinnchancen', fertig: false }
      ] }
    ] },
    { k: 7, titel: 'Klasse 7', bereiche: [
      { titel: 'Themen der Klasse 7', text: 'Die meisten Themen sind noch in Arbeit. Zu Termen gibt es schon Übungsblätter', themen: [
        { slug: 'rationale-zahlen', titel: 'Rationale Zahlen', text: 'Negative Zahlen, Betrag, Gegenzahl, Zahlengerade, Grundrechenarten', fertig: false },
        { slug: 'antiproportional', titel: 'Antiproportionale Zuordnungen', text: 'Produktgleichheit, Dreisatz, Vergleich mit proportionalen Zuordnungen', fertig: false },
        { slug: 'prozentrechnung', titel: 'Prozent- und Zinsrechnung', text: 'Grundwert, Prozentwert, Prozentsatz, prozentuale Veränderung, Zinsen, Zinseszins', fertig: false },
        { slug: 'lineare-gleichungen', titel: 'Terme und lineare Gleichungen', text: 'Termwerte, Zusammenfassen, Klammern, Äquivalenzumformungen, Probe', fertig: false, schon: [['2-558607', 'Terme zusammenfassen'], ['2-588007', 'Klammern auflösen']] },
        { slug: 'kreis', titel: 'Kreisberechnungen', text: 'Kreiszahl π, Radius, Durchmesser, Umfang, Flächeninhalt', fertig: false },
        { slug: 'prismen', titel: 'Prismen und Zylinder', text: 'Netze, Schrägbilder, Mantelfläche, Oberflächeninhalt, Volumen', fertig: false },
        { slug: 'statistik', titel: 'Statistik und Boxplots', text: 'Mittelwert, Median, Modalwert, Quartile, Boxplots, Stichproben', fertig: false }
      ] },
      { titel: 'Zusatz', text: 'Wird nicht an jeder Schule unterrichtet', themen: [
        { slug: 'dreiecke', titel: 'Dreiecke und Kongruenz', text: 'Konstruktionen, Kongruenzsätze, Höhen, Mittelsenkrechten, Winkelhalbierende', fertig: false },
        { slug: 'vielecke', titel: 'Flächen von Vielecken', text: 'Dreieck, Parallelogramm, Trapez, Raute, Umfang, Flächeninhalt, Innenwinkelsumme', fertig: false },
        { slug: 'thales', titel: 'Satz des Thales', text: 'Rechter Winkel im Halbkreis, Tangenten, Kreis und Geraden', fertig: false }
      ] }
    ] },
    { k: 8, titel: 'Klasse 8', bereiche: [
      { titel: 'Themen der Klasse 8', text: 'Der Stoff dieses Schuljahres', themen: [
        { id: 7, slug: 'lineare-funktionen', titel: 'Lineare Funktionen', text: 'Steigung, Graph zeichnen, Funktionsgleichung aufstellen, Nullstelle, Schnittpunkt, Sachaufgaben', fertig: true, version: 1, eingefroren: false },
        { id: 9, slug: 'lgs', titel: 'Lineare Gleichungssysteme', text: 'Grafisch und rechnerisch lösen, Sonderfälle, Sachaufgaben und drei Variablen', fertig: true, version: 2, eingefroren: false },
        { slug: 'wahrscheinlichkeit', titel: 'Wahrscheinlichkeitsrechnung', text: 'Ergebnismenge, Ereignisse, Laplace-Experimente, Gegenereignis', fertig: false },
        { slug: 'baumdiagramme', titel: 'Baumdiagramme und Pfadregeln', text: 'Mehrstufige Zufallsexperimente, Ziehen mit und ohne Zurücklegen', fertig: false },
        { slug: 'binomische-formeln', titel: 'Binomische Formeln', text: 'Klammer mal Klammer, erste, zweite und dritte binomische Formel', fertig: false, schon: [['2-617407', 'Klammer mal Klammer'], ['2-177632', 'Binomische Formeln']] },
        { slug: 'aehnlichkeit', titel: 'Maßstab und Ähnlichkeit', text: 'Vergrößern, Verkleinern, Ähnlichkeitssätze, Strahlensätze', fertig: false },
        { slug: 'pythagoras', titel: 'Satz des Pythagoras', text: 'Katheten, Hypotenuse, Seiten berechnen, Umkehrung, Diagonalen', fertig: false },
        { slug: 'pyramiden', titel: 'Pyramiden und Kegel', text: 'Netze, Schrägbilder, Mantellinie, Oberflächeninhalt, Volumen', fertig: false }
      ] },
      { titel: 'Zusatz', text: 'Wird nicht an jeder Schule unterrichtet', themen: [
        { slug: 'bruchgleichungen', titel: 'Ungleichungen und Bruchgleichungen', text: 'Lösungsmenge, Definitionsmenge, Formeln umstellen', fertig: false },
        { slug: 'zusammengesetzte-groessen', titel: 'Zusammengesetzte Größen', text: 'Geschwindigkeit, Dichte, Einheiten umrechnen', fertig: false }
      ] }
    ] },
    { k: 9, titel: 'Klasse 9', bereiche: [
      { titel: 'Themen der Klasse 9', text: 'Der Stoff dieses Schuljahres', themen: [
        { id: 8, slug: 'quadratische-funktionen', titel: 'Quadratische Funktionen', text: 'Parabeln zeichnen, Scheitelpunkt, Nullstellen und Schnittpunkte bestimmen, Funktionsgleichungen aufstellen und anwenden', fertig: true, version: 2, eingefroren: false },
        { id: 12, slug: 'gleichungen-loesen', vorlage: 'gleichungen', titel: 'Gleichungen lösen', text: 'Lineare und quadratische Gleichungen: Umstellen, Ausklammern, pq-Formel', fertig: true, version: 1, eingefroren: false },
        { slug: 'potenzen', titel: 'Potenzen und Zehnerpotenzen', text: 'Potenzgesetze, negative Exponenten, wissenschaftliche Schreibweise', fertig: false, schon: [['2-764407', 'Potenzgesetze'], ['2-793807', 'Negative Exponenten']] },
        { slug: 'wurzeln', titel: 'Wurzeln und reelle Zahlen', text: 'Quadratwurzeln, höhere Wurzeln, irrationale Zahlen, Wurzelgesetze', fertig: false, schon: [['2-823207', 'Wurzelgesetze']] },
        { slug: 'dreiecksberechnungen', titel: 'Dreiecksberechnungen', text: 'Höhensatz, Kathetensatz, Flächeninhalt von Dreiecken', fertig: false },
        { slug: 'kreisteile', titel: 'Kreisbogen und Kreisausschnitt', text: 'Mittelpunktswinkel, Bogenlänge, Flächeninhalt, Kreisring', fertig: false },
        { slug: 'kugel', titel: 'Kugel und zusammengesetzte Körper', text: 'Oberflächeninhalt, Volumen, Hohlkugel, Körper zerlegen und ergänzen', fertig: false },
        { slug: 'potenzfunktionen', titel: 'Potenzfunktionen', text: 'Gerade, ungerade und negative Exponenten, Symmetrie, Asymptoten', fertig: false }
      ] },
      { titel: 'Zusatz', text: 'Wird nicht an jeder Schule unterrichtet', themen: [
        { slug: 'wurzelgleichungen', titel: 'Wurzelgleichungen', text: 'Definitionsmenge, Quadrieren, Scheinlösungen, Probe', fertig: false },
        { slug: 'umkehrfunktionen', titel: 'Wurzel- und Umkehrfunktionen', text: 'Gebrochene Exponenten, Spiegelung, Definitionsbereich', fertig: false },
        { slug: 'histogramme', titel: 'Histogramme und Datenklassen', text: 'Klassen einteilen, Klassenbreite, Häufigkeitsverteilung', fertig: false }
      ] }
    ] },
    { k: 10, titel: 'Klasse 10', bereiche: [
      { titel: 'Themen der Klasse 10', text: 'Der Stoff dieses Schuljahres', themen: [
        { id: 1, slug: 'gleichungen',     titel: 'Gleichungen lösen',           text: 'Nullprodukt, Umstellen, Ausklammern, pq-Formel, Substitution, Horner-Schema', fertig: true, version: 1, eingefroren: false },
        { id: 4, slug: 'trigonometrie',   titel: 'Trigonometrie',               text: 'Sinus, Kosinus und Tangens, Sinussatz und Kosinussatz, Seiten und Winkel in Dreiecken', fertig: true, version: 1, eingefroren: false },
        { id: 5, slug: 'trig-funktionen', titel: 'Trigonometrische Funktionen', text: 'Zeichnen, ablesen, Rekonstruktion, Anwendungen', fertig: true, version: 1, eingefroren: false },
        { id: 6, slug: 'exponential',     titel: 'Exponentialfunktionen',       text: 'Wachstum und Abnahme, Graphen, Logarithmen und Anwendungen', fertig: true, version: 2, eingefroren: false },
        { slug: 'vierfeldertafel', titel: 'Bedingte Wahrscheinlichkeit', text: 'Vierfeldertafel, Schnitt- und Vereinigungsmenge, bedingte Wahrscheinlichkeit', fertig: false },
        { slug: 'kombinatorik', titel: 'Kombinatorik', text: 'Produktregel, Permutationen, Variationen, Kombinationen, Binomialkoeffizient', fertig: false },
        { slug: 'ganzrational', titel: 'Ganzrationale Funktionen', text: 'Grad, Symmetrie, Nullstellen, Hoch- und Tiefpunkte, Verhalten im Unendlichen', fertig: false }
      ] },
      { titel: 'Grundlagen', text: 'Wiederholung aus den Klassen 7 bis 9 – das brauchst du in jedem Thema', themen: [
        { id: 2, slug: 'terme',      titel: 'Terme und Rechenregeln',              text: 'Brüche, Klammern, Ausklammern, binomische Formeln, Bruchterme, Potenzen und Wurzeln, Termwerte', fertig: true, version: 1, eingefroren: false },
        { id: 3, slug: 'funktionen', titel: 'Lineare und quadratische Funktionen', text: 'Steigung, Scheitelpunkt, Nullstellen, Funktionsgleichungen aufstellen', fertig: true, version: 1, eingefroren: false }
      ] },
      { titel: 'Fit für die Oberstufe', text: 'Gezielt vorbereiten auf Klasse 11', themen: [
        { slug: 'oberstufe', titel: 'Oberstufen-Check', text: 'Gemischte Blätter zu dem, was in der Oberstufe am häufigsten fehlt (nach einer Umfrage unter Oberstufen-Lehrkräften)', fertig: false }
      ] },
      { titel: 'Zusatz', text: 'Wird nicht an jeder Schule unterrichtet', themen: [
        { slug: 'streumasse', titel: 'Statistik und Streumaße', text: 'Mittlere Abweichung, Varianz, Standardabweichung, irreführende Diagramme', fertig: false },
        { slug: 'schiefe-koerper', titel: 'Schiefe Körper und Cavalieri', text: 'Schiefe Prismen, Zylinder und Pyramiden, Volumen', fertig: false },
        { slug: 'koerperstuempfe', titel: 'Körperstümpfe und Rotationskörper', text: 'Pyramidenstumpf, Kegelstumpf, Mantelfläche, Volumen', fertig: false }
      ] }
    ] },
    { k: '11-12', titel: 'Klasse 11 und 12', bereiche: [
      { titel: 'Analysis', text: 'Ableitungen, Integrale und Exponentialfunktionen', themen: [
        { id: 10, slug: 'ableitungen', titel: 'Ableitungen',     text: 'Mittlere Änderungsrate, Sekante und Tangente, h-Methode, Ableitungsregeln, Graphen von f und f′, Tangenten, Produkt- und Kettenregel', fertig: true, version: 1, eingefroren: false },
        { id: 11, slug: 'kurven', titel: 'Funktionsuntersuchung', text: 'Symmetrie, Nullstellen, Extrempunkte, Monotonie, Wendepunkte, Krümmung, Wendetangente, Extremwertaufgaben, Funktionen aus Bedingungen, Funktionenscharen', fertig: true, version: 1, eingefroren: false },
        { id: 13, slug: 'integrale', titel: 'Integralrechnung', text: 'Bestand aus einer Rate, Stammfunktionen, Hauptsatz, Flächen zur x-Achse und zwischen zwei Graphen, Mittelwert, Rotationskörper', fertig: true, version: 1, eingefroren: false },
        { id: 14, slug: 'e-funktion', titel: 'e-Funktion',     text: 'Rechnen mit e und ln, Exponentialgleichungen, Ableiten mit Produkt- und Kettenregel, Graphen untersuchen, Wachstum und Zerfall, begrenztes Wachstum', fertig: true, version: 1, eingefroren: false }
      ] },
      { titel: 'Analytische Geometrie', text: 'Rechnen im Raum: Vektoren, Geraden und Ebenen', themen: [
        { id: 19, slug: 'vektoren', titel: 'Vektoren', text: 'Punkte im Raum, Rechnen mit Vektoren, Länge, lineare Abhängigkeit, Skalarprodukt, Winkel, Kreuzprodukt, Dreiecke und Vierecke', fertig: true, version: 1, eingefroren: false },
        { slug: 'geraden',      titel: 'Geraden',               text: 'Geradengleichungen, Punktprobe, Lagebeziehungen', fertig: false },
        { slug: 'ebenen',       titel: 'Ebenen',                text: 'Parameter- und Koordinatenform, Lagebeziehungen', fertig: false },
        { slug: 'abstaende',    titel: 'Abstände und Winkel',   text: 'Punkt–Ebene, Gerade–Gerade, Schnittwinkel', fertig: false }
      ] },
      { titel: 'Stochastik', text: 'Wahrscheinlichkeiten, Verteilungen und Tests', themen: [
        { id: 15, slug: 'wahrscheinlichkeit', titel: 'Wahrscheinlichkeiten', text: 'Ereignisse, Baumdiagramme, Vierfeldertafel, Zufallsgrößen, Erwartungswert und faire Spiele', fertig: true, version: 1, eingefroren: false },
        { id: 16, slug: 'bedingt', titel: 'Bedingte Wahrscheinlichkeit', text: 'Vierfeldertafel, umgekehrte Baumdiagramme, Tests und Fehlalarme, Unabhängigkeit', fertig: true, version: 1, eingefroren: false },
        { id: 17, slug: 'binomial', titel: 'Binomialverteilung', text: 'Bernoulli-Formel, Erwartungswert und Sigma-Regeln, n und p berechnen', fertig: true, version: 1, eingefroren: false },
        { id: 18, slug: 'tests', titel: 'Hypothesentests', text: 'Hypothesen, Ablehnungsbereich, ein- und zweiseitige Tests, Fehler 1. und 2. Art', fertig: true, version: 1, eingefroren: false }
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
