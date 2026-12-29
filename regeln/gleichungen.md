# Gleichungen lösen (#1) und Klasse 9 (#12)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter.

## Didaktische Regeln (Gleichungen)

- Aufgaben werden **rückwärts konstruiert**: erst die Lösungen wählen, dann die Gleichung bauen.
- Reihenfolge wie Pauls **Ablaufplan** (Merkblatt): Schritt 1 alles auf eine Seite, Klammern auflösen, zusammenfassen (außer Produkt = 0) → Frage 1 Produkt = 0 → Nullprodukt · Frage 2 x nur in einem Summanden → Umstellen · Frage 3 jeder Summand hat ein x → Ausklammern · Frage 4 höchster Exponent 2 → pq-Formel · Frage 5 nur x⁴, x², Zahl → Substitution · sonst indirektes Verfahren.
- Nur **pq-Formel**, keine abc-Formel. Vorher durch die Zahl vor x² teilen. Substitution mit `u = x²`, vorher durch die Zahl vor x⁴ teilen.
- **Schwierigkeit:** Basis steht immer als `… = 0` da, überwiegend ganzzahlige Lösungen. Standard teils erst umformen, vereinzelt Brüche und Klammern. Experte: Fallen, Bruchkoeffizienten, Wurzellösungen, x⁶-Knobelaufgabe, beim indirekten Verfahren Nullstelle selbst raten.
- **Indirektes Verfahren (13.12.2026):** Grad 3, in Experte auch Grad 4 (zweimal raten). Einstellung „Indirektes Verfahren: Aus · Horner-Schema · Polynomdivision“ (in der Blattnummer); beim Öffnen der Seite immer **aus** (Paul, 14.12.2026), dann kommt es weder in „Gemischt“ noch in „Verfahren erkennen“ vor. Basis und Standard nennen die erste Lösung unter der Aufgabe („Eine Lösung ist x₁ = 2.“), Experte rät: Teiler der Zahl ohne x in der Reihenfolge 1, −1, 2, −2, … einsetzen, höchstens drei Fehlversuche. Standard auch mit fehlendem Exponenten (0 eintragen), Restgleichung ohne Lösung, doppelt oder mit Wurzel; Experte auch mit Zahl vor x³ (erst teilen). Die Zahlen des Quotienten sind nie 0. Eingeschaltet enthält Gemischt ab Standard und ab 6 Aufgaben genau eine solche Aufgabe. Die Polynomdivision steht in einem breiten Feld (170 mm), daneben die pq-Formel. Darstellung wie `latex/mathe-tonak_Extra-Blatt_Indirekte_Verfahren.tex`.
- **Nur Division (Paul, 15.12.2026):** Aufgabenart bei „Indirekt“: „Gleichung lösen“ oder „Nur Division“ bzw. „Nur Horner-Schema“ (`genDiv`, `solveDiv`). Aufgabe `(x³ …) : (x − 1) =`, ohne Raten, pq-Formel und „Verfahren“. Basis 3. Grad, geht auf; Standard zur Hälfte mit fehlendem Exponenten; Experte je ein Viertel fehlender Exponent, Zahl vor x³, 4. Grad und **mit Rest** (nur dort, auf dem Blatt steht „Es kann ein Rest bleiben.“). Der Rest steht im Ergebnis als Bruch. Die Lösung endet mit der Probe Ergebnis mal Klammer. „Lösung in Schritten“ zeigt die Division Runde für Runde (`c.steps`).
- **Ohne Taschenrechner:** Lösungen exakt (z. B. `√5`, Brüche). **Brüche (Paul, 14.12.2026):** Nenner bis 10 als Bruch (3/2, 2/5, 7/8), größere Nenner als Dezimalzahl, wenn sie abbricht (`valTex`). **Mit Taschenrechner:** glatte Lösungen erlaubt, sonst auf 2 Nachkommastellen runden (≈).
- **Notation:** `x₁ = …, x₂ = …`; Umformungen rechts mit Strich (`| −3`, `| :2`); Null steht links (`0 = …`); Dezimalkomma; negative Basen in Klammern, z. B. `(−3)²`; **kein Antwortsatz**.
- Aufgabenformulierungen gemischt: „Berechne die Nullstellen der Funktion.“ und „Löse die Gleichung.“ Beide Gruppen mit gerader Aufgabenzahl.
- **Grundlagen-Spirale:** jedes Blatt endet mit „Grundlagen-Training“ (20–30 %): Bruchterme, Klammern auflösen, binomische Formeln, Potenzgesetze, Terme zusammenfassen; je Aufgabe 4 Teilaufgaben a)–d).
- **Hilfe zu einer Aufgabe:** Aufgabe wählen → Typ anzeigen → „Erklären lassen“, „Zweites Beispiel“ (mit Lösungsweg), „Ganzes Arbeitsblatt“ (nur dieser Typ).

### Klasse 9 (#12, Paul, 28.12.2026)

- Eigenes Thema `gleichungen-loesen` nur mit **Umstellen, Ausklammern und pq-Formel**. Es ersetzt den Platzhalter „Quadratische Gleichungen“.
- Generatoren, Seite, Eintippen, Verstehen und Animation sind dieselben wie in Klasse 10 (`vorlage: 'gleichungen'` in `src/themen.js`, `MT.nur([…])` in `gen.js`). **Eine Änderung in `gleichungen/` ändert deshalb beide Themen.** Nur einige Aufgaben unterscheiden sich (`KURZ` in `gen.js`).
- **Exponenten (Paul, 28.12.2026):** In Basis und Standard höchstens x². x³ kommt nur in Experte beim Ausklammern vor, x⁴ dort selten. Dafür gibt es in Standard Lösungen mit Bruch (4x² − 25, 3x² + 7x) und Gleichungen wie 3x² = 12x, bei denen man nicht durch x teilen darf.
- Der Ablaufplan hat dort drei Fragen. Nummern von Fragen nie fest in Texte schreiben, sondern mit `MT.frage('U')`. In der Seite unterscheidet `KURZ` die beiden Fassungen.
- Die Blattnummer ist wie bei #1 aufgebaut, v zählt dort nur gemischt, U, A, P. Im Verzeichnis haben die drei Typen `w: 1`, die Erkennung schlägt sie nicht vor.
