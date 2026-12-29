# Lineare und quadratische Funktionen, Klasse 10 (#3)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter.

## Didaktische Regeln (Lineare und quadratische Funktionen)

Vollständiger Steckbrief (Aufgabentypen L1–L12, Q1–Q10, Stufen, Layout): Claude-Dokument „mathe-to – Steckbrief Lineare und quadratische Funktionen“ (https://claude.ai/artifact/AudaC35XrYRrYyhgCpGrfL). Pauls Festlegungen vom 11.12.2026:

- Immer **f(x) = mx + n** (y-Achsenabschnitt **n**; seit 18.12.2026 nicht mehr „y = f(x) =“). Scheitelpunktform **f(x) = a(x − d)² + e**, S(d|e). Punkte P(2|5).
- Senkrechte Geraden als **Normale** (m₁·m₂ = −1, Gegenstück zur Tangente), beim ersten Auftreten kurz erklärt; ab Experte.
- Quadratische Ergänzung erst ab Standard. Nullstellen nur mit pq-Formel.
- Graph zeichnen **mit Wertetabelle** und Tipp zum Taschenrechner-Modus **„Table“** (englisches Wort wie auf dem Rechner).
- Schwerpunkt ist das **Rechnen**: Anwendungsaufgaben nur in Experte, höchstens 1–2 je Blatt, nicht auf jedem Blatt.
- Dazu Steigung in Prozent (Straßen) und Steigungswinkel tan α = m (Brücke zur Trigonometrie).
- **Layout (Paul, 12.12.2026):** Wertetabelle, Koordinatensystem und Rechenfeld immer genau **80 mm** breit; a) und b) gleich groß, x-Achsen auf einer Höhe (gemeinsamer y-Bereich je Zeile). Wertetabelle mit 11 mm hoher y-Zeile. Freier Platz geht **nach Bedarf** an die Aufgaben (`growers`/`grow` in `app.html`): „m und n angeben“ höchstens 25 mm, Koordinatensysteme bis ±4 (sonst ±5), bei viel Platz unter der Wertetabelle ein Feld „Nebenrechnung“. `balance` verteilt die Aufgaben so auf die Seiten, dass keine halb leer bleibt.
- **Quadratisch:** Nullstellen und Schnittpunkte nur mit glatten Wurzeln, wenn ohne Taschenrechner gerechnet wird. Gemischt: halb linear, halb quadratisch. Kurze Aufgaben (Q1, Q2) stehen vorne; folgt darauf gleich eine Ableseaufgabe Q4, kommt Q4 zuerst, sonst bliebe die erste Seite halb leer.
- **Reserve im Grundlagen-Training:** `sheet.mehr` enthält drei weitere Grundlagen-Aufgaben. `build()` druckt sie nur, wenn sonst eine Seite halb leer bliebe; sie gehören zum Blatt und werden mitgeprüft.
- **Keine Termauswahl auf Übungsblättern (Paul, 15.12.2026):** „Welcher Term passt?“ bzw. „Welcher Term gehört zum Graphen von f?“ mit Antworten A, B, C kommt auf kein erzeugtes Blatt (Klasse 8 und 10). Die Formate (L18 „passt“, L17 „termwahl“) bleiben mit `nurScan: true` in `VARS` für das spätere Einscannen, nur `oneTask` mit fester Variante liefert sie. L17 Basis a) heißt stattdessen „Stelle die Funktionsgleichung auf.“ „Ordne jeder Gleichung ihre Gerade zu“ bleibt.
- Einstellungen: Funktionsart (gemischt/linear/quadratisch), Schwerpunkt (alles/Zeichnen und Ablesen/Rechnen/Verstehen und Anwenden), Schwierigkeit, TR, Anzahl.
- **Schwerpunkt „Verstehen und Anwenden“ (15.12.2026, Paul prüft noch):** nur linear, mit eigener Auswahl „Aufgabenart“. L13 Funktionswert und Stelle (auch Tabelle mit Lücken, Δy = m·Δx) · L14 Steigung (zwei Punkte, Graph, n und Punkt) · L15 Zeichnen ohne Wertetabelle · L16 Eigenschaften und Aussagen · L17 Sachaufgabe mit Teilaufgaben a)–d) (Term, Deutung von m und n, Wert, Zielgröße oder Runden, Vergleich bzw. Endzeit). Dazu „Graphen verstehen“: L18 Graphen und Gleichungen zuordnen · L19 Werte am Graphen ablesen · L20 Einfluss von m und n · L21 Lage zweier Geraden. Varianten je Typ stehen in `VARS`, die Situationen in `SACH` (`gen.js`).
  - Gemischt: 4 Aufgaben ohne Sachaufgabe, ab 6 genau eine (zählt als vier). Die Sachtexte nennen immer zuerst den Anfangswert n, dann die Änderung m.
  - Ohne Taschenrechner stehen nicht glatte Zwischenergebnisse beim Auf- und Abrunden mit ≈ und einer Nachkommastelle da; es werden nur Werte gezogen, die nicht nah an einer ganzen Zahl liegen.
  - **Tabellen, Angebote, Fehler (15.12.2026, Paul prüft noch):** L22 Tabellen untersuchen (Gleichung aus der Tabelle, falschen Wert finden, mit Δx und Δy weiterrechnen) · L23 Angebote vergleichen (a)–d) zu zwei Angeboten, 8 Situationen in `ANG`; f ist Angebot A, g Angebot B; halbe Euro nur mit Taschenrechner; dazu Vergleich ohne Situation „Für welche x ist f(x) < g(x)?“) · L24 Fehler finden (nummerierte Zeilen, genau eine falsch, danach folgerichtig weiter). Sie kommen nur über ihre eigene Aufgabenart, **nicht in „Gemischt“**, sonst würden sich bestehende Blätter ändern.
  - **Nummernbereich ab 969216:** Diese Nummern hatten vorher kein Blatt. Dort liegen 312 Einstellungen (13 Aufgabenarten: gemischt und L13–L24, damit sind alle belegt) mit je 98 Varianten (`NVAR`), alle älteren Nummern liefern dasselbe Blatt wie vorher. Deshalb kommen L13–L24 in „Alles“, „Zeichnen und Ablesen“ und „Rechnen“ nicht vor: Das würde bestehende Blätter ändern.
  - Test: `test/themen/funktionen-l13-l17.js`, `funktionen-l18-l21.js` und `funktionen-l22-l24.js` lesen die Zahlen aus dem gedruckten Text und der Zeichnung und rechnen unabhängig vom Generator nach.
