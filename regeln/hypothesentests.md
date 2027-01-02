# Hypothesentests, Klasse 11/12 (#18)

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter. Gebaut und geprüft am 02.01.2027, noch nicht online, Paul prüft noch.

- Kennungen und Stufen wie im Katalog (`material/recherchen/hypothesentests/`), gebaut ist der von Paul am 01.01.2027 bestätigte Kern mit 22 Typen. Noch nicht gebaut sind die Zusatztypen A04, A05, B05, C06, D04, D06, E02, E05 und F04.
- **Neue Typen immer hinten an `types` anhängen**, ihre Stelle steckt in der Blattnummer.
- **Bereiche:** A Stichprobe und Testidee (oft auch im Grundkurs), B Hypothesen aufstellen, C Ablehnungsbereich und Entscheidung, D Fehler 1. und 2. Art, E Größere Stichproben und Aussagen, F Normalverteilung. B bis F sind meist nur Leistungskurs.
- **Bereich F (Normaltest) nur für Brandenburg:** eigener Knopf „Normalverteilung (Brandenburg)“, nie in „Gemischt“.
- **Wörter:** H₀ wird „abgelehnt“ oder „nicht abgelehnt“, nie „angenommen“ oder „bewiesen“. Wird H₀ nicht abgelehnt, steht dabei, dass H₀ damit nicht bewiesen ist. Immer „Wahrscheinlichkeit für einen Fehler 1. Art“, nicht nur „Fehler“. Was „Signifikanzniveau“ bedeutet, steht als Notiz rechts oben auf dem Blatt.
- Mengen mit Strichpunkt: R = {0; …; 14}. Wahrscheinlichkeiten auf vier Stellen nach dem Komma, Grenzen auf der Achse der Normalverteilung auf zwei.
- Eine Grenze wird immer mit zwei Zeilen belegt: die letzte erlaubte Zahl und die nächste, die nicht mehr erlaubt ist.
- Welche Typen und Stufen einen Taschenrechner mit Binomial- oder Normalverteilung brauchen, steht in `MIT` in `gen.js`. Überall sonst geht es ohne, nötige Wahrscheinlichkeiten stehen dann in einer Tabelle.
- Firmen, Geräte und Zahlen sind erfunden. Keine Medikamente und keine Angaben zu echten Krankheiten.
- Bilder zeigen den Zahlenstrahl mit Ablehnungsbereich. Die Skizze vor der Rechnung ist allgemein und ohne Zahlen der Aufgabe.
- **Testen** nutzt `etwa` aus `shared/antworten.js`: Die letzte Stelle darf fehlen oder ein wenig abweichen, weil Taschenrechner verschieden runden.
- Die Erkennung von Arbeitsblättern (`#ht…` in `shared/scannen.js`) schlägt das Thema nur vor, wenn ein Test wirklich vorkommt, etwa „Hypothese“ oder „Signifikanzniveau“. Ihre Regeln stehen vor denen zur Binomialverteilung, weil Testaufgaben fast immer auch „binomialverteilt“ sagen.
- `test/themen/tests.js` liest nur den gedruckten Text und rechnet mit eigener Binomial- und Normalverteilung nach.
