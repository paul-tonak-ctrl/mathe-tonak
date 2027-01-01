# Bedingte Wahrscheinlichkeit, Klasse 11/12 (#16)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter. Gebaut und geprüft am 01.01.2027, online seit 01.01.2027.

- Kennungen und Stufen wie im Katalog (`material/recherchen/bedingt/`), gebaut ist der ganze Kern mit 22 Typen. Sechs Bereiche: Bedingung erkennen, Baumdiagramme, Rückschlüsse, Tests und Fehlalarme, Unabhängigkeit, Fehlende Angaben. Die Zusatztypen fehlen noch.
- **Neue Typen immer hinten an `types` anhängen**, ihre Stelle steckt in der Blattnummer.
- **Schreibweise P(A | B)**, festgelegt nur in `P(x,b)` in `gen.js` (Zeichen für das Eintippen in `PU`). Dabei bleibt es (Paul, 01.01.2027), gelesen „P von A gegeben B“. Die Aufgaben schreiben nur P(A | B), P_B(A) steht in der Notiz und unter „Wann brauchst du das?“.
- **Immer erklären, was P(A | B) bedeutet** (Paul, 01.01.2027): kleine Notiz mit beiden Schreibweisen, P(A | B) = P_B(A), rechts oben auf jedem Blatt, auf dem es vorkommt (`notiz` in `seite.js`), auch ohne Kasten und im PDF.
- **Der Strich braucht Worte:** Im Text immer „unter allen …“ oder „von den … mit …“, damit die Gruppe klar ist. Nie „bedingte Wahrscheinlichkeit von A und B“.
- Ohne Taschenrechner. Ergebnisse bleiben Brüche, dazu „ungefähr 29 %“, wenn die Prozentzahl nicht aufgeht.
- Tests: K heißt „hat das Gesuchte“, T „der Test ist positiv“. Sensitivität und Spezifität werden im Text erklärt. Erfundene Geräte und Zahlen, nie echte Tests oder Angaben zu echten Krankheiten.
- Zahlen müssen zur Situation passen: Rauchmelder melden sich mit mindestens 70 %, abhängige Anteile unterscheiden sich um mindestens 10 Prozentpunkte.
- Zusammenhang und Ursache (E05): Die Daten beweisen nie eine Ursache. Es gibt immer eine dritte Größe als Erklärung.
- Bilder kommen aus `wahrscheinlichkeit/bilder.js` und eigenen Skizzen in `bilder.js`, die Skizze vor der Rechnung ist allgemein und ohne Zahlen der Aufgabe.
- Testen: Baumdiagramme zeichnen (B02, C02) bleibt auf dem Papier.
- Die Erkennung von Arbeitsblättern schlägt das Thema nur in Klasse 11 und 12 vor. Sie liest P(A | B), P(A ∩ B) und P(A ∪ B) und unterscheidet, was gegeben und was gesucht ist (`#pgeg…`, `#psucht…` in `shared/scannen.js`).
- `test/themen/bedingt.js` liest nur den gedruckten Text und rechnet selbst nach.
