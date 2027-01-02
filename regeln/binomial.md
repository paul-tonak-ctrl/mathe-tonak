# Binomialverteilung, Klasse 11/12 (#17)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter. Gebaut und geprüft am 01.01.2027, noch nicht online, Paul sieht es noch an.

- Kennungen und Stufen wie im Katalog (`material/recherchen/binomial/`, Abweichungen in `korrekturen.md` dort), gebaut ist der ganze Kern mit 29 Typen. Die Zusatztypen fehlen noch.
- **Sieben Bereiche, mit „Gemischt“ acht Knöpfe.** Sie sind wirklich verschieden: Kette erkennen, eine Trefferzahl, mehrere Trefferzahlen, Bilder, Kennzahlen, n oder p gesucht, Anzahl der Versuche. Paul prüft noch.
- **Neue Typen immer hinten an `types` anhängen**, ihre Stelle steckt in der Blattnummer.
- **Schreibweisen:** „X ist binomialverteilt mit n = … und p = …“, nie B(n; p). Summierte Werte immer P(X ≤ k), nie F(k). μ = n · p, V(X), σ. In der pq-Formel heißt die Unbekannte x, damit sie nicht mit dem p der Formel verwechselt wird.
- **Treffer und Niete**, in Reihenfolgen T und N. „Wahrscheinlichkeit“ statt „Chance“.
- **Runden:** Wahrscheinlichkeiten auf vier Stellen mit ≈, dazu Prozent im Satz. σ auf zwei Stellen. Ein ausgeschriebenes = gibt es nur bei glatten Werten.
- **Taschenrechner nur, wo er nötig ist:** `MITTR` in `gen.js` sagt je Typ und Stufe, ob ein Rechner mit Binomialverteilung gebraucht wird. Danach richten sich „Hilfsmittel“ auf dem Blatt und ob „Testen“ gerundete Eingaben annimmt. Keine Tastenfolgen für bestimmte Geräte.
- Bei „höchstens“, „mindestens“ und „zwischen“ steht vor der Rechnung immer, welche Trefferzahlen dazugehören.
- „Wie oft mindestens?“ endet immer mit einem Satz zur Situation („Emil muss mindestens 11 Riegel kaufen.“). Beim Teilen durch ln einer Zahl unter 1 steht dabei, dass sich das Zeichen umdreht.
- Sigma-Regeln: 68,3 %, 95,4 % und 99,7 %. Sie sind Näherungen, deshalb wird immer mit dem genauen Wert verglichen.
- Histogramme: eigenes Bild `hist` in `bilder.js`, Säulen ohne Lücke, Breite höchstens 75 mm. Die Tabelle kommt aus `wahrscheinlichkeit/bilder.js`. Skizzen vor der Rechnung sind allgemein und ohne Zahlen der Aufgabe.
- Testen: Histogramme zeichnen (D02) bleibt auf dem Papier.
- Die Erkennung von Arbeitsblättern schlägt das Thema nur in Klasse 11 und 12 vor. „Varianz“ und „Standardabweichung“ führen nur hierher, wenn auch von Treffern oder einer Binomialverteilung die Rede ist.
- `test/themen/binomial.js` liest nur den gedruckten Text und rechnet selbst nach. Die Verteilung entsteht dort Versuch für Versuch, ohne die Bernoulli-Formel.
