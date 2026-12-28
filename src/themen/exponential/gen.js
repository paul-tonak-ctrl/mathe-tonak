/* #6b · 9 Bereiche + 88 Einzeltypen. Alte Reihenfolge bis alt beibehalten. */
var MT = (function(){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Prozent und Wachstum','Bestände und Raten','Tabellen und Graphen','Ziel durch Probieren','Eigenschaften','Gemischt mit Logarithmus','Logarithmus','Gleichungen lösen'];
const CNT=[4,6,8,12],VAR=429,types=[],byId={};
/* Kern (Paul, 22.12.2026) vom Grundlegenden zum Schwierigen: In dieser Reihenfolge kommen die Typen auf das Blatt aus einer eigenen Auswahl.
   Alles andere steht unter „Weitere Aufgaben“. Die Plätze stecken in der zehnstelligen Blattnummer (wahlNr), nach dem Einfrieren also nicht mehr ändern. */
const REIHENFOLGE=['A02','A03','A05','A06','B05','B02','B03','A09','B08','B09','C05','E01','E02','G11','G01','G02','F02','G09','C08','D04','D01','D03','E04','F03','F04','F07','F08','F09','G07','G04','G05'];
/* Übersicht: je Bereich die wichtigsten Typen zum Einschätzen. Block 4 gibt es nur ohne, 7 und 8 nur mit Logarithmus. */
const UEBERSICHT=['A02','A03','A05','A09','B02','B03','B05','B08','B09','E01','E02','G11','G01','G02','G09','C08','D03','E04','F03','F04','G05','F07','F08','G07'];
function add(block,id,name,tip,method,trap,film=-1){
  const t={block,id,name,tip,method,trap,choice:blocks.length+types.length,kern:REIHENFOLGE.includes(id)};
  t.film=film; types.push(t); byId[id]=t;
}
add(1,'A01','Absolute und relative Änderung','Welche Zahl war zuerst da?','Ziehe den Anfangswert vom Endwert ab. Teile diese Änderung durch den Anfangswert.','In der Gegenrichtung ändert sich der Grundwert.');
add(1,'A02','Von Prozent zum Wachstumsfaktor','Zu Beginn sind es $100\\,\\%$. Wie viel Prozent sind es nach der Änderung?','Addiere die Zunahme oder ziehe den Verlust ab. Teile durch 100.','Bei $30\\,\\%$ weniger ist $b=0{,}7$ und nicht $0{,}3$. Der Wachstumsfaktor sagt, wie viel danach noch da ist.');
add(1,'A03','Vom Wachstumsfaktor zur Rate','Vergleiche den Wachstumsfaktor mit 1.','Ziehe 1 ab und multipliziere mit 100.','Unter 1 sagt der Wachstumsfaktor, wie viel bleibt. Er sagt nicht, wie viel verschwindet.');
add(1,'A04','„Um“ oder „auf“?','Probiere es mit 100 Einheiten.','Bei „um“ berechnest du die Änderung. Bei „auf“ kennst du den Zielanteil.','Achte auf die Bezugsgröße.');
add(1,'A05','Wachstum im Text erkennen','Was bleibt von Schritt zu Schritt gleich?','Ein fester Betrag führt zu einer Geraden. Ein fester Anteil des aktuellen Wertes führt zu einer Exponentialfunktion.','Ein Prozentzeichen im Text heißt noch nicht, dass es exponentiell ist.');
add(1,'A06','Tabellen untersuchen','Um wie viel ändert sich der $y$-Wert von Stelle zu Stelle?','Prüfe bei gleichen Schritten die Differenzen und Quotienten.','Werden die Zahlen größer, ist das noch kein Beweis für exponentielles Wachstum.');
add(1,'A07','Wachstumsfaktor nachweisen','Welcher Wert ist der Startwert?','Berechne jeden Wert mit einer Potenz. Vergleiche dann mit den Angaben.','Runde erst für den Vergleich.');
add(1,'A08','Vom Folgeschritt zum Term','Bei welcher Runde beginnt die Zählung?','Jeder Schritt multipliziert den letzten Wert mit b. Zähle die Schritte ab dem Start.','Der Start selbst ist noch kein Schritt.');
add(1,'A09','Gesamte Änderung','Mit welcher Zahl multiplizierst du den Bestand jedes Jahr?','Bilde die Potenz und vergleiche den gesamten Wachstumsfaktor mit 1.','Addiere die Prozentsätze nicht: Zweimal $10\\,\\%$ mehr sind zusammen $21\\,\\%$ und nicht $20\\,\\%$.');
add(1,'A10','Fehler finden','Prüfe die Zeilen der Reihe nach.','Berechne den zweiten Zuwachs aus dem neuen Bestand.','Markiere nur den ersten Fehler.');
add(2,'B01','Tabellenlücken','Suche zwei bekannte Werte.','Vorwärts mit b multiplizieren, rückwärts durch b teilen.','Beachte die Anzahl der Schritte.');
add(2,'B02','Wachstumsmodell aufstellen','Zu welchem Jahr gehört $x=0$?','Ermittle Startwert und Faktor. Bilde den Term und gib die Zeiteinheit an.','Setze für $x$ nie die Jahreszahl ein, sondern die Zeit, die seit dem Anfang vergangen ist.');
add(2,'B03','Abnahme modellieren','Welcher Anteil bleibt übrig?','Ziehe den Verlust von 100 Prozent ab und bilde die Potenz des Restfaktors.','Ein Wachstumsfaktor wie $-0{,}2$ ist immer falsch. Es bleibt ja etwas übrig, also ist $b$ positiv.');
add(2,'B04','Parameter deuten','Setze x gleich null.','Lies den Anfangswert ab. Bestimme aus dem Faktor die Änderung pro Zeitraum.','Nenne auch die Zeiteinheit.');
add(2,'B05','Endbestand berechnen','Wie groß ist der Anfangswert und wie viele Tage vergehen?','Setze die Zahl der Schritte in den Exponenten ein.','Multipliziere den Prozentsatz nicht mit der Zahl der Tage. Die Änderung bezieht sich jeden Tag auf den neuen Wert.');
add(2,'B06','Prognose überprüfen','Wie viele Jahre liegen dazwischen?','Berechne den Bestand und prüfe das verlangte Vergleichszeichen.','Setze nie die Jahreszahl selbst für $x$ ein.');
add(2,'B07','Änderung im Intervall','Markiere beide Zeitpunkte.','Berechne beide Werte getrennt und ziehe den früheren ab.','Gefragt ist die Änderung und nicht der Bestand am Ende.');
add(2,'B08','Startwert zurückrechnen','Welche Größe in $f(x)=a\\cdot b^x$ ist hier unbekannt?','Dividiere den späteren Bestand durch die Potenz des Faktors.','Prüfe dein Ergebnis: Nimmt die Menge ab, war es zu Beginn mehr. Nimmt sie zu, war es zu Beginn weniger.');
add(2,'B09','Rate aus zwei Werten','Um welchen Wachstumsfaktor hat sich der Wert insgesamt verändert?','Ziehe die positive Wurzel passend zur Zeit. Berechne dann die Rate.','Teile die gesamte Änderung in Prozent nicht durch die Zeit. Aus $44\\,\\%$ Zunahme in $2$ Jahren werden $20\\,\\%$ pro Jahr und nicht $22\\,\\%$.');
add(2,'B10','Zeiteinheit wechseln','Welcher der beiden Zeiträume ist länger?','Potenziere den alten Faktor mit dem Verhältnis der Zeiträume.','Die Änderung in Prozent darfst du nicht einfach multiplizieren oder teilen.');
add(3,'C03','Einzelne Punkte zeichnen','Welche Zeitpunkte sind möglich?','Trage die Wertepaare der Tabelle einzeln ein.','Vergiss den Startwert nicht. Er gehört zu $x=0$.');
add(3,'C04','Wertefolge prüfen','Welcher Wert gehört zu $x=0$?','Prüfe danach am zweiten Schritt, ob der Faktor gleich bleibt.','Zwei übereinstimmende Punkte reichen hier nicht.');
add(3,'C05','Zeit und Bestand ablesen','Ist in der Aufgabe ein $x$-Wert oder ein $y$-Wert gegeben?','Gehe zum Punkt und von dort zur anderen Achse.','Ein Kästchen steht an der y-Achse oft für mehr als $1$. Sieh dir zuerst die Zahlen an der Achse an.');
add(3,'E01','Term aus der Tabelle','Um welchen Wachstumsfaktor ändern sich die Werte von Stelle zu Stelle?','Bestimme b durch Division und rechne zu x gleich null zurück.','Liegen zwei $x$-Werte um $2$ auseinander, ist der Quotient $b^2$ und nicht $b$.');
add(3,'E02','Term aus dem Graphen','Welche Koordinaten haben die beiden markierten Punkte?','Bestimme den Faktor pro Schritt und den Wert an der y-Achse.','Ein Kästchen steht an der y-Achse oft für mehr als $1$. Sieh dir zuerst die Zahlen an der Achse an.');
add(4,'F01','Den richtigen Ansatz finden','Welche Größe ist unbekannt?','Schreibe zuerst das Modell, dann eine Gleichung oder Ungleichung.','Zeit steht im Exponenten.');
add(4,'F02','Ein Ziel eingrenzen','Erstelle eine kurze Wertetabelle.','Suche die beiden Nachbarwerte, zwischen denen das Ziel liegt.','Die Lösung selbst ist meistens keine ganze Zahl. Gesucht sind nur die beiden ganzen Zahlen links und rechts davon.');
add(4,'G01','Verdopplungszeit und Halbwertszeit ablesen','Wie groß ist der Bestand zu dem Zeitpunkt, bei dem du beginnst?','Ziehe die Zeitpunkte voneinander ab.','Gefragt ist eine Zeit. Sie steht auf der x-Achse, der Bestand auf der y-Achse.');
add(4,'G02','Mehrmals verdoppeln oder halbieren','Wie oft passt die Verdopplungszeit oder Halbwertszeit in die gesamte Zeit?','Verdopple oder halbiere einmal pro Periode.','Nach zwei Halbwertszeiten ist nicht alles weg, sondern noch ein Viertel übrig.');
add(4,'G09','Ziel zum ersten Mal erreicht','Darf der Wert genau so groß sein wie die Grenze?','Prüfe den ersten passenden Wert und seinen Vorgänger.','Liegt der Zeitpunkt zwischen zwei ganzen Zahlen, zählt erst die größere, auch wenn die kleinere näher liegt.');
add(5,'C02','Zulässige Basis','Teste negative und gebrochene Exponenten.','Für eine nicht konstante reelle Exponentialfunktion gilt $b>0$ und $b\\ne1$, außerdem $a\\ne0$.','Eine negative Basis scheitert schon bei einer Quadratwurzel.');
add(5,'C06','Funktionswerte','Betrachte zuerst den Exponenten.','Ein Minus bedeutet Kehrwert, ein Bruch kann eine Wurzel bedeuten.','Der Vorfaktor wird nicht mitpotenziert.');
add(5,'C07','Punktprobe','Welche Zahl in $P$ gehört zu $x$?','Vergleiche den Funktionswert mit der zweiten Koordinate.','Vergiss die Verschiebung nicht.');
add(5,'C08','Graph zeichnen','Welcher Punkt liegt auf der y-Achse?','Trage die Punkte ein und verbinde sie zu einer glatten Kurve.','Ein Minus im Exponenten macht den Wert nicht negativ: $2^{-1}$ ist positiv.');
add(5,'D01','Monotonie','Welche Zahl ist $b$? Steht vor der Potenz ein Minus?','Bei negativem a kehrt sich die Richtung der Grundfunktion um.','Bei $b=0{,}5$ fällt $b^x$, obwohl $0{,}5$ positiv ist. Vergleiche $b$ mit $1$ und nicht mit $0$.');
add(5,'D02','Definitions- und Wertemenge','Welche x sind erlaubt?','Prüfe das Vorzeichen von a und die Höhe der Asymptote.','Eine nur angenäherte Grenze bleibt offen.');
add(5,'D03','Asymptote und Grenzverhalten','Wann wird $b^x$ fast null: wenn du für $x$ sehr große oder sehr kleine Zahlen einsetzt?','Die Verschiebung legt die Höhe fest. Das Vorzeichen von a bestimmt die Seite.','Die Asymptote ist eine Gerade. Schreibe deshalb $y=3$ und nicht nur $3$.');
add(5,'D04','Schnittpunkt mit der y-Achse','Welchen $x$-Wert hat jeder Punkt auf der y-Achse?','Jede positive Basis hoch null ergibt 1. Addiere anschließend die Verschiebung.','Ein Schnittpunkt hat zwei Koordinaten. Gib nicht nur den $y$-Wert an.');
add(5,'D05','Existiert eine Nullstelle?','Welchen $y$-Wert hat eine Nullstelle?','Isoliere die Potenz. Sie kann nur positive Werte annehmen.','Auch $0$ kommt bei einer Potenz nie heraus: $2^{-10}$ ist sehr klein, aber größer als $0$.');
add(5,'E04','Term aus zwei Punkten','Welcher der beiden Punkte liegt weiter links?','Der Vorfaktor fällt weg. Bestimme b über den Abstand der Stellen und setze einen Punkt ein.','Teile immer den $y$-Wert des rechten Punktes durch den des linken Punktes und nicht umgekehrt.');
add(7,'F03','Potenz und Logarithmus','Markiere Basis, Exponent und Ergebnis.','Der Logarithmus fragt nach dem Exponenten.','In der Klammer des Logarithmus steht das Ergebnis der Potenz und nicht der Exponent.');
add(7,'F04','Logarithmen im Kopf','Schreibe die Zahl in der Klammer als Potenz der Basis.','Lies den Exponenten ab und prüfe durch Potenzieren.','Der Logarithmus ist keine Division: $\\log_2(8)=3$ und nicht $8:2=4$.');
add(7,'F05','Basiswechsel','Teile zwei Logarithmen derselben Basis.','Der Logarithmus des Arguments steht im Zähler, der der Basis unten.','Runde erst nach der Division.');
add(8,'F08','Exponent bestimmen','Welche Zahl steht vor der Potenz? Wie bekommst du sie auf die andere Seite?','Logarithmiere beide Seiten und löse dann nach x auf.','Teile nicht durch die Basis: Aus $2^x=8$ wird nicht $x=4$.');
add(8,'G07','Zeit bis zum Ziel','Kann der Bestand den Zielwert erreichen?','Ziehe die Verschiebung ab, teile durch a und logarithmiere.','Ein negativer Zeitpunkt liegt vor dem Start.');


const alt=types.slice();
add(2,"B11","Zinseszins und Ertrag","Wie groß ist der jährliche Faktor?","Potenziere den Faktor und multipliziere mit dem Startkapital.","Multipliziere die Zinsen nicht mit der Zahl der Jahre. Auch auf die Zinsen gibt es im nächsten Jahr Zinsen.",8);
add(2,"B12","Tabellenkalkulation","Welche Zelle enthält den letzten Bestand?","Multipliziere ihn mit dem Faktor. Fixiere dessen Zelladresse mit Dollarzeichen und kopiere die Formel nach unten.","Nur der Bezug zum Bestand soll mitwandern.");
add(3,"C01","Exponentialterme erkennen","Wo steht die Variable?","Bei einer Exponentialfunktion steht x im Exponenten einer festen positiven Basis ungleich eins.","Ein fester Exponent über x gehört zur Potenzfunktion.");
add(3,"C09","Term, Tabelle und Graph","Vergleiche die Startwerte.","Bestimme den Faktor aus zwei aufeinanderfolgenden Werten und prüfe den Verlauf.","Beide Graphen schneiden die y-Achse im selben Punkt. Daran kannst du sie nicht unterscheiden.");
add(3,"C10","Potenz oder Exponentialfunktion?","Achte auf Basis und Exponent.","Berechne für beide Funktionen Werte an denselben Stellen und vergleiche.","Die Reihenfolge kann sich ändern.");
add(3,"C11","Zwei Arten der Abnahme","Wie kommst du vom ersten $y$-Wert zum zweiten? Klappt das auch beim nächsten?","Bei gleichen Schritten ist der Quotient exponentieller Werte konstant. Bei indirekter Proportionalität bleibt das Produkt aus x und y gleich.","Prüfe die ganze Wertetabelle. An den ersten beiden Werten kannst du die Art der Abnahme noch nicht erkennen.");
add(5,"D06","In y-Richtung strecken oder spiegeln","Vergleiche Werte an derselben Stelle.","Bestimme den Faktor als Quotienten der Funktionswerte.","Ein negatives Vorzeichen spiegelt an der x-Achse.",2);
add(5,"D07","Nach oben oder unten verschieben","Was wird zu jedem Funktionswert addiert?","Verschiebe die waagerechte Asymptote um denselben Betrag.","Die Basis bleibt gleich.",2);
add(5,"D08","Verschiebung als Faktor","Zerlege den Exponenten.","Nutze $b^{x+h}=b^h\\cdot b^x$.","Bei einer Verschiebung nach rechts ist h negativ.",2);
add(5,"D09","Spiegelung an der y-Achse","Ersetze x durch sein Gegenteil.","Schreibe $b^{-x}$ als Potenz mit dem Kehrwert der Basis.","Der Startwert ändert sich nicht.",2);
add(5,"D10","Streckung in x-Richtung","Was steht vor x im Exponenten?","Schreibe $b^{kx}=(b^k)^x$.","Bei $2x$ wird der Graph schmaler und nicht breiter.");
add(5,"D12","Faktor für mehrere Schritte","Vergleiche zwei Werte im Abstand h.","Teile den späteren durch den früheren Wert und kürze gemeinsame Faktoren.","Der Faktor pro Schritt wird potenziert.");
add(2,"E03","Basis aus einem Punkt","Setze den Punkt ein.","Teile durch den Startwert und ziehe die passende Wurzel.","Die Basis muss positiv sein.");
add(3,"E05","Dritten Punkt prüfen","Bestimme zuerst die Funktion aus zwei Punkten.","Berechne mit ihr den Wert an der dritten Stelle.","Vergleiche vor dem Runden.");
add(5,"E06","Asymptote und zwei Punkte","Lies die Verschiebung an der Asymptote ab.","Ziehe sie von beiden Funktionswerten ab und berechne erst dann den Faktor.","Addiere die Verschiebung im fertigen Term wieder.");
add(5,"E07","Vorfaktor und Verschiebung","Setze beide Punkte ein.","Subtrahiere die Gleichungen, um die Verschiebung zu eliminieren.","Der Wert an der Stelle null ist die Summe aus Vorfaktor und Verschiebung.");
add(2,"E08","Zeitnullpunkt wechseln","Welcher Bestand liegt beim neuen Start vor?","Setze den bisherigen Zeitpunkt ein und nutze den Wert als neuen Anfangswert.","Zähle die vergangene Zeit nicht doppelt. Im neuen Exponenten steht nur $x$.");
add(7,"F06","Logarithmengesetze","Vergleiche zuerst die Basen.","Bei gleicher Basis wird eine Summe von Logarithmen zum Logarithmus eines Produkts, eine Differenz zum Logarithmus eines Quotienten.","Die Argumente müssen positiv sein.",3);
add(8,'F07','Basen angleichen','Vergleiche die beiden Basen. Welche Zahl steckt in beiden?','Vergleiche dann die Exponenten und löse die lineare Gleichung.','Der ganze Exponent gehört in Klammern: $4^{x+1}=2^{2(x+1)}$ und nicht $2^{2x+1}$.');
add(8,'F09','Nullstelle berechnen','Welchen $y$-Wert hat eine Nullstelle?','Isoliere die Potenz und bestimme den Exponenten.','Teile zuerst durch den Vorfaktor. Du darfst ihn nicht mit der Basis multiplizieren: $4\\cdot 3^x$ ist nicht $12^x$.',3);
add(8,"F10","Lösbarkeit prüfen","Welche Zahlen können bei $4^x$ herauskommen? Setze zum Beispiel $2$, $0$ und $-2$ ein.","Isoliere die Potenz. Es gilt $b^x>0$ für jedes $x$.","Ein negativer Exponent macht das Ergebnis nicht negativ: $4^{-1}=\\frac14$.");
add(8,"F11","Potenzprodukte und Quotienten","Bringe alles auf dieselbe Basis.","Addiere beim Multiplizieren die Exponenten, beim Dividieren subtrahiere sie.","Bei einer Differenz gehören Klammern um den zweiten Exponenten.");
add(8,"F12","Exponentialpotenz ausklammern","Wie kannst du eine Potenz noch schreiben, wenn im Exponenten eine Summe steht?","Zerlege die größere Potenz und klammere den gemeinsamen Faktor aus.","Nimm nicht von jedem Summanden einzeln den Logarithmus. Das geht erst, wenn nur noch eine Potenz dasteht.");
add(8,"F13","Substitution","Entdecke das Quadrat einer Potenz.","Ersetze die Potenz durch u und nutze die pq-Formel. Löse danach für jeden positiven Wert von u nach x auf.","Negative Werte für u entfallen.",3);
add(8,"F14","Verschiedene Basen","Teile durch eine der Potenzen.","Fasse den Quotienten als eine Potenz zusammen und bestimme den Exponenten.","Teile auch die Vorfaktoren.",6);
add(2,"G03","Funktion aus der Verdopplungszeit","Wie oft passt die Verdopplungszeit oder Halbwertszeit in die gefragte Zeit?","Teile die Zeit durch die Dauer einer Periode. Nutze das Ergebnis als Exponenten von zwei oder einem Halb.","Setze die Zeit nicht direkt als Exponenten ein. In $14$ Stunden wird nicht $14$-mal verdoppelt.",4);
add(7,'G04','Verdopplungszeit berechnen','Mit welcher Zahl wird der Bestand in dem angegebenen Zeitraum multipliziert?','Setze die Potenz gleich zwei und bestimme die Zeit mit dem Logarithmus.','Bei $50\\,\\%$ Zunahme pro Stunde dauert es keine $2$ Stunden bis zum Doppelten, denn auch der Zuwachs wird jede Stunde größer.',4);
add(7,'G05','Halbwertszeit berechnen','Welcher Anteil ist nach dem angegebenen Zeitraum noch übrig?','Setze die Potenz gleich einem Halb und löse mit dem Logarithmus.','Bei $10\\,\\%$ Abnahme pro Stunde dauert es mehr als $5$ Stunden bis zur Hälfte, denn die $10\\,\\%$ beziehen sich immer auf den neuen, kleineren Wert.',4);
add(2,"G06","Änderung pro Stunde berechnen","Mit welcher Zahl wird der Bestand in der ganzen Zeit multipliziert?","Ziehe die Wurzel mit der Periodendauer als Wurzelexponenten. Ziehe dann eins ab.","Teile nicht einfach die Prozente durch die Stunden. Bei $2$ h Verdopplungszeit sind es pro Stunde nicht $50\\,\\%$, sondern rund $41\\,\\%$.",4);
add(7,"G08","Alter aus Restanteil","Wandle den Prozentwert in einen Anteil um.","Bestimme die Anzahl der Halbwertszeiten und multipliziere mit der Dauer einer Periode.","Nutze den Restanteil und nicht den verlorenen Anteil.",4);
add(8,"G10","Zwei Wachstumsmodelle","Wann sind beide Bestände gleich?","Setze die Terme gleich und teile die Potenzen. Bestimme Zeit und gemeinsamen Bestand.","Prüfe das Ergebnis in beiden Modellen.",6);
add(3,'G11','Linear und exponentiell vergleichen','Welche Kultur wächst linear, welche exponentiell?','Stelle beide Terme auf und vergleiche ihre Werte zum selben Zeitpunkt.','$50\\,\\%$ Zunahme bedeuten den Wachstumsfaktor $1{,}5$ und nicht $0{,}5$.',5);
add(3,"G12","Schnitt mit einer Geraden","Suche alle Kreuzungen im Bild.","Lies jeweils beide Koordinaten ab und prüfe sie mit den Termen.","Es gibt zwei Schnittpunkte. Einer liegt auf der y-Achse und wird leicht übersehen.",5);
add(7,"H01","Umkehrfunktion bestimmen","Was kommt bei $f$ heraus, wenn du $0$ einsetzt? Die Umkehrfunktion macht das rückgängig.","Isoliere die Potenz und nutze den Logarithmus zur Basis der Funktion.","Die Umkehrfunktion $f^{-1}(x)$ ist nicht $\\frac{1}{f(x)}$.",7);
add(7,"H02","Umkehrgraph zeichnen","Markiere die Gerade mit Steigung eins durch den Ursprung.","Vertausche bei jedem Punkt die beiden Koordinaten und verbinde die Bildpunkte zu einer Kurve.","Aus der waagerechten Asymptote wird eine senkrechte.",7);
add(7,"H03","Eigenschaften der Umkehrfunktion","Welche Werte nimmt die ursprüngliche Funktion an?","Vertausche Definitionsmenge und Wertemenge. Die Monotonierichtung bleibt erhalten.","Die Grenze des Wertebereichs gehört nicht dazu.",7);
add(7,"H04","Logarithmusgleichung lösen","Was ist die Basis?","Schreibe die Gleichung als Potenzgleichung und löse nach x auf.","Prüfe, ob das Argument positiv ist.",7);
add(3,"I01","Ungleiche Zeitabstände","Bestimme die Dauer jedes Abschnitts.","Berechne aus jedem Quotienten mit der passenden Wurzel den Faktor pro Zeiteinheit.","Vergleiche nur Faktoren für gleich lange Zeiträume.");
add(2,"I02","Bestand und Zuwachs","Bilde die Differenz benachbarter Bestände.","Vergleiche die Zuwächse durch Division.","Ein konstanter Faktor bedeutet veränderliche Zuwächse.",8);
add(3,"I03","Messreihe beurteilen","Sind die Zeitabstände gleich?","Berechne die Quotienten und vergleiche sie mit dem erlaubten Bereich.","Messwerte müssen nicht exakt passen.");
add(2,"I04","Vorhersage und Messwert vergleichen","Berechne die Vorhersage.","Vergleiche die absolute Abweichung mit der Toleranz.","Der Prüfwert dient nicht zur Bestimmung des Modells.");
add(2,"I05","Grenzen einer Prognose","Welche natürliche Grenze gibt es?","Vergleiche die Vorhersage mit der verfügbaren Menge und begründe die Grenze des Modells.","Ein rechnerisch richtiger Wert kann unrealistisch sein.");
add(2,"I06","Mehrphasige Entwicklung","Wann wechselt der Faktor?","Nutze den Endbestand der ersten Phase als Startwert der zweiten.","Addiere die Prozentsätze nicht.");

// Bereich „Prozent und Wachstum“: ab Version 2 heißt es immer „Wachstumsfaktor“ (Paul, 22.12.2026). Blätter der Version 1 behalten ihren Text.
const wort=x=>x.replace('die Gesamtfaktoren','die gesamten Wachstumsfaktoren').replace(/(^|[ („])Faktor(en)?(?![a-zäöü])/g,'$1Wachstumsfaktor$2');
/* x ist die Zeit in Stunden, Tagen oder Jahren, nie „Schritte“ (Paul, 23.12.2026). Nur für die aktuelle Version, Blätter der Version 1 bleiben gleich. */
const bruchA=z=>z.replace(/a=([^=/]+)\/([^=]+)=/,'a=\\frac{$1}{$2}=');
const ZEIT={
  C08:({table,giv:{a,b,c}})=>({q:'Zeichne den Graphen der Funktion '+M(term(a,b,c))+' mithilfe der Wertetabelle.',sol:[...table.xs.map(x=>powLine(a,b,x,c)),'Trage die Punkte ein und verbinde sie. Die Kurve bleibt oberhalb von '+M('y='+c)+'.']}),
  /* Experte: beide Arten mit demselben Prozentsatz nebeneinander, sonst wäre die Hälfte der Aufgaben wie in Standard */
  A05({l,ans,giv:{a,b}}){
    if(l<2)return {};
    const p=pct(100*(b-1)),d=round(a*(b-1)),[u,v]=ans[0]?['A','B']:['B','A'],art={[u]:'ursprünglichen',[v]:'aktuellen'},E=[a+2*d,round(a*b*b)];
    return {q:`Die Archive A und B sind zu Beginn beide ${a}\u00a0MB groß. Archiv A wächst täglich um ${p} seines ${art.A} Umfangs, Archiv B täglich um ${p} seines ${art.B} Umfangs. Welches Archiv wächst linear, welches exponentiell? Begründe. Berechne für beide den Umfang nach zwei Tagen.`,
      ans:[u,...E],sol:[`Archiv ${u} wächst linear, denn jeden Tag kommen ${num(d)} MB dazu.`,`Archiv ${v} wächst exponentiell, denn jeden Tag gilt der Faktor ${num(b)}.`,
        `Archiv ${u}: `+calc(a+'+2'+mul+N(d),E[0])+' MB',`Archiv ${v}: `+calc(a+mul+exp(b,2),E[1])+' MB']};
  },
  /* Wozu die Tabelle gehört, steht immer dabei (Paul, 23.12.2026) */
  E01:({sol})=>({sol:sol.map((z,i)=>bruchA(z)+(i===sol.length-1?', das steht auch in der Wertetabelle.':'')),q:'Die Wertetabelle gehört zu einer Exponentialfunktion der Form '+M('f(x)=a'+mul+'b^x')+'. Bestimme die Funktionsgleichung und prüfe sie mit einem weiteren Wert aus der Tabelle.'}),
  B01:({sol})=>({sol:sol.map(bruchA),q:'Die Wertetabelle gehört zu einer Exponentialfunktion der Form '+M('f(x)=a'+mul+'b^x')+'. Ergänze die fehlenden Werte.'}),
  C03:({q})=>({q:q.replace('Ergänze die Tabelle. ','Ergänze die Wertetabelle zu dieser Funktion. ')}),
  C04:({q})=>({q:q.replace(/Prüfe die Werte für (.*?) und berichtige sie, falls nötig\./,'Gehören die folgenden Werte für $1 zu dieser Funktion? Berichtige sie, falls nötig.')}),
  I02:({q})=>({q:'Die Tabelle zeigt einen Bestand, der exponentiell wächst. '+q}),
  A09({q,sol,giv:{b,n}}){
    const v=100*(b**n-1),r=cents(v),u=Math.abs(v-r)>1e-9?'\\approx ':'=';
    return {q:q.replace('in jedem Schritt','jedes Jahr').replace(' Schritten ',' Jahren '),
      sol:[sol[0],M(exp(b,n)+u+N(1+r/100)),M(N(1+r/100)+'-1='+N(r/100)),`Der Bestand hat in ${n} Jahren um ${Math.abs(v-r)>1e-9?'rund ':''}${pct(Math.abs(r))} ${v>0?'zugenommen':'abgenommen'}.`]};
  },
  B04({q,sol,giv:{period}}){
    if(period>1)return {};
    return {q:q.replace('Die Größe einer Fläche in m² wird durch ','Die Funktion ').replace(' beschrieben. Ein Schritt dauert 1 Jahr.',' gibt die Größe einer Fläche in m² nach $x$ Jahren an.'),sol:[sol[0],sol[1].replace('pro Schritt','pro Jahr')]};
  },
  B02:({typ,q,sol,giv:{a,year,period}})=>({
    q:(typ==='B02'?q.replace('Eine Fläche ist','Das Schilf am Ufer eines Sees bedeckt').replace(' groß. Sie wird','. Die Fläche wird'):q.replace('Eine Fläche ist','Ein Schneefeld in den Bergen ist').replace(' Sie wird',' Es wird')).replace('Ein Schritt ist ein Jahr.','Dabei ist $x$ die Zeit in Jahren.'),
    sol:[`Im Jahr ${year} ist $x=0$, der Anfangswert ist ${M('a='+a)}.`,period>1?`$x$ zählt Zeitabschnitte von je ${period} Jahren.`:'$x$ ist die Zeit in Jahren.',...sol.slice(2)]}),
  B09({giv:{a,b,n}}){
    const [eins,mehr,was]=b>1?[['Stunde','Stunden','Eine Bakterienkultur wiegt'],['Tag','Tage','Eine Algenmenge wiegt'],['Woche','Wochen','Eine Pilzkultur wiegt']][a/100%3]:[['Stunde','Stunden','Von einem Wirkstoff sind im Körper'],['Tag','Tage','Von einem radioaktiven Stoff sind in einer Probe'],['Minute','Minuten','Von einem Stoff sind in einer Lösung']][a/100%3];
    const ende=N(a*b**n),jede=eins==='Tag'?'jeden Tag':'jede '+eins,nach=n+' '+(eins==='Tag'?'Tagen':mehr);
    return {q:`${was} zu Beginn ${a} mg. Nach ${nach} sind es ${M(ende)} mg. Die Masse ändert sich ${jede} um denselben Prozentsatz. Um wie viel Prozent nimmt sie pro ${eins} zu oder ab?`,
      sol:[M(a+mul+'b^'+n+'='+ende),M('b^'+n+'=\\frac{'+ende+'}{'+a+'}='+N(b**n)),M('b=\\sqrt'+(n===2?'':'['+n+']')+'{'+N(b**n)+'}='+N(b)),M(N(b)+'-1='+N(b-1)),`Die Masse nimmt pro ${eins} um ${pct(Math.abs(100*(b-1)))} ${b>1?'zu':'ab'}.`]};
  },
  /* Vorprüfung vom 24.12.2026: ganze Sätze, sinnvolle Situationen, das Einsetzen und jede Umformung als eigene Zeile */
  A02:({giv:{b}})=>({sol:[pct(Math.abs(100*(b-1)))+' als Dezimalzahl: '+num(Math.abs(b-1)),M('b=1'+sign(b-1)+'='+N(b))]}),
  A03:({giv:{b}})=>({q:`Der Wachstumsfaktor eines Bestands ist ${M('b='+N(b))}. Um wie viel Prozent nimmt der Bestand zu oder ab?`,
    sol:[M(N(b)+'-1='+N(b-1)),M(N(b-1)+mul+'100='+N(100*(b-1))),`Der Bestand nimmt um ${pct(Math.abs(100*(b-1)))} ${b>1?'zu':'ab'}.`]}),
  A06({ans,table:{ys}}){
    const D=ys.slice(1).map((v,i)=>v-ys[i]),Q=ys.slice(1).map((v,i)=>calc('\\frac{'+N(v)+'}{'+N(ys[i])+'}',v/ys[i])),und=l=>l.slice(0,-1).join(', ')+' und '+l.at(-1);
    return {q:'Ändern sich die $y$-Werte in der Wertetabelle linear, exponentiell oder keines von beiden? Begründe.',
      sol:ans?['Differenzen: '+und(D.map(num))+'. Sie sind verschieden.','Quotienten:',...Q,ans===1?'Die Quotienten sind gleich. Die Werte ändern sich exponentiell.':'Auch die Quotienten sind verschieden. Die Werte ändern sich weder linear noch exponentiell.']
        :['Differenzen: '+und(D.map(num)),'Die Differenzen sind gleich. Die Werte ändern sich linear.']};
  },
  B05({sol,ans,giv:{a,b,n}}){
    const v=cents(ans),nach=n+(n===1?' Tag':' Tagen');
    return {q:(b>1?`Eine Bakterienkultur wiegt zu Beginn ${a} mg. Ihre Masse`:`Von einem radioaktiven Stoff sind in einer Probe zu Beginn ${a} mg. Die Masse`)+` nimmt jeden Tag um ${pct(Math.abs(100*(b-1)))} ${b>1?'zu':'ab'}. Wie viel Milligramm sind es nach ${nach}?`,
      sol:[sol[0],sol[1],sol[2].replace(/ ml$/,' mg'),`Nach ${nach} sind es ${Math.abs(v-ans)>1e-9?'rund ':''}${num(v)} mg.`]};
  },
  B10({l,q,sol,giv:{b,n}}){
    const v=l?b:b**n;
    return {sol:[sol[0],M(N(v)+'-1='+N(v-1)),`In ${/für (\d+) h/.exec(q)[1]} h nimmt der Bestand um ${pct(Math.abs(100*(v-1)))} ${v>1?'zu':'ab'}.`]};
  },
  C05({l,q,graph,giv:{n},ans}){
    const y=num(ans[1]),auf=graph.points[1][1]>graph.points[0][1],[was,E,ein,mehr]=auf?['wie viele Gramm Algen in einem Aquarium sind','g','Tag','Tagen']:['wie viele Milligramm eines Wirkstoffs im Körper sind','mg','Stunde','Stunden'],W=auf?'Gramm':'Milligramm',sind=ans[1]===1?'ist':'sind';
    const nach=n+' '+(n===1?ein:mehr),vor=`Die Punkte zeigen, ${was}. Dabei ist $x$ die Zeit in ${mehr}. `,P=point(...ans);
    return /^Lies/.test(q)?{q:vor+(n?`Wie viele ${W} sind es nach ${nach}?`:`Wie viele ${W} sind es zu Beginn?`),sol:[`Gegeben ist der $x$-Wert ${num(n)}. Dort liegt der Punkt ${P}.`,`${n?'Nach '+nach:'Zu Beginn'} ${sind} es ${y} ${E}.`]}
      :{q:vor+`Nach wie vielen ${mehr} ${sind} es ${y} ${E}?`,sol:[`Gegeben ist der $y$-Wert ${y}. Auf dieser Höhe liegt der Punkt ${P}.`,`${n?'Nach '+nach:'Zu Beginn, also nach 0 '+mehr+','} ${sind} es ${y} ${E}.`]};
  },
  E02({graph,giv:{a,b}}){
    const [[,u],[x,v]]=graph.points,h=x>1;
    return {sol:[`Abgelesen: ${point(0,u)} und ${point(x,v)}`,M('a='+N(a)),mit(M('b'+(h?'^2':'')+'=\\frac{'+N(v)+'}{'+N(u)+'}='+N(b**x)),h?wurzel(2):''),...h?[M('b=\\sqrt{'+N(b*b)+'}='+N(b))]:[],M(term(a,b))]};
  },
  E04({giv:{a,b,c,j,h}}){
    const f=x=>round(a*b**x+c),u=round(f(j)-c),v=round(f(j+h)-c),minus=c<0?'-('+N(c)+')':'-'+N(c),ab=x=>M(N(f(x))+minus+'='+N(round(f(x)-c)));
    return {sol:[...c?[`Ziehe von beiden $y$-Werten ${num(c)} ab:`,ab(j),ab(j+h)]:[],mit(M('b'+(h===2?'^2':'')+'=\\frac{'+N(v)+'}{'+N(u)+'}='+N(b**h)),h===2?wurzel(2):''),...h===2?[M('b=\\sqrt{'+N(b*b)+'}='+N(b))]:[],
      ...j?[`Setze $b$ und ${point(1,f(1),'P')} ein:`,...c?[M(N(f(1))+'=a'+mul+N(b)+sign(c)+weg(c))]:[],M(N(u)+'=a'+mul+N(b)+durch(b)),M(N(a)+'=a')]:[point(0,f(0),'P')+' liegt auf der y-Achse, also ist '+M('a='+N(a))+'.'],
      M(term(a,b,c)),'Probe mit $Q$:',powLine(a,b,j+h,c)]};
  },
  F02:({q,sol,giv:{limit,a,b},ans:[u,v]})=>({sol:[sol[0],sol[1],`${num(limit)} liegt zwischen ${num(Math.min(a*b**u,a*b**v))} und ${num(Math.max(a*b**u,a*b**v))}.`,'Die Lösung liegt zwischen '+num(u)+' und '+num(v)+': '+sol[2]]}),
  G09({q,ans,giv:{a,b,limit}}){
    const [,wort,L]=/zum ersten Mal (\S+(?: als)?) (\$[^$]+\$) Liter/.exec(q),auf=b>1,E=auf?'g':'mg',ein=auf?'Tag':'Stunde',mehr=auf?'Tagen':'Stunden',f=x=>round(a*b**x);
    const zeichen={'mehr als':'>','mindestens':'\\ge ','weniger als':'<','höchstens':'\\le '}[wort],kein={'mehr als':'nicht mehr als','mindestens':'weniger als','weniger als':'nicht weniger als','höchstens':'mehr als'}[wort];
    return {q:(auf?`In einem Aquarium sind zu Beginn ${a} g Algen. Die Masse nimmt jeden Tag um `:`Von einem Wirkstoff sind zu Beginn ${a} mg im Körper. Die Menge nimmt jede Stunde um `)+pct(Math.abs(100*(b-1)))+(auf?' zu':' ab')+`. Nach wie vielen ganzen ${mehr} sind es zum ersten Mal ${wort} ${L} ${E}? Beginne mit $x=0$.`,
      sol:[M(term(a,b)),'Gesucht ist die erste Zahl $x$ mit '+M('f(x)'+zeichen+N(limit))+'.',...ans?[powLine(a,b,ans-1)+' '+E+', das ist noch '+kein+' '+L+' '+E+'.']:[],powLine(a,b,ans)+' '+E,
        ans?`Nach ${ans} ${ans===1?ein:mehr} sind es zum ersten Mal ${wort} ${L} ${E}.`:`Schon zu Beginn sind es ${wort} ${L} ${E}, also bei $x=0$.`]};
  },
  G01({q,graph,giv:{T,j}}){
    const [u,v]=[j/T,j/T+1].map(i=>graph.points[i]),ab=v[1]<u[1],h=T===1?' Stunde':' Stunden';
    return {sol:[`Bei ${M('x='+j)} beträgt der Bestand ${num(u[1])}.`,`${ab?'Die Hälfte':'Das Doppelte'} davon ist ${num(v[1])}. Dieser Bestand ist bei ${M('x='+(j+T))} erreicht.`,M((j+T)+'-'+j+'='+T),`Die ${ab?'Halbwertszeit':'Verdopplungszeit'} beträgt ${num(T)}${h}.`]};
  },
  G02:({q,sol,ans,giv:{b}})=>({sol:[...sol,`Nach ${/nach (\d+ \S+?)(?: noch|\?)/.exec(q)[1]} ${b>1?'wiegt die Kultur '+num(ans)+' mg':'sind noch '+num(ans)+' mg übrig'}.`]}),
  D01({giv:{a,b,c}}){
    const auf=(b>1)===(a>0);
    return {q:TT.gegeben(M(term(a,b,c))+'. Ist die Funktion streng steigend oder streng fallend? Begründe.'),
      sol:[(b>1?M('b='+N(b))+' ist größer als $1$':M('b='+N(b))+' liegt zwischen $0$ und $1$')+', deshalb '+(b>1?'steigt ':'fällt ')+M(exp(b,'x'))+'.',M('a='+N(a))+(a>0?' ist positiv, deshalb bleibt die Richtung gleich.':' ist negativ, deshalb kehrt sich die Richtung um.'),'Die Funktion ist streng '+(auf?'steigend.':'fallend.')]};
  },
  D03({giv:{a,b,c}}){
    const [nah,fern]=b>1?['-','+']:['+','-'];
    return {q:TT.gegeben(M(term(a,b,c))+'. Bestimme die Asymptote. Beschreibe, wie sich der Graph für $x\\to -\\infty$ und für $x\\to +\\infty$ verhält.'),
      sol:['Die Asymptote ist '+M('y='+c)+'.','Für '+M('x\\to '+nah+'\\infty')+' nähert sich der Graph von '+(a>0?'oben':'unten')+' der Asymptote.','Für '+M('x\\to '+fern+'\\infty')+(a>0?' werden die $y$-Werte beliebig groß.':' werden die $y$-Werte beliebig klein.')]};
  },
  D04:({giv:{a,b,c}})=>({sol:[M('f(0)='+lead(a)+exp(b,0)+sign(c)),M('='+(Math.abs(a)===1?N(a):N(a)+mul+'1')+sign(c)+(Math.abs(a)===1&&!c?'':'='+N(a+c))),'Der Schnittpunkt mit der y-Achse ist '+point(0,a+c,'S_y')+'.']}),
  F03:({q,sol,ans,giv:{target}})=>({sol:[sol[0].replace(', der Exponent ',', der Exponent ist ').replace(/\.$/,', das Ergebnis der Potenz ist '+num(target)+'.'),sol[1]]}),
  F07:({q})=>({q:q.replace('Löse durch Basisangleichung.','Löse die Gleichung. Schreibe dazu beide Seiten als Potenzen mit derselben Basis.')}),
  G05:({q,sol,typ,giv})=>({q:q.replace(/verliert er (.*?) seines Wertes\./,'nimmt er um $1 ab.'),sol:sol.flatMap(z=>{
    const m=/^Denn \$(.+?)\^\{(.+?)\}=(.+)\$\.$/.exec(z);z=z.replace(/^Faktor für/,'Wachstumsfaktor für');if(!m)return [z];
    const h=+/je (\d+) h/.exec(sol.join())[1],x=+m[2].replace('{,}','.');
    return [M('\\log_{'+m[1]+'}('+m[3]+')='+m[2])+', denn '+M(m[1]+'^{'+m[2]+'}='+m[3]),...h>1?[M('t='+h+mul+m[2]+'='+N(h*x))]:[]];
  })}),
  /* Bei jeder zweiten Aufgabe ist nach der gefragten Zeit noch die lineare Kultur schwerer, sonst stünde die Antwort schon fest. */
  G11({l,giv}){
    const {a}=giv,t=l+2,n=a/8%2?[3,4,5][l]*a/4:giv.n,L=a+n*t,E=a*1.5**t,A=L>E?'A':'B';
    return {q:`Zwei Bakterienkulturen A und B wiegen zu Beginn je ${a} mg. Kultur A nimmt jeden Tag um ${n} mg zu, Kultur B jeden Tag um 50 %. Stelle für Kultur A die Funktion $f$ und für Kultur B die Funktion $g$ auf. Welche Kultur wiegt nach ${t} Tagen mehr?`,
      giv:{...giv,n},ans:[L,E],sol:[M('f(x)='+n+'x+'+a),M(term(a,1.5).replace('f(','g(')),M('f('+t+')='+n+mul+t+'+'+a+'='+L)+' mg',calc('g('+t+')='+a+mul+exp(1.5,t),E)+' mg',`Nach ${t} Tagen wiegt Kultur ${A} mehr.`]};
  },
  /* Dezimalzahl im Exponenten erst als Bruch, dann als Wurzel */
  C06({sol,giv:{b,n}}){
    if(Number.isInteger(n))return {};
    const B=N(b),w=Math.abs(n)*2,h=B+'^{\\frac{'+w+'}{2}}',u='\\sqrt{'+(w===1?B:B+'^{'+w+'}')+'}';
    return {sol:[M(exp(b,N(n))+'='+(n<0?'\\frac{1}{'+h+'}=\\frac{1}{'+u+'}='+(b===9?'\\frac{1}{3}':N(b**n)):h+'='+u+'='+N(b**n))),sol[1]]};
  }
};
ZEIT.B03=ZEIT.B02;ZEIT.G04=ZEIT.G05;
/* Umformungsschritt rechts neben jeder Gleichung (Paul, 23.12.2026), je Zeile eine Umformung */
const strich=s=>'\\quad | '+s,weg=v=>strich((v>0?'-':'+')+N(Math.abs(v))),wurzel=n=>strich('\\sqrt'+(n===2?'':'['+n+']')+'{\\phantom{x}}'),lg=b=>strich('\\log_{'+N(b)+'}'),durch=v=>strich(':'+(v<0?'('+N(v)+')':N(v)));
const mit=(z,s)=>z.replace(/\$([^$]*)$/,(_,r)=>s+'$'+r);   // Strich ans Ende der letzten Formel
/* Eine Begründung für alle Typen (Paul, 26.12.2026): 4^x > 0 für jedes x */
const groesser=b=>'Es gilt '+M(exp(b,'x')+'>0')+' für jedes $x$.';
const mitWurzel=({sol,giv:{b}})=>({sol:sol.map(z=>/^\$b\^2=/.test(z)?mit(z,wurzel(2)):z)});
/* 0 = A·Bˣ + C bis zur allein stehenden Potenz */
const nullZeilen=(A,B,C,lös)=>A===1?[...C?[M('0='+exp(B,'x')+sign(C)+weg(C))]:[],M(N(-C||0)+'='+exp(B,'x')+(lös?lg(B):''))]:[M('0='+lead(A)+exp(B,'x')+sign(C)+(C?weg(C):durch(A))),...C?[M(N(-C)+'='+lead(A)+exp(B,'x')+durch(A))]:[],M(N(-C/A||0)+'='+exp(B,'x')+(lös?lg(B):''))];
/* Quotient als Dezimalzahl, wenn sie nach zwei Stellen abbricht, sonst als gekürzter Bruch */
const quot=(z,n)=>{const v=z/n,g=(a,b)=>b?g(b,a%b):a,t=g(Math.abs(z),Math.abs(n));return Math.abs(v*100-Math.round(v*100))<1e-9?N(v||0):(v<0?'-':'')+'\\frac{'+Math.abs(z)/t+'}{'+Math.abs(n)/t+'}'};
const WEG={
  F08:({sol,ans,giv:{a,b,c,target}})=>({sol:[...c?[M(a+mul+exp(b,'x')+sign(c)+'='+N(target)+weg(c))]:[],mit(sol[0],durch(a)),ans===null?sol[1]:mit(sol[1],lg(b)),...ans===null?[groesser(b)+' Das Ziel wird also nie erreicht.']:sol.slice(2)]}),
  F07:({sol,giv:{c,z}})=>({sol:[sol[0],mit(sol[1],durch(2)),M('x'+sign(c)+'='+z+weg(c)),sol[2]]}),
  F09:({sol,ans,giv:{n,m,k,c,z},typ})=>({sol:[...nullZeilen(n,m,-n*(typ==='F10'&&c<0?(k%2?0:-(m**z)):m**z),ans!==null),...sol.slice(2)]}),
  D05:({ans,giv:{a,b,c}})=>({sol:[...nullZeilen(a,b,c).slice(0,-1),M(quot(-c,a)+'='+exp(b,'x')),groesser(b)+(ans?' Auch '+M(quot(-c,a))+' ist größer als $0$. Es gibt also genau eine Nullstelle.':' Es gibt also keine Nullstelle.')]}),
  B09:({sol,giv:{a,n}})=>({sol:[mit(sol[0],durch(a)),mit(sol[1],wurzel(n)),...sol.slice(2)]}),
  B01:mitWurzel,
  H04:({sol,giv:{c}})=>({sol:[sol[0],mit(sol[0],weg(c)),...sol.slice(1)].slice(1)})
};
WEG.G07=WEG.F08;WEG.F10=WEG.F09;
WEG.G04=({sol,l,tr,typ,giv:{k,n}})=>{
  const i=sol.findIndex(z=>z.startsWith('Bestimme den Exponenten')),B=/^\$(.+?)\^/.exec(sol[i-1])[1],d=/je (\d+) h/.exec(sol.join())[1];
  return {sol:sol.map((z,j)=>j===i-1?mit(z,strich('\\log_{'+B+'}')):j===i+1&&d!=='1'?mit(z,strich('\\cdot '+d)):z)};
};
WEG.G05=WEG.G04;
/* Stufen wie im Katalog (Paul, 25.12.2026): Diese Stufen ziehen ihre Zahlen selbst, Blätter der Version 1 bleiben gleich. NEU[Typ][Stufe](R,tr,k), k = 0 bei a), 1 bei b).
   Basis von F09, D04 und C05 passte schon. */
const nz=(R,n)=>R.sign()*R.int(1,n);
const potenz=(p,i)=>i===1?String(p):N(p**i), nachB=(R,b,u,tr)=>{       // x = log_b(u): ohne Taschenrechner mit Probe, mit Taschenrechner über ln
  const L='\\log_{'+N(b)+'}('+N(u)+')',x=Math.log(u)/Math.log(b),g=Math.abs(x-Math.round(x))<1e-9;
  return g?[M('x='+L+'='+Math.round(x))+', denn '+M(exp(b,Math.round(x))+'='+N(u))+'.']:[M('x='+L),calc('x=\\frac{\\ln('+N(u)+')}{\\ln('+N(b)+')}',x)];
};
const glatt=R=>{const [b,n,z]=R.pick([[.5,1,-1],[.5,1,-2],[.5,1,-3],[.5,1,-4],[.5,4,2],[.5,8,3],[1.5,4,2],[1.5,8,3],[.2,1,-1],[.2,1,-2],[.25,1,-1],[.25,1,-2],[2.5,4,2]]);return {b,u:round(b**z),n:n*R.int(n>1?1:2,n>4?2:n>1?4:9)}};
const krumm=R=>{const b=R.pick([1.2,1.5,1.8,2.5,3,.8,.6,.5]);return {b,u:b<1?R.pick([.1,.2,.3,.4,2,3,5]):R.int(2,20),n:R.int(2,12)}};
const seltsam=({b,u})=>{const x=Math.log(u)/Math.log(b);return Math.abs(x-Math.round(x))<.02||Math.abs(x)>15};   // mit Taschenrechner nur Werte, die man wirklich runden muss
const zeitraum=(R,l)=>{const T=R.int(2,8),n=l?R.int(3,5):R.int(1,2);return {T,n}};
const kultur=(T,a)=>`Eine Bakterienkultur wiegt zu Beginn ${a} mg. Ihre Verdopplungszeit beträgt ${T} h.`,stoff=(T,a)=>`Von einem Stoff sind zu Beginn ${a} mg vorhanden. Seine Halbwertszeit beträgt ${T} h.`;
const vorwaerts=l=>R=>{
  const {T,n}=zeitraum(R,l),b=R.pick([.5,2]),a=b>1?4*R.int(2,20):2**n*R.int(l?2:4,l?12:30),E=round(a*b**n);
  return {q:(b>1?kultur(T,a):stoff(T,a))+(b>1?` Wie viel Milligramm wiegt sie nach ${T*n} Stunden?`:` Wie viel Milligramm sind nach ${T*n} Stunden noch übrig?`),ans:E,giv:{a,b,c:0,n,T},
    sol:[`So oft wird ${b>1?'verdoppelt':'halbiert'}: ${M('x='+T*n+':'+T+'='+n)}`,M(term(a,b)),powLine(a,b,n)+' mg',`Nach ${T*n} Stunden ${b>1?'wiegt die Kultur '+num(E)+' mg':'sind noch '+num(E)+' mg übrig'}.`]};
};
const MONO=b=>(b>1?M('b='+N(b))+' ist größer als $1$':M('b='+N(b))+' liegt zwischen $0$ und $1$')+', deshalb '+(b>1?'steigt ':'fällt ')+M(exp(b,'x'))+'.';
/* Startwert zurückrechnen (Paul, 26.12.2026): Die Stufen unterscheiden sich nur in den Zahlen. [b, n, Schrittweite von a], erst Zunahme, dann Abnahme */
const ZURUECK=[
  ()=>[[[2,1,10],[1.5,1,10]],[[.5,1,10],[.8,1,10],[.9,1,10]]],
  tr=>tr?[[[1.1,2,100],[1.2,2,100],[1.5,2,100]],[[.9,2,100],[.8,2,100],[.5,2,100]]]:[[[2,2,10],[2,3,10]],[[.5,2,20],[.5,3,40]]],
  tr=>tr?[[1.04,1.07,1.08,1.12,1.15],[.96,.94,.93,.88,.85]].map(l=>l.flatMap(b=>[4,5,6].map(n=>[b,n,0]))):[[[1.5,2,4],[1.2,2,25],[1.1,2,100],[1.5,3,8]],[[.8,2,25],[.9,2,100],[.5,4,16]]]
];
const zurueck=l=>(R,tr,k)=>{
  const [b,n,s]=R.pick(ZURUECK[l](tr)[k]),a=s?s*R.int(2,9):R.int(100,900),y=Math.round(a*b**n*10)/10,Y=N(y),p=exp(b,n);
  return {q:`${b>1?'Die Algenmenge':'Die Menge eines Schadstoffs'} in einem Teich nimmt jeden Tag um ${pct(Math.abs(100*(b-1)))} ${b>1?'zu':'ab'}. Nach ${n} ${n===1?'Tag':'Tagen'} sind es ${num(y)} Kilogramm. Wie viele Kilogramm waren es zu Beginn?${s?'':' Runde auf ganze Kilogramm.'}`,ans:a,giv:{a,b,c:0,n},
    sol:[M('b=1'+sign(b-1)+'='+N(b)),...n>1?[M(Y+'=a'+mul+p+(s?'':strich(':'+p)))]:[],...s?[M(Y+'=a'+mul+N(b**n)+durch(b**n)),M(a+'=a')]:[calc('a=\\frac{'+Y+'}{'+p+'}',y/b**n)],`Zu Beginn waren es ${s?'':'rund '}${num(a)} kg.`]};
};
const NEU={
  B08:[0,1,2].map(zurueck),
  F07:[
    R=>{const b=R.int(2,7),k=R.pick([1,1,2,3]),c=nz(R,5),x=R.int(k>1?1:-3,6),z=k*x+c,K=k===1?'x':k+'x';if(z<2||z>9)return null;
      return {q:'Löse die Gleichung.\n'+M(exp(b,K+sign(c))+'='+exp(b,z)),ans:x,giv:{a:1,b,c,n:x},
        sol:['Die Basen sind gleich. Also müssen auch die Exponenten gleich sein.',M(K+sign(c)+'='+z+weg(c)),...k>1?[M(K+'='+k*x+durch(k))]:[],M('x='+x)]}},
    R=>{const p=R.pick([2,2,2,3,3,5]),i=p===2?R.pick([2,2,3,4]):2,j=R.int(2,p===2?6:p===3?5:3),c=nz(R,5),x=j/i-c;if(i===j||p**j>250||j%i===0&&R.f()<.6||i===3&&j%3)return null;
      return {q:'Löse die Gleichung. Schreibe dazu beide Seiten als Potenzen mit derselben Basis.\n'+M(exp(p**i,'x'+sign(c))+'='+p**j),ans:x,giv:{a:1,b:p**i,c,n:x},
        sol:[M(p+'^{'+i+'(x'+sign(c)+')}='+exp(p,j)),M(i+'(x'+sign(c)+')='+j+durch(i)),M('x'+sign(c)+'='+N(j/i)+weg(c)),M('x='+N(x))]}},
    R=>{const p=R.pick([2,2,3,5]),i=R.int(1,p===2?3:2),j=R.int(1,p===2?3:2),c=nz(R,4),e=nz(R,4),s=i+j,r=-i*c-j*e,x=r/s;if(i===j||Math.abs(x*10%1)>1e-9||!r||i*j===1)return null;
      const re=j===1?'x'+sign(e):j+'(x'+sign(e)+')',ra=(j===1?'':j)+'x'+sign(j*e),li=(i===1?'-':-i)+'(x'+sign(c)+')',ix=(i===1?'':i)+'x';
      return {q:'Löse die Gleichung. Schreibe dazu beide Seiten als Potenzen mit derselben Basis.\n'+M('\\left(\\frac{1}{'+p**i+'}\\right)^{x'+sign(c)+'}='+exp(p**j,'x'+sign(e))),ans:x,giv:{a:1,b:p,c,n:x},
        sol:[M(p+'^{'+li+'}='+p+'^{'+re+'}'),M(li+'='+re),M('-'+ix+sign(-i*c)+'='+ra+strich('+'+ix)),M(N(-i*c)+'='+s+'x'+sign(j*e)+weg(j*e)),M(r+'='+s+'x'+durch(s)),M(N(x)+'=x')]}}],
  F09:[null,
    (R,tr)=>{const {b,u,n}=tr?krumm(R):glatt(R);if(tr&&seltsam({b,u}))return null;const x=Math.log(u)/Math.log(b);
      return {q:M(term(n,b,-n*u))+'. Berechne die Nullstelle.'+(tr?' Runde auf zwei Nachkommastellen.':''),ans:tr?x:Math.round(x),giv:{a:n,b,c:-n*u,n:x},sol:[...nullZeilen(n,b,-n*u,true),...nachB(R,b,u,tr)]}},
    (R,tr)=>{const w=tr?krumm(R):R.f()<.5?glatt(R):(()=>{const b=R.int(2,5),z=R.int(1,b===2?5:b<4?4:2);return {b,u:b**z,n:R.int(2,6)}})(),{b,u,n}=w;if(tr&&seltsam(w))return null;
      const x=Math.log(u)/Math.log(b),c=-n*u,d=n*R.int(1,5),ja=[`Für ${M('c='+N(c))}:`,...nullZeilen(n,b,c,true),...nachB(R,b,u,tr)],nein=[`Für ${M('c='+d)}:`,...nullZeilen(n,b,d,false),groesser(b)+' Für '+M('c='+d)+' gibt es also keine Nullstelle.'],zu=R.f()<.5,X=tr?x:Math.round(x);
      return {q:M('f(x)='+N(n)+mul+exp(b,'x')+'+c')+'. Untersuche für '+M('c='+N(zu?c:d))+' und für '+M('c='+N(zu?d:c))+', ob die Funktion eine Nullstelle hat. Berechne sie, falls es sie gibt.'+(tr?' Runde auf zwei Nachkommastellen.':''),
        ans:zu?[X,null]:[null,X],giv:{a:n,b,c,d,n:x},sol:zu?[...ja,...nein]:[...nein,...ja]}}],
  D01:[
    (R,tr,k)=>{const b=(k?R.pick([.2,.3,.4,.5,.6,.7,.8,.9]):R.int(2,9));return mono(1,b)},
    (R,tr,k)=>{const gegen=k&&R.f()<.5,b=k&&!gegen?R.pick([2,3,4,1.5,1.2]):R.pick([.2,.3,.4,.5,.6,.7,.8,.9]);return mono((gegen?1:-1)*R.int(2,9),b)},
    R=>{const b=R.pick([.2,.4,.5,.6,.8,.9,1.2,1.5,2,3,4]),c=nz(R,8),auf=R.f()<.5,plus=(b>1)===auf;
      return {q:M('f(x)=a'+mul+exp(b,'x')+sign(c))+'. Für welche Zahlen $a$ ist die Funktion streng '+(auf?'steigend':'fallend')+'? Begründe.',ans:plus?1:-1,giv:{a:plus?1:-1,b,c,n:0},
        sol:[MONO(b),'Ist $a$ positiv, bleibt die Richtung gleich. Ist $a$ negativ, kehrt sie sich um.','Bei $a=0$ hat die Funktion überall den Wert '+num(c)+'. Sie steigt und fällt nicht.','Die Funktion ist für '+M('a'+(plus?'>':'<')+'0')+' streng '+(auf?'steigend.':'fallend.')]}}],
  D04:[null,
    R=>{const a=nz(R,9),c=-Math.sign(a)*R.int(1,9),b=R.pick([.5,2,3,1.5,.8,4]);if(a+c===0||Math.abs(a)===1)return null;const giv={a,b,c,n:0};
      return {q:M(term(a,b,c))+'. Wo schneidet der Graph die y-Achse?',ans:a+c,giv,sol:ZEIT.D04({giv}).sol}},
    R=>{const a=R.sign()*R.int(2,9),c=nz(R,9),b=R.pick([.5,2,3,1.5,.8,4]),y=a+c;if(!y)return null;
      return {q:M('f(x)='+lead(a)+exp(b,'x')+'+c')+'. Der Graph schneidet die y-Achse im Punkt '+point(0,y,'S_y')+'. Bestimme '+M('c')+'.',ans:c,giv:{a,b,c,n:0},
        sol:['Auf der y-Achse ist $x=0$. Setze $x=0$ und '+M('y='+y)+' ein:',M(y+'='+lead(a)+exp(b,0)+'+c'),M(y+'='+lead(a)+'1+c'),M(y+'='+a+'+c'+weg(a)),M(c+'=c'),'Es ist '+M('c='+c)+', die Funktion heißt also '+M(term(a,b,c))+'.']}}],
  C05:[null,
    R=>{const auf=R.f()<.5,s=R.int(1,7),B=bestand(auf),a=(auf?1:8)*s,b=auf?2:.5,xs=[0,1,2,3],pts=xs.map(x=>[x,a*b**x]),[p,r]=R.shuffle(pts.slice(1));
      const nach=n=>n+' '+(n===1?B.ein:B.mehr),sind=y=>(y===1?'ist':'sind');
      return {q:`Die Punkte zeigen, ${B.was}. Dabei ist $x$ die Zeit in ${B.mehr}. Wie viele ${B.W} sind es nach ${nach(p[0])}? Nach wie vielen ${B.mehr} ${sind(r[1])} es ${num(r[1])} ${B.E}?`,ans:[p,r],giv:{a,b,c:0,n:p[0]},graph:{points:pts,mode:'dots',step:s},
        sol:[`Gegeben ist zuerst der $x$-Wert ${num(p[0])}. Dort liegt der Punkt ${point(...p)}.`,`Nach ${nach(p[0])} ${sind(p[1])} es ${num(p[1])} ${B.E}.`,`Gegeben ist danach der $y$-Wert ${num(r[1])}. Auf dieser Höhe liegt der Punkt ${point(...r)}.`,`Nach ${nach(r[0])} ${sind(r[1])} es ${num(r[1])} ${B.E}.`]}},
    R=>{const auf=R.f()<.5,s=R.pick([5,10,20]),w=R.pick(auf?[2,5]:[2,3]),B=bestand(auf),T=2*w,a=(auf?1:8)*s,b=(auf?2:.5)**(1/T),pts=[0,1,2,3].map(i=>[i*T,round(a*(auf?2:.5)**i)]),z=R.pick([3,5,6,7])*s,i=pts.findIndex((p,j)=>j<3&&(p[1]-z)*(pts[j+1][1]-z)<0),[u,v]=[pts[i],pts[i+1]];
      return {q:`Die Kurve zeigt, ${B.was}. Dabei ist $x$ die Zeit in ${B.mehr}. Zwischen welchen beiden markierten Zeitpunkten sind es genau ${num(z)} ${B.E}?`,ans:[u[0],v[0]],giv:{a,b,c:0,n:u[0],ziel:z},graph:{points:pts,mode:'curve',step:s,xstep:w},
        sol:[`Die markierten Punkte sind ${pts.slice(0,3).map(p=>point(...p)).join(', ')} und ${point(...pts[3])}.`,`${num(z)} liegt zwischen den $y$-Werten ${num(u[1])} und ${num(v[1])}.`,`Die Punkte dazu haben die $x$-Werte ${num(u[0])} und ${num(v[0])}.`,`Zwischen ${num(u[0])} und ${num(v[0])} ${B.mehr} sind es genau ${num(z)} ${B.E}.`]}}],
  G02:[vorwaerts(0),vorwaerts(1),
    R=>{const T=R.int(2,8),n=R.int(4,5),b=R.pick([.5,2]),E=b>1?2**n*R.int(3,15):R.int(3,25),a=round(E/b**n),ab=b<1;
      return {q:ab?`Ein Stoff hat eine Halbwertszeit von ${T} h. Nach ${T*n} Stunden sind noch ${E} mg übrig. Wie viel Milligramm waren es zu Beginn?`:`Eine Bakterienkultur hat eine Verdopplungszeit von ${T} h. Nach ${T*n} Stunden wiegt sie ${E} mg. Wie viel Milligramm wog sie zu Beginn?`,ans:a,giv:{a,b,c:0,n,T,E},
        sol:[`So oft wird ${ab?'halbiert':'verdoppelt'}: ${M(T*n+':'+T+'='+n)}`,`Rückwärts wird ${n}-mal ${ab?'verdoppelt':'halbiert'}:`,ab?M('a='+E+mul+'2^{'+n+'}'):M('a=\\frac{'+E+'}{2^{'+n+'}}'),ab?M('='+E+mul+2**n+'='+a):M('=\\frac{'+E+'}{'+2**n+'}='+a),`Zu Beginn ${ab?'waren es':'wog die Kultur'} ${num(a)} mg.`]}}]
};
const mono=(a,b)=>({q:M(term(a,b))+'. Ist die Funktion streng steigend oder streng fallend? Begründe.',ans:(b>1)===(a>0),giv:{a,b,c:0,n:0},
  sol:[MONO(b),...a===1?[]:[M('a='+N(a))+(a>0?' ist positiv, deshalb bleibt die Richtung gleich.':' ist negativ, deshalb kehrt sich die Richtung um.')],'Die Funktion ist streng '+((b>1)===(a>0)?'steigend.':'fallend.')]});
const bestand=auf=>auf?{was:'wie viele Gramm Algen in einem Aquarium sind',W:'Gramm',E:'g',ein:'Tag',mehr:'Tagen'}:{was:'wie viele Milligramm eines Wirkstoffs im Körper sind',W:'Milligramm',E:'mg',ein:'Stunde',mehr:'Stunden'};
const heute=(t,R,k)=>{
  const neu=!t.context&&NEU[t.typ]?.[t.l];
  if(neu){let u;for(let i=0;i<5000&&!u;i++)u=neu(R,t.tr,k);return {typ:t.typ,l:t.l,neu:true,table:undefined,graph:undefined,...u,q:TT.gegeben(u.q)}}
  if(!t.context&&ZEIT[t.typ])t={...t,...ZEIT[t.typ](t)};
  if(WEG[t.typ])t={...t,...WEG[t.typ](t)};
  t={...t,q:TT.gegeben(t.q)};
  return byId[t.typ].block===1?{...t,q:wort(t.q),sol:t.sol.map(wort)}:t;
};
// Version 1 rekonstruiert dieselbe Auswahl mit der ursprünglichen Zahl von Varianten.
function previous(code){
  const V=770;
  if(!/^\d{6}$/.test(code)||+code>=(blocks.length+alt.length)*24*V)return null;
  const i=Math.floor(+code/V);
  return {choice:Math.floor(i/24),d:Math.floor(i/8)%3,tr:!!(i&4),c:i%4,seed:+code%V,previous:code};
}
// Substitution gibt es nur in Experte. Die beiden bisherigen Nummernbereiche
// bleiben als zusätzliche Expertenvarianten für vollständige Blattnummern lesbar.
byId.F13.nurExperte=true;
const erlaubt=(t,d)=>!t.nurExperte||d===2;
/* Zehn Stellen: Blatt aus einer eigenen Auswahl von höchstens MAXWAHL Kerntypen.
   Nummer der Auswahl (nach Größe, dann nach REIHENFOLGE) · Schwierigkeit · Taschenrechner · Anzahl · 99 Varianten */
const WVAR=99,MAXWAHL=6;
const ueber=(n,k)=>{let v=1;for(let i=1;i<=k;i++)v=v*(n-k+i)/i;return n<k?0:v};
const wahlNr=ids=>{
  let v=0;for(let k=1;k<ids.length;k++)v+=ueber(REIHENFOLGE.length,k);
  return ids.map(id=>REIHENFOLGE.indexOf(id)).sort((a,b)=>a-b).reduce((m,p,i)=>m+ueber(p,i+1),v);
};
function wahlAus(v){
  let k=1;while(k<=MAXWAHL&&v>=ueber(REIHENFOLGE.length,k))v-=ueber(REIHENFOLGE.length,k++);
  if(k>MAXWAHL)return null;
  const l=[];for(let p=REIHENFOLGE.length-1;k;p--)if(ueber(p,k)<=v){v-=ueber(p,k--);l.unshift(REIHENFOLGE[p])}
  return l;
}
const wahlFolge=ids=>TT.wahlFolge(REIHENFOLGE,types,ids);
function encode(s){
  if(s.wahl&&s.wahl.some(id=>!REIHENFOLGE.includes(id)))return TT.wahlCode(s.wahl.map(id=>types.indexOf(byId[id])),s.d,s.tr,s.c,s.seed);
  if(s.wahl)return String((((wahlNr(s.wahl)*3+s.d)*2+Number(s.tr))*4+s.c)*WVAR+s.seed%WVAR).padStart(10,'0');
  if(s.choice===byId.F13.choice){
    if(s.d!==2)throw RangeError('Substitution nur in Experte');
    s={...s,d:(2+Math.floor(s.seed/VAR))%3,seed:s.seed%VAR};
  }
  const cfg=((s.choice*3+s.d)*2+Number(s.tr))*4+s.c;
  return String(cfg*VAR+s.seed).padStart(6,'0');
}
function decode(code){
  if(/^\d{13}$/.test(code))return TT.wahlLies(code,REIHENFOLGE,types,MAXWAHL);        // mit Zusatztypen
  if(/^\d{10}$/.test(code)){
    const v=Math.floor(+code/WVAR),wahl=wahlAus(Math.floor(v/24));
    return wahl&&{choice:0,wahl,d:Math.floor(v/8)%3,tr:!!(v&4),c:v%4,seed:+code%WVAR};
  }
  if(!/^\d{6}$/.test(code)||+code>=(blocks.length+types.length)*24*VAR)return null;
  const v=Math.floor(+code/VAR);
  const s={choice:Math.floor(v/24),d:Math.floor(v/8)%3,tr:!!(v&4),c:v%4,seed:+code%VAR};
  if(s.choice===byId.F13.choice && s.d<2){
    s.seed+=(s.d+1)*VAR;
    s.d=2;
  }
  return s;
}
const N=v=>String(+v.toFixed(8)).replace('.','{,}');
const M=s=>'$'+s+'$', num=v=>M(N(v)), pct=p=>M(N(p)+'\\,\\%');
const mul='\\cdot ', sign=x=>x===0?'':(x>0?'+':'')+N(x);
const exp=(b,x)=>N(b)+'^{'+x+'}';
const term=(a,b,c=0)=>'f(x)='+lead(a)+exp(b,'x')+sign(c);
const point=(x,y,n='')=>M(n+'('+N(x)+'|'+N(y)+')');
const cents=v=>Math.sign(v)*Math.round(Math.abs(v)*100+1e-10)/100;
const calc=(s,v)=>M(s+(Math.abs(v-cents(v))>1e-9?'\\approx ':'=')+N(cents(v)));
const rate=b=>pct((b-1)*100);
const direction=b=>b>1?'Zunahme':'Abnahme';
const round=v=>Math.round(v*1e8)/1e8;
const series=(a,b,xs,c=0)=>xs.map(x=>round(a*b**x+c));
const lead=a=>a===1?'':a===-1?'-':N(a)+mul;
const powLine=(a,b,x,c=0)=>calc('f('+N(x)+')='+lead(a)+exp(b,N(x))+sign(c),a*b**x+c);
/*@include themen/exponential/vertiefung.js*/
const vertiefung=(typeof module==='undefined'?neueAufgaben:require('./vertiefung.js'))({M,N,num,term,sign,lead,exp,point,calc,pct,mul,strich,durch,weg,lg,groesser});
function task(R,typ,l,tr,k){
  if(!erlaubt(byId[typ],l))throw RangeError("Substitution nur in Experte");
  if(byId[typ].choice>=blocks.length+alt.length)return vertiefung(R,typ,l,tr);
  const pick=a=>R.pick(a),int=(a,b)=>R.int(a,b),level=(...a)=>a[l];
  const base=l===0,hard=l===2,detail=tr&&!base;
  let a=int(2,12)*level(10,20,40),b=pick(base?[.5,2,1.5]:detail?[1.08,1.12,.85,.94]:[.5,1.5,2,1.25]);
  let c=0,n=level(2,3,4),q,sol=[],ans,graph,table,extra={};
  const root=(n,s)=>'\\sqrt'+(n===2?'':'['+n+']')+'{'+s+'}';
  const textRate=()=>pct(Math.abs(100*(b-1)))+(b>1?' mehr':' weniger');
  const prozent=()=>pct(Math.abs(100*(b-1))),zuab=()=>b>1?'zu':'ab',anders=()=>b>1?'größer':'kleiner';
  const f=x=>round(a*b**x+c);
  const formula=()=>M(term(a,b,c));
  const result=(answer,...lines)=>{ans=answer;sol=lines;};
  const factor=()=>M('b=1'+sign(b-1)+'='+N(b));
  const tab=(xs,hidden=[])=>{table={xs,ys:xs.map(f),hidden}};
  const plot=(xs,mode,step=1)=>{graph={points:xs.map(x=>[x,f(x)]),mode,step}};
  switch(typ){

    case 'A01':{
      a=base?100:20*int(2,12);
      b=hard?pick([.5,.8,1.25,2]):1+pick([-1,1])*int(1,8)*(base?.1:.05);
      const end=f(1),diff=end-a;
      q=`Ein Punktestand ändert sich von ${num(a)} auf ${num(end)} Punkte. Bestimme die absolute und die prozentuale Änderung.${hard?' Um wie viel Prozent ändert er sich, wenn er danach wieder auf den alten Stand zurückgeht?':''}`;
      result([diff,round(100*(b-1))],M(N(end)+'-'+a+'='+N(diff)),M('\\frac{'+N(diff)+'}{'+a+'}='+N(b-1))+' entspricht '+rate(b)+'.');
      if(hard){ans.push(round(100*(1/b-1)));sol.push('Rückweg mit Grundwert '+num(end)+':',M('\\frac{'+N(-diff)+'}{'+N(end)+'}='+N(1/b-1))+' entspricht '+rate(1/b)+'.')}
      break;
    }
    case 'A02':case 'A03':case 'A04':{
      const p=level(10*int(1,9),int(11,95)/(tr?10:1),pick([2.5,7.5,12.5,17.5,22.5,32.5,37.5,62.5,87.5,112.5,125,150,175,225]));
      b=round(1+(p>=100||k?1:-1)*p/100);
      if(typ==='A02'){
        q=`Ein Bestand ${b>1?'wächst':'sinkt'} um ${pct(p)}. Gib den Faktor an.`;
        result(b,'Ausgangspunkt sind '+pct(100)+'.',factor());
      }else if(typ==='A03'){
        q='Gib zu '+M('b='+N(b))+' die Richtung und den Prozentsatz der Änderung an.';
        result(round((b-1)*100),M(N(b)+'-1='+N(b-1)),direction(b)+' um '+pct(p)+'.');
      }else{
        const change=b>1?'steigt':'sinkt';
        q=`Ein Wert ${change} um ${pct(p)}. Ein anderer Wert ${p>100?'steigt':'sinkt'} auf ${pct(p)}. Gib jeweils den Faktor an.`;
        result([b,p/100],'Um '+pct(p)+': '+factor(),'Auf '+pct(p)+': '+M('b='+N(p)+'/100='+N(p/100)));
        if(hard){q+=' Danach halbieren sich beide Werte. Gib auch die Gesamtfaktoren an.'; sol.push('Beide Faktoren halbieren:',num(b/2)+' bzw. '+num(p/200));ans.push(b/2,p/200)}
      }
      break;
    }
    case 'A05':{
      const linear=!!int(0,1),p=pick([5,10,20,25,50]);
      a=20*int(1,10);b=1+p/100;
      const amount=a*p/100;
      q=`Ein Archiv mit ${a} MB wächst täglich um ${linear?(hard?p+' % des ursprünglichen Umfangs':amount+' MB'):p+' % des aktuellen Umfangs'}. Wächst es linear oder exponentiell? Begründe.`;
      if(!base)q+=' Berechne den Umfang nach zwei Tagen.';
      result([linear,linear?a+2*amount:f(2)],linear?'Jeden Tag kommen '+amount+' MB dazu.':'Jeden Tag gilt der Faktor '+num(b)+'.',linear?'Fester Zuwachs, also linear.':'Fester Faktor, also exponentiell.');
      if(!base)sol.push((linear?calc(a+'+2'+mul+amount,ans[1]):powLine(a,b,2))+' MB');
      break;
    }
    case 'A06':{
      const mode=int(0,hard?2:1),h=int(1,9);
      a=base?int(1,12):4*int(1,8);b=base?2:pick([.5,1.5,2]);
      tab(base?[0,1,2]:[0,1,2,3]);
      if(mode!==1)table.ys=table.xs.map(x=>a+h*(mode===0?x:x*x));
      const delta=table.ys.slice(1).map((v,j)=>v-table.ys[j]);
      q='Ändern sich die Werte in der Tabelle linear, exponentiell oder keines von beiden? Begründe.';
      result(mode,'Differenzen: '+delta.map(num).join(', ')+'.',mode===1?'Alle Quotienten sind '+num(b)+'.':mode===0?'Die Differenzen sind gleich.':'Auch die Quotienten sind verschieden.', ['Linear.','Exponentiell.','Keines von beiden.'][mode]);
      if(mode===2)sol.splice(1,1,...[0,1,2].map(j=>calc(table.ys[j+1]+'/'+table.ys[j],table.ys[j+1]/table.ys[j])));
      break;
    }
    case 'A07':{
      a=8*int(2,8);b=base?int(2,4):pick(tr?[1.12,1.25,.84,.9]:[1.5,.5]);
      tab([0,1,2,3]);table.ys=table.ys.map(cents);
      const bad=int(0,1)?int(base?1:2,3):0;
      if(bad)table.ys[bad]=round(table.ys[bad]+(hard?.01:1));
      q='Die Werte in der Tabelle sollen sich in jedem Schritt mit dem Faktor '+M('b='+N(b))+' ändern. Prüfe alle Werte.'+(!base?' Runde auf Hundertstel.':'')+(hard?' Korrigiere den Fehler, falls es einen gibt.':'');
      result(bad,...[1,2,3].map(x=>powLine(a,b,x)),bad?'Fehler bei '+M('x='+bad)+'.':'Alle Werte passen.');
      break;
    }
    case 'A08':{
      const start=hard?int(1,5):0;
      if(base)b=int(2,5);
      q='In Runde '+start+' beträgt ein Bestand '+M('B('+start+')='+a)+'. Er nimmt in jeder Runde um '+prozent()+' '+zuab()+'. Gib die Regel für den nächsten Wert und den direkten Term für '+M('B(n)')+' an.';
      extra={start};result([a,b,start],factor(),M('B(n+1)='+N(b)+mul+'B(n)'),M('B(n)='+a+mul+exp(b,'n'+sign(-start))));
      break;
    }
    case 'A09':{
      n=base?2:hard&&tr?int(8,15):int(2,hard?4:3);
      if(!detail)b=pick([.2,.3,.4,.5,.6,.7,.8,.9,1.1,1.2,1.3,1.4,1.5,1.6,1.8,2]);
      q=`Ein Bestand nimmt in jedem Schritt um ${prozent()} ${zuab()}. Um wie viel Prozent hat er sich nach ${n} Schritten insgesamt geändert?`;
      const change=100*(b**n-1);
      result(change,factor(),calc(exp(b,n),b**n),calc('('+exp(b,n)+'-1)'+mul+'100',change)+' %');
      break;
    }
    case 'A10':{
      a=100*int(1,9);b=1+pick([.1,.2,.3,.4,.5]);
      const gain=Math.round(a*(b-1)),bad=base?3:int(1,3);
      const u=bad===1?gain+10:gain,v=a+u+(bad===2?10:0),w=bad===3?v+gain:v*b;
      extra={bad,u,v,w};
      q=`Ein Punktestand von ${a} Punkten steigt in zwei Runden jeweils um ${prozent()}. Finde die erste falsche Zeile und korrigiere die Rechnung.\n1. Zuwachs: ${num(u)}\n2. Nach Runde 1: ${num(v)}\n3. Nach Runde 2: ${num(w)}`;
      result([bad,f(2)],'Zeile '+bad+': '+['','Der Prozentsatz wurde falsch berechnet.','Der Zuwachs wurde falsch addiert.','Die zweite Runde hat einen neuen Grundwert.'][bad],M(a+mul+N(b-1)+'='+gain),M(a+'+'+gain+'='+N(f(1))),M(N(f(1))+mul+N(b)+'='+N(f(2))));
      break;
    }
    case 'B01':case 'E01':{
      a=int(1,10)*8;b=base?int(2,3):pick([.5,1.5,2]);
      const gap=typ==='B01'&&hard;
      tab(typ==='E01'&&hard?[1,2,3]:[0,1,2,3],typ==='E01'?[]:base?[2,3]:gap?[0,2]:[0,3]);
      const j=typ==='E01'&&!hard||base?0:1,h=gap?2:1;
      q=typ==='B01'?'Ergänze die Tabelle einer Exponentialfunktion '+M('f(x)=a'+mul+'b^x')+'.':'Bestimme '+M('f(x)=a'+mul+'b^x')+' und prüfe einen weiteren Wert.';
      result([a,b],M('b'+(gap?'^2':'')+'=\\frac{'+N(f(j+h))+'}{'+N(f(j))+'}='+N(b**h)));
      if(gap)sol.push(M('b=\\sqrt{'+N(b*b)+'}='+N(b)));
      sol.push(M('a='+(j?N(f(1))+'/'+N(b)+'=':'')+a),formula());
      if(typ==='E01')sol.push(powLine(a,b,j+2));
      else sol.push(...table.hidden.map(x=>powLine(a,b,x)));
      break;
    }
    case 'B02':case 'B03':case 'B04':{
      const year=int(2010,2025),period=hard?int(2,6):1;
      if(typ==='B02')b=base?pick([1.1,1.2,1.5]):1+int(2,36)/100;
      if(typ==='B03')b=base?.5:1-int(3,36)/(hard?1000:100);
      extra={year,period};
      if(typ==='B04'){
        q='Die Größe einer Fläche in m² wird durch '+formula()+' beschrieben. Ein Schritt dauert '+period+(period===1?' Jahr.':' Jahre.')+' Was bedeuten die Zahlen '+num(a)+' und '+num(b)+' für die Fläche?';
        result([a,b],M('f(0)='+a)+', anfangs '+a+' m².',M('b='+N(b))+', also '+textRate()+' pro Schritt.', 'Ein Schritt dauert '+period+(period===1?' Jahr.':' Jahre.'));
      }else{
        q=`Eine Fläche ist im Jahr ${year} genau ${a} m² groß. Sie wird ${period===1?'jedes Jahr':'alle '+period+' Jahre'} um ${prozent()} ${anders()}. Stelle die Funktionsgleichung auf. ${base?'Ein Schritt ist ein Jahr.':'Gib auch an, wofür '+M('x')+' steht.'}`;
        result([a,b],'Start im Jahr '+year+', '+M('a='+a)+'.','Ein Schritt entspricht '+period+(period===1?' Jahr.':' Jahren.'),factor(),formula());
      }
      break;
    }
    case 'B05':case 'B06':case 'B07':case 'B08':case 'B09':case 'B10':{
      n=base?int(1,2):detail?int(3,hard?8:5):int(2,3);
      if(!detail){a=16*int(2,12);b=pick([.5,1.5,2]);}
      if(typ==='B05'){
        if(hard&&tr){n=int(25,60);b=pick([1.02,1.015,.98,.995]);}
        q=`In einem Behälter sind zu Beginn ${a} ml Flüssigkeit. Die Menge nimmt jeden Tag um ${prozent()} ${zuab()}. Wie viele Milliliter sind es nach ${n} ${n===1?"Tag":"Tagen"}?`;
        result(f(n),factor(),formula(),powLine(a,b,n)+' ml');
      }else if(typ==='B06'){
        const year=int(2005,2020),strict=hard&&!!int(0,1);
        if(hard&&k)b=pick([.5,2]);
        const exact=a*b**n;
        const limit=hard&&k?exact:Math.max(1,Math.floor(exact)+pick([0,1]));
        extra={year,strict,limit};
        q=`Eine Fläche war im Jahr ${year} genau ${a} m² groß. Sie wird jedes Jahr um ${prozent()} ${anders()}. Ist sie im Jahr ${year+n} ${strict?'mehr als':'mindestens'} ${num(limit)} m² groß?`;
        const yes=strict?exact>limit:exact>=limit;
        result(yes,M('x='+ (year+n)+'-'+year+'='+n),factor(),powLine(a,b,n)+' m²',yes?'Ja, die Bedingung ist erfüllt.':'Nein, die Bedingung ist nicht erfüllt.');
      }else if(typ==='B07'){
        const j=base?0:hard?n-1:1;
        extra={j};
        q=formula()+'. Berechne, um wie viel sich der Wert '+(hard?'im '+n+'. Schritt ändert, also ':'')+'von '+M('x='+j)+' bis '+M('x='+n)+(hard?'.':' ändert.');
        result(round(f(n)-f(j)),powLine(a,b,j),powLine(a,b,n),calc('f('+n+')-f('+j+')',f(n)-f(j)));
      }else if(typ==='B08'){
        b=detail?pick([.8,1.2,1.1]):b;n=Math.min(n,4);
        q='Die Wassermenge in einem Becken nimmt jeden Tag um '+prozent()+' '+zuab()+'. Nach '+n+(n===1?' Tag':' Tagen')+' sind es '+num(f(n))+' Liter. Wie viele Liter waren es zu Beginn?';
        result(a,factor(),M(N(f(n))+'=a'+mul+exp(b,n)),M('a=\\frac{'+N(f(n))+'}{'+exp(b,n)+'}='+a)+' l');
      }else if(typ==='B09'){
        n=base?2:hard?4:3;
        b=detail?pick([.8,.9,1.1,1.2]):pick([.5,1.5,2]);a=100*int(1,8);
        q=`Ein Bestand ändert sich in ${n} Schritten von ${a} auf ${num(f(n))} Einheiten. Die prozentuale Änderung ist in jedem Schritt gleich. Wie groß ist sie?`;
        result(round((b-1)*100),M('b^'+n+'='+N(f(n))+'/'+a+'='+N(b**n)),M('b='+root(n,N(b**n))+'='+N(b)),'Je Schritt '+rate(b)+'.');
      }else{
        n=base?2:hard?3:2;b=pick([.5,.8,.9,1.1,1.2,1.5,2]);const hour=int(1,4);
        extra={hour};
        q=`Ein Bestand ändert sich exponentiell. In ${(base?1:n)*hour} h ändert er sich mit dem Faktor ${num(base?b:b**n)}. Bestimme den Faktor und die prozentuale Änderung für ${(base?n:1)*hour} h.`;
        result(base?b**n:b,base?M('b='+exp(b,n)+'='+N(b**n)):M('b='+root(n,N(b**n))+'='+N(b)),'Änderung um '+rate(base?b**n:b)+'.');
      }
      break;
    }

    case 'C03':case 'C04':case 'C05':case 'E02':case 'G01':{
      const unit=int(1,level(6,7,9));
      const down=!!int(0,1);
      a=(down?8:1)*unit;b=down?.5:2;
      if(typ==='G01'){
        const T=int(1,3),j=hard?T:0;
        b=b**(1/T);extra={T,j};
        plot([0,T,2*T],'curve',unit);
        q='Der Graph zeigt einen Bestand nach '+M('x')+' Stunden. Lies die '+(down?'Halbwertszeit':'Verdopplungszeit')+' ab. Beginne bei '+M('x='+j)+'.';
        result(T,'Von '+point(j,f(j))+' bis '+point(j+T,f(j+T))+'.',M('T='+(j+T)+'-'+j+'='+T)+' h');
      }else if(typ==='C04'){
        a=int(2,20)*4;b=base?2:pick([1.5,2,.5]);
        const good=series(a,b,[0,1,2,3]),wrong=good.map((v,j)=>j<2?v:round(a+j*(good[1]-a)));
        if(hard)wrong[2]=good[2];
        const ok=!!int(0,1),list=ok?good:wrong;
        extra={list};
        q=formula()+'. Prüfe die Werte für x = 0, 1, 2, 3 und berichtige sie, falls nötig.\n'+list.map(num).join(' · ');
        result(ok,powLine(a,b,1),powLine(a,b,2),powLine(a,b,3),ok?'Alle Werte passen, der Faktor ist immer '+num(b)+'.':(hard?'Der letzte Wert ist falsch':'Die letzten beiden Werte sind falsch')+', der Faktor ist nicht immer '+num(b)+'.');
      }else if(typ==='E02'){
        const j=hard?2:1;
        plot([0,j],'curve',unit);
        q='Der Graph gehört zu einer Funktion der Form '+M('f(x)=a'+mul+'b^x')+'. Bestimme die Funktionsgleichung mit den markierten Punkten.';
        result([a,b],M('a=f(0)='+a),M('b'+(hard?'^2':'')+'='+N(f(j))+'/'+a+'='+N(b**j)));
        if(hard)sol.push(M('b=\\sqrt{'+N(b*b)+'}='+N(b)));
        sol.push(formula());
      }else{
        const xs=[0,1,2,3];
        if(typ==='C03'){
          tab(xs,base?[]:hard?[1,2,3]:[2,3]);plot(xs,'dotsDraw',unit);
          q=formula()+'. '+(base?'':'Ergänze die Tabelle. ')+'Die Funktion gibt den Bestand nach '+M('x')+' Runden an. Zeichne die Punkte für die Runden 0 bis 3.';
          result(table.ys,...table.hidden.map(x=>powLine(a,b,x)),'Nur Punkte eintragen. Zwischenrunden gibt es hier nicht.');
        }else{
          n=int(0,3);plot(xs,'dots',unit);
          q=base||k?'Lies den Bestand nach '+n+(n===1?' Runde':' Runden')+' ab.':'In welcher Runde beträgt der Bestand '+num(f(n))+'?';
          result([n,f(n)],'Lies beide Koordinaten ab.',point(n,f(n))+' bedeutet '+num(f(n))+' Einheiten in Runde '+n+'.');
        }
      }
      break;
    }
    case 'F01':case 'F02':case 'G09':{
      a=64*int(1,12);b=base?2:pick([.5,2,1.5]);n=int(1,level(2,3,4));
      const strict=hard?!!k:!!int(0,1),up=b>1;
      const word=up?(strict?'mehr als':'mindestens'):(strict?'weniger als':'höchstens');
      const rel=up?(strict?'>':'\\ge '):(strict?'<':'\\le ');
      if(typ==='G09'&&hard&&int(0,5)===0)n=0;
      const limit=hard&&typ!=='F02'?f(n):(f(n-1)+f(n))/2;
      extra={limit,strict};
      const story='In einem Becken sind zu Beginn '+a+' Liter Wasser. Die Menge nimmt in jeder Runde um '+prozent()+' '+zuab()+'. ';
      if(typ==='F01'){
        q=story+'In welcher Runde sind es zum ersten Mal '+word+' '+num(limit)+' Liter? Stelle nur die Ungleichung auf.';
        result([a,b,rel,limit],factor(),formula(),M(a+mul+exp(b,'x')+rel+N(limit)),'Gesucht ist die kleinste ganze Zahl '+M('x\\ge0')+'.');
      }else if(typ==='F02'){
        q=formula()+'. Zwischen welchen zwei benachbarten ganzen Zahlen liegt die Lösung von '+M('f(x)='+N(limit))+'?';
        result([n-1,n],powLine(a,b,n-1),powLine(a,b,n),M((n-1)+'<x<'+n));
      }else{
        const first=n+(hard&&strict?1:0);
        q=story+'In welcher Runde sind es zum ersten Mal '+word+' '+num(limit)+' Liter? Beginne mit Runde 0.';
        result(first,M('f(x)'+rel+N(limit)),formula(),...(first?[powLine(a,b,first-1)+' l']:[]),powLine(a,b,first)+' l','Erstmals in Runde '+first+'.');
      }
      break;
    }
    case 'G02':{
      const T=int(1,8);n=int(2,level(3,4,5));a=int(2,10)*32;b=pick([.5,2]);
      extra={T};
      const zeit=hard?60*T*n+' Minuten':T*n+' Stunden';
      q=b===2?'Eine Bakterienkultur wiegt zu Beginn '+a+' mg. Ihre Verdopplungszeit beträgt '+T+' h. Wie viel Milligramm wiegt sie nach '+zeit+'?'
        :'Von einem Stoff sind zu Beginn '+a+' mg vorhanden. Seine Halbwertszeit beträgt '+T+' h. Wie viel Milligramm sind nach '+zeit+' noch übrig?';
      result(f(n),...(hard?[num(60*T*n)+' min entsprechen '+num(T*n)+' h.']:[]),'So oft wird '+(b===2?'verdoppelt':'halbiert')+': '+M('x='+T*n+':'+T+'='+n),formula(),powLine(a,b,n)+' mg');
      break;
    }
    case 'C02':{
      b=pick(base?[0,1,2,3,4,-2,-3]:[0,1,.5,-.5,1.5,-1,2,-2,.25,1.05]);
      a=hard?pick([0,-3,-1,2,3]):int(1,8);
      q='Setze '+M('a='+a)+' und '+M('b='+N(b))+' in '+M('f(x)=a'+mul+'b^x')+' ein. Entsteht eine Exponentialfunktion, die für alle '+M('x')+' definiert und nicht konstant ist? Begründe.';
      result(b>0&&b!==1&&a!==0,b<0?'Bei x = 0,5 wäre eine Wurzel aus einer negativen Zahl nötig.':b===0?'Bei x = −1 müsste man durch null teilen.':a===0||b===1?'Der Term hat immer denselben Wert.':'Die Basis ist positiv und ungleich 1. Der Vorfaktor ist ungleich null.');
      sol.push(ans?'Ja.':'Nein.');break;
    }
    case 'C06':case 'C07':case 'C08':{
      a=pick([1,2,3,4])*(hard&&k?-1:1);b=pick([.5,2]);c=hard?int(-5,5):0;
      if(typ==='C08'){
          a=int(1,8);c=hard?int(1,3):0;
        const xs=[-2,-1,0,1,2];
          plot(xs,'draw',Math.ceil((a*4+c)/8));tab(xs,base?[0,1,3,4]:[0,1,2,3,4]);
        q='Zeichne '+formula()+' mit Wertetabelle.';
        result(table.ys,powLine(a,b,-2,c),powLine(a,b,0,c),powLine(a,b,2,c),'Zeichne die Kurve oberhalb von '+M('y='+c)+'.');
      }else{
        n=int(base?0:-2,2);
        if(hard&&typ==='C06'){b=pick([4,9,.25]);n=pick([.5,-.5,1.5]);if(b===9&&n<0)a=3;}
        if(typ==='C07'){
          const y=f(n)+int(0,1)*(hard?.25:1);
          extra={y};q=formula()+'. Liegt '+point(n,y,'P')+' auf dem Graphen?';
          result(y===f(n),powLine(a,b,n,c),y===f(n)?'Ja, der y-Wert stimmt überein.':'Nein, der y-Wert weicht ab.');
        }else{
          q=formula()+'. Berechne '+M('f('+N(n)+')')+'.';
          result(f(n),...(hard?[M(exp(b,N(n))+'='+(n<0?'1/':'')+'\\sqrt{'+exp(b,Math.abs(n)*2)+'}')]:[]),powLine(a,b,n,c));
        }
      }
      break;
    }
    case 'D01':case 'D02':case 'D03':case 'D04':case 'D05':{
      a=int(1,9)*(hard&&k?-1:1);c=base&&typ!=='D05'?0:int(-8,8);
      const up=(b>1)===(a>0),side=a>0?'oberhalb':'unterhalb';
      q=formula()+'. ';
      if(typ==='D01'){
        q+='Untersuche die Monotonie.';
        result(up,M('b'+(b>1?'>':'<')+'1')+', die Potenz '+(b>1?'wächst.':'fällt.'),a<0?'Negativer Vorfaktor kehrt die Richtung um.':'Positiver Vorfaktor erhält die Richtung.',up?'Streng steigend.':'Streng fallend.');
      }else if(typ==='D02'){
        q+='Bestimme Definitions- und Wertemenge.';
        result([c,Math.sign(a)],M('D=\\mathbb{R}')+', da '+M('b>0')+'.','Die Kurve verläuft '+side+' von '+M('y='+c)+'.',M('W='+(a>0?'('+c+';\\infty)':'(-\\infty;'+c+')')));
      }else if(typ==='D03'){
        q+='Bestimme die Asymptote und beschreibe beide Enden des Graphen.';
        result([c,up],M('y='+c)+' ist die Asymptote.',M('x\\to '+(b>1?'-':'+')+'\\infty')+' führt '+side+' an die Asymptote heran.',M('x\\to '+(b>1?'+':'-')+'\\infty:\\ f(x)\\to '+(a>0?'+':'-')+'\\infty'));
      }else if(typ==='D04'){
        q+='Wo schneidet der Graph die y-Achse?';
        result(a+c,powLine(a,b,0,c),'Schnittpunkt '+point(0,a+c));
      }else{
        q+='Hat die Funktion eine Nullstelle? Begründe ohne sie auszurechnen.';
        result(a*c<0,M('0='+term(a,b,c).split('=').pop()),M(lead(a)+exp(b,'x')+'='+(-c)),...(a===1?[]:[M(exp(b,'x')+'=\\frac{'+(-c)+'}{'+a+'}')]),a*c<0?'Rechte Seite positiv, genau eine Nullstelle.':'Rechte Seite nicht positiv, keine Nullstelle.');
      }
      break;
    }

    case 'E04':{
      a=8*int(1,6)*(hard&&k?-1:1);b=pick([.5,2,1.5]);c=hard?int(-9,9):0;
      const j=base?0:1,h=hard?2:1,u=f(j)-c,v=f(j+h)-c;
      extra={j,h};
      q='Der Graph einer Exponentialfunktion geht durch '+point(j,f(j),'P')+' und '+point(j+h,f(j+h),'Q')+'. Er hat die Asymptote '+M('y='+c)+'. Bestimme die Funktionsgleichung.';
      result([a,b,c],...(c?['Nach Abzug von '+num(c)+' bleiben '+num(u)+' und '+num(v)+'.']:[]),M('b'+(h===2?'^2':'')+'=\\frac{'+N(v)+'}{'+N(u)+'}='+N(b**h)));
      if(h===2)sol.push(M('b=\\sqrt{'+N(b*b)+'}='+N(b)));
      sol.push(j?M('a=\\frac{'+N(u)+'}{'+N(b)+'}='+a):M('a='+a)+', da '+M(exp(b,0)+'=1')+' ist.',formula(),powLine(a,b,j+h,c));
      break;
    }
    case 'F03':case 'F04':case 'F05':case 'F08':case 'G07':{
      if(typ==='F05'&&!tr){
        // Ohne Taschenrechner: beide Logarithmen zu einer Basis, bei der sie im Kopf gehen.
        const all=[[2,2],[2,3],[2,4],[3,2],[5,2],[10,2]].flatMap(([g,i])=>[-3,-1,1,2,3,4,5,6,7,9,10].map(j=>[g,i,j]))
          .filter(([g,i,j])=>g**j<=1e5&&(base?j>i&&j<=10:hard?j%i:j>0&&j!==i)&&Number.isInteger(8*j/i)&&(j>0||g!==3));
        const [g,i,j]=pick(all);
        a=1;c=0;b=g**i;n=j/i;const z=g**j;
        extra={target:z};
        const lg=s=>'\\log_{'+g+'}('+N(s)+')';
        q='Berechne '+M('\\log_{'+b+'}('+N(z)+')')+'. Wechsle dazu zur Basis '+num(g)+'.';
        result(n,M('\\log_{'+b+'}('+N(z)+')=\\frac{'+lg(z)+'}{'+lg(b)+'}'),M('=\\frac{'+j+'}{'+i+'}='+N(n)));
        break;
      }
      const time=typ==='G07',solve=time||typ==='F08',log=typ==='F05';
      a=solve?int(1,10)*8:1;b=pick(base?[2,3,4,5]:[2,4,5,.5,.25]);
      n=int(base||time?1:-2,3);
        if(hard&&!solve){b=pick([4,9,16,25,100,.25,.04]);n=pick([.5,1.5,-.5]);if(b===9&&n<0)n=.5;}
      if(hard&&solve)c=int(1,6);
      const real=tr&&!base&&(log||solve);
      if(real)b=pick([.85,1.05,1.2,.9,1.12]);
        const target=time&&hard&&k?c:real?c+a*pick(b>1?[1.25,1.5,1.75,2,2.5]:[.25,.4,.5,.6,.75]):f(n);
      const z=round((target-c)/a),value=z>0?Math.log(z)/Math.log(b):null;
      extra={target};
      const L='\\log_{'+N(b)+'}('+N(z)+')',power=exp(b,N(n));
      if(typ==='F03'){
        q=k?'Schreibe '+M(L+'='+N(n))+' als Potenzgleichung.':'Schreibe '+M(power+'='+N(z))+' als Logarithmusgleichung.';
        result(n,'Die Basis ist '+num(b)+', der Exponent '+num(n)+'.',M(k?power+'='+N(z):L+'='+N(n)));
      }else if(typ==='F04'){
        q='Bestimme '+M(L)+' im Kopf.';result(n,M(power+'='+N(z)),M(L+'='+N(n)));
      }else{
        const quotient='\\frac{\\ln('+N(z)+')}{\\ln('+N(b)+')}';
        if(log){
          q='Berechne '+M(L)+' mit Basiswechsel.';
          result(value,M(L+'='+quotient),calc(quotient,value));
        }else{
          q=formula()+'. '+(time?'Die Funktion gibt die Menge eines Stoffs in mg nach '+M('x')+' Stunden an. Nach wie vielen Stunden sind es genau '+num(target)+' mg?':'Löse '+M('f(x)='+N(target))+'.');
          result(value,M(N(a)+mul+exp(b,'x')+'='+N(target-c)),M(exp(b,'x')+'='+N(z)));
          if(value===null)sol.push('Eine Potenz mit positiver Basis wird nie null. Das Ziel ist unerreichbar.');
          else if(tr)sol.push(M('x='+L),calc('x='+quotient,value)+(time?' h':''));
          else sol.push(M('x='+L+'='+N(value))+(time?' h':'')+', denn '+M(exp(b,N(value))+'='+N(z))+'.');
        }
      }
      break;
    }
    default:throw Error('Aufgabenart '+typ);
  }
  return {typ,l,q,sol,giv:{a,b,c,n,...extra},ans,table,graph};
}
// Vier Teilaufgaben zu einer Situation. Die Hilfe bleibt je Teil einzeln erreichbar.
// Name, Einheit, „jede Stunde“, Zeiteinheit nach „in“ und nach „nach 2“
const WACHS=[['Bakterienkultur','Bakterien','jede Stunde','Stunden','Stunden'],['Algenteppich','m²','jede Woche','Wochen','Wochen'],['Videokanal','Abos','jeden Monat','Monate','Monaten']];
const ABNAHME=[['Medikament im Blut','mg','jede Stunde','Stunden','Stunden'],['Schadstoff im Teich','mg','jeden Tag','Tage','Tagen'],['Wert eines Autos','€','jedes Jahr','Jahre','Jahren']];
function context(R,l,tr,H){
  const a=R.int(2,9)*256,b=R.pick(l?[.5,.75,1.25,1.5]:[.5,2]),up=b>1;
  const [name,unit,every,times,after]=R.pick(up?WACHS:ABNAHME),U=' '+unit;
  const f=x=>a*b**x,n=l+2,limit=f(n),strict=l===2;
  const word=up?(strict?'mehr als':'mindestens'):(strict?'weniger als':'höchstens');
  const first=n+Number(strict),model=M(term(a,b)),m=f(2)+R.int(0,1);
  const title=name+': Zu Beginn sind es '+a+U+', '+every+' werden es '+String(Math.abs(100*(b-1)))+' % '+(up?'mehr':'weniger')+'.';
  const part=(typ,q,ans,...sol)=>({typ,q,l,story:title,giv:{a,b,c:0,n,limit,strict,m},ans,sol,context:true});
  const p=part(up?'B02':'B03','Stelle die Funktion auf. Dabei ist x die Zeit in '+after+'.',[a,b],M('a='+a),M('b=1'+sign(b-1)+'='+N(b)),model);
  const check=part('B06','Gemessen wurden '+num(m)+U+' nach 2 '+after+'. Passt das genau zur Funktion?',m===f(2),powLine(a,b,2)+U,m===f(2)?'Die Messung passt.':'Nein, die Messung weicht um 1 ab.');
  const when=part('G09','Nach wie vielen ganzen '+after+' sind es erstmals '+word+' '+num(limit)+U+'?',first,powLine(a,b,first-1)+U,powLine(a,b,first)+U,'Erstmals nach '+first+' '+after+'.');
  const end=H?part('G07','Berechne mit dem Logarithmus, nach wie vielen '+after+' es genau '+num(limit)+U+' sind.',n,M(a+mul+exp(b,'x')+'='+N(limit)),M(exp(b,'x')+'='+N(limit/a)),M('x=\\log_{'+N(b)+'}('+N(limit/a)+')='+n)+' '+times):
    part('B05','Berechne den Bestand nach 4 '+after+'. '+(up?'Wie viel kam seit dem Beginn dazu?':'Kann er nach dieser Funktion null werden?'),f(4),powLine(a,b,4)+U,
      up?'Dazugekommen: '+calc(N(f(4))+'-'+a,f(4)-a)+U:'Nein, die Potenz bleibt immer positiv.');
  return [{title,typ:p.typ,items:[p,check]},{title,typ:when.typ,items:[when,end]}];
}
/* Bereiche der gemischten Blätter: 0 ohne, 6 mit Logarithmus */
const MIX={0:[1,2,3,4],6:[1,2,3,5,7,8]};
/* Gemischt und Bereiche ziehen nur aus dem Kern */
function poolFor(b,d=2,pool=types.filter(t=>t.kern)){return pool.filter(t=>erlaubt(t,d)&&(MIX[b]?MIX[b].includes(t.block):t.block===b))}
const allTypes=types;
function makeSheet(s){
  const types=s.previous?alt:allTypes,pool=s.previous?alt:types.filter(t=>t.kern);
  // Eigene Auswahl: jeder Typ mindestens einmal
  const code=s.previous||encode(s),R=TT.makeRng(+code),n=s.wahl?Math.max(CNT[s.c],2*s.wahl.length):CNT[s.c],groups=[],seen=new Set();
  const single=types[s.choice-blocks.length],mix=!s.wahl&&MIX[s.choice];
  // Ab acht Aufgaben auf etwa jedem zweiten gemischten Blatt eine Situation in vier Teilen.
  const story=mix&&n>=8&&R.f()<.5,size=n/2-(story?2:0);
  let order=[];
  if(s.wahl){
    const l=wahlFolge(s.wahl);
    while(order.length<size)order.push(byId[l[order.length%l.length]]);
    order.sort((x,y)=>l.indexOf(x.id)-l.indexOf(y.id));
  }else if(mix){
    // Reihum aus jedem Bereich ein Typ, damit kein Bereich ein Blatt beherrscht.
    const areas=R.shuffle(mix.slice());
    // Mit Logarithmus gehört immer eine Exponentialgleichung dazu.
    if(s.choice===6)areas.sort((u,v)=>(v===8)-(u===8));
    for(let i=0;i<size;i++)order.push(R.pick(pool.filter(t=>erlaubt(t,s.d)&&t.block===areas[i%areas.length]&&!order.includes(t)&&(s.previous||i!==0||s.choice!==6||['F08','G07','F09','G10','F14'].includes(t.id)))));
  }else{
    const own=single?[single]:poolFor(s.choice,s.d,pool);
    while(order.length<size)order.push(...R.shuffle(own.slice()));
    order.length=size;
  }
  order.sort((u,v)=>u.block-v.block);
  for(const {id:typ} of order){
    const items=[];
    for(let i=0;i<2;i++){
      let t,key;
      for(let j=0;j<160;j++){
        t=task(R,typ,s.d,s.tr,i);if(!s.previous)t=heute({...t,tr:s.tr},R,i);
        key=JSON.stringify([t.q,t.table,t.graph]);
        if(!seen.has(key))break;
      }
      seen.add(key);items.push(t);
    }
    groups.push({typ,items});
  }
  if(story)groups.push(...context(R,s.d,s.tr,s.choice===6).map(g=>s.previous?g:{...g,items:g.items.map(t=>t.typ==='G07'?{...t,...WEG.G07(t)}:t.typ==='B05'&&t.giv.b<1?{...t,sol:[t.sol[0],'Nein. '+groesser(t.giv.b)]}:t)}));
  TT.wechsel(groups,s.seed%2,['F02','F08']);
  const ids=R.shuffle(['T9','T10','T11','T12']);
  const basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,ids[i%4],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {previous,types,wahlFolge,byId,blocks,poolFor,REIHENFOLGE,UEBERSICHT,MAXWAHL,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,l,tr,seed)=>{const R=TT.makeRng(seed);return heute({...task(R,typ,l,tr,seed%2),tr},R,seed%2)},N};
})();
if(typeof module!=='undefined')module.exports=MT;
