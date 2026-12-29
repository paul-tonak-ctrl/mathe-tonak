# Integralrechnung, Klasse 11/12 (#13)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter. Stand 29.12.2026, noch nicht veröffentlicht.

- Kennungen und Stufen wie im Katalog (`material/recherchen/integrale/`), gebaut sind 39 Typen: der ganze Kern und B01 als Zusatz. Der Katalog hat neun Bereiche, die Seite sechs, weil höchstens sieben Knöpfe erlaubt sind: Bestand und Rate (A, I), Stammfunktionen (C), Integral und Hauptsatz (B, D), Flächen berechnen (E, F), Mittelwerte (G), Rotationskörper (H).
- **Nur im Leistungskurs** (eine 1 am Ende des Eintrags in `gen.js`): C06, C07 und alle Rotationskörper. Sie kommen nie in „Gemischt“ vor. C06 und C07 stehen unter „Weitere Aufgaben“, Rotationskörper haben einen eigenen Knopf mit „(Leistungskurs)“.
- **B01 „Integral aus Flächen“ ist Zusatz** (Paul, 29.12.2026): Graphen aus mehreren Strecken kommen in der Schule selten vor. Der Typ steht unter „Weitere Aufgaben“, nicht in „Gemischt“ und nicht in der Übersicht.
- **Neue Typen immer hinten an `types` anhängen**, ihre Stelle steckt in der Blattnummer. Bereiche nach dem Einfrieren nicht mehr umstellen.
- Kein Taschenrechner, alle Ergebnisse gehen von Hand auf. Ergebnisse mit e, ln und π bleiben genau stehen.
- Auf dem Papier bleiben im Test: D01, D04, G03, I07 ganz, dazu A04 ab Standard und C03 und D03 in Experte. Stammfunktionen werden als Term eingetippt, jede richtige Schreibweise zählt.
- **Bilder** (`bilder.js`, `MTB`): `t.blatt` sind Bilder, die zur Aufgabe gehören (Blatt, Hilfe und Test), `t.graph` ist das Bild am Ende der Lösung. Die Skizze (`skizze`) gehört nie zu den Zahlen der Aufgabe. Flächen über der x-Achse sind grün, darunter orange. Bei „Fläche mit Tangente“ ist das Dreieck orange, das abgezogen wird, dieselbe Skizze steht unter „Verstehen“ (`bild` in `LEI`).
- **Ruhige Bilder** (Paul, 29.12.2026): Alle Bilder nutzen `klar` aus `shared/koord.js`. Das Karo ist fein und ohne Rahmen, Zahlen und Punktnamen weichen den Graphen aus. Bilder nebeneinander sind gleich hoch und so breit wie das Rechenfeld. Auf dem Blatt ist f blau.
- Aufgaben mit Bild haben oft denselben Text. Beim Vergleichen auf Doppelte zählt deshalb das Bild mit, bei D04 und D07 auch die Lösung.
- `test/themen/integrale.js` liest nur den gedruckten Text, rechnet jede Zeile zahlenmäßig nach und integriert unabhängig vom Generator.
- Keine Animation: Fläche, Streifen und Vorzeichen sind in den Bildern zu sehen.
