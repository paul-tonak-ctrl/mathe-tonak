# Lineare Funktionen, Klasse 8 (#7)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter.

## Didaktische Regeln (Lineare Funktionen, Klasse 8, #7)

- Seit dem 22.12.2026 eigener Generator und eigene Seite in `src/themen/lineare-funktionen/`, unabhängig von Klasse 10 (#3). 25 Kerntypen `LF06` bis `LF74`, die Zahl ist die Nummer im Katalog. Alle 75 Stufen von Paul freigegeben. Sechs Bereiche: Was ist linear?, Mit der Gleichung rechnen, Zeichnen und ablesen, Gleichung aufstellen, Zwei Geraden, Sachaufgaben.
- Nicht verwechseln: L1 bis L24 sind die Typen aus Klasse 10. Tabellen mit Lücken, „Fehler finden“ und die Sachaufgaben in vier Teilen gibt es nur noch dort, für Klasse 8 können sie später Zusatz werden.
- **Neue Typen immer hinten an `types` anhängen**, ihre Stelle steckt in der Blattnummer. Immer f(x), kein Wechsel zu y, kein Taschenrechner.
- Bilder stehen als `graph` in der Aufgabe (`vor`: `bild` = gegeben, `leer` = nur Achsen, `karo` = Achsen ohne Zahlen, die Einteilung ist Teil der Aufgabe), Wertetabellen als `tab`. `bilder.js` zeichnet beides. a) und b) haben denselben Ausschnitt (`gleichGross`). Jedes Zeichenfeld ist 80 mm breit wie das Rechenfeld, darunter steht „Rechnung“ (Paul, 23.12.2026: sonst ist unklar, wo gezeichnet und wo gerechnet wird).
- Beginnt ein Bild erst rechts von x = 0, steht links nur eine Skala ohne Pfeil (`rand` in `koord.js`). Sonst sähe der Bildrand wie die y-Achse aus, und man läse dort ein falsches n ab.
- LF18 Experte hat vier Hilfen vor der Lösung (`hilfen`), weil die Aufgabe schwer ist (Paul).
- `test/themen/lineare-funktionen.js` liest nur Text, Tabelle und Bild und rechnet jede Zeile nach.
