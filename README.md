# mathe-tonak

Übungsblätter für Mathematik – mit Lösungsblatt, PDF, Blattnummer (z. B. `#1-482193`) und Hilfe zu jeder Aufgabe. Startseite mit Klassenauswahl und Themenkacheln; fertig ist bisher **Gleichungen lösen** (Klasse 10), weitere Themen folgen.

Online: https://mathe-tonak.de/

## Vorschau auf dem eigenen Rechner

Voraussetzung: Node.js (ist mit Claude Code schon installiert).

```
node test/test.js
node build.js
node serve.js
```

Dann im Browser `http://localhost:8080` öffnen.

## Online stellen (Hetzner)

`node hochladen.mjs` lädt `docs/` aus dem letzten Commit hoch, `node hochladen.mjs zurueck` holt die vorige Fassung zurück. Der Zugang steht in `.env` (Vorlage `.env.beispiel`).

## Lizenzen der mitgelieferten Bibliotheken

KaTeX (MIT), pdf-lib (MIT) – Lizenztexte liegen in `docs/katex/` und `docs/lib/`.
