# Trigonometrie, Klasse 10 (#4)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter.

## Didaktische Regeln (Trigonometrie, Klasse 10, #4)

- 19 Typen, alle Stufen von Paul freigegeben am 24.12.2026, davon 17 Kern. C04 und D03 sind seit dem 26.12.2026 Zusatz (Paul) und stehen nicht in „Meine Übersicht“: A01, A02, A03, A06 (Sinus, Kosinus, Tangens), B01, B02, B03, B04, B06 (Rechtwinklige Dreiecke), C01 bis C04 (Sinussatz), D01 bis D05 (Kosinussatz und Lösungsweg) und D07. Die Bereiche Flächeninhalt sowie Messen und Anwenden stehen schon in `blocks`, haben aber noch keine Typen und erscheinen deshalb nicht.
- **Neue Typen immer hinten an `types` anhängen, `blocks` nie ändern.** Beides steckt in der Blattnummer.
- Keine Einstellung zum Taschenrechner. `mitTr` entscheidet je Typ und Stufe, auf dem Blatt steht dann „Taschenrechner (auf DEG stellen)“.
- Ergebnisse genau oder auf zwei Nachkommastellen, mit Einheit. Gerechnet wird mit ungerundeten Werten. Es werden nur Zahlen gezogen, bei denen Weiterrechnen mit gerundeten Werten dasselbe Ergebnis gibt.
- Kosinussatz: In der Rechnung stehen die Längen ohne Einheit („Alle Längen stehen in cm.“), das Ergebnis mit Einheit.
- Basis B01 und B02: a) glatt mit 30°, b) mit einem anderen Winkel. B03 Basis a) mit 45°.
- Keine Geometriesoftware. Bei A03 Standard stehen zwei fertige Dreiecke auf dem Blatt.
- In Experte haben A03, B01 und B02 keine Skizze auf dem Blatt, nur in der Hilfe. Skizzen vor der Lösung taugen nie zum Nachmessen.
- C02, C03 und D05 sind immer eindeutig. Mehrere Lösungen gibt es nur bei C04 (kein, ein oder zwei Dreiecke). Dort lässt die Skizze die dritte Ecke offen und zeigt erst am Ende beide Lagen.
- D04 „Lösungsweg auswählen“: Der passende Satz steht erst in der Lösung, auch Kasten und Tipp nennen ihn nicht.
- **D07 „Seite oder Winkel berechnen“ (Paul, 24.12.2026):** Aufgabe, Überschrift, Kasten, Tipp und Skizze verraten nie, welcher Satz passt. Die Lösung beginnt mit der Entscheidung und ihrem Grund. a) und b) wechseln zwischen Sinussatz und Kosinussatz. Skizze auf dem Blatt nur in Basis.
- Eigener Knopf **„Sinussatz oder Kosinussatz?“** für D04 und D07 (`GRUPPE` in `gen.js`). Er ist kein Eintrag in `blocks`, sondern hat die feste Nummer 99, weitere Gruppen zählen von dort abwärts. D07 kommt auch in „Gemischt“ vor, aber nicht im Bereich „Kosinussatz und Lösungsweg“, weil dessen Überschrift den Satz verraten würde.
- `test/themen/trigonometrie.js` liest nur den gedruckten Text und die Skizze und rechnet unabhängig vom Generator nach.
