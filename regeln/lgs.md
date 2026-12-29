# Lineare Gleichungssysteme, Klasse 8 (#9)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter.

## Didaktische Regeln (Lineare Gleichungssysteme, Klasse 8, #9)

- **Einheitliches Lösungsbild (Paul, 23.12.2026)**, bei allen Verfahren und Sachaufgaben: beide Gleichungen untereinander, rechts mit Strich die Umformung (`| · 3`, `| I′ + II′`, `| I = II`, `| I in II`), Trennstrich, dann I′ und II′.
- **Gleichungen eng zusammen** (Paul, 24.12.2026): = steht unter =, aber zwischen den Gliedern einer Gleichung ist nie eine Lücke wie in einer Tabelle. Nur im System selbst (I und II direkt untereinander) steht x unter x und y unter y.
- **Ohne Namen, sobald nur noch eine Variable übrig ist** (Paul, 24.12.2026): I, II, I′ und II′ stehen nur vor Gleichungen des Systems. Nach dem Verrechnen, Gleichsetzen oder Einsetzen geht es ohne Namen weiter, auch bei 0 = 4. II″ und II‴ gibt es nicht mehr.
- Aufbau: Die Generatoren schreiben Zeilen wie `II' $…$` und `---` (Kopf von `gen.js`), `loesung.js` und `loesung.css` richten sie aus. Blätter der Version 1 behalten ihren alten Lösungsweg.
- **Drei Variablen (C5a, C5b, C5c):** Basis und Standard nennen den ersten Schritt („Beginne mit I + II und I − III.“), Experte nicht (Paul, 26.12.2026).
- `test/themen/lgs.js` rechnet jede Umformung hinter dem Strich nach und prüft, dass Probe und Einsetzen untereinander stehen.
