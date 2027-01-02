# mathe-tonak – Übungsblatt-Generator Mathematik

Statische Web-App für Paul Tonaks Online-Mathematikunterricht Klasse 10 (ab 2027). Schülerinnen und Schüler erzeugen sich selbst Übungsblätter mit Lösungsblatt, drucken sie aus oder nutzen sie digital als PDF. Die Website hat eine **Startseite** (Klasse wählen, Themenkacheln) und je Thema eine eigene Seite. Fertig: **Gleichungen lösen**, **Terme und Rechenregeln**, **Trigonometrische Funktionen**, **Lineare und quadratische Funktionen**, **Trigonometrie** (bisher die Bereiche A bis D bis zum Kosinussatz), dazu Klasse 8 **Lineare Funktionen**, **Exponentialfunktionen**, Klasse 9 **Quadratische Funktionen** und **Gleichungen lösen** (#12) und Klasse 11/12 **Ableitungen** (bisher Änderungsrate und Ableitung, Ableitungsregeln, Graphen von f und f′, Tangenten, Produkt- und Kettenregel) und **Integralrechnung** (#13), **Funktionsuntersuchung** (#11) , **e-Funktion** (#14) und **Wahrscheinlichkeiten** (#15) und **Bedingte Wahrscheinlichkeit** (#16) und **Binomialverteilung** (#17) und **Hypothesentests** (#18) und **Vektoren** (#19) (Steckbriefe in `steckbriefe/`). Ziel: zum Schuljahr 2027/28 alle Themen der Klasse 10 fertig, später weitere Klassen. Sprache der App, der Blätter und der Kommunikation: **Deutsch**. Die Website ist Pauls **privates Angebot, unabhängig von der Schule** (wichtig für Impressum und Datenschutz). Die Blattnummer bleibt `#Thema-Nummer` ohne Klasse (Paul, 14.12.2026).

**Name (12.12.2026):** Diese Website heißt **mathe-tonak** (vorher mathe-to), immer klein geschrieben. „mathe-to“ ist jetzt der Name von Pauls geplantem Produkt (Ordner `../mathe-app`). GitHub-Repository und Internetadresse heißen seit dem 12.12.2026 ebenfalls `mathe-tonak` (https://mathe-tonak.de/), nur der lokale Ordner heißt noch `mathe-to`.

## Grundsätze (nicht verhandelbar)

- **Ohne Anmeldung keine Daten, nie Tracking.** Alle Übungsblätter gehen ohne Konto. Das freiwillige Konto (Paul, 28.12.2026) speichert nur Merkliste und Favoriten, siehe `regeln/konten.md`. Sonst wird nichts gespeichert außer Einstellungen, der Merkliste („Kann ich“, „Noch üben“, dazu seit dem 26.12.2026 der Tag der Markierung ohne Uhrzeit, Paul), den Favoriten, den zuletzt geöffneten Blättern und dem Lernplan bis zur Klassenarbeit, und das nur im `localStorage` des Geräts. Später darf dort auch ein Fehlerheft liegen (Paul, 25.12.2026).
- **Ausnahme „Fehler melden“ (Paul, 01.01.2027):** Ohne Konto wird nur das verschickt, was jemand dort selbst absendet, an den eigenen Server, ohne Name und IP-Adresse. Siehe `regeln/meldungen.md`.
- **Nie einen geheimen Key** in `src/`, `docs/` oder ins Repository.
- **Keine externen Anfragen** (Datenschutz an der Schule, DSGVO): keine Google Fonts, keine CDNs, keine Analytics. Einzige Ausnahme ist `src/shared/konto.js` nach einer Anmeldung. Dazu schickt `src/shared/feedback.js` Meldungen an den eigenen Server. Der Test prüft das. Alle Schriften und Bibliotheken liegen in `docs/`.
- Statische Seite aus dem Ordner `docs/`, online bei **Hetzner** (Webhosting L) unter mathe-tonak.de, Einzelheiten in `regeln/umzug.md`. Hochladen mit `node hochladen.mjs`, nur auf Pauls ausdrücklichen Wunsch. Die alte Adresse bei GitHub Pages zeigt nur noch „umgezogen“.
- **Schnell laden** (Schüler nutzen oft das Handy): Jede Seite lädt nur, was ihr Thema braucht. Die Startseite kommt ohne KaTeX und ohne Bibliotheken aus; das PDF entsteht ohne Bibliotheken (eigener Code in `src/shared/sheet.js`, die Schriften werden erst beim PDF-Klick eingebettet). Keine großen Bilder oder neuen Bibliotheken ohne Rücksprache; bei Änderungen die Seitengröße (Ausgabe von `node build.js`) im Blick behalten.
- Jede Musterlösung muss **mathematisch geprüft** sein: `node test/test.js` muss mit 0 Fehlern laufen, bevor gepusht wird.

## Regeln, die nur manchmal gebraucht werden

Vor der Arbeit an einem dieser Bereiche zuerst die Datei lesen. Neue Festlegungen dazu dort eintragen, hier nur, was alle Themen betrifft.

| Arbeit an | Datei |
| --- | --- |
| **Neues Thema bauen**, von der Recherche bis zum Veröffentlichen (`/neues-thema`) | `regeln/neues-thema.md` |
| Gleichungen lösen (#1) und Klasse 9 (#12) | `regeln/gleichungen.md` |
| Terme und Rechenregeln (#2) | `regeln/terme.md` |
| Lineare und quadratische Funktionen, Klasse 10 (#3) | `regeln/funktionen.md` |
| Lineare Funktionen, Klasse 8 (#7) | `regeln/lineare-funktionen.md` |
| Lineare Gleichungssysteme, Klasse 8 (#9) | `regeln/lgs.md` |
| Ableitungen, Klasse 11/12 (#10) | `regeln/ableitungen.md` |
| Integralrechnung, Klasse 11/12 (#13) | `regeln/integrale.md` |
| e-Funktion, Klasse 11/12 (#14) | `regeln/e-funktion.md` |
| Wahrscheinlichkeiten, Klasse 11/12 (#15) | `regeln/wahrscheinlichkeit.md` |
| Bedingte Wahrscheinlichkeit, Klasse 11/12 (#16) | `regeln/bedingt.md` |
| Binomialverteilung, Klasse 11/12 (#17) | `regeln/binomial.md` |
| Hypothesentests, Klasse 11/12 (#18) | `regeln/hypothesentests.md` |
| Vektoren, Klasse 11/12 (#19) | `regeln/vektoren.md` |
| Funktionsuntersuchung, Klasse 11/12 (#11) | `regeln/kurven.md` |
| Trigonometrische Funktionen (#5) | `regeln/trig-funktionen.md` |
| Trigonometrie, Klasse 10 (#4) | `regeln/trigonometrie.md` |
| Testklasse, Konten und Fotoerkennung | `regeln/konten.md` |
| Klassenarbeit: Arbeitsblatt einscannen | `regeln/klassenarbeit.md` |
| Prüfbereich „Aufgaben prüfen“ | `regeln/pruefbereich.md` |
| LaTeX-Vorlagen | `regeln/latex.md` |
| Umzug zu Hetzner, Hochladen, Server | `regeln/umzug.md` |
| „Fehler melden“ und das Abarbeiten der Meldungen („Meldungen“) | `regeln/meldungen.md` |

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/themen.js` | **Themenverzeichnis**: Klasse → Bereiche → Themen, Adresse (`slug`), Themen-Kennung (`id`), `fertig`, `version`, `eingefroren` |
| `src/start/nicht-gefunden.html` | Kopf der Seite für falsche Adressen, `build.js` macht daraus mit der Startseite `docs/404.html` |
| `src/start/index.html` | Startseite: „Weitermachen“ (zuletzt geöffnetes Blatt), Thema suchen, Klassenauswahl, Themenkacheln, Blatt öffnen (ohne KaTeX) |
| `src/shared/thema.html`, `src/seite.js` | **Gemeinsame Themenseite** für alle neuen Themen (bisher Funktionsuntersuchung). Themen mit eigener `app.html` behalten sie. `src/themen/<slug>/seite.js` sagt der Seite, was am Thema anders ist (Beschreibung im Kopf von `kurven/seite.js`) |
| `src/shared/antworten.js`, `testen-pan.html` | Baustein für „Testen“ (`MTAW`): Das Thema beschreibt in `antworten.js` nur, was eingetippt wird und was richtig ist. Prüfen, Mischen und Anzeigen macht der Baustein; geprüft von `test/shared/antworten.js` |
| `src/themen/<slug>/app.html` | Themenseite: Einstellungen, Blattaufbau, Seitenaufteilung, Hilfe |
| `src/themen/<slug>/gen.js` | Aufgabengeneratoren, Lösungswege, Blattnummer des Themas (läuft im Browser und in Node) |
| `src/app/` | App-Symbole, Manifest und `vorschau.png` für geteilte Links. `kopf` in `build.js` setzt beides in jede Seite, geprüft von `test/shared/kopf.js` |
| `src/merkblatt/` | Merkblätter als PDF, gesetzt aus `latex/`, verlinkt auf der Themenseite |
| `src/shared/ui.css` | Gemeinsame Oberfläche (Farben, Hell/Dunkel, Knöpfe, Kopfzeile, Hilfe) |
| `src/shared/sheet.css` | Gemeinsames Blattlayout (wird als `<style id="sheetcss">` eingesetzt): A4, Kopfzeile, Karofelder, Lösungen |
| `src/shared/core.js` | Gemeinsame Helfer (`MTC`): Knopfgruppen, Hell/Dunkel, Blattnummer mit Themen-Kennung |
| `src/shared/sheet.js` | Gemeinsame Blatt-Werkzeuge (`MTS`): Verkleinern auf dem Handy (transform), PDF |
| `src/shared/terme.js` | Baustein Terme (`MTT`): kleine Termsprache (→ TeX und Zahlenwert), Generatoren T1–T13 und „Fehler finden“, Erklärungen (`EXPL`), Kasten-Regeln (`BOX`), `check` rechnet jede Zeile an Zufallsstellen nach. Liefert das Thema Terme und das Grundlagen-Training der anderen Themen; geprüft von `test/shared/terme.js` |
| `src/shared/kasten.js`, `y-oder-f.html` | Kasten „So gehst du vor“ passend zu den Aufgaben; Erklärung zu y und f(x) über dem Blatt |
| `src/shared/auswahl.js` | Auswahl in zwei Schritten (Bereich, dann freiwillig ein Aufgabentyp); bisher Quadratische Funktionen und Exponentialfunktionen |
| `src/shared/skizze.js` | Baustein Skizzen zu Sachaufgaben (`MTZ`), dazu `src/themen/<slug>/skizzen.js`; geprüft von `test/shared/skizze.js` |
| `src/shared/dreieck.js` | Baustein Dreiecksskizzen (`MTDR`) für beliebige Dreiecke, auf dem Blatt und in der Hilfe; bisher Trigonometrie. Beschreibung im Kopf der Datei, geprüft von `test/shared/dreieck.js` |
| `src/shared/polynom.js` | Baustein „Funktionen rechnen“ für ganzrationale Funktionen, genutzt von Funktionsuntersuchung, Integralrechnung und e-Funktion. Beschreibung im Kopf der Datei |
| `src/shared/graph.js` | Baustein Graphen (`MTGR`): wählt Ausschnitt, Einteilung und Platz für Namen selbst, genutzt von Integralrechnung und e-Funktion. Beschreibung im Kopf der Datei |
| `src/shared/koord.js` | Koordinatensystem als SVG (`MTK.draw`): 5-mm-Karo, ganze Kästchen, π-/Grad-Achsen, Graphen, Punkte; nur auf Seiten einbinden, die es brauchen |
| `src/shared/hilfe.css`, `hilfe.js` | Hilfe direkt am Blatt (`MTH`): „?“ neben jeder Aufgabe, Hilfefenster, anklickbare Bilder. Die Themenseite liefert nur `items` und `view` (siehe Kopf von `hilfe.js`) |
| `src/themen/<slug>/bild.js` | Bilder zu Rechenaufgaben für die Hilfe (Funktionen, Trigonometrische Funktionen), geprüft von `test/shared/bild.js` |
| `src/shared/eintippen.js`, `eintippen.css` | Baustein „Antwort eintippen“ (`MTI`): Eingaben lesen, Üben mit Hilfe in vier Stufen, Test mit Auswertung. Das Thema liefert Aufgabe, Prüfung und Lösungsweg (`src/themen/gleichungen/eintippen.js` und `antworten.js`, `src/themen/quadratische-funktionen/antworten.js`). Antworten sind Zahlen, Punkte, Terme oder eine Auswahl (`felder`); geprüft von `test/shared/eintippen.js` und `quadratische-antworten.js` |
| `src/shared/grundwissen.js`, `grundwissen.css` | Grundfertigkeiten zum Nachschlagen (`MTW`): unterstrichene Wörter öffnen ein kleines Fenster mit Erklärung, Beispiel und Übung. Welche Wörter, steht je Aufgabentyp in `src/themen/<slug>/grundwissen.js`; geprüft von `test/shared/grundwissen.js` |
| `src/shared/merken.js`, `merken.css` | Merkliste „Kann ich“ und „Noch üben“ (`MTM`), nur auf dem Gerät; geprüft von `test/shared/merken.js` |
| `src/shared/uebersicht.js` | „Meine Übersicht“ (alle Themen) und „Mein Übungsblatt“ (#6, #8 und #9). Themen ohne `UEBERSICHT` in `gen.js` liefern `ueQuelle`, dort gibt es statt eines gemeinsamen Blatts je Aufgabentyp eines. Die Seite liefert die Bereiche (`ueBereiche`) und, falls vorhanden, den kurzen Test (`ueTest`, sonst `null`); Kernliste und Auswahl stehen in `gen.js` (`REIHENFOLGE`, `UEBERSICHT`) |
| `src/shared/leiste.js`, `leiste-oben.html`, `leiste-pan.html`, `leiste-teile.html` | Leiste Üben, Verstehen, Testen, Meine Übersicht für Themen ohne eigene Seiten dafür. Die Themenseite liefert nur `LEI` (Beschreibung im Kopf der Datei); „Verstehen“ entsteht aus `helpView`, „Testen“ gibt es, sobald das Thema `antworten.js` nach `shared/antworten.js` hat, sonst steht dort „in Arbeit“ |
| `src/shared/experiment.js` | Baustein für Animationen (`MTE`): Vorführung in erklärten Schritten, Selbst probieren mit Reglern und Griffen im Bild, Rätsel mit Prüfung; bisher Lineare Funktionen, Quadratische Funktionen und Exponentialfunktionen, geprüft von `test/shared/experiment.js` |
| `src/themen/<slug>/anim.js` | Animationen für die Hilfe (`MTA`): eigene Datei, wird erst beim Klick geladen (`src/shared/animation-laden.js`). Die `anim.js` von Klasse 8 Lineare Funktionen bindet nur die aus `funktionen/` ein; geprüft von `test/shared/anim.js` und `test/shared/experiment.js` |
| `src/klassenarbeit/` | Reiter „Klassenarbeit“: `index.html`, `termin.js` (Tag der Arbeit, Lernplan, Probeklassenarbeit), `scan.js` (einscannen, Übersicht, übernehmen) |
| `src/mein-bereich/` | Reiter „Mein Bereich“: `index.html`, `seite.js` (zuletzt geöffnete Blätter), `liste.js` („Das übst du noch“), `gemeinsam.js` und `seite.css` (auch für Klassenarbeit), `worte.js` (Stichwörter je Aufgabentyp), `verzeichnis.js` (alle Aufgabentypen, entsteht beim Bauen aus den Generatoren) |
| `src/animationen/`, `src/eltern/` | Seite „Animationen“ (`liste.js`: je Animation ein Satz, ein kleines Bild und der Aufgabentyp für „Dazu üben“) und Seite „Für Eltern“ |
| `src/anleitung/` | Anleitung für Schülerinnen und Schüler, Knopf „Anleitung“ oben auf jeder Seite (auf Themenseiten in neuem Tab, damit das Blatt stehen bleibt) |
| `src/shared/heute.js`, `heute-aufgabe.js` | „Heute üben, 10 Minuten“ (`MTHT`): Auswahl der Runde und ihre Adresse, dazu die Ansicht einer einzelnen Aufgabe auf der Themenseite (`?heute=…`); geprüft von `test/shared/heute.js` |
| `src/shared/feedback.js`, `meldung.php` | „Fehler melden“ in Fußzeile, über dem Blatt und in der Hilfe, dazu der Empfang auf dem Server; gelesen wird mit `meldungen.mjs`, geprüft von `test/shared/feedback.js` |
| `src/shared/suche.js` | Themensuche der Startseite (`MTSU`), auch mit Alltagswörtern (`ALLTAG`) und Tippfehlern; `docs/suche.js` lädt erst beim Klick ins Suchfeld. Neue Wörter in `ALLTAG` und als Eingabe mit Ziel in `test/daten/suche.js` eintragen, bei neuen Themen `T<slug>` durch `T<id>` ersetzen |
| `src/shared/themenseite.js`, `zuletzt.js` | Am Ende jeder Themenseite: merkt sich geöffnete Blätter und Favoriten (`MTL`), Stern und „Teilen“ neben „Neues Blatt“, öffnet Animationen über `?film=2`, Fußzeile |
| `src/shared/scannen.js` | Baustein Erkennung (`MTX`): zerlegt den Text eines Arbeitsblatts, ordnet Aufgabentypen zu, prüft die Antwort der KI, macht Blattnummern; geprüft von `test/shared/scannen.js` mit fremden Aufgaben aus `test/daten/` |
| `src/vorschau/` | Vorschauseiten der Bausteine, gebaut nach `docs/vorschau/` (nur lokal, in `.gitignore`) |
| `src/vorschau/pruefen/` | Prüfbereich für Paul (`index.html`, `seite.js`, je Thema ein Anschluss `<slug>.js`), siehe `regeln/pruefbereich.md` |
| `build.js` | Baut `docs/index.html` und `docs/<klasse>/<slug>/index.html` für jedes fertige Thema; setzt `/*@include …*/`, `/*GEN*/`, `%BASE%`, `%PDF%` ein |
| `docs/` | Fertige Website, dazu gemeinsam `katex/` (KaTeX 0.16.47 + Schriften) und `lib/` (pdf-lib, nur noch für die lokalen Umfrage-Skripte in `material/`, die Website lädt es nicht) |
| `test/test.js` | Prüft Themenverzeichnis, Blattnummern mit Kennung und Version, die Bausteine (`test/shared/*.js`), ruft `test/themen/<slug>.js` jedes fertigen Themas auf und vergleicht mit `test/snapshots/` |
| `test/shared/regeln.js` | Prüft Schreibregeln in allen Texten (verbotene Wörter) und bei Themen mit der gemeinsamen Seite, ob Umformungsschritte fehlen. Legt Paul ein neues Wort fest, dort in `VERBOTEN` eintragen |
| `serve.js` | Lokale Vorschau ohne Zusatzpakete |
| `latex/` | Pauls LaTeX-Vorlagen (Merkblatt, Extra-Blatt, Übungsblätter) im mathe-tonak-Design |
| `material/` | Pauls Arbeitsblätter je Thema als Vorlage für neue Generatoren – **nicht im Git** (`.gitignore`, Repository ist öffentlich) |

Adressen: Startseite `…/mathe-tonak/`, Themen `…/mathe-tonak/10/gleichungen/`. Die Klasse steht in der Adresse, damit Links und QR-Codes gültig bleiben, wenn weitere Klassen dazukommen. Der Bereich steht **nicht** in der Adresse, Themen können also den Bereich wechseln.

Gliederung der Startseite (Entwurf, Paul prüft): Klasse 5 bis 7 bisher nur Platzhalter „in Arbeit“. In Klasse 7 bis 10 stehen die Pflichtthemen oben und der Bereich **„Zusatz“** ganz unten: Themen, die nicht jede Schule unterrichtet (Paul, 22.12.2026). Klasse 10 mit den Bereichen „Themen der Klasse 10“, „Grundlagen“ (Wiederholung Kl. 7–9: Terme und Rechenregeln, lineare und quadratische Funktionen) und „Fit für die Oberstufe“; **Klasse 11 und 12 gemeinsam** in einem Reiter (Paul, 15.12.2026; Adresse `…/11-12/<slug>/`, weil nicht festliegt, was wann unterrichtet wird) mit Analysis, Analytische Geometrie, Stochastik (bisher nur Platzhalter).

**Startseite (01.01.2027):** Kacheln haben nur Themen, zu denen es schon etwas zum Üben gibt (`fertig` oder `schon`). Alle anderen stehen zugeklappt unter „Noch 7 Themen in Arbeit“. Hat eine Klasse noch gar nichts (5 und 6), ist die Liste offen, damit sie nicht leer wirkt (02.01.2027).

`docs/**/index.html` wird **nie direkt bearbeitet**, immer `src/` ändern und `node build.js` ausführen.

### Neues Thema anlegen

Ablauf und Dateien stehen in `regeln/neues-thema.md`. Neue Themen haben keine eigene `app.html`: Sie nutzen die gemeinsame Themenseite `src/shared/thema.html` und liefern nur Aufgaben, Texte, Bilder und Antworten. Muster ist `src/themen/kurven/`.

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

## Schreibweise und Kasten (alle Themen, Paul 18.12.2026)

- **Nie „Äste“** (Paul, 20.12.2026). Stattdessen: „Die Parabel ist nach oben geöffnet“ und „S liegt unter der x-Achse“. Ausnahme: Bei Baumdiagrammen heißt es „Ast“ und „Äste“ (Paul, 01.01.2027).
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

- Ein System für alle Themen: **„Was möchtest du üben?“** mit höchstens acht Knöpfen, zuerst „Gemischt“ (bis zum 29.12.2026 sieben, acht nur, wenn die Bereiche wirklich verschieden sind, Paul prüft noch), darunter aufklappbar **„Genauer auswählen“** mit den Aufgabentypen nur dieses Bereichs. Danach Schwierigkeit, Hilfsmittel, Anzahl. Keine Kürzel wie G und H.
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
- **Merkliste (Paul, 21.12.2026):** Neben jeder Aufgabe stehen „Kann ich“, „Noch üben“ und „Hatten wir noch nicht“ (nur auf schmalen Bildschirmen unter dem Blatt, nie im PDF). Sie stehen direkt hinter der Überschrift, nicht rechts am Rand, dort sehen sie aus wie Knöpfe zu b) (Paul, 29.12.2026). Auf dem Blatt sind es drei kleine Symbole (Haken, Kreispfeil, Uhr), das Wort steht erst nach dem Anklicken daneben, weil drei beschriftete Knöpfe je Aufgabe überladen wirken (Paul, 29.12.2026). In der Übersicht und unter dem Blatt stehen Symbol und Wort. Reicht die Zeile nicht, stehen sie links in einer eigenen Zeile darunter, und ein Rechenfeld derselben Seite gibt dafür eine Kästchenreihe ab (`MTM.platz()` in `build()`, Paul, 29.12.2026). Was noch nicht dran war, wird nicht zum Üben vorgeschlagen. Gemerkt wird je Aufgabentyp und Schwierigkeit, nur auf dem Gerät. Der Test trägt sein Ergebnis selbst ein. In den Einstellungen steht „Das übst du noch“: zuerst der Knopf „Mein Übungsblatt“ (je Schwierigkeit einer), darunter „Einzelne Themen“ zum Aufklappen. Bis drei Themen ist die Liste offen, sonst zu, damit der Kasten kurz bleibt (Paul, 22.12.2026). Baustein `shared/merken.js` (`MTM`), seit dem 25.12.2026 in allen Themen.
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
- Eigene Seiten für Verstehen und Testen haben #1, #8, #9 und #12. Bei den anderen zeigt Verstehen Vorgehen, Achtung, Animation und ein Beispiel in Schritten. Testen gibt es davon bisher bei #11 und #13 bis #19, bei #2 bis #7 und #10 fehlt es noch.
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

## Drei Reiter (Paul, 25.12.2026)

- Sortiert nach der Frage, mit der jemand kommt: **Übungsblätter** („Ich kenne mein Thema“), **Klassenarbeit** („Ich habe ein Blatt oder schreibe bald eine Arbeit“), **Mein Bereich** („Was übe ich als Nächstes?“). Alles, was jemand einscannt oder markiert, landet in „Mein Bereich“.
- **Platzhalter „in Arbeit“:** höchstens zwei je Reiter, immer unter dem, was schon geht („Das kommt noch“), ein Satz, kein Datum. Bisher: Foto direkt erkennen.
- **Termin der Klassenarbeit (Paul, 29.12.2026):** genau ein Datum (`shared/termin.js`, `MTKA`), eingetragen unter „Klassenarbeit“, in „Mein Bereich“ nur eine Zeile über „Heute üben“. Nur auf dem Gerät, nicht im Konto, am Tag danach gelöscht.
- **Lernplan (Paul, 29.12.2026):** entsteht aus Termin und Merkliste, `plan` in `shared/termin.js`. Gehört zur Arbeit, was nach dem Eintragen eingescannt wurde, sonst die ganze Merkliste. Je Tag drei bis sechs Aufgaben über „Heute üben“, „Noch üben“ gleichmäßig verteilt, am letzten Tag nur drei zur Wiederholung. Gespeichert sind nur Termin, Stoff und was heute geübt wurde, der Plan wird jeden Tag neu verteilt. Zu sehen ist er zugeklappt unter „Klassenarbeit“.
- **Probeklassenarbeit (Paul, 29.12.2026):** vier bis acht Aufgaben aus demselben Stoff, 5 Minuten je Aufgabe, ohne Hilfe. Nach dem Abgeben vergleicht man selbst mit der Lösung, das Ergebnis steht in der Merkliste. Keine Note, die Zeit bricht nichts ab. Sie steht wie „Heute üben“ nur in der Adresse (`?probe=…`, `shared/heute.js`).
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

## Easter Eggs (Paul, 29.12.2026)

- **Spiel „Punkt P“** (`src/shared/spiel.js` → `docs/spiel.js`, lädt erst beim Finden, geprüft von `test/shared/spiel.js`): „pi“ in die Suche der Startseite tippen, die Ziffern 314159 als Blattnummer öffnen, über dem Blatt dreimal π antippen. P springt in echten Parabeln über Zahlen, die Punktzahl ist der x-Wert.
- **Lächelnde Parabel:** „Parabel verändern“ (Klasse 9), Selbst probieren, a = ±0,5, d = 0, e = −2 (`gesicht` in `anim.js`).
- Grenzen: nie im Test, bei „Heute üben“, auf dem Blatt oder im PDF. Nichts wird gespeichert, der Rekord gilt nur, bis die Seite geschlossen wird. In der Anleitung steht nichts davon.

## Skizzen zu Sachaufgaben (alle Themen, Paul 19.12.2026)

- **Bei jeder neuen oder geänderten Sachaufgabe die Skizze gleich mitdenken.** Immer mit Skizze: Lage, Längen und Höhen in einer Figur (Brückenbogen, Zaun an einer Mauer, Rechteck mit unbekannter Seite, Steigung, Riesenrad, Wasserstand), dazu alle Aufgaben zu Dreiecken, Körpern und zur Lage im Raum. Keine Skizze: Kosten, Tarife, Prozente, reine Anzahlen. Dort helfen Tabelle, Graph oder Zeitstrahl mehr.
- **Planfigur:** Die Skizze zeigt, was gegeben (grün) und was gesucht (orange, mit „?“) ist, und zwar genau an der Stelle, die in die Rechnung eingesetzt wird. Wörter und Zahlen stimmen mit dem Aufgabentext überein.
- **Sie verrät nie das Ergebnis.** Würde man die Antwort am Bild sehen (passt oder passt nicht, größer oder kleiner), wird diese Größe nicht maßstabsgetreu gezeichnet, und das steht darunter. Die maßstäbliche Skizze mit den berechneten Werten erscheint erst am Ende der Lösung.
- Ist das Skizzieren oder die Wahl der Achsen selbst die Aufgabe, zeigt die Hilfe nur die Situation ohne Achsen bzw. ohne Verlauf.
- Bei Höhe über Zeit (Wurf, Rakete) keine Flugbahn zeichnen, sondern den Graphen mit beschrifteter t-Achse: Sonst wird die Kurve mit dem Weg verwechselt.
- Die Maße der Aufgabe müssen in der Wirklichkeit vorkommen können, die Skizze macht Unsinn sofort sichtbar.
- Ort: direkt am Blatt über den **Stift zwischen „?“ und Auge** (nur bei Aufgaben mit Skizze, öffnet das große Fenster), in der Hilfe als „Skizze ansehen“ (`skizze` in `view`) und neben „Lösung in Schritten“, damit Aufgabe und Rechnung sichtbar bleiben; „Skizze vergrößern“ öffnet das große Fenster. Schrift im SVG so groß, dass sie bei 240 px Breite lesbar ist. Neue Skizzen mit dem Baustein `MTZ` bauen (`src/shared/skizze.js`: Maßpfeile, Punkte, Brückenbogen, Zaun), je Thema verbindet `skizzen.js` Aufgabe und Skizze. `test/shared/skizze.js` prüft, dass vor der Rechnung nur Zahlen aus dem Aufgabentext im Bild stehen und am Ende alle Ergebnisse. Welche Aufgaben noch eine Skizze brauchen, steht in `ROADMAP.md`.

## Design der Blätter

- A4, Ränder oben 20 mm, unten 15 mm, links/rechts 20 mm. Kopfzeile: links „Mathematik Klasse 10“, Mitte Thema, rechts „**mathe-tonak**: #1-482193“ (auf der Lösung „Lösung · mathe-tonak: #…“), Linie 0,6 pt.
- Titel groß und fett, darunter klein Schwierigkeit und Hilfsmittel. Kein Name, kein Datum.
- Kasten „So gehst du vor“ (blauer Rahmen #2d69af, hellblauer Hintergrund) ist optional. Passt Aufgabe 1 nicht mehr darunter, rückt er enger zusammen (`eng`, `funktionen-aufteilen.js`). Aufgaben werden dafür nie umsortiert: Mit und ohne Kasten heißen sie gleich (29.12.2026).
- Rechenfelder: 5-mm-Karos, **nur ganze Kästchen**, 80 mm breit (zwei nebeneinander) bzw. 40 mm (Grundlagen, vier nebeneinander). „Verfahren: ____“ unter der Aufgabe.
- **Polynomdivisionen immer über die ganze Breite** (170 mm) und dafür flach (Paul, 15.12.2026); die Felder werden gleichmäßig auf die Seiten verteilt, bei „Nur Division“ wächst das Grundlagen-Training mit.
- `build()` jeder Themenseite endet mit `MTS.nachSchriften(build)`: Beim ersten Öffnen wird sonst mit der Ersatzschrift gemessen, und Feldbreiten stimmen nicht.
- **Jede Seite füllen:** freier Platz geht in die Rechenfelder. Keine halbleeren Seiten.
- Aufgabenblätter schwarz-weiß mit wenig Blau als Akzent; Lösungen dunkelblau (#0f2a78). Auf dem Lösungsblatt liegt ein weißer Schleier über dem **ganzen** Karofeld (60 %), die Linien sind nur ganz fein zu sehen; kein weißer Hintergrund je Zeile. Koordinatensysteme behalten ihr normales Karo.
- **Lösungen nutzen den Platz (Paul, 12.12.2026):** `MTS.fillSol` macht die Musterlösung in allen Themen bis 1,25-fach größer und die Zeilen luftiger, wenn im Rechenfeld viel frei ist (Felder nebeneinander gleich groß). Breite Rechenfelder: knappe Felder in zwei oder drei Spalten, große Felder eine beschriftete Zeile je Rechnung (Mittellinie, Amplitude, Periode …). Neue Themen rufen `MTS.fillSol('pages')` in `applyView` auf.
- Schrift auf dem Blatt: KaTeX_Main (Computer-Modern-Optik wie LaTeX).
- Koordinatensysteme (`MTK`): π-Achse als π/2, π, 3π/2, 2π (π steht **im Zähler**, ebenso in allen Aufgaben und Lösungen). Bei 1 Einheit = 5 mm keine „0“ am Ursprung (zu eng), ab 1 cm schon.

## Offene Aufgaben

Die vollständige, nach Bereichen sortierte Liste steht in **`ROADMAP.md`** (Themen, Design, Technik, Funktionen für Schüler und Lehrkräfte, Umfrage Oberstufe, Datenschutz). Erledigtes dort abhaken, Neues dort eintragen.

Vorgehen je neuem Thema (Paul, 29.12.2026): Recherchen dürfen parallel laufen, gebaut wird immer nur ein Thema. Recherche mit ChatGPT → Claude prüft und übernimmt → Claude schlägt den Kern vor, Paul bestätigt ihn → Claude baut das ganze Thema mit Übersicht, Verstehen und Testen und prüft es → Paul sieht es am Handy an und sagt „veröffentlichen“. Zusatz und Sequenzen erst, wenn die Testklasse zeigt, was fehlt. Einzelheiten in `regeln/neues-thema.md`. Eigene Arbeitsblätter legt Paul in `material/<slug>/`.

## Recherchen, Kataloge und Sequenzen (22.12.2026)

- Alles liegt in `material/recherchen/`, auf Pauls Rechner und in einem privaten Repository, **nicht in diesem**. Zuerst dort `README.md` lesen: Ablauf, Befehle, Dateien. Inhalte nicht in dieses Repository kopieren.
- „Übernimm die neue Recherche“: Datei in `eingang/` mit `werkzeuge/uebernehmen.mjs` prüfen, Aufgaben und Lösungen fachlich nachrechnen, dann mit `--schreiben` übernehmen. Danach immer mit `werkzeuge/sichern.mjs` sichern, ohne Nachfrage (Paul, 23.12.2026). Das Ziel ist ein eigenes privates Repository, die Regel zum Pushen gilt nur für die Website.
- **Vor dem Bauen eines Generators** den Eintrag in `<thema>/katalog.json` lesen: Stufenmerkmale, Fehler, Tipp, Skizze, Antwortformat. **Die Stufen prüft Claude selbst, Paul muss sie nicht mehr freigeben (Paul, 29.12.2026).** Nur bei echten Zweifeln fragen, höchstens drei Fragen je Thema, gesammelt. Danach den Generatorstand mit `entscheiden.mjs` eintragen.
- Kennungen wie `quadratisch-F09` nie ändern. Den Kern bestätigt Paul, bevor gebaut wird. Freigaben der Stufen trägt Claude nach der eigenen Prüfung ein.
- **Sequenzen:** Der Katalog enthält je Lernziel Voraussetzungen, Reihenfolge, Phase und Zeitbedarf. Daraus entstehen Unterrichtssequenzen (`<thema>/sequenzen/`), die das Werkzeug gegen den Katalog prüft. Muster ist Quadratische Funktionen, Klasse 9 (Entwurf, Paul prüft noch).

## Prüfseite aktuell halten

Wer Generator, Kasten, Tipps, Zeichnungen oder Skizzen eines Themas ändert, lädt danach die private Seite „Aufgaben prüfen“ neu hoch. Wie das geht und wie Pauls Notizen abgearbeitet werden („Arbeite die Liste ab“), steht in `regeln/pruefbereich.md`.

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
