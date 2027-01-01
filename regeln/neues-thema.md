# Neues Thema: von der Recherche bis zum Veröffentlichen

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter. Gilt für Claude Code und Codex. Festgelegt von Paul am 29.12.2026.

## Was Paul tut

1. Recherche in ChatGPT starten und die Dateien in `material/recherchen/eingang/` legen. Mehrere Recherchen dürfen gleichzeitig laufen.
2. Den Kernvorschlag bestätigen und höchstens drei Fragen beantworten.
3. Das fertige Thema am Handy ansehen und „veröffentlichen“ sagen.

Alles andere macht Claude ohne Rückfrage. Paul nie bitten, Stufen freizugeben oder Aufgaben durchzusehen. Gebaut wird immer nur ein Thema auf einmal. Zusatzaufgaben und Sequenzen kommen erst, wenn die Testklasse zeigt, was fehlt.

## Wo das Thema gerade steht

Zuerst nachsehen, dann beim ersten offenen Schritt weitermachen. Ohne Themennamen: was im Eingang liegt, sonst das oberste offene Thema in `ROADMAP.md`.

| Zustand | Weiter mit |
| --- | --- |
| Datei in `material/recherchen/eingang/` | 1 |
| Katalog da, in `entscheidungen.json` kein Kern | 2 |
| Kern bestätigt, kein `src/themen/<slug>/` | 3 |
| Ordner da, `fertig: false` | erster fehlender Baustein aus 3 |
| `fertig: true`, nicht auf `origin/main` | 4 |

`material/` liegt nur im Hauptordner, nicht in Arbeitskopien (Worktrees). Arbeitet noch ein anderer Chat im Hauptordner, für das Thema eine eigene Arbeitskopie nehmen.

## 1. Übernehmen

Nach `material/recherchen/README.md`: mit `uebernehmen.mjs` prüfen, Aufgaben und Lösungen selbst nachrechnen, mit `--schreiben` übernehmen, Korrekturen in `korrekturen.md` festhalten, sichern.

## 2. Kern vorschlagen

- Drei bis fünf Aufgabentypen je Bereich, je Typ ein Satz mit einer Beispielaufgabe. Was Schulen wirklich unterrichten, geht vor Vollständigkeit.
- Stufen selbst prüfen: Basis, Standard und Experte müssen sich deutlich unterscheiden, zu Pauls Regeln passen und rechnerisch stimmen. Schwächen selbst beheben und in `korrekturen.md` festhalten.
- Fragen nur, wenn zwei Wege gleich gut sind und die Antwort viel ändert. Alles gesammelt in einer Nachricht, mit Empfehlung.
- Nach Pauls Ja Kern und Freigaben mit `entscheiden.mjs` eintragen.

## 3. Bauen

Vorher den Eintrag in `katalog.json` lesen, dazu `festlegungen-oberstufe.md` (Klasse 11/12). Generatoren und Rechenwege schreibt Opus (siehe `CLAUDE.md`). Muster ist `src/themen/kurven/`.

| Datei in `src/themen/<slug>/` | Inhalt |
| --- | --- |
| `gen.js` | Aufgaben, Rechenwege, Blattnummer. Exporte wie bei `kurven/gen.js`, die Seite braucht sie alle. Neue Typen später immer hinten anhängen |
| `kasten.js` | „So gehst du vor“, drei bis vier Schritte je Typ |
| `grundwissen.js` | Grundfertigkeiten zum Nachschlagen (Klasse 10 bis 12). Sonst nur `const GRUNDWISSEN={};` |
| `bilder.js` | Bilder zur Aufgabe und zur Lösung, Skizzen |
| `antworten.js` | Was im Test eingetippt wird, siehe Kopf von `shared/antworten.js`. Das Antwortformat steht im Katalog. **Zusammen mit den Aufgaben schreiben, nicht später.** Zeichnen und Begründen: `{ papier: 'Grund' }` |
| `seite.js` | Was die gemeinsame Seite wissen muss, siehe Kopf von `kurven/seite.js`: Aufgaben für „Meine Übersicht“, Bild am Blatt, Skizze |

Keine eigene `app.html`. Fehlt der gemeinsamen Seite etwas, dort als freiwillige Angabe in `SEITE` ergänzen, dann haben es auch die nächsten Themen. Üben, Verstehen, Testen, Meine Übersicht, Merkliste, Favoriten und PDF entstehen damit von allein.

Grenzen heute: „Am Bildschirm üben“ hat die gemeinsame Seite nicht. Eintippen lassen sich ganzrationale Terme, Brüche, Wurzeln, e hoch, ln und π (seit 29.12.2026, siehe Kopf von `shared/antworten.js`).

**Was bei der Integralrechnung gehakt hat (29.12.2026):**

- **Bereiche vor dem Bauen zusammenlegen.** Der Katalog hatte neun, die Seite darf höchstens acht Knöpfe mit „Gemischt“ zeigen (acht nur, wenn die Bereiche wirklich verschieden sind). Ihre Nummern stecken in der Blattnummer.
- **Bereich für Bereich zu committen lohnt sich nicht.** Alle Bereiche liegen in denselben Dateien, und der Test läuft erst mit dem ganzen Thema. Besser: ein Commit für neue gemeinsame Bausteine, einer für das Thema.
- **Den Test früh schreiben**, gleich nach dem ersten Bereich. Er fand Fehler, die beim Lesen nicht auffallen: „1x“, ein Minus im Zähler, „1 Kilowattstunden“, zu wenige verschiedene Aufgaben.
- **Aufgaben mit Bild haben oft denselben Text.** Beim Suchen nach Doppelten muss das Bild mitzählen.
- **Im Browser nie auf `localhost` testen**, sondern auf `http://<name>.localhost:8080/`. Auf `localhost` kann Pauls Konto angemeldet sein, dann landet ein Probetest in der echten Merkliste.
- **Überlauf mit einer Schleife prüfen:** Im Browser alle Bereiche und Typen in allen Stufen öffnen und messen, das dauert eine halbe Minute. In kleinen Schritten mit Pausen, sonst bricht der Aufruf ab. `st` ist auf der Themenseite gekapselt und von außen nicht erreichbar: Jedes Blatt über das Feld für die Blattnummer öffnen (`#iCode` und `#fOpen`, Nummern aus `MT.encode`), sonst misst man immer dasselbe Blatt. Auch ein Blatt aus der Übersicht heraus öffnen und mit demselben Blatt über die Nummer vergleichen.
- **Bilder in der Hilfe am Handy ansehen.** Bild und Text stehen dort anders als auf dem Blatt.
- **`wann` in `SEITE.leiste` ist ein Objekt je Bereich**, kein einzelner Text.

Dazu eintragen:

- `src/themen.js`: nächste freie `id`, `version: 1`, `eingefroren: false`, am Schluss `fertig: true`. `text` steht auch in der Beschreibung für Suchmaschinen.
- `test/themen/<slug>.js` nach dem Muster von `kurven.js`: liest nur den gedruckten Text und rechnet unabhängig vom Generator nach. Dort auch `doppelt.js` aufrufen. Das Thema in `THEMEN` von `test/shared/grundwissen.js` ergänzen.
- `src/mein-bereich/worte.js`: Stichwörter je Typ. In `src/shared/scannen.js` das Thema aus `FEHLT` streichen, Alltagswörter in `src/shared/suche.js`.
- `src/vorschau/pruefen/<slug>.js` nach dem Muster von `kurven.js`, in `index.html` einbinden.
- Animation nur, wenn sie einen Gedanken zeigt, den ein Bild nicht zeigen kann. Dann auch in `src/animationen/liste.js`.
- Festlegungen von Paul, die nur dieses Thema betreffen: `regeln/<slug>.md`, dazu eine Zeile in der Tabelle in `AGENTS.md`.

Selbst prüfen, bevor Paul etwas sieht:

- [ ] Aus jedem Typ und jeder Stufe mehrere Aufgaben mit Lösung und Testantwort ausgeben und lesen, mit den Augen einer Schülerin oder eines Schülers
- [ ] Sachtexte mit dem Webvergleich in `material/urheberrecht/` prüfen
- [ ] `node test/test.js` mit 0 Fehlern, dann `node build.js`. Zwischendurch nur die betroffenen Teile testen: `node test/test.js <slug> shared/antworten shared/regeln`
- [ ] Im Browser am Laptop und mit 390 px: Aufgabenblatt, Lösungsblatt, Hilfe mit allen Wegen, Verstehen, ein ganzer Test mit richtigen und falschen Antworten, Meine Übersicht bis zum Übungsblatt, beide PDFs, Konsole
- [ ] `ROADMAP.md`, `entscheiden.mjs … generator Umgesetzt …`, committen, Prüfseite neu hochladen (`regeln/pruefbereich.md`)

Dann bekommt Paul einen Link und höchstens fünf Sätze.

## 4. Veröffentlichen, nur wenn Paul es sagt

1. Kennung in `FERN` (`build.js`) ergänzen, voll testen, bauen, committen.
2. Ist `src/impressum/` ohne `[[…]]`? Dann `node hochladen.mjs` (Einzelheiten in `regeln/umzug.md`).
3. Die echte Adresse öffnen und Blatt und Test ansehen. `ROADMAP.md` nachtragen.
4. Das nächste Thema nennen und, falls keine Recherche wartet, Paul daran erinnern, eine zu starten.
