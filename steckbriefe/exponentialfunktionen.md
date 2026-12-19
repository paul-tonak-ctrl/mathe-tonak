# Exponentialfunktionen · Klasse 10

**Didaktischer Steckbrief · Version 1 · mathe-tonak · 18.12.2026**

Lernende sollen erklären können, auf welche Größe und auf welchen Zeitraum sich ein Faktor bezieht. Sie entscheiden, ob sie den Bestand, eine Rate, einen Zeitpunkt oder den ersten ganzen Schritt suchen. Zum Schluss prüfen sie die Aussage an einem unabhängigen Wert und am Sachzusammenhang.

## Schreibweise beim Übergang zur Funktion

**Festlegung von Paul am 18.12.2026.** Die übliche Schreibweise ist **f(x) = a · bˣ** oder **y = a · bˣ**, in einer Aufgabe immer nur eine von beiden (ersetzt „y = f(x) =“). Beim Einstieg über Bestände sind B(n) für einzelne Schritte oder B(x) möglich. Sobald der Funktionsterm, der Graph oder die Eigenschaften im Mittelpunkt stehen, verwenden wir die Funktionsschreibweise. Das gilt auch bei einfachen Aufgaben. Der Wechsel hängt vom Lernziel ab.

Beim Aufstellen die vollständige Gleichung angeben. Danach genügen je nach Frage y, f(x) oder etwa f(2). Diese Regel gilt für Aufgaben, Musterlösungen, Tabellen, Hilfen und Animationen. Erst bei einer Verschiebung in y-Richtung kommt + c hinzu. Die Originalbeispiele aus der Recherche behalten ihre Schreibweise.

## Beispiel für eine Schülerfassung

**Wie liest du die Zahlen in einer Exponentialfunktion?**

Eine Pflanze ist anfangs 20 cm hoch. Im Modell wächst sie jede Woche um 10 % ihrer aktuellen Höhe. Dabei ist x die Zeit in Wochen und y die Höhe in Zentimetern.

**f(x) = 20 · 1,1ˣ**

- **a = 20** ist die Anfangshöhe. Setze x = 0 ein. Weil 1,1⁰ = 1 gilt, erhältst du f(0) = 20.
- **b = 1,1** ist der Wachstumsfaktor. Jede Woche nimmst du die bisherige Höhe mal 1,1.
- **Nach zwei Wochen** gilt f(2) = 20 · 1,1² = 24,2. Der Punkt P(2|24,2) liegt auf dem Graphen.

**Prüfe dich selbst.** Warum wächst die Pflanze in der zweiten Woche um 2,2 cm und in der ersten nur um 2 cm?

**Tipp.** Berechne zuerst f(1). Von welcher Höhe nimmst du jetzt 10 %?

**Lösung.** Nach einer Woche ist die Pflanze 22 cm hoch. 10 % von 22 cm sind 2,2 cm. Der Prozentsatz bleibt gleich, die Höhe am Anfang jeder Woche ändert sich.

## Variante B · 19.12.2026

Klasse 10 hat unter #6b jetzt 88 Lernziele und neun Experimente. Zu den ersten 45 Typen kommen 43 hinzu. Die fünf neuen Experimente behandeln Verdopplung und Halbwertszeit, lineare und exponentielle Prognosen, zwei Wachstumsmodelle, den Umkehrgraphen und Zinseszins. Das [Aufgabenregister](aufgabenregister.md) ordnet jedem Katalogeintrag seinen aktuellen Status zu. Die erste Auswahl unten dokumentiert den Ausgangsstand.

## Umgesetzt in der ersten Auswahl

Unter #6 sind 45 Lernziele einzeln in Basis, Standard und Experte wählbar. Auf der Seite fragt „Kennst du den Logarithmus schon?“ nach „Noch nicht“ oder „Ja“ statt G und H (Paul, 18.12.2026). „Eigenschaften“ braucht keinen Logarithmus und steht deshalb beim ersten Teil, kommt aber wegen der Verschiebung + c nur auf den gemischten Blättern mit Logarithmus vor. Die Seite startet mit sechs Teilaufgaben auf Standard mit Taschenrechner. Gemischte Blätter wechseln die Bereiche ab. Ab acht Teilaufgaben enthält etwa jedes zweite eine Situation in vier Teilen (Bakterien, Algen, Videokanal, Medikament, Schadstoff, Autowert). Ohne Taschenrechner rechnet der Basiswechsel mit Logarithmen, die im Kopf gehen. Blatt #6-902440 zeigt die Rekonstruktion aus zwei Punkten und der Asymptote. Die übrigen 56 Typen bleiben im Katalog für den anschließenden Ausbau.

| Bereich | Katalognummern |
|---|---|
| Prozent und Wachstum (10) | A01, A02, A03, A04, A05, A06, A07, A08, A09, A10 |
| Bestände und Raten (10) | B01, B02, B03, B04, B05, B06, B07, B08, B09, B10 |
| Tabellen und Graphen (5) | C03, C04, C05, E01, E02 |
| Ziel und Zeit (5) | F01, F02, G01, G02, G09 |
| Eigenschaften (10) | C02, C06, C07, C08, D01, D02, D03, D04, D05, E04 |
| Logarithmus (3) | F03, F04, F05 |
| Gleichungen und Zeit (2) | F08, G07 |

**Eine Aufgabe in vier Teilen.** Ein Wasserbehälter verliert nach jedem vollständigen Spülgang 20 % seines aktuellen Inhalts. Anfangs enthält er 250 l. Nach zwei Spülgängen werden 160 l gemessen. Stelle das Modell auf, prüfe die Messung, ermittle den ersten Spülgang mit weniger als 130 l und beurteile die Aussage „Nach fünf Spülgängen ist er leer“.

1. Von 100 % bleiben 80 %. Deshalb gilt B(n) = 250 · 0,8ⁿ l für ganze n ≥ 0.
2. B(2) = 250 · 0,64 l = 160 l. Die unabhängige Messung stimmt mit dem Modell überein.
3. B(2) = 160 l und B(3) = 128 l. Die Folge fällt, also ist der dritte Spülgang der erste passende.
4. B(5) = 81,92 l. Die Aussage ist falsch. Der Verlust bezieht sich bei jedem Spülgang auf den jeweils verbleibenden Inhalt.

**Erster Tipp** „Auf welche Wassermenge beziehen sich die 20 % beim zweiten Spülgang?“ Beim zweiten Beispiel über mehrere Schritte zu einem früheren Bestand zurückrechnen. Die Animation zeichnet nach jeder Runde nur einen Punkt und hebt den zugehörigen Tabellenwert hervor.

## Bestand vor der Umsetzung

In src/themen.js ist unter #6 die Seite /10/exponential/ vorgesehen. Im Stand eac6343 fehlen Generator, Themenseite und themenspezifische Tests. Damit fehlen alle 101 Aufträge in Basis, Standard und Experte. Die Recherche ordnet 45 Typen G, 48 Typen H und 8 der Vertiefung zu. Diese Einordnung bezieht sich auf den jeweiligen Schwerpunkt. Sie ist unabhängig von der Schwierigkeit und keine eigene Prüfung des Rahmenlehrplans.

| Vorhandener Baustein | Verwendung | Was noch zu entwickeln ist |
|---|---|---|
| #2, T9–T12 | Potenzgesetze, Kehrwerte, Wurzeln und Bruchpotenzen für C06, D08–D12, F04, F07, F11 | variable Exponenten, Logarithmen, Rückwärtsfragen |
| #1, Umstellen, pq, Substitution | lineare Restgleichungen, quadratische Hilfsgleichung in F13 | u = bˣ ist strikt positiv, Rückweg mit Logarithmus |
| #3, L13, L17–L24 | Tabellen, Kontexte, Fehlerzeilen, Zuordnungen und Vergleichsfragen | Faktor statt konstanter Differenz, Zeitbezug und Messfehler |
| MTK, src/vorschau/koord.html | Exponentialkurve mit Asymptote bereits als Grafikbeispiel | Punktefolgen, passende Ausschnitte, logarithmische Skala und Umkehrgraph |
| MTH, MTS, Animationen in #5 | Hilfefenster, Schritte, PDF und nachladbare Animationen | eigene Erklärung, Schritte, zweites Beispiel und Bilder je Variante |

## Lernfolge und Auswahl

1. **Grundmodell G.** A01–A10 und B01–B12. Zuerst „um“ und „auf“, Bezugsgröße, Faktor und Modelltyp. Danach Bestände vorwärts und rückwärts, Kalenderzeit, Zeiteinheiten und Zinseszins. A10 als eigene Fehlersuche. B12 auch auf Papier mit Zellbezügen.
2. **Darstellungen und Daten.** C01–C13 und E01–E08 nach G/H trennen. Aus einer Tabelle ein Modell gewinnen, anschließend einen zurückgehaltenen Messpunkt prüfen. Punktefolgen und stetige Graphen klar unterscheiden. G-Einstieg mit C01, C03–C05, C09, E01 und E02. C09 als vollständige Zuordnung. F01 als selbst formulierter Ansatz.
3. **Ziel und Zeit.** F01–F02, G01–G02, G09 und G11 zunächst mit Tabelle oder Graph. Bei einer ganzen Schrittzahl den Nachbarschritt prüfen. B06, B08–B10 und I01–I05 verbinden Prognosen mit Einheiten, Rundung und Modellgrenzen.
4. **Erweiterung H.** C02, C06–C08, C10–C11, C13, D01–D12 und E03–E08. Mit reellen x rechnen, dann verschieben und spiegeln. Erst das Vorzeichen von a und die Lage zu y = c klären, dann Monotonie und Wertemenge. Zwei Punkte mit bekanntem c oder bekannter Basis zur Rekonstruktion nutzen.
5. **Logarithmus und Umkehrung.** F03–F11, F14, G03–G08, G10, G12 und H01–H04. Auf eine gemeinsame Basis bringen oder logarithmieren. Von der Frage nach der Zeit zur Umkehrfunktion. Bei Schnittpunkten mit einer Geraden gezielt zeichnerisch arbeiten.
6. **Modelle und Projekte.** I06–I07, I09, I11–I13 nach Inhaltsstufe. Eingriffe zeitlich ordnen, Restgröße und Grenzen deuten. Die acht Vertiefungen C12, F12–F13, G13, H05–H06, I08 und I10 gesondert wählen. Bei Regression das Fehlermaß vorgeben, beim Experiment Erwartungswert und Beobachtung trennen.

**Vorschlag für die Auswahl.** „Grundmodell G“, „Erweiterung H“ und „Vertiefung“ getrennt von Basis, Standard und Experte. G als Einstieg, H mit den nötigen Grundlagen. Schwerpunkte „Gemischt“, „Wachstum und Prozent“, „Tabelle und Graph“, „Eigenschaften und Rekonstruktion“, „Gleichungen und Logarithmen“, „Zeit und Vergleich“, „Modelle prüfen“. Einzeltypen gezielt üben. Gemischte Blätter mit vier, sechs, acht oder zwölf Teilaufgaben, ab sechs ein passender vierteiliger Kontext. Offene Projekte und Tabellenkalkulation nur gezielt. Bei G keine versteckte Pflicht zum Logarithmieren, auch in Experte. Weiterführende Varianten in H verschieben.

## Stufen und Schreibweise

- **Basis** verwendet kleine ganze Bestände, Halbieren, Verdoppeln oder glatte Prozente. Den Start bei Schritt 0 und die Einheit vorgeben. Aus 100 werden bei 20 % Zuwachs erst 120, dann 144.
- **Standard** verlangt einen Wechsel der Darstellung und eine Kontrolle. Beispiel mit 500 Einheiten und 8 % Verlust je Tag. Für x in Tagen gilt f(x) = 500 · 0,92ˣ. Nach zwei Tagen ist f(2) = 423,2. Die Schwelle von 420 ist noch nicht unterschritten.
- **Experte** variiert Bezugszeit, ungleiche Abstände, widersprüchliche Daten, strenge Grenzen oder mehrere Phasen. In H auch negatives a, reelle Exponenten, unzulässige Ziele und verschobene Modelle. Pro Aufgabe ein klarer zusätzlicher Denkanspruch.
- **Grundform.** f(x) = a · bˣ mit a ≠ 0, b > 0 und b ≠ 1. Für positive Bestände ist a = f(0) > 0. Beim Einstieg mit B(n) entspricht a dem Startwert B(0). Bei einer vorzeichenbehafteten Rate von p % gilt b = 1 + p/100. Ist p als positiver Verlust angegeben, gilt b = 1 − p/100. Pro Schritt dieselbe Zeiteinheit verwenden.
- **Erweiterung.** f(x) = a · bˣ + c mit a ≠ 0, b > 0 und b ≠ 1. Startwert a + c. Der Abstand zur Asymptote wird pro h mit b^h multipliziert. Für x₂ ≠ x₁ gilt b = ((y₂ − c)/(y₁ − c))^(1/(x₂ − x₁)). Beide Punkte müssen auf derselben Seite der Asymptote liegen. Gleiche Höhen ausschließen oder als Sonderfall benennen.
- **Hilfsmittel.** Taschenrechner wählbar, für realistische Daten und nicht glatte Logarithmen voreingestellt. Ohne Rechner nur passende Potenzen, glatte Wurzeln und überschaubare Schritte. Zwischenwerte ungerundet weiterverwenden. Zielgenauigkeit im Auftrag festlegen, sonst zwei Nachkommastellen und ≈. Keine gerundeten Werte zur Entscheidung über eine Schwelle verwenden.

## Zwei Musterwege für dieselbe Frage

Ein Bestand von 800 Einheiten halbiert sich pro Runde. Wann liegt er erstmals unter 100, wann erstmals bei höchstens 100?

1. **Tipp.** „Markiere den Start und das Wort, das über Gleichheit entscheidet.“
2. **G.** Für ganze Runden x ≥ 0 gilt f(x) = 800 · (½)ˣ. Die Werte für x = 0 bis 4 sind 800, 400, 200, 100 und 50. Für weniger als 100 ist Runde 4 die erste passende. Für höchstens 100 ist es Runde 3. Jeweils auch den Vorgänger angeben.
3. **H.** Im stetigen Modell gilt dieselbe Gleichung für alle reellen x ≥ 0. Aus f(x) = 100 folgt x = ln(1/8)/ln(1/2) = 3. Die Kurve fällt streng. Für x > 3 ist der Bestand kleiner als 100. Es gibt keinen kleinsten reellen Zeitpunkt größer als 3. Die erste ganze Runde ist 4.

**Rekonstruktion in H.** Die Asymptote ist y = 10, die Punkte sind P(1|16) und Q(3|34). Die Abstände sind 6 und 24. Zwei Schritte ergeben b² = 24/6 = 4, also b = 2. Aus 6 = a · 2 folgt a = 3. Damit f(x) = 3 · 2ˣ + 10 und f(2) = 22. Ein unabhängiger Messwert 22,3 weicht um 0,3 ab und erfüllt eine Toleranz von 0,2 nicht. Ein Nullstellenversuch scheitert bereits an 2ˣ = −10/3.

## Hilfe und Animationen

Erklärung, Lösung in Schritten, zweites Beispiel und ganzes Blatt bleiben verfügbar. Jeweils mit einer Frage beginnen und danach nur eine Rechnung oder Markierung freigeben. Einheiten direkt neben den Zahlen lassen. Bei A10 genau eine erste falsche Zeile, danach folgerichtig weiterrechnen. Die Lösung nennt Zeile, Grund und richtigen Weg. Beim zweiten Beispiel die Richtung des Wachstums wechseln.

- **A05–A08, G11.** Eine lineare und eine exponentielle Folge mit gleichem Start und gleichem ersten Zuwachs schrittweise aufbauen. Vor Runde 2 beide Werte vorhersagen lassen. Differenzpfeil und Faktor in der zugehörigen Tabellenzeile zeigen.
- **C03, F02, G07, G09.** Eine Schwelle verschieben, zwischen Punkten und Kurve wechseln und „unter“ mit „höchstens“ vergleichen. Die Hilfe zeigt zunächst nur das Vergleichszeichen, danach die beiden Nachbarwerte.
- **D01–D12, E06, I09.** Von 2ˣ ausgehen. Regler für a, b und c einzeln bewegen. Startpunkt, Asymptote und zwei Abstände zur Asymptote mitführen. Bei begrenztem Wachstum die schrumpfende Lücke markieren.
- **H01–H03.** Einen Punkt an y = x spiegeln. Vorher das vertauschte Koordinatenpaar nennen lassen. Mit gleichen Achseneinheiten zeigen, wie aus y = c die Gerade x = c wird.

Großes, erst bei Bedarf geladenes Fenster, frei mit Rätsel oder aus der Hilfe ohne Zahlenergebnis. Feste Textflächen, Tastaturbedienung und Einzelschritte bei reduzierter Bewegung. Keine Hilfemarkierungen im Ausdruck.

**Umgesetzt am 18.12.2026.** Jede Animation hat eine Vorführung in Schritten, einen freien Teil mit Reglern und ziehbaren Punkten und geprüfte Rätsel. „Plus oder mal?“ vergleicht zwei Taschengeld-Vorschläge als Stufen mit Tabelle. „Grenze erreichen“ zeigt den Abbau eines Medikaments, „höchstens“ und „unter“, volle Stunden und Kurve. „Kurve verändern“ führt Startwert, Asymptote und Abstände mit. „Was ist der Logarithmus?“ klappt die Kurve an y = x um, mit ganzen Hochzahlen zu den Basen 2 und 3.

## Prüfkriterien für den Gesamtkatalog

Für strukturierte Schülerantworten nennt die Recherche 83 automatisch prüfbare, 16 eingeschränkt prüfbare und zwei offene Typen. Auch bei einer offenen Frage wie I13 kann der Test das vorgeschlagene Beispiel rechnerisch prüfen. Die Beurteilung einer selbst erfundenen Geschichte braucht zusätzlich Kriterien für Einheiten, Zeitbezug, Startwert und Plausibilität.

Aus gedruckten Zahlen, Tabellen, Achsen und Einheiten unabhängig nachrechnen. Rekursive Fortschreibung mit dem Potenzterm vergleichen. Alle Stützpunkte, Restabstände und Kontrollpunkte prüfen. Exponentialgleichungen in den Ausgangsterm einsetzen, Logarithmusargumente auf Positivität prüfen, Umkehrungen in beiden Richtungen testen. Wachsend und fallend, a < 0, b nahe 1, b = 1 als Sonderfall, Ziel auf der Asymptote, leere Lösung und Rundungsgrenze gezielt prüfen. Bei ganzzahligen Schwellen n = 0 sowie exakte Gleichheit und Vorgänger testen. Bei offenen Antworten überprüfbare Bedingungen und ein gültiges Beispiel liefern. Keine automatische Bewertung freier Texte versprechen.

**Kompatibilität.** Die Seite /10/exponential/ verwendet #6, Version 1, mit 770 Varianten je Einstellung. Der Test in test/themen/exponential.js prüft alle sechsstelligen Nummern sowie Aufgaben und Vorführschritte der vier interaktiven Beispiele. Unzulässige Kombinationen ausschließen. Jede zulässige Einstellung samt Variante und Einzeltyp muss sechsstellig hin und zurück lesbar sein. Keine bestehende Kennung oder ältere Nummer für die neue Auswahl verwenden. Gemeinsame Änderungen gegen die gespeicherten alten Blätter prüfen.

**Nachweise im Projekt.** src/themen.js, src/shared/terme.js, src/shared/koord.js, src/themen/gleichungen/gen.js, src/themen/funktionen/gen.js und src/themen/trig-funktionen/anim.js. Die lokale Detailfassung unter material/steckbriefe/exponential-10.html enthält alle 101 Einzelabgleiche mit Stufen, Beispielen und Fehlerhinweisen.
