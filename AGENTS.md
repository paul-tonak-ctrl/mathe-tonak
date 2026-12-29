# mathe-tonak – Übungsblatt-Generator Mathematik

Statische Web-App für Paul Tonaks Online-Mathematikunterricht Klasse 10 (ab 2027). Schülerinnen und Schüler erzeugen sich selbst Übungsblätter mit Lösungsblatt, drucken sie aus oder nutzen sie digital als PDF. Die Website hat eine **Startseite** (Klasse wählen, Themenkacheln) und je Thema eine eigene Seite. Fertig: **Gleichungen lösen**, **Terme und Rechenregeln**, **Trigonometrische Funktionen**, **Lineare und quadratische Funktionen**, **Trigonometrie** (bisher die Bereiche A bis D bis zum Kosinussatz), dazu Klasse 8 **Lineare Funktionen**, **Exponentialfunktionen**, Klasse 9 **Quadratische Funktionen** und **Gleichungen lösen** (#12, noch nicht veröffentlicht) und Klasse 11/12 **Ableitungen** (bisher Änderungsrate und Ableitung, Ableitungsregeln, Graphen von f und f′, Tangenten, Produkt- und Kettenregel) (Steckbriefe in `steckbriefe/`). Ziel: zum Schuljahr 2027/28 alle Themen der Klasse 10 fertig, später weitere Klassen. Sprache der App, der Blätter und der Kommunikation: **Deutsch**. Die Website ist Pauls **privates Angebot, unabhängig von der Schule** (wichtig für Impressum und Datenschutz). Die Blattnummer bleibt `#Thema-Nummer` ohne Klasse (Paul, 14.12.2026).

**Name (12.12.2026):** Diese Website heißt **mathe-tonak** (vorher mathe-to), immer klein geschrieben. „mathe-to“ ist jetzt der Name von Pauls geplantem Produkt (Ordner `../mathe-app`). GitHub-Repository und Internetadresse heißen seit dem 12.12.2026 ebenfalls `mathe-tonak` (https://paul-tonak-ctrl.github.io/mathe-tonak/), nur der lokale Ordner heißt noch `mathe-to`.

## Grundsätze (nicht verhandelbar)

- **Ohne Anmeldung keine Daten, nie Tracking.** Alle Übungsblätter gehen ohne Konto. Das freiwillige Konto (Paul, 28.12.2026) speichert nur Merkliste und Favoriten, siehe „Testklasse, Konten und Fotoerkennung“. Sonst wird nichts gespeichert außer Einstellungen, der Merkliste („Kann ich“, „Noch üben“, dazu seit dem 26.12.2026 der Tag der Markierung ohne Uhrzeit, Paul), den Favoriten und den zuletzt geöffneten Blättern, und das nur im `localStorage` des Geräts. Später dürfen dort auch der Termin einer Klassenarbeit und ein Fehlerheft liegen (Paul, 25.12.2026).
- **Keine externen Anfragen** (Datenschutz an der Schule, DSGVO): keine Google Fonts, keine CDNs, keine Analytics. Einzige Ausnahme ist `src/shared/konto.js` nach einer Anmeldung, der Test prüft das. Alle Schriften und Bibliotheken liegen in `docs/`.
- Statische Seite auf **GitHub Pages** aus dem Ordner `docs/` (Branch `main`).
- **Schnell laden** (Schüler nutzen oft das Handy): Jede Seite lädt nur, was ihr Thema braucht. Die Startseite kommt ohne KaTeX und ohne Bibliotheken aus; das PDF entsteht ohne Bibliotheken (eigener Code in `src/shared/sheet.js`, die Schriften werden erst beim PDF-Klick eingebettet). Keine großen Bilder oder neuen Bibliotheken ohne Rücksprache; bei Änderungen die Seitengröße (Ausgabe von `node build.js`) im Blick behalten.
- Jede Musterlösung muss **mathematisch geprüft** sein: `node test/test.js` muss mit 0 Fehlern laufen, bevor gepusht wird.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/themen.js` | **Themenverzeichnis**: Klasse → Bereiche → Themen, Adresse (`slug`), Themen-Kennung (`id`), `fertig`, `version`, `eingefroren` |
| `src/start/index.html` | Startseite: Thema suchen, Klassenauswahl, Themenkacheln, Blatt öffnen (ohne KaTeX) |
| `src/themen/<slug>/app.html` | Themenseite: Einstellungen, Blattaufbau, Seitenaufteilung, Hilfe |
| `src/themen/<slug>/gen.js` | Aufgabengeneratoren, Lösungswege, Blattnummer des Themas (läuft im Browser und in Node) |
| `src/shared/ui.css` | Gemeinsame Oberfläche (Farben, Hell/Dunkel, Knöpfe, Kopfzeile, Hilfe) |
| `src/shared/sheet.css` | Gemeinsames Blattlayout (wird als `<style id="sheetcss">` eingesetzt): A4, Kopfzeile, Karofelder, Lösungen |
| `src/shared/core.js` | Gemeinsame Helfer (`MTC`): Knopfgruppen, Hell/Dunkel, Blattnummer mit Themen-Kennung |
| `src/shared/sheet.js` | Gemeinsame Blatt-Werkzeuge (`MTS`): Verkleinern auf dem Handy (transform), PDF |
| `src/shared/terme.js` | Baustein Terme (`MTT`): kleine Termsprache (→ TeX und Zahlenwert), Generatoren T1–T13 und „Fehler finden“, Erklärungen (`EXPL`), Kasten-Regeln (`BOX`), `check` rechnet jede Zeile an Zufallsstellen nach. Liefert das Thema Terme und das Grundlagen-Training der anderen Themen; geprüft von `test/shared/terme.js` |
| `src/shared/kasten.js`, `y-oder-f.html` | Kasten „So gehst du vor“ passend zu den Aufgaben; Erklärung zu y und f(x) über dem Blatt |
| `src/shared/auswahl.js` | Auswahl in zwei Schritten (Bereich, dann freiwillig ein Aufgabentyp); bisher Quadratische Funktionen und Exponentialfunktionen |
| `src/shared/skizze.js` | Baustein Skizzen zu Sachaufgaben (`MTZ`), dazu `src/themen/<slug>/skizzen.js`; geprüft von `test/shared/skizze.js` |
| `src/shared/dreieck.js` | Baustein Dreiecksskizzen (`MTDR`) für beliebige Dreiecke, auf dem Blatt und in der Hilfe; bisher Trigonometrie. Beschreibung im Kopf der Datei, geprüft von `test/shared/dreieck.js` |
| `src/shared/koord.js` | Koordinatensystem als SVG (`MTK.draw`): 5-mm-Karo, ganze Kästchen, π-/Grad-Achsen, Graphen, Punkte; nur auf Seiten einbinden, die es brauchen |
| `src/shared/hilfe.css`, `hilfe.js` | Hilfe direkt am Blatt (`MTH`): „?“ neben jeder Aufgabe, Hilfefenster, anklickbare Bilder. Die Themenseite liefert nur `items` und `view` (siehe Kopf von `hilfe.js`) |
| `src/themen/<slug>/bild.js` | Bilder zu Rechenaufgaben für die Hilfe (Funktionen, Trigonometrische Funktionen), geprüft von `test/shared/bild.js` |
| `src/shared/eintippen.js`, `eintippen.css` | Baustein „Antwort eintippen“ (`MTI`): Eingaben lesen, Üben mit Hilfe in vier Stufen, Test mit Auswertung. Das Thema liefert Aufgabe, Prüfung und Lösungsweg (`src/themen/gleichungen/eintippen.js` und `antworten.js`, `src/themen/quadratische-funktionen/antworten.js`). Antworten sind Zahlen, Punkte, Terme oder eine Auswahl (`felder`); geprüft von `test/shared/eintippen.js` und `quadratische-antworten.js` |
| `src/shared/grundwissen.js`, `grundwissen.css` | Grundfertigkeiten zum Nachschlagen (`MTW`): unterstrichene Wörter öffnen ein kleines Fenster mit Erklärung, Beispiel und Übung. Welche Wörter, steht je Aufgabentyp in `src/themen/<slug>/grundwissen.js`; geprüft von `test/shared/grundwissen.js` |
| `src/shared/merken.js`, `merken.css` | Merkliste „Kann ich“ und „Noch üben“ (`MTM`), nur auf dem Gerät; geprüft von `test/shared/merken.js` |
| `src/shared/uebersicht.js` | „Meine Übersicht“ (alle Themen) und „Mein Übungsblatt“ (#6, #8 und #9). Themen ohne `UEBERSICHT` in `gen.js` liefern `ueQuelle`, dort gibt es statt eines gemeinsamen Blatts je Aufgabentyp eines. Die Seite liefert die Bereiche (`ueBereiche`) und, falls vorhanden, den kurzen Test (`ueTest`, sonst `null`); Kernliste und Auswahl stehen in `gen.js` (`REIHENFOLGE`, `UEBERSICHT`) |
| `src/shared/leiste.js`, `leiste-oben.html`, `leiste-pan.html`, `leiste-teile.html` | Leiste Üben, Verstehen, Testen, Meine Übersicht für Themen ohne eigene Seiten dafür. Die Themenseite liefert nur `LEI` (Beschreibung im Kopf der Datei); „Verstehen“ entsteht aus `helpView`, „Testen“ ist dort „in Arbeit“ |
| `src/shared/experiment.js` | Baustein für Animationen (`MTE`): Vorführung in erklärten Schritten, Selbst probieren mit Reglern und Griffen im Bild, Rätsel mit Prüfung; bisher Lineare Funktionen, Quadratische Funktionen und Exponentialfunktionen, geprüft von `test/shared/experiment.js` |
| `src/themen/<slug>/anim.js` | Animationen für die Hilfe (`MTA`): eigene Datei, wird erst beim Klick geladen (`src/shared/animation-laden.js`). Die `anim.js` von Klasse 8 Lineare Funktionen bindet nur die aus `funktionen/` ein; geprüft von `test/shared/anim.js` und `test/shared/experiment.js` |
| `src/klassenarbeit/` | Reiter „Klassenarbeit“: `index.html`, `scan.js` (einscannen, Übersicht, übernehmen) |
| `src/mein-bereich/` | Reiter „Mein Bereich“: `index.html`, `seite.js` (zuletzt geöffnete Blätter), `liste.js` („Das übst du noch“), `gemeinsam.js` und `seite.css` (auch für Klassenarbeit), `worte.js` (Stichwörter je Aufgabentyp), `verzeichnis.js` (alle Aufgabentypen, entsteht beim Bauen aus den Generatoren) |
| `src/animationen/`, `src/eltern/` | Seite „Animationen“ (`liste.js`: je Animation ein Satz, ein kleines Bild und der Aufgabentyp für „Dazu üben“) und Seite „Für Eltern“ |
| `src/anleitung/` | Anleitung für Schülerinnen und Schüler, Knopf „Anleitung“ oben auf jeder Seite (auf Themenseiten in neuem Tab, damit das Blatt stehen bleibt) |
| `src/shared/heute.js`, `heute-aufgabe.js` | „Heute üben, 10 Minuten“ (`MTHT`): Auswahl der Runde und ihre Adresse, dazu die Ansicht einer einzelnen Aufgabe auf der Themenseite (`?heute=…`); geprüft von `test/shared/heute.js` |
| `src/shared/suche.js` | Themensuche der Startseite (`MTSU`), auch mit Alltagswörtern (`ALLTAG`) und Tippfehlern; `docs/suche.js` lädt erst beim Klick ins Suchfeld |
| `src/shared/themenseite.js`, `zuletzt.js` | Am Ende jeder Themenseite: merkt sich geöffnete Blätter und Favoriten (`MTL`), Stern neben „Neues Blatt“, öffnet Animationen über `?film=2`, Fußzeile |
| `src/shared/scannen.js` | Baustein Erkennung (`MTX`): zerlegt den Text eines Arbeitsblatts, ordnet Aufgabentypen zu, prüft die Antwort der KI, macht Blattnummern; geprüft von `test/shared/scannen.js` mit fremden Aufgaben aus `test/daten/` |
| `src/vorschau/` | Vorschauseiten der Bausteine, gebaut nach `docs/vorschau/` (nur lokal, in `.gitignore`) |
| `src/vorschau/pruefen/` | Prüfbereich für Paul (`index.html`, `seite.js`, je Thema ein Anschluss `<slug>.js`), siehe „Prüfbereich“ |
| `build.js` | Baut `docs/index.html` und `docs/<klasse>/<slug>/index.html` für jedes fertige Thema; setzt `/*@include …*/`, `/*GEN*/`, `%BASE%`, `%PDF%` ein |
| `docs/` | Fertige Website, dazu gemeinsam `katex/` (KaTeX 0.16.47 + Schriften) und `lib/` (pdf-lib, nur noch für die lokalen Umfrage-Skripte in `material/`, die Website lädt es nicht) |
| `test/test.js` | Prüft Themenverzeichnis, Blattnummern mit Kennung und Version, die Bausteine (`test/shared/*.js`), ruft `test/themen/<slug>.js` jedes fertigen Themas auf und vergleicht mit `test/snapshots/` |
| `serve.js` | Lokale Vorschau ohne Zusatzpakete |
| `latex/` | Pauls LaTeX-Vorlagen (Merkblatt, Extra-Blatt, Übungsblätter) im mathe-tonak-Design |
| `material/` | Pauls Arbeitsblätter je Thema als Vorlage für neue Generatoren – **nicht im Git** (`.gitignore`, Repository ist öffentlich) |

Adressen: Startseite `…/mathe-tonak/`, Themen `…/mathe-tonak/10/gleichungen/`. Die Klasse steht in der Adresse, damit Links und QR-Codes gültig bleiben, wenn weitere Klassen dazukommen. Der Bereich steht **nicht** in der Adresse, Themen können also den Bereich wechseln.

Gliederung der Startseite (Entwurf, Paul prüft): Klasse 5 bis 7 bisher nur Platzhalter „in Arbeit“. In Klasse 7 bis 10 stehen die Pflichtthemen oben und der Bereich **„Zusatz“** ganz unten: Themen, die nicht jede Schule unterrichtet (Paul, 22.12.2026). Klasse 10 mit den Bereichen „Themen der Klasse 10“, „Grundlagen“ (Wiederholung Kl. 7–9: Terme und Rechenregeln, lineare und quadratische Funktionen) und „Fit für die Oberstufe“; **Klasse 11 und 12 gemeinsam** in einem Reiter (Paul, 15.12.2026; Adresse `…/11-12/<slug>/`, weil nicht festliegt, was wann unterrichtet wird) mit Analysis, Analytische Geometrie, Stochastik (bisher nur Platzhalter).

`docs/**/index.html` wird **nie direkt bearbeitet**, immer `src/` ändern und `node build.js` ausführen.

### Neues Thema anlegen

1. In `src/themen.js` steht das Thema schon (sonst im passenden Bereich eintragen). Platzhalter haben noch keine `id`: beim Start der Arbeit die nächste freie Kennung vergeben, nie eine wiederverwenden.
2. `src/themen/<slug>/gen.js` (Generatoren, `encode`/`decode` 6-stellig) und `app.html` nach dem Muster von `gleichungen/` anlegen; gemeinsame Teile nur über `/*@include shared/…*/` und `MTC`/`MTS` nutzen.
3. `test/themen/<slug>.js` schreiben (jede Lösung prüfen, Blattnummer hin und zurück), Rückgabe `{ name, count, bad }`.
4. `fertig: true, version: 1, eingefroren: false` setzen – erst dann wird die Seite gebaut und die Kachel klickbar.

## Befehle

```
node test/test.js        # Generatoren prüfen (muss 0 Fehler melden)
node test/test.js kurven shared/bild   # nur einzelne Teile, ohne Angabe laufen alle in vier Prozessen (etwa 2 min)
node build.js            # alle Seiten nach docs/ bauen
node serve.js            # Vorschau auf http://localhost:8080
```

Ablauf bei jeder Änderung: Test → Build → im Browser prüfen (Startseite, Aufgabenblatt, Lösungsblatt, Handybreite 390 px, PDF-Knopf, Konsole ohne Fehler) → commit (jede fertige Änderung einzeln) → push, wenn Paul es online haben will. Wenn Claude in Chrome verbunden ist, die Prüfung im Browser selbst machen.

## Blattnummer (Themen-Kennung + 6 Stellen)

Angezeigt und gedruckt als **`#1-482193`**: vor dem Strich die Themen-Kennung aus `src/themen.js` (Gleichungen lösen = 1), danach die 6 Stellen des Themas. Eingabe auch ohne Strich (`1482193`); auf einer Themenseite reicht die 6-stellige Nummer. Nummern anderer Themen leiten zu deren Seite weiter, ebenso Links mit `?nr=1-482193` (z. B. für QR-Codes).

Die 6 Stellen von Gleichungen lösen enthalten alle Einstellungen und die Zufallsvariante, damit ein Blatt ohne Server exakt wiederhergestellt werden kann:

```
Verfahren v: 0 gemischt, 1 Nullprodukt, 2 Umstellen, 3 Ausklammern, 4 pq-Formel, 5 Substitution, 6 indirekt
Schwierigkeit d: 0 Basis, 1 Standard, 2 Experte
Taschenrechner tr: 0/1
Anzahl c: Index in [4, 6, 8, 12]
Aufgabenart fmt: 0 komplett lösen, 1 Verfahren erkennen, 2 beides (nur bei gemischt); bei indirekt: 0 Gleichung lösen, 1 nur Division
Indirektes Verfahren w: 0 aus, 1 Horner-Schema, 2 Polynomdivision
cfg  = (((((v*3 + d)*2 + tr)*4 + c)*3 + fmt)*3 + w)   // 0 … 1511
code = cfg * 661 + seed                                // seed 0 … 660, sechsstellig mit führenden Nullen
```

**Zehn Stellen** (`#8b-1567491073`, `#6b-0904860760`) hat nur das Blatt aus einer eigenen Auswahl. Bei Quadratische Funktionen (Klasse 9) steht die Auswahl darin als Bits nach `REIHENFOLGE`, bei Exponentialfunktionen als laufende Nummer aller Auswahlen mit höchstens sechs Kerntypen (`wahlNr`, `wahlAus`), weil 31 Bits nicht hineinpassen. Deshalb diese Listen nach dem Einfrieren nicht mehr ändern.

**Dreizehn Stellen** hat dasselbe Blatt, sobald ein Zusatztyp dabei ist (#6, #8, #9, `wahlCode` und `wahlLies` in `shared/terme.js`). Die Auswahl steckt darin als laufende Nummer der Stellen in `types`, gerechnet mit 120 Plätzen. Neue Typen hinten anhängen ändert nichts.

Jedes Thema hat seine eigene 6-stellige Kodierung (siehe Kopf von `encode` in `src/themen/<slug>/gen.js`; dort gibt es zusätzlich Blätter mit nur einem Aufgabentyp für die Hilfe „Ganzes Arbeitsblatt“).

### Versionen (alte Nummern liefern immer dasselbe Blatt)

Jede Änderung an einem Generator oder an der Kodierung verändert die Blätter hinter alten Nummern. Deshalb hat jedes fertige Thema in `src/themen.js` eine **`version`** und **`eingefroren`**:

- **Version in der Nummer:** Version 1 hat keinen Buchstaben (`#1-482193`), ab Version 2 steht ein Buchstabe hinter der Kennung: `#1b-482193` = Version 2, `#1c-…` = Version 3. Gedruckte Nummern bleiben so für immer gültig.
- **`eingefroren: false`** (noch keine Schüler): Generatoren dürfen frei geändert werden. `node test/test.js` legt den Schnappschuss `test/snapshots/<slug>-v<version>.json` an bzw. aktualisiert ihn (Fingerabdruck jeder 997. Nummer).
- **`eingefroren: true`** setzen, sobald Paul sagt, dass Schüler das Thema nutzen. Danach meldet der Test jede Änderung an Blättern der aktuellen Version als Fehler.
- **Generator ändern, wenn eingefroren:** 1. `gen.js` unverändert als `gen-v<N>.js` aufbewahren (mit Schnappschuss), 2. `version` um 1 erhöhen, 3. die Themenseite lädt `gen-v<N>.js` erst nach, wenn jemand eine alte Nummer öffnet (Seite bleibt schnell; dieser Lader wird mit der ersten Version 2 gebaut), 4. Eingabefelder für die Blattnummer auf `inputmode="text"` umstellen (Buchstabe), 5. Test prüft weiter jede aufbewahrte Version gegen ihren Schnappschuss.
- Nur das Aussehen oder der Lösungsweg ändern sich, die Aufgaben bleiben gleich? Dann ist keine neue Version nötig (der Fingerabdruck umfasst das erzeugte Blatt aus `makeSheet`, nicht die Darstellung).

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

## Schreibweise und Kasten (alle Themen, Paul 18.12.2026)

- **Nie „Äste“** (Paul, 20.12.2026). Stattdessen: „Die Parabel ist nach oben geöffnet“ und „S liegt unter der x-Achse“.
- **Exponent statt Hochzahl** (Paul, 22.12.2026, alle Themen): in neuen und geänderten Texten immer „Exponent“. Seit dem 22.12.2026 auf der ganzen Website umgesetzt.
- **Bereiche als Intervalle** (Paul, 22.12.2026, bisher Ableitungen): „fällt für x ∈ [−1; 2]“ statt „für −1 < x < 2“. Extremstellen gehören mit eckiger Klammer zu beiden Intervallen, bei ∞ steht eine runde Klammer. Auch Definitionsbereiche in allen Themen der Oberstufe als Intervall: x ∈ (0; 10) (Paul, 24.12.2026).
- **Nie „Hochachse“, „Abszisse“ oder „Wurzel“ für eine Nullstelle** (Paul, 24.12.2026, alle Themen). Stattdessen „y-Achse“, „x-Wert“ und „Nullstelle“.
- **Wörter (Paul, 22.12.2026, bisher Quadratische Funktionen Klasse 9):** „Wertetabelle“ statt „Tabelle“. „Gib die Funktionsgleichung an“ statt „Gib den Term an“. „Verschiebung um 3 Einheiten nach rechts“, nie nur „3 Einheiten nach rechts“. Schnittpunkt mit der y-Achse als S_y(0|4), Nullstellen als x₁ = 2. Δy beim ersten Auftreten erklären: Abstand zwischen zwei y-Werten, y₂ − y₁.
- **x ist die Zeit** in Stunden, Tagen oder Jahren, nie „Schritte“ oder „Einheiten“ (Paul, 23.12.2026, Exponentialfunktionen). Ausnahme: In Experte darf x bei B02, B03 und B04 Zeitabschnitte von mehreren Jahren zählen. Die Lösung endet mit einem ganzen Satz: „Die Masse nimmt pro Stunde um 20 % ab.“
- **Kästen konkret und mathematisch sauber:** Formel statt Umschreibung (b = y₂/y₁ statt „rechter durch linken“), nie „halber Exponent“, sondern Dezimalzahl als Bruch und dann als Wurzel schreiben (Paul, 23.12.2026).
- Exponentialfunktionen, Bereich „Prozent und Wachstum“: immer **„Wachstumsfaktor“**, nie nur „Faktor“, auch bei Abnahme (Paul, 22.12.2026).
- Exponentialfunktionen: Hat eine Gleichung keine Lösung, lautet die Begründung „Es gilt 4ˣ > 0 für jedes x“. In Lösungen steht keine Rechnung mit Pfeilen, jede Umformung hat eine eigene Zeile. H01 bis H03 (Umkehrfunktion) sind Zusatz (Paul, 26.12.2026).
- Immer **„Scheitelpunkt“**, nie „Scheitel“, „Scheitelstelle“ oder „Scheitelhöhe“. Beim ersten Auftreten „Scheitelpunkt S“, nie nur „S“ (Paul, 23.12.2026, alle Themen).
- Immer **„Symmetrieachse“**, nie nur „Achse“, und „Schnittpunkt mit der y-Achse“ und „Nullstellen“ statt „Achsenschnitte“ (Paul, 23.12.2026, alle Themen).
- **Abstand** immer als x₂ − x₁ berechnen („Berechne den Abstand der beiden Stellen: x₂ − x₁“), nie „größere Zahl minus kleinere Zahl“. Bei Zeiten t₂ − t₁ (Paul, 23.12.2026, alle Themen).
- **m = (y₂ − y₁)/(x₂ − x₁) steht immer vor den Zahlen** (Paul, 26.12.2026, alle Themen), sobald m aus zwei Punkten berechnet wird.
- **Nach einer Formel eine neue Zeile** (Paul, 23.12.2026, alle Themen): Endet im Kasten „So gehst du vor“ ein Satz mit einer Formel wie f(x) = …, beginnt der nächste Satz in einer neuen Zeile. Das macht `umbruch` in `shared/kasten.js` von selbst, kurze Angaben wie x = 0 bleiben im Satz. Themen ohne diesen Baustein setzen `<br>`.
- **„Gegeben ist f(x) = …“** (Paul, 23.12.2026, alle Themen): Eine Aufgabe beginnt nie mit der nackten Gleichung. Der Auftrag steht darunter in einer neuen Zeile. `MTT.gegeben` macht das in den Generatoren. Bei einer Wertetabelle steht immer dabei, zu welcher Art von Funktion sie gehört, außer genau das ist gefragt.
- **Stellen sind x-Werte** (Paul, 23.12.2026, alle Themen): Fragt eine Aufgabe nach „Stellen“, sagt der Tipp dazu, dass damit x-Werte gemeint sind.
- **Bei plus und minus zwei einzelne Gleichungen** (Paul, 23.12.2026, alle Themen): Nach dem Wurzelziehen steht eine Zeile mit plus und eine mit minus da, jede wird für sich zu Ende gerechnet. ± steht nur in der pq-Formel selbst.
- **Umformungsschritt immer mitschreiben** (Paul, 23.12.2026, alle Themen): Rechts neben jeder Gleichung steht mit Strich, was als Nächstes gerechnet wird, auch beim Wurzelziehen und Logarithmieren (`| log₂`). Je Zeile eine Umformung.
- **pq-Formel mit x_{1;2}** (Paul, 24.12.2026, alle Themen): immer Strichpunkt, nie x_{1,2}. Es steht nur bei der Formel und in der Zeile mit den eingesetzten Werten. Danach beginnt die Zeile mit =, dann folgen x₁ und x₂ einzeln.
- **Immer „y-Achsenabschnitt“**, nie nur „Achsenabschnitt“ (Paul, 24.12.2026, alle Themen).
- **Das Ergebnis der Probe steht in einer eigenen Zeile** (Paul, 24.12.2026, Gleichungssysteme): nach dem Einsetzen zum Beispiel 2 = 2 oder −19 ≠ −16. Ausnahme ist die Probe bei drei Variablen, dort fehlt der Platz.
- **Schnittpunkte beginnen mit f(x) = g(x)** (Paul, 23.12.2026): In der nächsten Zeile stehen die Terme, dann wird nullgesetzt.
- **Gleichungen ausrichten** (Paul, 23.12.2026): = steht unter = und | unter |. Das macht `MTC.solHTML` (`shared/core.js`) von selbst, bisher bei Quadratische Funktionen (Klasse 9) und Exponentialfunktionen.
- **Nie durch x teilen** (Paul, 23.12.2026, alle Themen): Als Grund steht immer dabei, dass x = 0 sein könnte und man durch 0 nicht teilen darf. Die Lösung x = 0 ginge dabei verloren.
- **Nur x ausklammern** (Paul, 26.12.2026, alle Themen): bei x³ − 12x also x·(x² − 12), nie 4x·(…). Steht vor der höchsten Potenz eine Zahl, wird zuerst durch sie geteilt.
- **pq-Formel nur, wenn nötig** (Paul, 26.12.2026, Quadratische Funktionen Klasse 9): Fehlt die Zahl ohne x, wird x ausgeklammert. Fehlt das x-Glied, wird die Wurzel gezogen. Eine Klammer aufzulösen ist eine eigene Zeile. Lineare und quadratische Funktionen (#3) bleibt bei der pq-Formel.
- **Vergleich in der Rechnung statt in Worten** (Paul, 26.12.2026, alle Themen): „f″(2) = 6 > 0“, nie „6, also positiv“.
- **Umformungen eines Funktionsterms behalten ihre linke Seite** (Paul, 26.12.2026, alle Themen): f(x) = … oder y = … steht in jeder Zeile. Sind Zahlen eingesetzt, beginnt die nächste Zeile weiter nur mit =.
- **Skizzen passen grob zu den Zahlen** (Paul, 26.12.2026, alle Themen): Gegebene Winkel weichen höchstens 10° ab. Ist die Winkelart selbst gefragt, bleibt das Dreieck neutral. Zum Nachmessen taugen Skizzen trotzdem nicht.
- **„Ausmultiplizieren“ erklären** (Paul, 23.12.2026, Quadratische Funktionen): „Löse die Klammer auf“ schreiben oder das Wort so erklären.
- **Kasten, Tipp und Achtung sagen nie dasselbe** (Paul, 23.12.2026, alle Themen): „Achtung“ nennt einen typischen Fehler, der weder im Kasten „So gehst du vor“ noch im Tipp steht. Der Tipp gibt einen Anstoß und wiederholt nicht den ersten Schritt. `test/doppelt.js` prüft das bei Exponentialfunktionen, Quadratischen Funktionen (Klasse 9), Linearen Funktionen (Klasse 8), Ableitungen und Trigonometrie, `test/themen/lgs.js` bei Gleichungssystemen. Neue Themen dort anschließen.
- **Kasten kurz und genau** (Paul, 25.12.2026, alle Themen): höchstens drei bis vier kurze Schritte, je Schritt eine Handlung, mit den Zahlen oder Formeln, die auch in der Lösung stehen. Der erste Schritt muss allein verständlich sein, weil gemischte Blätter nur ihn zeigen.
- **Tipp und Achtung nennen nie ein Bild**, das bei der Aufgabe nicht zu sehen ist (25.12.2026, alle Themen).
- **Grad der Ableitung im Tipp** (25.12.2026, Klasse 11/12): Ist f eine ganzrationale Funktion 3. Grades, ist f′ eine 2. Grades. So prüft man schnell, ob die Ableitung stimmen kann.
- **Tangenten beginnen mit der Idee** t(x) = mx + n (25.12.2026, Klasse 11/12): erst sagen, was gesucht ist, dann m und n berechnen.
- **Nie „beseitige x“** (Paul, 23.12.2026, alle Themen): „Forme so um, dass x wegfällt“.
- **Probe und Einsetzen genau untereinander** (Paul, 23.12.2026, alle Themen): Zuerst steht die Gleichung mit den Variablen da, direkt darunter dieselbe Gleichung mit den Zahlen, x-Glied unter x-Glied und = unter =. So sieht man, was eingesetzt wurde. Ausnahme Gleichungssysteme (Paul, 24.12.2026): Dort steht nur = unter =, jede Gleichung bleibt eng zusammen.
- **Eine Schreibweise je Aufgabe:** `y = …` oder `f(x) = …`, nie „y = f(x) = …“. Bei #6 und #8 wechseln die Aufgaben eines Blatts ab (`MTT.wechsel`), a) und b) sind gleich. Generatoren schreiben f(x), `MTT.yForm` macht daraus y. Wo der Name f gebraucht wird (f(3), f und g), bleibt f(x). Lineare und quadratische Funktionen (Klasse 8 und 10) schreiben f(x).
- Über dem Blatt erklärt „y oder f(x): Was ist der Unterschied?“ (`shared/y-oder-f.html`), dass beides dasselbe ist. Kommt auf dem Blatt y vor, steht es auch im Kasten.
- **Kasten „So gehst du vor“** ist bei Basis und Standard am Anfang an, bei Experte aus, in allen Themen (Paul, 23.12.2026). Das Häkchen wird für Experte getrennt gemerkt (`MTC.kasten`).
- **Kasten „So gehst du vor“ passt immer zu den Aufgaben auf dem Blatt.** #6 und #8: Texte je Aufgabentyp in `src/themen/<slug>/kasten.js`, Aufbau in `shared/kasten.js`. Ein Typ auf dem Blatt: alle Schritte. Mehrere Typen: je Aufgabe die erste Zeile. Dieselben Schritte zeigt „Erklären lassen“.
- **Stellen für Wertetabellen nachvollziehbar wählen:** Scheitelpunkt und je zwei Stellen links und rechts im Abstand 1, bei steilen Parabeln 0,5. Keine Vorgaben wie x = −1,75.

## Aufgabentexte und Rechenwege (alle Themen, Paul 19.12.2026)

- **Aufgaben in ganzen Sätzen**, nie im Telegrammstil („Anfangs 128 mg. Wie viel nach 2 h?“). Der Text sagt, worum es geht, was gegeben ist, was x oder t bedeutet, und endet mit einer klaren Frage oder Anweisung. Wörter wie „Periode“ oder „Modell“ nur, wenn sie erklärt sind.
- **Sachtexte eigenständig (Paul, 23.12.2026):** Aus dem Lernziel heraus schreiben, nie eine gefundene Aufgabe umformulieren. Beispielaufgaben aus Recherchen sind nur Ideen und kommen nicht wörtlich auf die Website. Bei Standardaufgaben (Alter, Umfang, Zaun, Tarife) eine eigene, realistische Situation wählen. Reine Rechenaufgaben sind unkritisch. Neue Sachtexte je Thema im Web vergleichen, bevor Schüler es nutzen, und alle, bevor etwas verkauft wird. Werkzeug, Textliste und Ergebnisse liegen in `material/urheberrecht/`, neue Themen dort anschließen.
- **Rechenwege vollständig:** Das Einsetzen steht als eigene Zeile da, danach je Zeile eine Umformung mit Strich, am Ende der Satz mit dem Ergebnis. Was der Tipp ankündigt („Setze die Zielhöhe ein“), muss im Rechenweg zu sehen sein. Für z = a(x − d)² + e gibt es `rueckwaerts` in `quadratische-funktionen/vertiefung.js`.

## Auswahl der Aufgaben (Paul, 18.12.2026)

- Ein System für alle Themen: **„Was möchtest du üben?“** mit höchstens sieben Knöpfen, zuerst „Gemischt“, darunter aufklappbar **„Genauer auswählen“** mit den Aufgabentypen nur dieses Bereichs. Danach Schwierigkeit, Hilfsmittel, Anzahl. Keine Kürzel wie G und H.
- **Ausnahme Lineare Gleichungssysteme (Paul, 24.12.2026):** Die Rechenverfahren müssen sofort zu sehen sein. Deshalb „Alles gemischt“ und zwei Gruppen mit Überschrift: „Rechnerisch lösen“ (alle Verfahren gemischt und die vier einzeln) und „Weitere Themen“ (`GRUPPEN` in `lgs/app.html`, `gruppenWahl` in `shared/auswahl.js`). Sind alle Typen eines Bereichs schon Knöpfe, entfällt dort „Genauer auswählen“.
- **Knöpfe verrutschen beim Anklicken nie** (Paul, 24.12.2026, alle Themen): Der gewählte Knopf wird nur blau, nicht fett, sonst wird er breiter und schiebt andere in die nächste Zeile.
- **Kern und Zusatz (Paul, 21.12.2026, gilt für alle Themen):** Im Hintergrund entstehen weiter viele Generatoren aus der Recherche. Schülerinnen und Schüler sehen zuerst nur die Kernthemen, drei bis fünf je Bereich. „Gemischt“ und ganze Bereiche ziehen nur aus dem Kern. Die Kernliste legt Paul vorher fest. Umgesetzt bei Quadratische Funktionen (Klasse 9, `KERN` in `gen.js`, 22 Typen) und Exponentialfunktionen (31 Typen in `REIHENFOLGE`, Paul 22.12.2026: 27 mit und 23 ohne Logarithmus) und Lineare Gleichungssysteme (Klasse 8, `KERN` in `gen.js`, 11 Typen) und Lineare Funktionen (Klasse 8, 25 Typen, alle Kern). Der Rest steht aufklappbar unter „Weitere Aufgaben“ und ist nur einzeln wählbar. `shared/auswahl.js` trennt beides, sobald Typen `kern: true` haben.
- Exponentialfunktionen: Ab 8 Aufgaben enthält „Gemischt“ weiter eine Situation in vier Teilen, darin kann ein Zusatztyp stehen. „Eigenschaften“ ist bei „Noch nicht“ wählbar und der letzte Schritt der Übersicht, kommt dort aber nicht in „Gemischt“ vor.
- Einzige Ausnahme in „Gemischt“ bei Quadratische Funktionen: ab Standard und ab 6 Aufgaben höchstens eine Anwendung aus `ANWENDUNG`, Teil a bereitet sie mit einem Kerntyp vor.
- **Übersicht (Paul, 21.12.2026):** Wer nicht weiß, was dran ist, öffnet oben in den Einstellungen „Meine Übersicht“ (Name von Paul, 22.12.2026; `uebersicht` in `wege.js`, `?weg=uebersicht`). Sie ist ein eigener Knopf neben Üben, Verstehen und Testen. Sechs Schritte, je Bereich einer mit den drei wichtigsten Aufgaben (`UEBERSICHT` in `gen.js`), zum Einschätzen mit „Kann ich“, „Noch üben“ und „Hatten wir noch nicht“. Nie alles auf einmal zeigen. Aus „Noch üben“ entsteht **„Mein Übungsblatt“**: ein Blatt mit genau diesen Themen, höchstens sechs, das Grundlegende zuerst (`REIHENFOLGE`). Derselbe Knopf steht in der Merkliste. Der Test dient danach der Selbstüberprüfung. Am Ende des Tests steht bei jedem Thema, das noch zu üben ist, „Übungsblatt öffnen“ (`blatt` in `MTI.test`). Leere Aufgaben zählen dort als „zu üben“. Die Übersicht hat bei Exponentialfunktionen sechs Schritte, bei „Noch nicht“ fünf, mit drei bis fünf Aufgaben je Schritt.
- „Das übst du noch“ ist bei Quadratische Funktionen (Klasse 9) und Gleichungssystemen auch Am Bildschirm und im Test wählbar. Wer von „Mein Übungsblatt“ dorthin wechselt, bekommt genau diese Aufgaben (KI-Schüler, 25.12.2026).
- Umgesetzt auf den Seiten Quadratische Funktionen (Klasse 9) und Exponentialfunktionen. Die älteren Themen folgen erst nach Pauls Okay.
- Exponentialfunktionen fragen zuerst „Kennst du den Logarithmus schon?“ (Ja ist voreingestellt). Bei „Ja“ enthält jedes gemischte Blatt eine Exponentialgleichung mit Logarithmus. Bei „Noch nicht“ gibt es stattdessen „Ziel durch Probieren“.
- Anwendungen stehen im passenden Bereich, nicht in einem eigenen.
- Beim Umwandeln von Text in HTML **zuerst an `\n` trennen, dann KaTeX** aufrufen: Die Wurzelzeichen von KaTeX enthalten selbst Zeilenumbrüche, ein `<br>` darin lässt sie verschwinden.

## Hilfe am Blatt (alle Themen, Paul 12.12.2026)

- Klick auf die Aufgabe oder das „?“ öffnet die Hilfe, ein zweiter Klick (oder Esc) schließt sie wieder: ab 1640 px Breite steht sie immer rechts neben dem Blatt, am Laptop (über 900 px) öffnet sie sich links genau am Platz der Einstellungen (die sind solange ausgeblendet), darunter schiebt sie sich von unten hoch. Über dem Blatt steht ein Hinweis darauf. **Das Arbeitsblatt darf sich beim Öffnen und Schließen nicht verschieben.**
- Vier Wege: Erklären lassen · Lösung in Schritten (Tipp, dann Zeile für Zeile bzw. Punkt für Punkt) · Zweites Beispiel · Ganzes Arbeitsblatt.
- Fünfter Weg, wo es passt: **Animation ansehen** (`anim`/`animT` in `view`). Sie öffnet sich in einem **großen eigenen Fenster** über der Seite (Paul: in der Hilfespalte zu klein); Texte haben feste Höhen, damit beim Verstellen nichts wackelt, und der Graph der Aufgabe ist beschriftet. Sie startet bei sin(x) bzw. nennt Lösungen nur als x₁, x₂ und verrät keine Zahlenergebnisse. Zweiter Weg: die Zeile „Animationen“ über dem Blatt öffnet sie **ohne Aufgabe** (`MTH.film`, `MTA.frei`), mit Rätsel zum Nachstellen. Bei „Bewegung reduzieren“ springt sie von Schritt zu Schritt.
- **Zeile „Animationen“ über dem Blatt (Paul, 20.12.2026):** nur die passenden Knöpfe, höchstens drei und am Laptop in einer Zeile, dazu rechts „Alle 9“ bzw. „Weniger“ zum Auf- und Zuklappen; reicht die Breite nicht, steht dieser Schalter neben der Überschrift, nie allein in einer Zeile (`filmWahl` in `shared/animation-laden.js`). Bei einem Bereich stehen die Nummern fest in `FILME` der Themenseite, bei „Gemischt“ und bei einem einzelnen Aufgabentyp entscheiden die Aufgaben auf dem Blatt (`filmOf`). Neue Animationen dort eintragen. Trigonometrische Funktionen haben nur zwei und zeigen immer beide.
- **Immer mit Kontext (Paul, 19.12.2026):** Jede Animation hat über dem Bild den Kasten „Darum geht es“ (`worum`, Text oder `v -> Text`). Er bleibt in allen drei Teilen stehen und sagt in ein bis drei einfachen Sätzen, worum es geht, bei Sachaufgaben mit den eingestellten Zahlen. Nie nur Funktionsgleichungen zeigen. Achsen mit Größe benennen („Stunden“, „Euro“).
- **Erst lesen, dann schauen:** „Weiter“ ändert nur den Text (`t`: Ankündigung oder Frage). Das Bild bewegt sich nach einer Lesepause von selbst (2,5 bis 8 Sekunden je nach Textlänge, Paul 19.12.2026), „Sofort zeigen“ überspringt sie. Danach erscheinen Rechnung (`r`) und Ergebnis (`d`). Der Text in `t` verrät das Ergebnis nicht. `gleich: 1` nur beim Zurückstellen auf den Anfang.
- **Ruhige Vorführung (Paul, 19.12.2026):** Je Klick auf „Weiter“ ändert sich nur eine Sache, also ein Wert im Bild **oder** die nächste Rechenzeile. Höchstens zwei, drei kurze Sätze. Bildteile erscheinen erst, wenn der Text sie nennt (`z`), ein neues Beispiel bekommt einen Namen (`neu`). Regler gibt es erst bei „Selbst probieren“. Der Test prüft das bei allen Animationen mit `MTE`.
- **Rechnungen in Animationen immer untereinander**, nie mit „also“ im Satz: jede Umformung eine Zeile, = ausgerichtet, rechts der Strich (`'$2x = 2$ | ${:}\\,2$'`, Feld `r`). Steigung immer mit m = (y₂ − y₁)/(x₂ − x₁), kein Δ.
- Neue Animationen mit `MTE` bauen (Beschreibung im Kopf von `experiment.js`): immer Vorführung, Selbst probieren, Rätsel. Jeder Schritt erklärt genau eine Veränderung, Schalter haben Wörter statt 0 und 1, Punkte lassen sich im Bild ziehen, ein falsches Rätsel gibt einen Tipp.
- „Verfahren“ bei Gleichungen nennt die Hilfe erst beim Erklären oder im ersten Lösungsschritt, nicht schon beim Öffnen.
- „Lösung in Schritten“: Rechenketten untereinander, jedes = am Zeilenanfang und ausgerichtet (Trig: `kette`/`fein` in `app.html`). Formeln im Erklärtext brechen nie mitten drin um; `\n` im Erklärtext = neue Zeile.
- Grundlagen-Training: eine Hilfe je Aufgabe (a bis d zusammen) mit Erklärung und Rechnung Zeile für Zeile; Texte in `GEXPL` der Themenseite.
- Anklickbar in der Hilfe: Scheitelpunkt, Nullstelle, Schnittpunkt, gegebene Punkte, Steigungsdreieck (wandert an der Geraden entlang), Lösungen einer Sinusgleichung, markante Punkte der Sinuskurve.
- Wertetabelle ↔ Punkt: gestrichelt von der x-Achse zum Punkt und weiter zur y-Achse (Orange, nur am Bildschirm). Auf dem **Aufgabenblatt** wird nichts verraten: dort nur in der Hilfe, auf dem Blatt selbst erst in der Lösungsansicht.
- **Auge in Stufen (Paul, 20.12.2026):** Bei kurzen Aufgaben a) bis d) (Grundlagen-Training aller Themen und Terme) zeigt der erste Klick nur die erste Zeile, der zweite die ganze Lösung, der dritte blendet aus. Einzeilige Lösungen und „Fehler finden“ erscheinen sofort ganz. Die erste Zeile eines Rechenwegs muss deshalb ein brauchbarer Anstoß sein.
- „?“, Markierungen und Rahmen dürfen nie ins PDF oder in den Ausdruck.

## Grundfertigkeiten nachschlagen (Paul, 23.12.2026, bisher Ableitungen, Exponentialfunktionen und Trigonometrie)

- **Gehört in alle Themen der Klassen 10 bis 12** (Paul, 23.12.2026). Bei neuen Themen von Anfang an mitplanen: `grundwissen.js` im Themenordner. Ausnahme: Terme und Rechenregeln, dort sind die Grundfertigkeiten selbst das Thema. Klasse 8 und 9 erst später.
- Idee von Paul: Wörter wie „Potenzgesetze“ oder „Multipliziere zuerst aus“ sind in Aufgabe, Kasten und Hilfe unterstrichen. Ein Klick öffnet ein kleines Fenster (kurz erklärt, Beispiel, selbst üben, ganzes Übungsblatt aus dem Thema Terme), die Aufgabe bleibt stehen. Paul gefällt es. Bei den Ableitungen 18 Fenster (`KARTEN`) für 14 Aufgabentypen.
- Exponentialfunktionen: 22 Aufgabentypen. Der Logarithmus ist nur verlinkt, wo er Werkzeug ist (F08, G04, G05), nie bei F03 bis F05. „Durch eine Dezimalzahl teilen“ erscheint nur ohne Taschenrechner (`karte(d, tr)`). Fehlt ein passendes Übungsblatt, steht im Fenster kein Link.
- Nur Grundfertigkeiten aus früheren Klassen, nie das aktuelle Thema. Von Hand je Aufgabentyp und Stufe festgelegt, höchstens ein Wort je Text.
- Beispiel und Übung haben nie die Zahlen der Aufgabe. Im PDF und im Ausdruck ist nichts unterstrichen, in Tests gibt es keine Verweise.
- Wurzeln immer auch allgemein zeigen: ⁵√(x³) = x^(3/5) und zurück (Paul, 23.12.2026).

## Verstehen, Üben, Testen (Paul, 20.12.2026)

- Je Thema drei Bereiche oben auf der Seite, in dieser Reihenfolge: **Üben** (Auf Papier oder Am Bildschirm), **Verstehen** und **Testen**. Das Arbeitsblatt ist das Hauptprodukt, deshalb steht Üben vorne. Umgesetzt bei Gleichungen lösen und bei Quadratische Funktionen (Klasse 9), die anderen Themen folgen nach Pauls Okay. Voreingestellt ist Üben auf Papier. Welche Teile der Seite zu welchem Bereich gehören, steht in `data-m` (v, p, b, t).
- **Verstehen** (`src/themen/gleichungen/verstehen.js`, `MTG`): „Verfahren finden“ mit den fünf Fragen des Ablaufplans zum Anklicken und Ausprobieren, dazu je Verfahren Erkennen, Vorgehen, Achtung und ein Beispiel in Schritten. Zu jeder Zeile der Lösung sagt ein Satz, was dort passiert. Neue Zeilenarten in `gen.js` brauchen dort einen Satz, der Test meldet fehlende. Die Knöpfe stehen über der Rechnung, damit sie beim Weiterklicken an ihrem Platz bleiben.
- Bei der pq-Formel gibt es die Animation „Zwei, eine oder keine Lösung?“ (`gleichungen/anim.js`): Die Parabel wird nur nach oben geschoben, dazu die Zahl unter der Wurzel. Mehr nicht, eine Fassung mit Mitte und Abstand war Paul zu schwer (20.12.2026). **Animationen zeigen einen einzigen Gedanken.**
- **Testen**: dieselben Aufgaben ohne Hilfe, 3, 5 oder 8, die Aufgabenarten gleichmäßig gemischt. Bis zur Abgabe sind die Einstellungen gesperrt. Danach stehen da: Anzahl richtig, was noch zu üben ist, und je Aufgabe Antwort, Erklärung und Lösungsweg. Keine Note, nichts wird gespeichert.
- Eintippen (Am Bildschirm und Testen) gibt es für Nullprodukt, Umstellen, Ausklammern, pq-Formel und Substitution, einzeln oder gemischt (`antworten.js`, `MTA4`; pq-Formel in `MTPQ`). Nicht für das indirekte Verfahren. Richtig, aber nicht ausgerechnet oder ungenau gerundet, zählt im Test als „Fast richtig“ (Paul ist einverstanden).
- **Test abgeben** geht von jeder Aufgabe aus. Sind noch Aufgaben leer, steht da zuerst, welche (Paul, 20.12.2026).
- **Tipps nennen die Zahlen und Wörter der Aufgabe** (Paul, 20.12.2026), etwa „Haben f und g bei x = 1 beide den y-Wert −3?“ statt „Welche Höhen vergleichst du?“. Bei Quadratische Funktionen stehen die ersten Tipps in `TIPP` (`antworten.js`). Der Lösungsweg am Bildschirm hat dort zu jedem Schritt einen Satz (`wegHTML`).
- **Schrittregel (Paul, 21.12.2026):** immer vom Scheitelpunkt aus: 1 zur Seite und 1² = 1 hoch, 2 zur Seite und 2² = 4 hoch, 3 zur Seite und 3² = 9 hoch, jeweils mal a. Nie von Punkt zu Punkt (1, 3, 5). Beide Achsen haben dabei dieselbe Einheit, nur in Experte (B08) sind sie absichtlich verschieden. B08 zeichnet immer beide Seiten, Basis ohne Faktor a, Standard mit ±2, ±0,5 und −1. Bei „Achsen ergänzen“ (B10) sind sie immer gleich, 1 oder 2 Kästchen je Einheit.
- **Zwei Graphen in einem Bild heißen f und g** und sind so beschriftet, nie A und B (Paul, 21.12.2026). Ausnahme: Ist das Zuordnen selbst die Aufgabe (B11), stehen f(x) = … und g(x) = … im Text, und die Namen am Bild erscheinen erst in der Lösung.
- **Sekante, Tangente, Passante:** Immer erst die gemeinsamen Punkte berechnen (gleichsetzen, pq-Formel), dann aus ihrer Anzahl den Namen folgern (Paul, 20.12.2026).
- Die Leiste mit Üben, Verstehen, Testen und Meine Übersicht bleibt beim Scrollen oben stehen (`.weg.fest`, Paul 21.12.2026), in allen Themen. Darüber bleiben auf jeder Seite auch die drei Reiter stehen (Paul, 28.12.2026), ihre Höhe steht als `--rh` in `reiter.css`. Nur auf sehr flachen Bildschirmen (Handy quer) scrollen sie mit.
- Eingetippt wird nie auf dem Arbeitsblatt. Gerechnet wird auf Papier, eingetippt nur das Ergebnis. Antworten werden nicht gespeichert, nichts wird verschickt.
- **Merkliste (Paul, 21.12.2026):** Neben jeder Aufgabe stehen „Kann ich“, „Noch üben“ und „Hatten wir noch nicht“ (nur auf schmalen Bildschirmen unter dem Blatt, nie im PDF). Ist die Überschrift zu lang, stehen sie rechts in einer eigenen Zeile darunter, und ein Rechenfeld derselben Seite gibt dafür eine Kästchenreihe ab (`MTM.platz()` in `build()`, Paul, 29.12.2026). Was noch nicht dran war, wird nicht zum Üben vorgeschlagen. Gemerkt wird je Aufgabentyp und Schwierigkeit, nur auf dem Gerät. Der Test trägt sein Ergebnis selbst ein. In den Einstellungen steht „Das übst du noch“: zuerst der Knopf „Mein Übungsblatt“ (je Schwierigkeit einer), darunter „Einzelne Themen“ zum Aufklappen. Bis drei Themen ist die Liste offen, sonst zu, damit der Kasten kurz bleibt (Paul, 22.12.2026). Baustein `shared/merken.js` (`MTM`), seit dem 25.12.2026 in allen Themen.
- **Hilfe in vier Stufen:** stimmt noch nicht → Tipp → Fehlerstelle erklären → ganzer Lösungsweg. Der Schüler klickt jede Stufe selbst an. Macht er einen anderen Fehler, beginnt die Hilfe wieder beim ersten Tipp.
- Der Tipp passt zum Fehler: `falsch` in `MTPQ` rechnet typische Fehler nach (Vorzeichen von p oder q, nicht geteilt, p nicht halbiert, Wurzel vergessen) und vergleicht. Passt keiner, hilft die Probe oder der erste Schritt. Tipps nennen nie die Lösungen.
- Richtige Zahl in falscher Form (nicht ausgerechnet, falsch gerundet, gerundet statt mit Wurzel) ist kein Fehler, sondern ein Hinweis. Die Anzahl der Lösungen (keine bis vier) wählt der Schüler selbst, die Reihenfolge ist egal.
- **Quadratische Funktionen (Klasse 9, 20.12.2026, Paul prüft noch):** Eintippen und Testen für 26 Aufgabentypen aus allen sechs Bereichen (`antworten.js`, `MTQ`). Zeichnen und Begründen bleibt auf dem Papier. Was sich in Experte nicht eintippen lässt, kommt höchstens in der letzten passenden Stufe (`max`). Einen Term darf der Schüler in jeder Form schreiben, nur „Ausmultiplizieren“ verlangt die allgemeine Form.
- „Verstehen“ (`verstehen.js`, `MTV`) beginnt dort mit „Was ist gesucht, was ist der erste Schritt?“ zum Ausprobieren und allen Animationen. Je Aufgabentyp: Kasten, Achtung, Animation, Beispiel in Schritten. Neue Zeilen in Lösungen brauchen einen Satz in `R` oder `ALLE`, der Test meldet fehlende. Die Oberfläche steht in `wege.js`. Die Skizze gibt es beim Üben, im Test nicht.
- `?weg=…&typ=E07` oder `&bereich=4` öffnet dort gleich die passenden Aufgaben.
- `?weg=verstehen`, `?weg=bildschirm` und `?weg=testen` öffnen gleich diesen Bereich, `&verfahren=N`, `U`, `A`, `P` oder `S` wählt dazu das Verfahren.

## Dieselbe Leiste in jedem Thema (Paul, 25.12.2026)

- Jedes fertige Thema hat oben **Üben, Verstehen, Testen, Meine Übersicht**, auch wenn ein Teil noch fehlt. Der steht dann als „in Arbeit“ da. Neue Themen von Anfang an mit `shared/leiste.js` bauen, `test/shared/bereiche.js` prüft das.
- Ankreuzen („Kann ich“, „Noch üben“, „Hatten wir noch nicht“) geht überall, am Blatt und in der Übersicht. Alles erscheint in „Mein Bereich“. Bei Gleichungen lösen mischt eine Aufgabe mehrere Verfahren, dort stehen die Knöpfe als Fußzeile im Rechenfeld jeder Teilaufgabe, genau zwei Kästchen hoch, damit das Karo auf einer Linie endet (Paul, 29.12.2026), und ohne das Verfahren zu nennen (`teile` in `merken.js`, Paul, 28.12.2026). Nur bei wenig Platz stehen sie unter dem Blatt.
- Eigene Seiten für Verstehen und Testen haben #1, #8 und #9. Bei den anderen zeigt Verstehen Vorgehen, Achtung, Animation und ein Beispiel in Schritten, Testen fehlt noch.
- Welche Aufgaben in der Übersicht stehen (`uebersicht` in `LEI`), ist bei #3, #4, #7, #10 und #11 ein Entwurf, Paul prüft noch.

## Handy und KI-Schüler (26.12.2026)

- Am Handy springt die Seite gleich zum Blatt bzw. zur Aufgabe (`MTC.schmal`), sonst sieht man zuerst nur Einstellungen. „Blatt vergrößern“ über dem Blatt zeigt eine Spalte in voller Größe, zur anderen wischt man.
- Die Anzahl der Lösungen ist beim Eintippen nie vorausgewählt, das wirkt wie ein Hinweis.
- „Verstehen“ beginnt bei Themen mit mehreren Verfahren mit „Wann brauchst du das?“ (`wann` in `LEI`, bisher Trigonometrie). Der erste Schritt im Kasten hilft schon beim Entscheiden.
- pq-Formel beim Einsetzen: Vor der Wurzel steht −p/2, unter der Wurzel p/2, also −3 ± √(3² − 5).
- **Notwendige und hinreichende Bedingung** (#11): Bei Extrempunkten und Wendepunkten steht erst „Notwendige Bedingung: f′(x) = 0“ und vor der Prüfung „Hinreichende Bedingung: …“. Bei Monotonie, Krümmung und globalen Extrema steht nur „Bedingung“. a) und b) führen nie auf dieselbe Gleichung.
- **Wendepunkte und Extrempunkte mit der nächsten Ableitung** (#11, Paul, 26.12.2026): hinreichend ist f″(x) ≠ 0 bzw. f‴(x) ≠ 0. Der Vorzeichenwechsel kommt nur vor, wenn diese Ableitung 0 ist. Links-Rechts-Wendepunkt (f‴ < 0) oder Rechts-Links-Wendepunkt (f‴ > 0) steht nur da, wenn danach gefragt ist.
- **Offene Intervalle nur als Sonderfall in Experte** (#11, Paul, 26.12.2026): sonst immer abgeschlossen. Ein Definitionsbereich aus zwei Teilen (∪) kommt nicht vor.
- **Keine Stelle, an der ein typischer Fehler dasselbe Ergebnis gibt:** Wurzeln ableiten (D56) nie an der Stelle 1, dort ist 4·√1 = 4/√1.
- **„Hatten wir noch nicht“ führt weiter:** Im Ergebnis der Übersicht steht zu jedem solchen Thema „Erklärung ansehen“ (`erklaeren(id)`). Deshalb braucht jeder Aufgabentyp der Übersicht einen Eintrag unter „Verstehen“, der Test prüft das bei #8.
- **Kasten bei gemischten Blättern:** Haben a) und b) verschiedene Typen, steht „Aufgabe 3a“ und „Aufgabe 3b“ da. Gleiche Schritte hintereinander stehen einmal da („Aufgabe 2 und 3“).
- **Kacheln „in Arbeit“** können mit `schon` in `src/themen.js` auf fertige Blätter verweisen („Schon jetzt üben“). `test/test.js` prüft die Nummern.
- **Tastatur:** Nach einem Klick bleibt der Fokus auf dem Knopf (`seg` in `core.js`), beim Eintippen steht er im ersten Feld.
- **Test:** Halb ausgefüllte Aufgaben nennt er vor der Abgabe eigens, sie gelten nicht als leer.
- **KI-Schüler:** Auf Pauls Wunsch probieren Subagenten in Rollen (Klasse, Gerät, Ziel) die Website im Browser aus, ohne den Code zu kennen, jeder unter eigener Adresse (`http://<name>.localhost:8080/`), damit ihre Speicher getrennt sind. Ihre Hinweise immer selbst nachstellen, bevor etwas geändert wird. Pauls Regeln gehen vor. Echte Schülerinnen und Schüler ersetzt das nicht.

## Testklasse, Konten und Fotoerkennung (Paul, 28.12.2026)

- Erste Nutzer sind ausgewählte Schülerinnen und Schüler, die Paul selbst fragt. Sie bekommen kostenlos ein Konto. Fertig muss dafür nicht alles sein.
- **Was frei ist und was ein Konto braucht (Paul, 28.12.2026):** Vorerst, für die Testklasse, bleibt frei, was heute ohne Anmeldung geht: alle Übungsblätter mit Lösung und PDF, Hilfe, Animationen, Verstehen, Testen, beim Einscannen Text und Liste. Ins Konto kommt nur, was zusätzlich etwas bietet: Fotoerkennung, Abgleich zwischen Geräten, später Lernplan und Fehlerheft. Wie es danach weitergeht, auch bei den Übungsblättern, lässt Paul offen. Nichts sperren und niemandem „für immer kostenlos“ versprechen, bevor Paul entschieden hat.
- Supabase-Projekt `mathe-tonak` in Zürich, `supabase/schema.sql` ist dort eingerichtet (28.12.2026). Freie Registrierung ist aus: Konten legt nur Paul an, mit erfundenem Benutzernamen, ohne E-Mail und echten Namen. Später vielleicht Registrierung mit Klassencode.
- `src/shared/konto.js` (`MTKO`, geprüft von `test/shared/konto.js`) gleicht Merkliste und Favoriten ab: Es vergleicht mit dem Stand des letzten Abgleichs, so bleiben Änderungen von beiden Geräten und Gelöschtes kommt nicht zurück. „Zuletzt geöffnet“ bleibt auf dem Gerät. Beim Abmelden wird das Gerät geleert, der Nächste am selben Computer darf nichts vom Vorigen bekommen. Die Oberfläche steht in `src/mein-bereich/konto.js`.
- `supabase/konten.mjs` legt Konten an (`anlegen 25`), setzt Passwörter neu und zeigt, wer sich zuletzt angemeldet hat. Es braucht `SUPABASE_SECRET` in `.env`. Zettel mit Zugangsdaten landen in `konten/`, nie im Git.
- Die Serverfunktion für die Fotoerkennung fehlt noch.
- **Fotoerkennung mit OpenRouter:** Grenze je Person (Vorgabe 3) und 50 Anfragen am Tag für alle. Bisher nur auf Pauls Rechner: `node serve.js`, dann `/vorschau/mein-bereich/`. `src/klassenarbeit/lokal.js` fragt `serve.js`, nur dort ist der Key bekannt (`.env`, Vorlage `.env.beispiel`). Auf der Website steht davon nichts, der Test prüft das.
- **Nie einen geheimen Key** in `src/`, `docs/` oder ins Repository.
- `src/impressum/` enthält Impressum und Datenschutz. Sobald sich ändert, was gespeichert oder verschickt wird, vor dem Veröffentlichen dort, bei „Für Eltern“ und in der Anleitung anpassen. Solange `[[…]]` darin steht, warnt `node build.js`, dann nicht pushen.

## Drei Reiter (Paul, 25.12.2026)

- Sortiert nach der Frage, mit der jemand kommt: **Übungsblätter** („Ich kenne mein Thema“), **Klassenarbeit** („Ich habe ein Blatt oder schreibe bald eine Arbeit“), **Mein Bereich** („Was übe ich als Nächstes?“). Alles, was jemand einscannt oder markiert, landet in „Mein Bereich“.
- **Platzhalter „in Arbeit“:** höchstens zwei je Reiter, immer unter dem, was schon geht („Das kommt noch“), ein Satz, kein Datum. Bisher: Foto direkt erkennen, Lernplan bis zum Termin.
- **„Mein Bereich“ ruhig halten (Paul, 28.12.2026):** Für eine 7. Klasse war alles auf einmal zu viel. Offen steht nur „Heute üben“. „Das übst du noch“ und „Deine Blätter“ sind zugeklappt, bei mehreren Themen auch jedes Thema. Das Konto ist ein Knopf oben rechts. Kein Einleitungstext, keine Platzhalter. Neues kommt nur dazu, wenn es zugeklappt bleibt.
- **Weg zurück (Paul, 28.12.2026):** Die drei Reiter stehen auch auf jeder Themenseite (`shared/reiter-themen.html`), bei „Mein Bereich“ angemeldet mit Benutzername, auf jeder Seite (`kontoName` in `theme-head.js`).
- **„Heute üben“ ohne Ablenkung (Paul, 28.12.2026):** Während der Runde sind Kopfzeile, Reiter und Fußzeile ausgeblendet, nur „Beenden“ führt hinaus. Jede Aufgabe ersetzt die vorige im Verlauf, „Zurück“ im Browser führt deshalb immer zu „Mein Bereich“. „Als Übungsblatt“ daneben öffnet ein Blatt aus der Liste, jeden Tag aus einem anderen Thema.
- **Heute üben, 10 Minuten (26.12.2026):** steht in „Mein Bereich“ ganz oben. Drei Aufgaben aus der Merkliste, auch aus verschiedenen Themen: eine aus „Kann ich“ zur Wiederholung, zwei aus „Noch üben“. „Kann ich“ kommt erst eine Woche nach der Markierung wieder dran (Paul, 26.12.2026, `PAUSE` in `heute.js`). Was am längsten nicht markiert wurde, kommt zuerst dran. Erst selbst rechnen, dann die Lösung ansehen, dann „Kann ich“ oder „Noch üben“ wählen. Die Runde steht nur in der Adresse, gespeichert wird sie nicht. Jeder Aufgabentyp muss deshalb allein verständlich sein, mit allen Bildern und Tabellen, von denen der Text spricht (`leer` in `LEI`).
- „Zuletzt geöffnete Blätter“: höchstens acht. Ein Blatt zählt, wenn es über seine Nummer geöffnet, als PDF gespeichert oder 30 Sekunden angesehen wurde oder jemand darauf Hilfe, Skizze oder Lösung öffnet, nicht beim Durchklicken der Einstellungen.
- **Favoriten (Paul, 25.12.2026):** Der Stern neben „Neues Blatt“ merkt genau dieses Blatt. In „Mein Bereich“ stehen Favoriten unter „Deine Blätter“ über den zuletzt geöffneten. Wer den Stern wegnimmt, findet das Blatt darunter wieder.
- **Suche nach Klassen (Paul, 25.12.2026):** Die gewählte Klasse steht zuerst, dann die Klassen daneben, alles Weitere zugeklappt. Niemand soll in Klasse 7 nach „Funktion“ suchen und Oberstufe sehen (`gruppen` in `shared/suche.js`).
- **Animationen nach Klassen (Paul, 25.12.2026):** erst die Klasse anklicken, dann das Thema aufklappen, dann die Animation öffnen. Nie alle auf einmal zeigen.
- Typen aus #3, die es schon in Klasse 8 oder 9 gibt, haben im Verzeichnis `w: 1`: Sie stehen in Liste und Suche, die Erkennung schlägt sie nie vor.
- Jede neue Animation in `src/animationen/liste.js` eintragen, der Test meldet fehlende. Der Link `…/9/quadratische-funktionen/?film=4` öffnet eine Animation direkt, auch als QR-Code.
- „Für Eltern“ steht unten auf jeder Seite und spricht Eltern mit „Sie“ an. `test/shared/bereiche.js` prüft Reiter, Platzhalter, Suche und Links.
- **Anleitung (Paul, 26.12.2026):** erklärt Üben, Verstehen, Testen, Meine Übersicht, die Einstellungen und die Zeichen am Blatt. Wer Knöpfe umbenennt oder „Testen“ in weiteren Themen fertigstellt, passt sie mit an. Der Test meldet Knopfnamen, die es auf der Website nicht mehr gibt. **Aufbau (28.12.2026, Paul prüft noch):** Offen stehen nur die vier Schritte und die drei Reiter mit Bild (Paul, 28.12.2026) und „Was möchtest du gerade?“ (ein Satz, dazu der passende Knopf), alles Weitere ist zugeklappt. Auch jemand aus Klasse 5 soll sie verstehen. Neues kommt nur zugeklappt dazu.

## Klassenarbeit: Arbeitsblatt einscannen (25.12.2026, Paul prüft noch)

- Eigener Reiter, nicht in den einzelnen Themen: Ein Blatt mischt oft Themen, und wer es einscannt, kennt das Thema vielleicht nicht.
- **Keine Fachfragen (Paul, 28.12.2026):** Wer ein Blatt einscannt, kennt die Fachwörter oft noch nicht. Die Seite entscheidet selbst, auch Unsicheres und alle Typen einer kombinierten Aufgabe sind angekreuzt. Die Übersicht zeigt jeden Typ einmal mit einer Beispielaufgabe, wegnehmen ist leichter als auswählen. Themen und einzelne Aufgaben sind zugeklappt, zu sehen ist nur die Anzahl und „Zum Üben übernehmen“: Niemand soll sich durchklicken müssen.
- **Liste nach dem Übernehmen (Paul, 28.12.2026):** Zu sehen sind nur die Übungsblätter, jedes mit der Zahl seiner Aufgabentypen. Zugeklappt darunter: was auf den Blättern ist. **Alle erkannten Typen kommen auf die Blätter, auch Zusatztypen:** Kern und Zusatz ist Pauls Auswahl, was eine andere Lehrkraft aufs Blatt schreibt, ist für ihre Klasse Pflicht. Nur ein einzelner Rest einer Schwierigkeit steht als „Dazu als einzelnes Blatt“ da. `blaetter` in `scannen.js` verteilt gleichmäßig.
- **Kombinierte Aufgaben im Text:** `auftraege` in `scannen.js` zerlegt „Berechne … und zeichne …“ in einzelne Aufträge. `KURZ` hilft bei kurzen Aufträgen wie „Berechne die Nullstelle“. Gemessen wird mit `test/daten/kombinierte-aufgaben.js`, auf Satz B nie abstimmen.
- Ablauf: einscannen → Übersicht „Darum geht es auf deinem Blatt“ → weiter zu „Mein Bereich“, „Das übst du noch“ mit passenden Blättern. Es ist dieselbe Merkliste wie auf den Themenseiten. Themen ohne Merkliste nutzen schon den Namen, den sie später bekommen.
- Die Website erkennt nur Text, auf dem Gerät und ohne Anfrage nach außen. Fotos direkt erkennen ist dort „in Arbeit“, weil dafür ein Server und ein KI-Anbieter nötig wären.
- Private Fassung mit Fotoerkennung und Liste auf einer Seite: `docs/vorschau/mein-bereich/`, private Claude-Seite https://claude.ai/artifact/Mgju3VqNP4kuELaHmFNUXT (slug `a7833774-d613-47ad-9d8d-74dc3b8058da`, Fähigkeit `sample` mit Bildern), nie freigeben. Beim Veröffentlichen eines Themas dessen Kennung in `FERN` (`build.js`) ergänzen.
- Neue Themen erscheinen von allein. Stichwörter in `worte.js` verbessern die Erkennung, Themen ohne Übungsblätter stehen in `FEHLT` (`scannen.js`) und werden dort gestrichen, sobald es sie gibt.
- Ein gemeinsames Blatt aus mehreren Aufgabentypen gibt es nur bei #6, #8 und #9, sonst ein Blatt je Aufgabentyp.

## Skizzen zu Sachaufgaben (alle Themen, Paul 19.12.2026)

- **Bei jeder neuen oder geänderten Sachaufgabe die Skizze gleich mitdenken.** Immer mit Skizze: Lage, Längen und Höhen in einer Figur (Brückenbogen, Zaun an einer Mauer, Rechteck mit unbekannter Seite, Steigung, Riesenrad, Wasserstand), dazu alle Aufgaben zu Dreiecken, Körpern und zur Lage im Raum. Keine Skizze: Kosten, Tarife, Prozente, reine Anzahlen. Dort helfen Tabelle, Graph oder Zeitstrahl mehr.
- **Planfigur:** Die Skizze zeigt, was gegeben (grün) und was gesucht (orange, mit „?“) ist, und zwar genau an der Stelle, die in die Rechnung eingesetzt wird. Wörter und Zahlen stimmen mit dem Aufgabentext überein.
- **Sie verrät nie das Ergebnis.** Würde man die Antwort am Bild sehen (passt oder passt nicht, größer oder kleiner), wird diese Größe nicht maßstabsgetreu gezeichnet, und das steht darunter. Die maßstäbliche Skizze mit den berechneten Werten erscheint erst am Ende der Lösung.
- Ist das Skizzieren oder die Wahl der Achsen selbst die Aufgabe, zeigt die Hilfe nur die Situation ohne Achsen bzw. ohne Verlauf.
- Bei Höhe über Zeit (Wurf, Rakete) keine Flugbahn zeichnen, sondern den Graphen mit beschrifteter t-Achse: Sonst wird die Kurve mit dem Weg verwechselt.
- Die Maße der Aufgabe müssen in der Wirklichkeit vorkommen können, die Skizze macht Unsinn sofort sichtbar.
- Ort: direkt am Blatt über den **Stift zwischen „?“ und Auge** (nur bei Aufgaben mit Skizze, öffnet das große Fenster), in der Hilfe als „Skizze ansehen“ (`skizze` in `view`) und neben „Lösung in Schritten“, damit Aufgabe und Rechnung sichtbar bleiben; „Skizze vergrößern“ öffnet das große Fenster. Schrift im SVG so groß, dass sie bei 240 px Breite lesbar ist. Neue Skizzen mit dem Baustein `MTZ` bauen (`src/shared/skizze.js`: Maßpfeile, Punkte, Brückenbogen, Zaun), je Thema verbindet `skizzen.js` Aufgabe und Skizze. `test/shared/skizze.js` prüft, dass vor der Rechnung nur Zahlen aus dem Aufgabentext im Bild stehen und am Ende alle Ergebnisse. Welche Aufgaben noch eine Skizze brauchen, steht in `ROADMAP.md`.

## Didaktische Regeln (Terme und Rechenregeln)

Steckbrief: Claude-Dokument „mathe-tonak – Steckbrief Terme und Rechenregeln“ (https://claude.ai/artifact/Wb6ggJU26h4QAuSM1GArxT). Pauls Festlegungen vom 13.12.2026:

- Typen T1 Brüche · T2 Zusammenfassen · T3 Klammern auflösen · T4 Klammer mal Klammer · T5 Ausklammern (wichtig) · T6/T7 binomische Formeln vorwärts/rückwärts · T8 Bruchterme (ab Experte mit Definitionsmenge) · T9 Potenzgesetze · T10 negative · T11 Wurzelgesetze · T12 gebrochene Exponenten · T13 Termwerte (Einsetzen). Kein „Nenner wurzelfrei machen“.
- Bereiche: Gemischt, Terme (T2–T5), Binomische Formeln (T6, T7), Brüche (T1, T8), Potenzen und Wurzeln (T9–T12), Einsetzen (T13). Auf Bereichs-Blättern kommt die letzte Aufgabe aus einem anderen Bereich (Wiederholung).
- Aufgabenart Rechnen / **Fehler finden** (Rechnung mit nummerierten Zeilen, genau eine falsch, danach folgerichtig weitergerechnet; Lösung: Zeile, Grund, richtige Rechnung) / Beides (2 Fehler-Aufgaben).
- Anzahl 4 · 6 · 8 · 12 (Standard 4). **Teilaufgaben je Aufgabe 2 oder 4** (Paul, 13.12.2026; in der Blattnummer): bei „Gemischt“ sind 2 voreingestellt (viele verschiedene Typen zur Wiederholung, a) und b) nebeneinander in 80 mm), bei einem Bereich 4. Fehler finden hat immer zwei. Variablen x, y, z, a, b, c gemischt. Ohne Taschenrechner.
- Kasten „So gehst du vor“ mit den Regeln des Bereichs ist eine Einstellung (nicht in der Blattnummer, nur im `localStorage`). Die Blattnummer enthält zusätzlich Blätter mit nur einem Typ für die Hilfe „Ganzes Arbeitsblatt“.
- **Gemeinsamer Baustein (Paul, 13.12.2026):** Das Grundlagen-Training der anderen Themen kommt aus `MTT` (`MTT.grund(R, typ, d, {v:'x', noGap:true})`). Gleichungen nutzt T1–T7, T9, T11; Funktionen die binomischen Formeln (T6, Experte T7) und behält Steigung, Funktionswert, pq-Wurzel, Gleichung; Trigonometrie behält Bogenmaß, π und Klammern mit π. Eine Änderung am Baustein ändert also auch Blätter dieser Themen (Schnappschüsse!).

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

## Didaktische Regeln (Lineare Funktionen, Klasse 8, #7)

- Seit dem 22.12.2026 eigener Generator und eigene Seite in `src/themen/lineare-funktionen/`, unabhängig von Klasse 10 (#3). 25 Kerntypen `LF06` bis `LF74`, die Zahl ist die Nummer im Katalog. Alle 75 Stufen von Paul freigegeben. Sechs Bereiche: Was ist linear?, Mit der Gleichung rechnen, Zeichnen und ablesen, Gleichung aufstellen, Zwei Geraden, Sachaufgaben.
- Nicht verwechseln: L1 bis L24 sind die Typen aus Klasse 10. Tabellen mit Lücken, „Fehler finden“ und die Sachaufgaben in vier Teilen gibt es nur noch dort, für Klasse 8 können sie später Zusatz werden.
- **Neue Typen immer hinten an `types` anhängen**, ihre Stelle steckt in der Blattnummer. Immer f(x), kein Wechsel zu y, kein Taschenrechner.
- Bilder stehen als `graph` in der Aufgabe (`vor`: `bild` = gegeben, `leer` = nur Achsen, `karo` = Achsen ohne Zahlen, die Einteilung ist Teil der Aufgabe), Wertetabellen als `tab`. `bilder.js` zeichnet beides. a) und b) haben denselben Ausschnitt (`gleichGross`). Jedes Zeichenfeld ist 80 mm breit wie das Rechenfeld, darunter steht „Rechnung“ (Paul, 23.12.2026: sonst ist unklar, wo gezeichnet und wo gerechnet wird).
- Beginnt ein Bild erst rechts von x = 0, steht links nur eine Skala ohne Pfeil (`rand` in `koord.js`). Sonst sähe der Bildrand wie die y-Achse aus, und man läse dort ein falsches n ab.
- LF18 Experte hat vier Hilfen vor der Lösung (`hilfen`), weil die Aufgabe schwer ist (Paul).
- `test/themen/lineare-funktionen.js` liest nur Text, Tabelle und Bild und rechnet jede Zeile nach.

## Didaktische Regeln (Lineare Gleichungssysteme, Klasse 8, #9)

- **Einheitliches Lösungsbild (Paul, 23.12.2026)**, bei allen Verfahren und Sachaufgaben: beide Gleichungen untereinander, rechts mit Strich die Umformung (`| · 3`, `| I′ + II′`, `| I = II`, `| I in II`), Trennstrich, dann I′ und II′.
- **Gleichungen eng zusammen** (Paul, 24.12.2026): = steht unter =, aber zwischen den Gliedern einer Gleichung ist nie eine Lücke wie in einer Tabelle. Nur im System selbst (I und II direkt untereinander) steht x unter x und y unter y.
- **Ohne Namen, sobald nur noch eine Variable übrig ist** (Paul, 24.12.2026): I, II, I′ und II′ stehen nur vor Gleichungen des Systems. Nach dem Verrechnen, Gleichsetzen oder Einsetzen geht es ohne Namen weiter, auch bei 0 = 4. II″ und II‴ gibt es nicht mehr.
- Aufbau: Die Generatoren schreiben Zeilen wie `II' $…$` und `---` (Kopf von `gen.js`), `loesung.js` und `loesung.css` richten sie aus. Blätter der Version 1 behalten ihren alten Lösungsweg.
- **Drei Variablen (C5a, C5b, C5c):** Basis und Standard nennen den ersten Schritt („Beginne mit I + II und I − III.“), Experte nicht (Paul, 26.12.2026).
- `test/themen/lgs.js` rechnet jede Umformung hinter dem Strich nach und prüft, dass Probe und Einsetzen untereinander stehen.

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

## Didaktische Regeln (Trigonometrische Funktionen)

Vollständiger Steckbrief (Aufgabentypen S1–S5, Stufen, Zahlenbereiche): Claude-Dokument „mathe-to – Steckbrief Trigonometrische Funktionen“ (https://claude.ai/artifact/ALhk5Bb6joCjcFzr5U6zuP). Pauls Festlegungen vom 12.12.2026:

- Typen: S1 Ablesen, S2 Zeichnen, S3 sin(x) = c (ab Standard auch sin(2x) = c), S4 a·sin(x) + d = c, S5 Modellieren (in jeder Stufe). **Standard = Testniveau.**
- **Parameter je Stufe (Paul, 14.12.2026)** beim Ablesen und Zeichnen: Basis genau zwei von a, b, d (kein c); Standard zwei oder drei, c und d nie zusammen; Experte alle vier. b immer als Bruch `b = 2π/p` bzw. `p = 2π/b`, nie mit „:“.
- Immer **f(x) = a·sin(b·(x + c)) + d** mit b > 0, Startpunkt x₀ = −c (steigend durch die Mittellinie), beim Ablesen möglichst nah an 0. Zeichnen mit fünf markanten Punkten (p/4), **ohne** Wertetabelle.
- Gleichungen: x₁ = sin⁻¹(…), x₂ = π − x₁, dann + k·2π. Vielfache von π exakt, sonst 2 Nachkommastellen. √2 und √3 kommen nicht vor.
- **Faire Rundung:** Es werden nur c-Werte gezogen, bei denen Weiterrechnen mit dem gerundeten x₁ dasselbe Ergebnis gibt.
- **Antwortsatz nur beim Modellieren und ganz kurz**, auch in der Lösung.
- **Taschenrechner immer erlaubt** (Paul, 12.12.2026), keine Einstellung dafür. Auf dem Blatt steht „Taschenrechner (auf RAD stellen)“.
- Ablesen und Zeichnen: rechts neben dem Koordinatensystem eine **schlichte Tabelle** für d, a, p, b … (oben und unten bündig, dünne graue Linien, ohne Kopfzeile und ohne Farbe), die Gleichung in einem eigenen Kasten. Keine frei stehenden Lücken.
- Nach Änderungen an den Zahlenbereichen das lokale Prüfskript in `material/trig-funktionen/` ausführen (Erklärung steht dort).

## Didaktische Regeln (Trigonometrie, Klasse 10, #4)

- 19 Typen, alle Stufen von Paul freigegeben am 24.12.2026, davon 17 Kern. C04 und D03 sind seit dem 26.12.2026 Zusatz (Paul) und stehen nicht in „Meine Übersicht“: A01, A02, A03, A06 (Sinus, Kosinus, Tangens), B01, B02, B03, B04, B06 (Rechtwinklige Dreiecke), C01 bis C04 (Sinussatz), D01 bis D05 (Kosinussatz und Lösungsweg) und D07. Die Bereiche Flächeninhalt sowie Messen und Anwenden stehen schon in `blocks`, haben aber noch keine Typen und erscheinen deshalb nicht.
- **Neue Typen immer hinten an `types` anhängen, `blocks` nie ändern.** Beides steckt in der Blattnummer.
- Keine Einstellung zum Taschenrechner. `mitTr` entscheidet je Typ und Stufe, auf dem Blatt steht dann „Taschenrechner (auf DEG stellen)“.
- Ergebnisse genau oder auf zwei Nachkommastellen, mit Einheit. Gerechnet wird mit ungerundeten Werten. Es werden nur Zahlen gezogen, bei denen Weiterrechnen mit gerundeten Werten dasselbe Ergebnis gibt.
- Kosinussatz: In der Rechnung stehen die Längen ohne Einheit („Alle Längen stehen in cm.“), das Ergebnis mit Einheit.
- Basis B01 und B02: a) glatt mit 30°, b) mit einem anderen Winkel. B03 Basis a) mit 45°.
- Keine Geometriesoftware. Bei A03 Standard stehen zwei fertige Dreiecke auf dem Blatt.
- In Experte haben A03, B01 und B02 keine Skizze auf dem Blatt, nur in der Hilfe. Skizzen vor der Lösung taugen nie zum Nachmessen.
- C02, C03 und D05 sind immer eindeutig. Mehrere Lösungen gibt es nur bei C04 (kein, ein oder zwei Dreiecke). Dort lässt die Skizze die dritte Ecke offen und zeigt erst am Ende beide Lagen.
- D04 „Lösungsweg auswählen“: Der passende Satz steht erst in der Lösung, auch Kasten und Tipp nennen ihn nicht.
- **D07 „Seite oder Winkel berechnen“ (Paul, 24.12.2026):** Aufgabe, Überschrift, Kasten, Tipp und Skizze verraten nie, welcher Satz passt. Die Lösung beginnt mit der Entscheidung und ihrem Grund. a) und b) wechseln zwischen Sinussatz und Kosinussatz. Skizze auf dem Blatt nur in Basis.
- Eigener Knopf **„Sinussatz oder Kosinussatz?“** für D04 und D07 (`GRUPPE` in `gen.js`). Er ist kein Eintrag in `blocks`, sondern hat die feste Nummer 99, weitere Gruppen zählen von dort abwärts. D07 kommt auch in „Gemischt“ vor, aber nicht im Bereich „Kosinussatz und Lösungsweg“, weil dessen Überschrift den Satz verraten würde.
- `test/themen/trigonometrie.js` liest nur den gedruckten Text und die Skizze und rechnet unabhängig vom Generator nach.

## Design der Blätter

- A4, Ränder oben 20 mm, unten 15 mm, links/rechts 20 mm. Kopfzeile: links „Mathematik Klasse 10“, Mitte Thema, rechts „**mathe-tonak**: #1-482193“ (auf der Lösung „Lösung · mathe-tonak: #…“), Linie 0,6 pt.
- Titel groß und fett, darunter klein Schwierigkeit und Hilfsmittel. Kein Name, kein Datum.
- Kasten „So gehst du vor“ (blauer Rahmen #2d69af, hellblauer Hintergrund) ist optional.
- Rechenfelder: 5-mm-Karos, **nur ganze Kästchen**, 80 mm breit (zwei nebeneinander) bzw. 40 mm (Grundlagen, vier nebeneinander). „Verfahren: ____“ unter der Aufgabe.
- **Polynomdivisionen immer über die ganze Breite** (170 mm) und dafür flach (Paul, 15.12.2026); die Felder werden gleichmäßig auf die Seiten verteilt, bei „Nur Division“ wächst das Grundlagen-Training mit.
- `build()` jeder Themenseite endet mit `MTS.nachSchriften(build)`: Beim ersten Öffnen wird sonst mit der Ersatzschrift gemessen, und Feldbreiten stimmen nicht.
- **Jede Seite füllen:** freier Platz geht in die Rechenfelder. Keine halbleeren Seiten.
- Aufgabenblätter schwarz-weiß mit wenig Blau als Akzent; Lösungen dunkelblau (#0f2a78). Auf dem Lösungsblatt liegt ein weißer Schleier über dem **ganzen** Karofeld (60 %), die Linien sind nur ganz fein zu sehen; kein weißer Hintergrund je Zeile. Koordinatensysteme behalten ihr normales Karo.
- **Lösungen nutzen den Platz (Paul, 12.12.2026):** `MTS.fillSol` macht die Musterlösung in allen Themen bis 1,25-fach größer und die Zeilen luftiger, wenn im Rechenfeld viel frei ist (Felder nebeneinander gleich groß). Breite Rechenfelder: knappe Felder in zwei oder drei Spalten, große Felder eine beschriftete Zeile je Rechnung (Mittellinie, Amplitude, Periode …). Neue Themen rufen `MTS.fillSol('pages')` in `applyView` auf.
- Schrift auf dem Blatt: KaTeX_Main (Computer-Modern-Optik wie LaTeX).
- Koordinatensysteme (`MTK`): π-Achse als π/2, π, 3π/2, 2π (π steht **im Zähler**, ebenso in allen Aufgaben und Lösungen). Bei 1 Einheit = 5 mm keine „0“ am Ursprung (zu eng), ab 1 cm schon.

## LaTeX-Vorgaben (Ordner `latex/`)

- Immer **vollständige, direkt kompilierbare** Dokumente liefern (mit Präambel).
- `top=20mm` mindestens. Kein `tabularx`, kein `colortbl`/`\rowcolor` (Fehler in Pauls Installation), nur einfache `tabular`.
- Dezimalkomma mit `icomma`, ohne geschweifte Klammern (`1,5`). Negative Basen in Klammern: `(-3)^2`.
- Lösungsblätter im gleichen Layout wie das Aufgabenblatt, Lösungen in die Rechenfelder, schülernah formuliert.
- Zeitangaben im Format `4'`.

## Offene Aufgaben

Die vollständige, nach Bereichen sortierte Liste steht in **`ROADMAP.md`** (Themen, Design, Technik, Funktionen für Schüler und Lehrkräfte, Umfrage Oberstufe, Datenschutz). Erledigtes dort abhaken, Neues dort eintragen.

Vorgehen je neuem Thema, immer nur eines (Paul, 22.12.2026): Recherche mit ChatGPT → prüfen und übernehmen → Paul legt Kern und Stufen fest → Generatoren für den Kern mit Test und Seite → Claude prüft selbst (siehe Prüfbereich) → Zusatz. Eigene Arbeitsblätter legt Paul in `material/<slug>/`.

## Recherchen, Kataloge und Sequenzen (22.12.2026)

- Alles liegt in `material/recherchen/`, auf Pauls Rechner und in einem privaten Repository, **nicht in diesem**. Zuerst dort `README.md` lesen: Ablauf, Befehle, Dateien. Inhalte nicht in dieses Repository kopieren.
- „Übernimm die neue Recherche“: Datei in `eingang/` mit `werkzeuge/uebernehmen.mjs` prüfen, Aufgaben und Lösungen fachlich nachrechnen, dann mit `--schreiben` übernehmen. Danach immer mit `werkzeuge/sichern.mjs` sichern, ohne Nachfrage (Paul, 23.12.2026). Das Ziel ist ein eigenes privates Repository, die Regel zum Pushen gilt nur für die Website.
- **Vor dem Bauen eines Generators** den Eintrag in `<thema>/katalog.json` lesen: Stufenmerkmale, Fehler, Tipp, Skizze, Antwortformat. Ohne Pauls Freigabe der Stufen nicht bauen. Danach den Generatorstand mit `entscheiden.mjs` eintragen.
- Kennungen wie `quadratisch-F09` nie ändern. Freigaben setzt nur Paul.
- **Sequenzen:** Der Katalog enthält je Lernziel Voraussetzungen, Reihenfolge, Phase und Zeitbedarf. Daraus entstehen Unterrichtssequenzen (`<thema>/sequenzen/`), die das Werkzeug gegen den Katalog prüft. Muster ist Quadratische Funktionen, Klasse 9 (Entwurf, Paul prüft noch).

## Prüfbereich (Paul, 21.12.2026)

Hier sieht Paul alle Aufgabentypen didaktisch durch, auch am Handy. Nur für Paul, nicht für Schüler, nicht auf GitHub Pages.

- **Private Claude-Seite „Aufgaben prüfen“:** https://claude.ai/artifact/AALFKwJizkhtveuFNJzn17 (slug `4a2fcda2-7735-4a73-8502-756fcb6322f2`). Nie freigeben oder öffentlich machen, außer Paul will es. Bisher Quadratische Funktionen (Klasse 9), Exponentialfunktionen, Lineare Gleichungssysteme (Klasse 8), Ableitungen, Lineare Funktionen (Klasse 8) und Trigonometrie, oben unter „Thema“ wählbar. Direktlinks: `#a02` für das erste Thema, sonst mit Thema davor (`#exponential-a02`).
- **Bewertungen lesen:** Datenbank der Seite, Sammlung `bewertungen` (`db_query` mit `urteil` = `ueber`, alle Notizen mit `db_list`, auch Notizen ohne Urteil abarbeiten). Schlüssel `<slug>_<typ>_<Stufe 0–2>`, Notizen für alle Stufen unter `<slug>_<typ>_alle`, Felder `urteil` (`gut`, `ueber` oder leer), `notiz`, `spur`, `beispiel` (`zufall`, `tr` für `MT.oneTask`). Notizen nicht ins Repository kopieren, es ist öffentlich.
- **„Noch offen“ und „Schon bewertet“ (Paul, 22.12.2026):** „Noch offen“ zeigt nur Stufen, zu denen es weder Urteil noch Notiz gibt. Alles andere steht unter „Schon bewertet“, dort führt „Geänderte noch einmal ansehen“ durch geänderte Stufen und solche mit Notiz ohne Urteil. Paul will zuerst alles einmal sehen, geänderte Aufgaben dürfen sich nie dazwischenschieben. Ist ein Thema durch, geht es ohne Filter im nächsten weiter.
- **Paul bewertet wenig (Paul, 26.12.2026, geht allem anderen in diesem Abschnitt vor):** Paul möchte am Aufbau der App arbeiten, nicht Aufgaben bewerten. Claude prüft neue und geänderte Aufgaben selbst: nach den Regeln dieser Datei, mit Beispielen aus allen Stufen, im Browser und mit den Tests. Nie bitten, ein Thema oder geänderte Stufen durchzusehen. Ein Thema gilt ohne Pauls Durchsicht als fertig.
- **„Entscheiden“:** Der erste Bereich, voreingestellt. Hier steht nur, was allein Paul entscheiden kann (Kern oder Zusatz, zwei gleich gute Wege), höchstens drei Fragen je Thema in `src/vorschau/pruefen/vorpruefung.js`. Leer ist der Normalfall. Beantwortetes löschen, nie Pauls Notizen dorthin kopieren. `test/shared/vorpruefung.js` prüft Typ, Stufe und Anzahl.
- „Zuerst prüfen“, „Noch offen“ und „Schon bewertet“ gibt es weiter, aber nur, wenn Paul von sich aus hineinsieht. `zuerst` im Anschluss nennt je Thema fünf verschiedene Typen.
- **Geltung einer Notiz:** Feld `geltung`: `aufgabe` (oder leer) = nur diese Aufgabe, `thema` = auf ähnliche Aufgaben im Thema übertragen, `alle` = auf alle Themen übertragen und als Regel in dieser Datei festhalten, damit sie auch für neue Themen gilt.
- **Bedienung (Paul, 22.12.2026):** „Passt“ speichert und springt zur nächsten offenen oder geänderten Stufe desselben Typs, danach zur nächsten Aufgabe desselben Bereichs. „Ändern“ öffnet die Notiz, dann „Speichern und weiter“. Bestätigt Paul eine geänderte Aufgabe mit „Passt“, wandert die alte Notiz von `notiz` nach `erledigt`.
- Typen mit `aus: true` (bisher A07) sind auf der Themenseite und hier nicht mehr wählbar, ihre Blattnummern gelten weiter.
- **„Arbeite die Liste ab“:** 1. Alle Bewertungen mit `db_list` lesen. Offen sind Notizen und das Urteil `ueber`. Erledigt ist eine Notiz, wenn die Aufgabe im Generator schon dazu passt: zuerst mit `oneTask` nachsehen. 2. Jede offene Notiz umsetzen, auch bei Urteil „gut“, und zwar in Generator, Kasten, Tipps, „Verstehen“ und Eintippen. Danach nach `geltung` auf die übrigen Aufgaben übertragen und Paul nennen, welche sich dadurch geändert haben, besonders solche mit „Passt“. Blätter der Version 1 bleiben gleich. 3. Tests ergänzen, testen, bauen, im Browser prüfen, committen, Seite neu hochladen, nicht pushen. 4. Paul je Notiz kurz sagen, was sich geändert hat, mit Link. Was unklar ist, am Ende gesammelt fragen, nicht zwischendurch.
- **Nächsten Schritt von sich aus nennen (Paul, 23.12.2026):** Nach jedem Abarbeiten der Liste prüfen, ob im Thema alle Kernaufgaben angesehen sind und keine Notiz mehr offen ist. Dann als Nächstes anbieten, was dem Thema noch fehlt: Meine Übersicht, Merkliste, Verstehen, Eintippen und Testen.
- **Nach dem Überarbeiten** das Urteil nicht selbst ändern: Der Fingerabdruck (`spur`) aus Beispielen, Kasten und Tipp passt nicht mehr, und die Seite zeigt „seitdem geändert“. Paul muss nicht noch einmal nachsehen. Änderungen nur an der Zeichnung erkennt der Fingerabdruck nicht.
- **Immer aktuell halten (Paul, 22.12.2026):** Jeder Chat lädt die Seite von sich aus neu hoch, sobald er etwas geändert und committet hat, das dort zu sehen ist: Generator, Kasten, Tipps, Zeichnungen oder Skizzen eines angeschlossenen Themas, die gemeinsamen Bausteine oder der Prüfbereich selbst. Paul muss nicht danach fragen. Vorher bauen und testen. Liegen offene Änderungen eines anderen Chats an diesen Dateien im Ordner, nicht hochladen, sondern Paul Bescheid geben. `base_version` immer frisch mit `get_artifact` holen. Wer nicht hochladen kann (zum Beispiel Codex), sagt es Paul und trägt es in `ROADMAP.md` ein, der nächste Chat holt es nach. Ein neues Thema wird angeschlossen, sobald seine Generatoren fertig sind.
- **Neu hochladen:** `node build.js`, dann `docs/vorschau/pruefen/index.html` mit `publish_files` auf denselben slug. Die Bewertungen bleiben. Deshalb Typ-Kennungen nie umbenennen.
- **Lokal ansehen:** `/vorschau/pruefen/`, dort bleiben Bewertungen nur im Browser.
- **Neues Thema:** Anschluss nach dem Muster `quadratische-funktionen.js` schreiben und in `index.html` einbinden. Zeichnungen kommen über `/*@auszug …*/` (siehe `build.js`) direkt aus der `app.html` des Themas. `zuerst` mit fünf Typ-Kennungen angeben. `kern` ist freiwillig, ohne das Feld fehlt die Auswahl „Kern oder Zusatz“. `stufen` angeben, wenn ein Typ nicht alle drei Stufen hat (F13 nur Experte).

## Gemeinsame Dateien

Was für alle drei Projekte gilt (mathe-tonak, mathe-to, pron-to), liegt im Nachbarordner `../to-labs/`. Bei Fragen, die mehrere Projekte betreffen, zuerst dessen `README.md` lesen. Nichts davon in dieses Repository kopieren oder hier zitieren, es ist öffentlich.

## Arbeiten im Wechsel (Claude Code und Codex)

Paul arbeitet abwechselnd mit Claude Code und Codex im selben Ordner, nie gleichzeitig. Der Chatverlauf wandert nicht mit, deshalb muss der Stand in den Dateien stehen.

- Zu Beginn die letzten Commits (`git log --oneline -10`) und offene Änderungen (`git status`, `git diff`) ansehen. Offene Änderungen können vom anderen Programm stammen: weiterführen, nicht verwerfen.
- Committen wie unter „Befehle“ beschrieben; am Ende einer Sitzung darf nichts Fertiges uncommittet liegen bleiben.
- Zu Beginn `git fetch` ausführen. Liegt der Ordner hinter GitHub, zuerst mit `git merge --ff-only origin/main` nachholen; geht das nicht, Paul fragen.
- Vor dem Commit den neuen Stand und offene Punkte in die passende Projektdatei eintragen.
- Pushen nur auf Pauls ausdrücklichen Wunsch (das Repository ist öffentlich, ein Push geht online).
- Alles, was Paul prüfen oder ausprobieren soll, bekommt einen anklickbaren Link, auch Funktionen wie Meine Übersicht und Merkliste (Paul, 23.12.2026).
- Nach jeder Änderung Paul einen anklickbaren, geprüften Direktlink zur Vorschau mitgeben. Bei konkreten Aufgaben das betreffende Blatt über `?nr=…` verlinken und die Aufgabe nennen. Lokale Vorschau und veröffentlichte Version klar unterscheiden.
- Diese `AGENTS.md` ist die einzige Anleitung für beide Programme. Die `CLAUDE.md` bindet sie ein und enthält nur, was allein Claude Code betrifft.
