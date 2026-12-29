# Testklasse, Konten und Fotoerkennung

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter.

## Testklasse, Konten und Fotoerkennung (Paul, 28.12.2026)

- Erste Nutzer sind ausgewählte Schülerinnen und Schüler, die Paul selbst fragt. Sie bekommen kostenlos ein Konto. Fertig muss dafür nicht alles sein.
- **Was frei ist und was ein Konto braucht (Paul, 28.12.2026):** Vorerst, für die Testklasse, bleibt frei, was heute ohne Anmeldung geht: alle Übungsblätter mit Lösung und PDF, Hilfe, Animationen, Verstehen, Testen, beim Einscannen Text und Liste. Ins Konto kommt nur, was zusätzlich etwas bietet: Fotoerkennung, Abgleich zwischen Geräten, später Lernplan und Fehlerheft. Wie es danach weitergeht, auch bei den Übungsblättern, lässt Paul offen. Nichts sperren und niemandem „für immer kostenlos“ versprechen, bevor Paul entschieden hat.
- Supabase-Projekt `mathe-tonak` in Zürich, `supabase/schema.sql` ist dort eingerichtet (28.12.2026). Freie Registrierung ist aus: Konten legt nur Paul an, mit erfundenem Benutzernamen, ohne E-Mail und echten Namen. Später vielleicht Registrierung mit Klassencode.
- `src/shared/konto.js` (`MTKO`, geprüft von `test/shared/konto.js`) gleicht Merkliste und Favoriten ab: Es vergleicht mit dem Stand des letzten Abgleichs, so bleiben Änderungen von beiden Geräten und Gelöschtes kommt nicht zurück. „Zuletzt geöffnet“ bleibt auf dem Gerät. Beim Abmelden wird das Gerät geleert, der Nächste am selben Computer darf nichts vom Vorigen bekommen. Die Oberfläche steht in `src/mein-bereich/konto.js`.
- **„Anmelden“ oben rechts auf der Startseite, bei „Klassenarbeit“, „Animationen“ und „Anleitung“ und auf jeder Themenseite (Paul, 29.12.2026):** führt zu `mein-bereich/#konto`, auf Themenseiten in einem neuen Tab, damit das Blatt stehen bleibt. Angemeldet ist der Knopf weg, dann steht der Benutzername am Reiter „Mein Bereich“ (`kontoName` in `theme-head.js`).
- `supabase/konten.mjs` legt Konten an (`anlegen 25`), setzt Passwörter neu und zeigt, wer sich zuletzt angemeldet hat. Es braucht `SUPABASE_SECRET` in `.env`. Zettel mit Zugangsdaten landen in `konten/`, nie im Git.
- Die Serverfunktion für die Fotoerkennung fehlt noch.
- **Fotoerkennung mit OpenRouter:** Grenze je Person (Vorgabe 3) und 50 Anfragen am Tag für alle. Bisher nur auf Pauls Rechner: `node serve.js`, dann `/vorschau/mein-bereich/`. `src/klassenarbeit/lokal.js` fragt `serve.js`, nur dort ist der Key bekannt (`.env`, Vorlage `.env.beispiel`). Auf der Website steht davon nichts, der Test prüft das.
- **Nie einen geheimen Key** in `src/`, `docs/` oder ins Repository.
- `src/impressum/` enthält Impressum und Datenschutz. Sobald sich ändert, was gespeichert oder verschickt wird, vor dem Veröffentlichen dort, bei „Für Eltern“ und in der Anleitung anpassen. Solange `[[…]]` darin steht, warnt `node build.js`, dann nicht pushen.
