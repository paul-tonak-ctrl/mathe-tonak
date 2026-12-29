# Ableitungen, Klasse 11/12 (#10)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter.

## Didaktische Regeln (Ableitungen, Klasse 11/12)

- Kennungen und Stufen wie im Katalog (`material/recherchen/ableitungen/`), Stufen der 19 Kernthemen von Paul freigegeben am 22.12.2026. Fünf Bereiche: Änderungsrate und Ableitung, Ableitungsregeln, Graphen von f und f′, Tangenten, Produkt- und Kettenregel. Gebaut sind **Änderungsrate und Ableitung** (D03, D04, D12, D16, D41), die **Ableitungsregeln** (D35, D37, D38, D39, D56, D95), **Graphen von f und f′** (D24, D25, D26), **Tangenten** (D63, D65, D66) und **Produkt- und Kettenregel** (D48, D49, D51), also der ganze Kern. Paul prüft noch. Bereiche ohne Aufgabentypen zeigt die Seite nicht an.
- **Neue Typen immer hinten an `types` in `gen.js` anhängen**, ihre Stelle steckt in der Blattnummer. „Gemischt“ erscheint, sobald es zwei Bereiche gibt.
- Kein Taschenrechner, deshalb gibt es dafür keine Einstellung. Im Prüfbereich blendet `ohneTr` den Knopf aus.
- D95 „Allgemeine Wurzeln ableiten“ (Paul, 23.12.2026): Basis ⁿ√x, Standard ⁿ√(xᵐ), Experte zwei Summanden mit Wurzel im Nenner.
- Bei Wurzeln steht neben der Funktion und in der Aufgabe immer derselbe Bereich x > 0 (Paul, 23.12.2026). Ausnahme ist D56 Experte: Dort gilt f für x ≥ 0, weil es um die Stelle 0 geht. Bei Brüchen steht x ≠ 0 neben der Funktion.
- D74 „Tangente nachweisen“ ist Zusatz und wird vor dem Bauen mit Paul neu überlegt.
- **Bilder** (`bilder.js`, `MTB`): Bei D03 gehört das Bild zur Aufgabe und steht auf dem Blatt, bei D04, D12 und D56 Experte nur in der Hilfe. Sekante (D04) und Tangente (D12) erscheinen erst mit der Lösung. D24 und D25 haben das Bild ebenfalls auf dem Blatt: bei D24 oben f, darunter ein leeres Koordinatensystem für f′ mit gleicher x-Achse, alle gefragten Stellen liegen im Bild. Bei D26 steht der Graph von f′ in der Hilfe, die Bereiche werden erst mit der Lösung markiert. Bei D63 und D65 erscheinen die Tangenten erst mit der Lösung, D66 und die Produkt- und Kettenregel haben kein Bild.
- **Rechenkette (Paul, 23.12.2026):** Sobald Zahlen eingesetzt sind, wird die linke Seite nicht wiederholt. m = … oder f′(2) = … steht nur in der ersten Zeile, danach beginnt jede Zeile mit = (`kette` in `gen.js`), und die Seite setzt = unter =. Umformungen von f′(x) behalten ihre linke Seite.
- D63: Vorne steht y = f(2) = … und m = f′(2) = …, damit klar ist, was in t(x) = mx + n eingesetzt wird (Paul, 23.12.2026).
- D48: Bei einem Produkt darf Ausmultiplizieren die Produktregel nicht ersparen (Paul, 23.12.2026). Deshalb enthält es sin(x), cos(x) oder eine Klammer mit Exponent ab 4.
- D24: Kasten = Vorgehen, Tipp = Einstieg passend zur Stufe, Achtung = typischer Fehler, nie dreimal dasselbe (Paul, 23.12.2026). Tipps je Stufe stehen als Liste in `types`, gelesen mit `MT.tipp`.
- `test/themen/ableitungen.js` liest nur den gedruckten Text und die Zeichnung und leitet zahlenmäßig ab.
