# Vektoren, Klasse 11/12 (#19)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter. Gebaut und geprüft am 02.01.2027, online seit 02.01.2027.

- Kennungen und Stufen wie im Katalog (`material/recherchen/vektoren/`), gebaut ist der von Paul am 24.12.2026 bestätigte Kern mit 31 Typen. Fehlende Kennungen sind Zusatz. C03 wird nicht gebaut.
- **Neue Typen immer hinten an `types` anhängen**, ihre Stelle steckt in der Blattnummer.
- **Bereiche:** A Punkte und Vektoren, B Rechnen mit Vektoren, C Mittelpunkt, Länge und Abstand, D Lineare Abhängigkeit, E Skalarprodukt und Winkel, F Dreiecke und Vierecke, G Kreuzprodukt. Das Kreuzprodukt gehört im Grundkurs und im Leistungskurs zum Kern.
- **Schreibweise:** Vektoren klein mit Pfeil, Ortsvektoren als $\overrightarrow{OA}$, der Malpunkt steht immer da. Die Achsen heißen x, y und z. Immer „Länge“ oder „Betrag“, nie „Norm“. „Kollinear“ und „linear abhängig“ werden beim ersten Auftreten erklärt.
- **Gleichungen aus Spalten** werden Zeile für Zeile gelöst („Zeile 1: …“), die Probe steht in der Zeile, die noch nicht benutzt wurde.
- Beim Kreuzprodukt stehen alle drei Zeilen mit eingesetzten Zahlen da, auch wenn ein Faktor 0 ist.
- **Winkel:** In Basis nur Winkel, die man ohne Taschenrechner kennt, in Standard gerundet auf zwei Stellen nach dem Komma.
- **t im Vektor** kommt nur in Experte vor. Beweise aus dem Katalog sind dort Aufgaben mit t oder mit einer Behauptung zum Prüfen, damit es eine eindeutige Antwort zum Nachrechnen gibt. Der Nullvektor ist dabei oft der Sonderfall.
- **Abstände in Sachaufgaben** sind immer die gerade Strecke. Maßstab und Einheit stehen im Text.
- **Bilder** (`bilder.js`): `raum` ist ein Schrägbild (y nach rechts, z nach oben, x schräg nach vorn), `ansichten` zeigt Draufsicht und Seitenansicht, `quader` die Kanten mit $\vec{a}$, $\vec{b}$ und $\vec{c}$. Die Daten stehen im Kopf der Datei. Die Skizze am Stift ist allgemein und enthält keine Zahlen der Aufgabe.
- Bei A01 und B01 wird auf dem Blatt gezeichnet. Das fertige Bild steht auf dem Lösungsblatt an derselben Stelle (`geloest` in `seite.js`).
- **Testen:** A01 bleibt auf dem Papier. Vektoren werden Zeile für Zeile eingetippt.
- Die Erkennung von Arbeitsblättern (`#vek…` in `shared/scannen.js`) gilt ab Klasse 11. Geraden und Ebenen im Raum bleiben unerkannt, bis es diese Themen gibt (`RAUMGERADE`), dann dort anpassen.
- `test/themen/vektoren.js` liest nur den gedruckten Text und rechnet alles mit eigener Vektorrechnung nach. Einen einzelnen Bereich prüft `ALLE=^C N=100 node test/themen/vektoren.js`.
