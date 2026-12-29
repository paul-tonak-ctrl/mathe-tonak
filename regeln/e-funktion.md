# e-Funktion, Klasse 11/12 (#14)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter. Gebaut am 29.12.2026, noch nicht veröffentlicht.

- Kennungen und Stufen wie im Katalog (`material/recherchen/e-funktion/`), gebaut sind 28 Typen: der ganze Kern. Sechs Bereiche: e und ln, Gleichungen lösen, Ableiten, Funktionen untersuchen, Wachstum und Zerfall, Begrenztes Wachstum. Zwei Typen gibt es nur im Leistungskurs, sie kommen nie in „Gemischt“ vor.
- **Neue Typen immer hinten an `types` anhängen**, ihre Stelle steckt in der Blattnummer.
- **Typnamen ohne Formeln** (`$…$`): Sie stehen auch in „Meine Übersicht“, dort wird nichts gesetzt. Der Test prüft das.
- **Standard ist Grundkursniveau** (Paul, 29.12.2026): Bei Termen mit e und ln ist im Standard höchstens ein Schritt vor dem Aufheben nötig, etwa e^(2·ln(3)) oder ln(e³·e⁵). Minus vor dem ln, Brüche und Wurzeln, also e^(−ln(3)) oder ln(√(e⁷)), kommen erst in Experte. „Logarithmen zusammenfassen“ hat im Standard nur zwei Logarithmen mit Zahlen.
- **Fünf weitere Typen leichter** (Paul, 29.12.2026), im Standard gilt: Steigung der e-Funktion nur mit f(x) = a·e^x, Definitionsbereich nur mit einem Logarithmus, Gleichungen als 3e^(2x) + 7 = 13, quadratische Exponenten ohne Klammer, bei k im begrenzten Wachstum ist der Wert zu Beginn gegeben. Aus f′ = f die Funktion finden, zwei Logarithmen, Exponenten wie 4 − 3x, (x + 2)² im Exponenten und zwei Messwerte ohne Startwert kommen erst in Experte.
- Ergebnisse mit e und ln bleiben genau stehen, gerundet wird nur in Sachaufgaben. Bereiche 1 bis 3 ohne Taschenrechner.
- Bei Produkten mit e^x steht als Grund immer „Es gilt e^x > 0 für jedes x“. Extrem- und Wendepunkte mit der nächsten Ableitung wie bei #11.
- Sachaufgaben schreiben B(t), Zerfall und Abkühlung haben ein Minus im Exponenten. Begrenztes Wachstum: B(t) = G − (G − B(0))·e^(−kt). Die Werte für k passen zur Situation (`k` je Situation in `gen.js`).
- 20t·e^(−0,5t) kommt nicht vor, die Aufgabe steht so in einer veröffentlichten Sammlung.
- „Graphen skizzieren“ (D07) bleibt im Test auf dem Papier. Sein Graph steht auch auf dem Lösungsblatt (`zeichnung` in `seite.js`), höchstens 75 mm breit.
- Die Skizzen vor der Rechnung sind allgemein, ohne Zahlen der Aufgabe.
- `test/themen/e-funktion.js` liest nur den gedruckten Text und rechnet jede Zeile zahlenmäßig nach. `ALLE=^B N=250 node test/themen/e-funktion.js` zeigt je Typ den ersten Fehler.
