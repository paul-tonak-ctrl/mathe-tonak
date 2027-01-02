# LaTeX-Vorlagen

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter.

## LaTeX-Vorgaben (Ordner `latex/`)

- Immer **vollständige, direkt kompilierbare** Dokumente liefern (mit Präambel).
- `top=20mm` mindestens. Kein `tabularx`, kein `colortbl`/`\rowcolor` (Fehler in Pauls Installation), nur einfache `tabular`.
- Dezimalkomma mit `icomma`, ohne geschweifte Klammern (`1,5`). Negative Basen in Klammern: `(-3)^2`.
- Lösungsblätter im gleichen Layout wie das Aufgabenblatt, Lösungen in die Rechenfelder, schülernah formuliert.
- Zeitangaben im Format `4'`.

## Merkblätter (Paul, 02.01.2027)

- Je Klasse ein eigenes Blatt mit zwei Seiten (vorne Ablaufplan, hinten Rechnen mit Beispielen; die pq-Formel steht bei ihrem Beispiel, nicht hinter dem Ablaufplan), und die Blätter bauen aufeinander auf: gleiche Farben, gleiche Fragen, gleiche Beispiele. Klasse 10 zeigt, was aus Klasse 9 bekannt und was neu ist.
- Die Beispiele heißen nach der Frage im Ablaufplan („Frage 2: Ausklammern“). Die Nummern unterscheiden sich je Klasse, wie auf der Themenseite.
- Nach dem Ausklammern stehen beide Faktoren nebeneinander: „x = 0 **oder** x − 9 = 0“, die Lösungen direkt darunter (`\oder`). Keine Probe bei der pq-Formel (Paul, 02.01.2027).
- Der Ablaufplan steht in einem eigenen dunkelblauen Kasten. Bei der pq-Formel führt ein Pfeil von p und q zum Einsetzen (Paul, 02.01.2027).
- Das indirekte Verfahren steht nicht auf dem Merkblatt für Klasse 10, hinten ist nur ein Hinweis. Es hat ein eigenes Merkblatt (Paul, 02.01.2027): vorne der Ablauf mit Beispiel daneben, hinten Horner-Schema (Weg A) und Polynomdivision (Weg B) gleichwertig. Entstanden aus Pauls `mathe-tonak_Extra-Blatt_Indirekte_Verfahren.tex`, das nicht auf der Website steht.
- Ändern: `.tex` zweimal mit `pdflatex` setzen, das PDF nach `src/merkblatt/` kopieren (`gleichungen-klasse-9.pdf`, `gleichungen-klasse-10.pdf`, `gleichungen-indirekt.pdf`), `node build.js`.
- `mathe-tonak_Merkblatt_Gleichungen_loesen.tex` ist Pauls ältere, vierseitige Fassung und steht nicht auf der Website.
