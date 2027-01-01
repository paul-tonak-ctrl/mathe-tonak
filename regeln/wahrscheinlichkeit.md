# Wahrscheinlichkeiten, Klasse 11/12 (#15)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter. Gebaut und fertig geprüft am 01.01.2027 (alle Typen und Stufen gelesen, Laptop, Handy, PDFs), noch nicht veröffentlicht, Paul sieht es noch an.

- Kennungen und Stufen wie im Katalog (`material/recherchen/wahrscheinlichkeit/`), gebaut ist der ganze Kern mit 29 Typen. Sechs Bereiche: Ergebnisse und Ereignisse, Häufigkeiten und Modelle, Baumdiagramme, Vierfeldertafel, Zufallsgrößen, Erwartungswert und faire Spiele. Die 18 Zusatztypen fehlen noch.
- **Neue Typen immer hinten an `types` anhängen**, ihre Stelle steckt in der Blattnummer.
- **Wörter:** „Ast“ und „Äste“ nur bei Baumdiagrammen (Paul, 01.01.2027). „Wahrscheinlichkeit“ statt „Chance“, „schließen einander aus“ statt „disjunkt“.
- **Schreibweise:** Ω = {1; 2; 3} mit Strichpunkt, Paare als (1|3), Gegenereignis mit Strich über dem Buchstaben, leere Menge als ∅.
- Ohne Taschenrechner, alle Ergebnisse sind genau. Brüche werden erst am Ende gekürzt, damit man am Baum die Anzahlen noch erkennt.
- Bedingte Wahrscheinlichkeit, Unabhängigkeit und Binomialverteilung gehören nicht hierher, sie werden eigene Themen.
- Bilder in `bilder.js` (`MTB`): Vierfeldertafel, Verteilung als Tabelle, Baum, Stabdiagramm. Gegebenes steht in `t.blatt`, das Ergebnis in `t.graph`, „!A“ heißt A mit Strich. Stäbe stehen nie bei 0 oder −1, dort lägen sie auf der Achse oder ihren Zahlen.
- Die Skizzen vor der Rechnung (zwei Kreise, Baum mit Fragezeichen) sind allgemein, ohne Zahlen der Aufgabe.
- Testen: Baum und Stabdiagramm zeichnen (C01, E04) bleibt auf dem Papier, „Mit und ohne Zurücklegen“ (C06) gibt es dort höchstens im Standard. Mengen und Wahrscheinlichkeiten haben eigene Felder (`menge`, `chance` in `shared/antworten.js`), Brüche, Dezimalzahlen und Prozent gelten gleich.
- Die Erkennung von Arbeitsblättern schlägt das Thema nur in Klasse 11 und 12 vor.
- `test/themen/wahrscheinlichkeit.js` liest nur den gedruckten Text und zählt alle Möglichkeiten selbst ab. `ALLE=^C N=250 node test/themen/wahrscheinlichkeit.js` zeigt je Typ den ersten Fehler.
