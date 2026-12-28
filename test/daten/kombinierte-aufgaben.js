/* Aufgaben mit mehreren Aufträgen, selbst formuliert: [Klasse, Text, [je Auftrag die passenden Aufgabentypen, mit Leerzeichen getrennt]].
   Auf A wurde die Erkennung abgestimmt, B wurde danach nur gemessen. */
const A = [
  [10, 'Eine Bakterienkultur wiegt 160 mg. Die Masse nimmt täglich um 50 % zu. a) Wie viel mg sind es nach 3 Tagen? b) Berechne die Verdopplungszeit.', ['6-B05', '6-G04']],
  [10, 'Ein Kapital von 500 € wächst jedes Jahr um 3 %. Stelle die Funktionsgleichung auf und berechne den Kontostand nach 5 Jahren. Wann hat sich das Kapital verdoppelt?', ['6-B02', '6-B05 6-B11', '6-G04']],
  [10, 'Ein Medikament wird im Körper abgebaut. Zu Beginn sind es 80 mg, jede Stunde nimmt die Menge um 15 % ab.\na) Gib den Wachstumsfaktor an.\nb) Stelle eine Funktionsgleichung auf.\nc) Bestimme die Halbwertszeit.', ['6-A02', '6-B03 6-B02', '6-G05']],
  [10, 'Gegeben ist f(x) = 3 · 2^x. Zeichne den Graphen und gib den Schnittpunkt mit der y-Achse an.', ['6-C08', '6-D04']],
  [9, 'Gegeben ist f(x) = x² − 4x + 3. Berechne die Nullstellen, bestimme den Scheitelpunkt und zeichne den Graphen.', ['8-E07', '8-D03 8-D04', '8-B09']],
  [9, 'Gegeben ist f(x) = 2(x − 1)² − 8.\na) Gib den Scheitelpunkt an.\nb) Berechne die Nullstellen.\nc) Wandle in die Normalform um.', ['8-B07', '8-E04', '8-D02']],
  [9, 'Berechne die Nullstellen und den Scheitelpunkt der Funktion f(x) = x² + 6x + 5.', ['8-E07', '8-D03 8-D04']],
  [8, 'Eine Gerade verläuft durch A(1|2) und B(3|8). Bestimme die Geradengleichung und berechne die Nullstelle.', ['7-LF47', '7-LF29']],
  [8, 'Gegeben ist f(x) = 2x − 6. Zeichne den Graphen, berechne die Nullstelle und prüfe, ob P(4|2) auf der Geraden liegt.', ['7-LF39 7-LF37', '7-LF29', '7-LF25']],
  [8, 'Ein Taxi kostet 4 € Grundgebühr und 2 € pro Kilometer.\na) Stelle die Funktionsgleichung auf.\nb) Wie weit kommt man mit 30 €?', ['7-LF64', '7-LF66']],
  [12, 'Bestimme die Extrempunkte und Wendepunkte von f(x) = x³ − 3x² + 2.', ['11-C02', '11-D02']],
  [12, 'Gegeben ist f(x) = x³ − 6x² + 9x. Untersuche die Monotonie, berechne die Extrempunkte und bestimme den Wendepunkt.', ['11-C01', '11-C02', '11-D02']]
];
const B = [
  [10, 'In einem See leben 200 Fische. Der Bestand wächst jedes Jahr um 20 %. a) Stelle die Funktionsgleichung auf. b) Wie viele Fische sind es nach 4 Jahren? c) Nach welcher Zeit hat sich der Bestand verdoppelt?', ['6-B02', '6-B05', '6-G04']],
  [10, 'Ein Auto kostet neu 24000 € und verliert jährlich 12 % an Wert. Gib den Wachstumsfaktor an und berechne den Wert nach 3 Jahren.', ['6-A02', '6-B05']],
  [10, 'Gegeben ist f(x) = 2^x − 3. Bestimme die Asymptote, berechne den Schnittpunkt mit der y-Achse und zeichne den Graphen.', ['6-D03', '6-D04', '6-C08']],
  [10, 'Im Dreieck ABC gilt a = 7 cm, b = 5 cm und γ = 60°. Berechne die Seite c. Berechne danach den Winkel α.', ['4-D01 4-D07', '4-C03 4-D02 4-D05']],
  [9, 'Gegeben ist die Funktion f(x) = −x² + 2x + 8. a) Berechne die Nullstellen. b) Gib den Schnittpunkt mit der y-Achse an. c) Bestimme den Scheitelpunkt.', ['8-E07', '8-C08', '8-D03 8-D04']],
  [9, 'Bestimme den Scheitelpunkt von f(x) = (x + 3)² − 4 und berechne die Nullstellen.', ['8-B07', '8-E04']],
  [9, 'Gegeben sind f(x) = x² − 3 und g(x) = 2x. Zeichne beide Graphen und berechne die Schnittpunkte.', ['8-G01 8-B09', '8-G03']],
  [8, 'Gegeben ist f(x) = −3x + 9. Gib Steigung und y-Achsenabschnitt an und berechne die Nullstelle.', ['7-LF15', '7-LF29']],
  [8, 'Gegeben sind A(2|3) und B(6|11). a) Berechne die Steigung der Geraden AB. b) Bestimme die Funktionsgleichung.', ['7-LF32', '7-LF47']],
  [8, 'Gegeben sind f(x) = 2x − 1 und g(x) = −x + 5. Zeichne beide Geraden. Berechne danach ihren Schnittpunkt.', ['7-LF57 7-LF39', '7-LF59']],
  [12, 'Gegeben ist f(x) = x³ − 12x. a) Berechne die Extrempunkte. b) Bestimme die Gleichung der Tangente an der Stelle x = 1.', ['11-C02', '10-D63']],
  [12, 'Untersuche f(x) = x⁴ − 6x² auf Krümmung und berechne die Wendepunkte.', ['11-D01', '11-D02']]
];
module.exports = { A, B };
