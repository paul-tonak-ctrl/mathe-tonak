# Klassenarbeit: Arbeitsblatt einscannen

Teil der Projektanleitung `AGENTS.md`, die allgemeinen Regeln dort gelten weiter.

## Klassenarbeit: Arbeitsblatt einscannen (25.12.2026, Paul prüft noch)

- Eigener Reiter, nicht in den einzelnen Themen: Ein Blatt mischt oft Themen, und wer es einscannt, kennt das Thema vielleicht nicht.
- **Überschriften (Paul, 29.12.2026):** „Wann schreibst du?“ und „Was kommt dran?“. „Einscannen“ passt nicht über alle Wege, weil man Themen auch selbst auswählen kann. Der Kalender ist selbst gebaut (`klassenarbeit/termin.js`), ein Klick auf einen Tag trägt ihn ein.
- **Keine Fachfragen (Paul, 28.12.2026):** Wer ein Blatt einscannt, kennt die Fachwörter oft noch nicht. Die Seite entscheidet selbst, auch Unsicheres und alle Typen einer kombinierten Aufgabe sind angekreuzt. Die Übersicht zeigt jeden Typ einmal mit einer Beispielaufgabe, wegnehmen ist leichter als auswählen. Themen und einzelne Aufgaben sind zugeklappt, zu sehen ist nur die Anzahl und „Zum Üben übernehmen“: Niemand soll sich durchklicken müssen.
- **Liste nach dem Übernehmen (Paul, 28.12.2026):** Zu sehen sind nur die Übungsblätter, jedes mit der Zahl seiner Aufgabentypen. Zugeklappt darunter: was auf den Blättern ist. **Alle erkannten Typen kommen auf die Blätter, auch Zusatztypen:** Kern und Zusatz ist Pauls Auswahl, was eine andere Lehrkraft aufs Blatt schreibt, ist für ihre Klasse Pflicht. Nur ein einzelner Rest einer Schwierigkeit steht als „Dazu als einzelnes Blatt“ da. `blaetter` in `scannen.js` verteilt gleichmäßig.
- **Kombinierte Aufgaben im Text:** `auftraege` in `scannen.js` zerlegt „Berechne … und zeichne …“ in einzelne Aufträge. `KURZ` hilft bei kurzen Aufträgen wie „Berechne die Nullstelle“. Gemessen wird mit `test/daten/kombinierte-aufgaben.js`, auf Satz B nie abstimmen.
- Ablauf: einscannen → Übersicht „Darum geht es auf deinem Blatt“ → weiter zu „Mein Bereich“, „Das übst du noch“ mit passenden Blättern. Es ist dieselbe Merkliste wie auf den Themenseiten. Themen ohne Merkliste nutzen schon den Namen, den sie später bekommen.
- Die Website erkennt nur Text, auf dem Gerät und ohne Anfrage nach außen. Fotos direkt erkennen ist dort „in Arbeit“, weil dafür ein Server und ein KI-Anbieter nötig wären.
- Private Fassung mit Fotoerkennung und Liste auf einer Seite: `docs/vorschau/mein-bereich/`, private Claude-Seite https://claude.ai/artifact/Mgju3VqNP4kuELaHmFNUXT (slug `a7833774-d613-47ad-9d8d-74dc3b8058da`, Fähigkeit `sample` mit Bildern), nie freigeben. Beim Veröffentlichen eines Themas dessen Kennung in `FERN` (`build.js`) ergänzen.
- Neue Themen erscheinen von allein. Stichwörter in `worte.js` verbessern die Erkennung, Themen ohne Übungsblätter stehen in `FEHLT` (`scannen.js`) und werden dort gestrichen, sobald es sie gibt.
- Ein gemeinsames Blatt aus mehreren Aufgabentypen gibt es nur bei #6, #8 und #9, sonst ein Blatt je Aufgabentyp.
