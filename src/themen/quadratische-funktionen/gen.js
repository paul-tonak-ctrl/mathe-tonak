/* #8b · 7 Bereiche + 88 Einzeltypen. Alte Reihenfolge bis alt beibehalten. */
var MT = (function () {
'use strict';
const TT = typeof MTT !== 'undefined' ? MTT : require('../../shared/terme.js');
const CNT = [4,6,8,12], VAR=438;
const blocks = ['Gemischt','Zeichnen und Ablesen','Verschieben und Strecken','Eigenschaften','Nullstellen','Gleichung aufstellen','Schnittpunkte'];
/* Kern: Nur diese Aufgabentypen kommen in „Gemischt“ und in ganze Bereiche. Alle anderen stehen unter „Weitere Aufgaben“. */
const KERN = ['A10','B08','B09','C01', 'B03','B05','B06', 'A09','B07','C08','C10', 'C09','E04','E05','E07', 'D02','D03','F05','F06', 'G01','G03','G04'];
/* Dieselben Typen vom Grundlegenden zum Schwierigen: In dieser Reihenfolge kommen sie auf das Blatt aus einer eigenen Auswahl.
   Der Platz eines Typs ist zugleich sein Bit in der Blattnummer (encode), nach dem Einfrieren also nicht mehr ändern. */
const REIHENFOLGE = ['A10','C01','B07','C08','A09','B03','B05','B06','B08','B09','E04','E05','E07','C09','C10','D02','F06','F05','G01','G03','D03','G04'];
/* Übersicht: je Bereich die drei wichtigsten Typen zum Einschätzen */
const UEBERSICHT = ['A10','C01','B08','B03','B05','B06','B07','C08','A09','E05','E07','C09','F06','F05','D03','G01','G03','G04'];
/* Diese Anwendungen dürfen ab Standard einmal in „Gemischt“ vorkommen, dahinter die Aufgabe, die sie in Teil a vorbereitet. */
const ANWENDUNG = {H03:'F05',H05:'A09',H08:'B07',H09:'E07'};
/* Version 1: Dort kamen diese Typen nur doppelt so oft dran. Nicht ändern. */
const KERN1 = ['A10','B09','C01','B05','B06','A09','B07','C08','C10','E07','C09','F05','F06','G01','G03'];
const types = [], byId = {};
function add(block,id,name,tip,method,trap,film=-1) {
  const type = {block,id,name,choice:blocks.length+types.length,tip,method,trap,kern:KERN.includes(id)};
  type.film=film; types.push(type); byId[id]=type;
}
add(3,'A02','Quadratische Terme erkennen','Löse zuerst die Klammern auf.','Fasse die Potenzen zusammen und prüfe den Faktor vor $x^2$.','Zwei quadratische Summanden können sich aufheben.');
add(1,'A04','Wertetabelle der Normalparabel','Setze jeden Wert mit Vorzeichen ein.','Quadriere die Zahl. Vergleiche gegenüberliegende Stellen.','$x^2$ heißt $x\\cdot x$ und nicht $2\\cdot x$.');
add(1,'A05','Parabeln der Form ax² zeichnen','Welcher Punkt liegt auf jeder Parabel mit $f(x)=ax^2$?','Quadriere zuerst und multipliziere dann mit $a$. Verbinde die Punkte zu einer glatten Kurve.','Beachte die Einheit jeder Achse.');
add(3,'A06','Änderungen vergleichen','Gehe in gleich großen Schritten nach rechts.','Ziehe jeweils den vorigen Wert ab. Vergleiche die Zuwächse.','Ein einziger Schritt reicht für die Entscheidung nicht aus.');
add(3,'A08','Funktionswerte','Wie oft kommt $x$ im Term vor?','Rechne erst die Klammer, dann das Quadrat, dann den Rest.','Ohne Klammer bleibt das Minus stehen: $-3^2=-9$.');
add(3,'A09','Punktprobe','Welche Koordinate des Punktes gehört zu $x$?','Vergleiche das Ergebnis mit der zweiten Koordinate.','Prüfe jeden Punkt einzeln.');
add(1,'A10','Wertetabelle einer Parabel','Welche Stellen liegen gleich weit vom Scheitelpunkt entfernt?','Berechne die Werte auf einer Seite und nutze die Spiegelung.','Die Mitte der Wertetabelle ist nicht immer $x=0$. Sie hängt vom Scheitelpunkt ab.');
add(2,'B01','Nach oben oder unten','Vergleiche die Zahlen außerhalb des Quadrats.','Ziehe die alte Höhe von der neuen ab.','Auch zwei negative Höhen können einen positiven Unterschied haben.');
add(2,'B02','Nach links oder rechts','Wo liegt der neue Scheitelpunkt?','Setze die Klammer gleich null. Die Lösung ist der $x$-Wert des Scheitelpunkts.','$(x-3)^2$ ist etwas anderes als $x^2-3$.');
add(2,'B03','Öffnung und Breite','Welche Zahl steht bei jeder Funktion vor dem Quadrat?','Der größere Betrag macht die Parabel schmaler. Dann prüfe die Vorzeichen.','$-3$ ist kleiner als $1$. Trotzdem ist die Parabel mit $a=-3$ schmaler als die mit $a=1$.');
add(2,'B05','Veränderungen beschreiben','Beginne bei der Normalparabel.','Betrachte zuerst den Faktor und dann die beiden Verschiebungen.','Ein Minus vor der Klammer verschiebt nichts nach unten. Es dreht die Öffnung um.');
add(2,'B06','Vom Text zur Funktionsgleichung','Wo liegt der neue Scheitelpunkt?','Setze den Faktor und die Verschiebung in $a(x-d)^2+e$ ein.','Auch hinter der Klammer zählt das Vorzeichen: $3$ nach unten heißt $-3$.');
add(3,'B07','Scheitelpunkt und Symmetrieachse','Setze den Inhalt der Klammer null.','Lies die Höhe ab und schreibe $S(d|e)$ und $x=d$ auf.','Die Zahl hinter der Klammer behält ihr Vorzeichen.');
add(1,'B09','Mit Wertetabelle zeichnen','An welcher Stelle wird die Klammer null?','Wähle Stellen links und rechts davon, setze ein und zeichne die Punkte.','Die Stellen liegen um den Scheitelpunkt herum, nicht immer um $x=0$.');
add(1,'C01','Kennpunkte ablesen','Wie viele Kästchen sind auf jeder Achse eine Einheit?','Lies den Scheitelpunkt und die Schnitte mit den Achsen ab.','Liegt der Scheitelpunkt auf einer Achse, zählt er doppelt: Er ist dann auch der Schnittpunkt mit dieser Achse.');
add(3,'C02','Spiegelpunkt','Auf welcher Seite der Symmetrieachse liegt der Punkt, links oder rechts?','Gehe genauso weit auf die andere Seite. Die Höhe bleibt gleich.','Zähle ab der Symmetrieachse und nicht ab der y-Achse.');
add(3,'C03','Symmetrieachse aus zwei Punkten','Was haben die beiden Punkte gemeinsam?','Bilde den Mittelwert der beiden verschiedenen x-Koordinaten.','Die Höhe des Scheitelpunkts ist dadurch noch nicht festgelegt.');
add(5,'F01','Normalbreite ablesen','An welchem Punkt wechselt die Parabel die Richtung?','Prüfe die Öffnung und setze $a=1$ oder $a=-1$ ein.','Achte auf halbe Einheiten.');
add(5,'F06','Gleichung aus dem Graphen','Suche den Scheitelpunkt und einen zweiten Punkt, der genau auf dem Gitter liegt.','Stelle mit dem Scheitelpunkt die Scheitelpunktform auf. Setze dann den zweiten Punkt ein und löse nach $a$ auf.','In der Klammer dreht sich das Vorzeichen um: Zu $S(-7|2)$ gehört $f(x)=a(x+7)^2+2$.');
add(3,'C04','Monotonie','Ist die Parabel nach oben oder nach unten geöffnet?','Lies die Parabel von links nach rechts und beschränke die Intervalle auf $D$.','Gib die Bereiche mit $x$-Werten an, nicht mit $y$-Werten.');
add(3,'C05','Definitions- und Wertebereich','Gibt es einen höchsten oder einen tiefsten Punkt?','Bestimme die erreichbaren Höhen am Scheitelpunkt und an den Rändern.','Ein offener Randpunkt gehört nicht zum Intervall.');
add(3,'C06','Extremwert','Ist die Parabel nach oben oder nach unten geöffnet?','Das Vorzeichen vor dem Quadrat entscheidet über Maximum oder Minimum.','Eine Parabel hat entweder ein Minimum oder ein Maximum, nie beides.');
add(3,'C08','Schnittpunkt mit der y-Achse','Welche x-Koordinate hat jeder Punkt auf der y-Achse?','Prüfe, ob null erlaubt ist. Berechne dann $f(0)$.','Verwechsle ihn nicht mit einer Nullstelle: Dort ist $y=0$ und nicht $x=0$.');
add(4,'C09','Stellen zu einem Funktionswert','Stellen sind $x$-Werte. Welchen Wert soll $f(x)$ dort haben?','Löse die Klammer auf und bringe alles auf eine Seite. Steht dann in jedem Glied $x$, klammere $x$ aus.','Oft gibt es zwei Stellen. Gib dann beide an.');
add(3,'C10','Eigenschaften verbinden','Was kannst du ablesen, ohne zu rechnen?','Gib den Scheitelpunkt, die Symmetrieachse und die Öffnung an. Berechne dann die Schnittpunkte mit den Achsen, soweit verlangt.','Schreibe bei der Symmetrieachse $x=3$ und nicht nur $3$.');
add(5,'D02','Ausmultiplizieren','Welche binomische Formel passt zur Klammer?','Verteile den Vorfaktor auf alle Glieder und fasse zusammen.','Vergiss das mittlere Glied nicht: $(x+3)^2$ ist etwas anderes als $x^2+9$.');
add(4,'E01','Anzahl der Nullstellen','Wie oft trifft die Parabel die x-Achse?','Prüfe dann, ob die Parabel nach oben oder nach unten geöffnet ist.','Berührt die Parabel die x-Achse nur, ist das eine Nullstelle.');
add(4,'E02','Nullstellen prüfen','Welchen Wert hat die Funktion an einer Nullstelle?','Vergleiche das Ergebnis mit null und kontrolliere gegebenenfalls die zweite Stelle.','Gerundete Zahlen können einen kleinen Rest lassen.');
add(4,'E07','pq-Formel','Steht vor $x^2$ eine andere Zahl als $1$?','Teile durch den Faktor vor $x^2$ und setze $p$ und $q$ mit Vorzeichen ein.','Bei $-\\frac p2$ dreht sich das Vorzeichen um: Zu $p=-6$ gehört $-\\frac p2=3$.');
add(4,'E13','Grafisch lösen','Auf welcher Achse findest du die gesuchte Höhe?','Lies die Stellen unter den Schnittpunkten ab.','Gesucht sind die x-Koordinaten.');
add(5,'F02','Faktor aus einem Punkt','Welcher Buchstabe ist unbekannt?','Teile die Höhe durch das Quadrat der Stelle, sofern diese nicht null ist.','Quadriere nur die eingesetzte Zahl, nicht $a$: $a\\cdot 3^2=9a$.');
add(5,'F05','Scheitelpunkt und Punkt','Welcher der beiden Punkte ist der Scheitelpunkt?','Setze dann den weiteren Punkt ein und löse nach $a$ auf.','Ziehe zuerst die Höhe des Scheitelpunkts ab.');
add(6,'G01','Schnitte ablesen','Welche Steigung und welchen y-Achsenabschnitt hat die Gerade?','Lies an jedem Schnittpunkt $x$ und $y$ ab.','Ein Kästchen ist nicht immer eine Einheit. Schau auf die Zahlen an den Achsen.');
add(6,'G02','Gemeinsamer Punkt','Was muss für einen gemeinsamen Punkt gelten?','Vergleiche beide Ergebnisse mit der angegebenen Höhe.','Es reicht nicht, dass beide Ergebnisse gleich sind. Sie müssen auch der $y$-Wert von $P$ sein.');
add(6,'G03','Gerade und Parabel','Was haben beide Graphen an einem Schnittpunkt gemeinsam?','Löse die Gleichung und setze die Lösungen in die Gerade ein.','Die $x$-Werte allein sind noch keine Schnittpunkte. Gib immer Punkte mit $x$ und $y$ an.');
add(6,'G04','Lage der Geraden','Welche Gleichung liefert dir die gemeinsamen Punkte?','Setze beide Funktionsgleichungen gleich und löse. Zähle dann die Lösungen.','Verwechsle die Namen nicht: Die Sekante schneidet, die Tangente berührt, die Passante geht vorbei.');
add(5,'H03','Brückenbogen aufstellen','Markiere Mitte und beide Enden.','Setze den Scheitelpunkt und einen Endpunkt in die Scheitelpunktform ein.','Prüfe am Ende, ob das Vorzeichen von $a$ zur Öffnung passt.');
add(3,'H05','Höhe am Bogen','Wo ist der Ursprung?','Rechne den Abstand in eine x-Koordinate um und setze sie ein.','Die Entfernung vom Rand ist nicht der Abstand zur Mitte.');
add(3,'H08','Höchster Punkt','Welcher Punkt einer nach unten geöffneten Parabel liegt am höchsten?','Bestimme Zeitpunkt und Höhe. Für den Höhengewinn ziehst du die Anfangshöhe ab.','Verwechsle Sekunden und Meter nicht.');
add(4,'H09','Landung und Zielhöhe','Welche Höhe ist gesucht?','Löse die Gleichung und prüfe, welche Zeit zur Frage passt.','Die Gleichung liefert zwei Zeiten. Meistens passt nur eine davon zur Frage.');


const alt=types.slice();
add(3,"A01","Flächenwachstum","Wie viele Seiten ändern sich?","Multipliziere Länge und Breite jeweils mit dem Streckfaktor.","Die Fläche wächst mit dem Quadrat des Faktors.");
add(1,"A03","Parabeln erkennen","Suche eine Symmetrieachse.","Vergleiche die Änderung der Steigung und den Verlauf links und rechts davon.","Ein Knick ist kein runder Tiefpunkt.");
add(1,'A07','Parabel an der Wertetabelle erkennen','Steigt oder fällt der $y$-Wert bei jedem Schritt gleich stark?','Schreibe auf, wie weit es von einem $y$-Wert zum nächsten ist. Vergleiche dann diese Zahlen.','Achte auf die Vorzeichen: Von $5$ zu $2$ ist die Änderung $-3$.');
add(1,'B08','Skizzieren mit der Schrittregel','Lies zuerst den Scheitelpunkt ab.','Gehe von dort $1$, $2$ und $3$ zur Seite. Die Zahl zum Quadrat, mal $a$, sagt dir, wie weit es nach oben oder unten geht.','$3^2$ ist $9$ und nicht $6$.',4);
add(1,"B10","Achsen ergänzen","Wo liegt der Scheitelpunkt im Bild?","Gehe von dort die beiden Koordinaten zum Ursprung zurück.","Beachte die Vorzeichen bei beiden Wegen.");
add(1,"B11","Graphen und Gleichungen zuordnen","Vergleiche die Öffnung.","Bestimme den Scheitelpunkt und prüfe den Abstand einen Schritt daneben.","Jede Gleichung gehört zu genau einem Graphen.");
add(2,'B12','Parabel verschieben','Welche Zahlen in der Gleichung gehören zum Scheitelpunkt?','Setze seine neuen Koordinaten in die Scheitelpunktform ein.','Eine Verschiebung nach links macht $d$ kleiner, eine nach rechts größer.',0);
add(2,'B13','Achsenspiegelung','Welche Koordinate wechselt das Vorzeichen?','An der x-Achse wechselt der Funktionswert das Vorzeichen, an der y-Achse die Stelle.','Das Vorzeichen in der Klammer ist nicht das Vorzeichen von $d$.',0);
add(3,'C07','Extrema im Intervall','Wo hat die Parabel ihren Scheitelpunkt?','Vergleiche die Randwerte und gegebenenfalls den Wert am Scheitelpunkt.','Nenne auch die zugehörigen Stellen. Das sind die $x$-Werte.');
add(5,'D01','Koeffizienten bestimmen','In welcher Reihenfolge stehen die Glieder?','Lies in $ax^2+bx+c$ die Faktoren mit Vorzeichen ab.','Schreibe nur die Zahl auf, nicht das $x$ dahinter.');
add(5,'D03','Quadratische Ergänzung','Welche Zahl steht vor $x^2$?','Halbiere den Faktor vor $x$ in der Klammer. Addiere und subtrahiere sein Quadrat.','Klammerst du eine negative Zahl aus, ändert sich auch das Vorzeichen vor $x$.',3);
add(3,'D04','Scheitelpunkt aus Koeffizienten','Welche Zahlen sind $a$, $b$ und $c$?','Berechne $d=-b/(2a)$ und setze d in den Term ein.','Ist $b$ negativ, wird $-b$ positiv: Aus $b=-6$ wird $+6$.',3);
add(2,"D05","Einfluss von b und c","Welche Zahlen sind bei $f$ und $g$ gleich, welche sind verschieden?","Vergleiche die Schnittpunkte mit der y-Achse und die Symmetrieachsen $x=\\frac{-b}{2a}$.","Haben beide Funktionen das gleiche $a$, hängt die Lage der Symmetrieachse nur von $b$ ab. Die Zahl $c$ ändert daran nichts.");
add(5,"D06","Gleichwertige Terme","Bringe alle Terme in dieselbe Form.","Löse die Klammern auf und vergleiche alle drei Koeffizienten.","Ein übereinstimmender Punkt reicht nicht.");
add(5,'D07','Umformungsfehler finden','Prüfe das Quadrat der Klammer.','Vergleiche die konstante Zahl vor und nach dem Umformen.','Steht ein Minus vor der Klammer, dreht sich auch das Vorzeichen der ergänzten Zahl um.',3);
add(5,"D08","Geeignete Form wählen","Was sollst du ablesen?","Nutze die allgemeine Form für den y-Achsenabschnitt, die Produktform für Nullstellen und die Scheitelpunktform für das Extremum.","Begründe die Wahl mit dem gesuchten Wert.");
add(4,'E03','Wurzelziehen','Kommt $x$ nur im Quadrat vor?','Teile durch den Faktor vor dem Quadrat und ziehe die Wurzel.','Aus einer negativen Zahl kannst du keine Wurzel ziehen. Dann gibt es keine Nullstelle.');
add(4,'E04','Nullstellen aus der Scheitelpunktform','Kommt $x$ nur in der Klammer vor?','Ziehe die Wurzel und schreibe zwei Gleichungen auf: eine mit plus, eine mit minus.','Ziehe die Wurzel erst, wenn das Quadrat allein steht.');
add(4,'E05','Ausklammern','Was steckt in jedem Summanden?','Klammere x aus und setze jeden Faktor einzeln gleich null.','Teile nie durch $x$. Es könnte $x=0$ sein, und durch $0$ darf man nicht teilen. Die Lösung $x=0$ ginge dabei verloren.',5);
add(4,"E06","Satz vom Nullprodukt","Ist das Produkt gleich null?","Setze jeden Faktor einzeln gleich null und löse beide Gleichungen.","Eine Summe darfst du so nicht zerlegen.",5);
add(4,'E09','Nullstellen durch Ergänzen','Normiere die Gleichung.','Ergänze auf beiden Seiten das Quadrat des halben linearen Koeffizienten.','Erst halbieren, dann quadrieren, nicht umgekehrt.',3);
add(4,'E10','Anzahl per pq-Formel','Welche Zahl steht vor $x^2$?','Prüfe das Vorzeichen von $(p/2)^2-q$ in der pq-Formel.','Ist $q$ negativ, wird aus $-q$ ein Plus.');
add(4,"E12","Lösungsweg auswählen","Sieh dir den Term an, bevor du Klammern auflöst.","Suche ein Produkt, ein einzelnes Quadrat oder einen gemeinsamen Faktor. Sonst hilft die pq-Formel.","Begründe den kürzesten Weg.");
add(4,"E14","Nullstelle eingrenzen","Beginne mit zwei benachbarten ganzen Zahlen.","Teste feinere Schritte und suche einen Vorzeichenwechsel.","Vergleiche immer die Quadrate mit der Zahl: $6$ liegt nicht zwischen $5$ und $6$, aber $30$ liegt zwischen $5^2$ und $6^2$.");
add(4,'E15','Linearfaktorform','Welche Klammer wird an der Nullstelle null?','Bilde zu jeder Nullstelle r die Klammer $(x-r)$.','Zur Nullstelle $-2$ gehört $(x+2)$ und nicht $(x-2)$.',5);
add(5,'F03','Vertikale Verschiebung','Welcher Buchstabe ist unbekannt?','Ziehe den Wert des quadratischen Teils vom gegebenen Funktionswert ab.','Setze die Stelle mit Vorzeichen ein.');
add(5,'F04','Horizontale Verschiebung','Welcher Buchstabe ist unbekannt?','Isoliere das Quadrat und löse nach d auf.','In der Klammer steht ein Minus vor $d$. Achte darauf beim Umstellen.');
add(5,'F07','Gleichung aus Wertetabelle','Zwischen welchen Stellen liegt der Scheitelpunkt?','In ihrer Mitte liegt die Symmetrieachse. Lies den Scheitelpunkt ab und nutze einen weiteren Punkt für a.','Prüfe den Term mit einem dritten Wert.');
add(5,'F08','Zwei Punkte und bekanntes a','Welcher Buchstabe ist schon bekannt?','Bestimme aus den Restwerten wie bei einer Geraden b und c.','Vergiss beim Einsetzen negativer Zahlen die Klammern nicht.');
add(5,'F09','Parabel durch drei Punkte','Wie viele Buchstaben sind unbekannt?','Der Punkt auf der y-Achse liefert $c$. Aus den beiden anderen Punkten entstehen zwei Gleichungen für $a$ und $b$.','Quadriere negative $x$-Werte in Klammern: Bei $x=-2$ wird aus $ax^2$ genau $4a$.');
add(5,'F10','Aus Nullstellen und a','Welche Form zeigt die Nullstellen direkt?','Multipliziere die Faktoren mit a und löse die Klammern auf.','Prüfe beide Nullstellen.',5);
add(5,'F11','Zwei Nullstellen und ein Punkt','Welche Form zeigt die Nullstellen direkt?','Setze den dritten Punkt ein und teile durch das Klammerprodukt.','Der dritte Punkt darf keine der Nullstellen sein.',5);
add(5,'F12','Doppelte Nullstelle','Welcher Punkt der Parabel berührt eine waagerechte Gerade?','Die doppelte Nullstelle liefert den Scheitelpunkt. Setze den weiteren Punkt ein.','Berechne $a$ mit dem Punkt $P$ und nicht mit dem Scheitelpunkt.',5);
add(5,"F13","Eindeutigkeit prüfen","Wie viele verschiedene Stellen sind bekannt?","Drei Punkte mit verschiedenen Stellen legen höchstens eine Parabel fest. Prüfe, ob sie auf einer Geraden liegen.","Bei mehreren Möglichkeiten genügen zwei Gegenbeispiele.");
add(5,'F14','Fehlender Koeffizient','Welchen Wert hat eine Funktion an ihrer Nullstelle?','Setze die Nullstelle ein und isoliere den fehlenden Faktor.','Prüfe das Ergebnis durch Einsetzen.');
add(6,'G05','Parabeln mit gleichem a','Was haben beide Graphen an einem Schnittpunkt gemeinsam?','Die quadratischen Anteile fallen weg. Löse die lineare Gleichung.','Ein Schnittpunkt hat zwei Koordinaten. Die Stelle allein reicht nicht.',6);
add(6,'G06','Parabeln mit verschiedenem a','Was haben beide Graphen an einem Schnittpunkt gemeinsam?','Bringe alles auf eine Seite und bestimme die Nullstellen der Differenz.','Ein Schnittpunkt hat zwei Koordinaten. Die Stelle allein reicht nicht.',6);
add(6,'G09','Oberhalb oder unterhalb','Ist die Parabel nach oben oder nach unten geöffnet?','Bestimme die Nullstellen. Schau dann, wo der Graph zwischen ihnen liegt.','Der Bereich außen besteht aus zwei Teilen. Gib dann beide an.');
add(1,"H01","Graph zur Situation","Achte auf Start und Ende.","Prüfe jede Angabe einzeln: Start, höchster oder tiefster Punkt, weitere Werte.","Der Graph zeigt die Höhe über der Entfernung. Alle Angaben müssen passen.");
add(2,"H02","Koordinaten im Modell","Nutze die Symmetrie.","Wähle einen Ursprung und lege beide Achsen sowie die Einheit fest.","Alle Punkte müssen zum gleichen Ursprung passen.",2);
add(3,"H04","Kennwerte deuten","Welche Größe steht auf welcher Achse?","Der Scheitelpunkt zeigt den größten oder kleinsten Wert und wann er erreicht ist.","Nenne zu jeder Größe die Einheit.");
add(6,'H06','Breite in einer Höhe','Ist eine Stelle oder eine Höhe gegeben?','Berechne beide Stellen $x_1$ und $x_2$. Die Breite ist ihr Abstand $x_2-x_1$.','Der Abstand zur Mitte ist nur die halbe Breite.',2);
add(6,"H07","Passt das Fahrzeug?","Berechne die Höhe des Bogens über beiden Kanten.","Setze dafür beide x-Werte ein. Vergleiche die kleinere Höhe mit der Höhe des Transports.","Die Höhe in der Mitte allein genügt nicht.",2);
add(4,'H10','Zweimal auf Zielhöhe','Ist eine Zeit oder eine Höhe gegeben?','Löse die quadratische Gleichung und prüfe beide Zeiten.','Beachte Start und Ende des Flugs.');
add(5,'H11','Geometrie als Gleichung','Welche Länge nennst du $x$?','Drücke die längere Seite durch x aus und nutze die Flächenformel.','Lies am Ende nach, welche Länge gesucht ist.');
add(3,"H12","Fläche maximieren","Drücke eine Seite durch die andere aus.","Stelle den Flächenterm auf und bringe ihn in Scheitelpunktform.","Prüfe die zulässigen Längen.",7);
add(3,"H14","Modell überprüfen","Welche Stelle wurde gemessen?","Berechne die Höhe nach der Funktion und vergleiche sie mit der Messung.","Die Abweichung ist ein Abstand, also nie negativ. Berechne $y_2-y_1$ und lass ein Minus im Ergebnis weg.");
add(3,"I04","Aussagen prüfen","Was müsste für alle x gelten?","Argumentiere mit der Scheitelpunktform oder finde ein Gegenbeispiel.","Ein einzelnes bestätigendes Beispiel ist kein Beweis.");

// Version 1 rekonstruiert dieselbe Auswahl mit der ursprünglichen Zahl von Varianten.
function previous(code){
  const V=880;
  if(!/^\d{6}$/.test(code)||+code>=(blocks.length+alt.length)*24*V)return null;
  const i=Math.floor(+code/V);
  return {choice:Math.floor(i/24),d:Math.floor(i/8)%3,tr:!!(i&4),c:i%4,seed:+code%V,previous:code};
}
/* Blatt aus einer eigenen Auswahl: s.wahl = Kerntypen, höchstens MAXWAHL. Die Nummer hat zehn Stellen:
   Auswahl als Bits nach REIHENFOLGE (22 Bit) · Schwierigkeit · Taschenrechner · Anzahl · 99 Varianten */
const WVAR=99, MAXWAHL=6;
const wahlFolge=ids=>TT.wahlFolge(REIHENFOLGE,types,ids);
const encode=s=>s.wahl&&s.wahl.some(id=>!REIHENFOLGE.includes(id))?TT.wahlCode(s.wahl.map(id=>types.indexOf(byId[id])),s.d,s.tr,s.c,s.seed):s.wahl?String(((s.wahl.reduce((m,id)=>m+2**REIHENFOLGE.indexOf(id),0)*3+s.d)*2+Number(s.tr))*4*WVAR+s.c*WVAR+s.seed%WVAR).padStart(10,'0'):String(((((s.choice*3+s.d)*2+Number(s.tr))*4+s.c)*VAR)+s.seed).padStart(6,'0');
function decode(code){
  if(/^\d{13}$/.test(code))return TT.wahlLies(code,REIHENFOLGE,types,MAXWAHL);        // mit Zusatztypen
  if(/^\d{10}$/.test(code)){
    const n=Math.floor(+code/WVAR),m=Math.floor(n/24),wahl=REIHENFOLGE.filter((_,i)=>Math.floor(m/2**i)%2);
    return m>=2**REIHENFOLGE.length||!wahl.length||wahl.length>MAXWAHL?null:{choice:0,wahl,d:Math.floor(n/8)%3,tr:!!(n&4),c:n%4,seed:+code%WVAR};
  }
  if(!/^\d{6}$/.test(code)||+code>=(blocks.length+types.length)*24*VAR)return null;
  const n=Math.floor(+code/VAR);
  return {choice:Math.floor(n/24),d:Math.floor(n/8)%3,tr:!!(n&4),c:n%4,seed:+code%VAR};
}
const N=v=>String(+v.toFixed(8)).replace('.','{,}');
const M=s=>'$'+s+'$';
const addN=v=>v<0?N(v):v>0?'+'+N(v):'';
const coef=v=>v===1?'':v===-1?'-':N(v);
const par=v=>v<0?'('+N(v)+')':N(v);
const pt=(x,y,n='')=>n+'('+N(x)+'|'+N(y)+')';
const nf=(a,b,c,x='x')=>coef(a)+x+'^2'+(b?(b>0?'+':'')+coef(b)+x:'')+addN(c);
const sp=(a,d,e,x='x')=>coef(a)+(d?'('+x+addN(-d)+')':x)+'^2'+addN(e);
const lin=(m,n)=>m?coef(m)+'x'+addN(n):N(n);
const range=(lo,hi)=>'['+N(lo)+';'+N(hi)+']';
const eq=(s,name='f')=>M(name+'(x)='+s);
/* a(x − d)² + e ohne Klammern: je Zeile eine Umformung, der Schritt steht immer da (Paul, 26.12.2026) */
const klammer=(a,d,e,x='x')=>[...(a===1?[]:[coef(a)+'('+nf(1,-2*d,d*d,x)+')'+addN(e)]),...(e?[nf(a,-2*a*d,a*d*d,x)+addN(e)]:[]),nf(a,-2*a*d,a*d*d+e,x)];
const arrow=(v,left,right)=>M(N(Math.abs(v)))+' '+(Math.abs(v)===1?'Einheit':'Einheiten')+' '+(v<0?left:right);
const horiz=v=>arrow(v,'nach links','nach rechts'), vert=v=>arrow(v,'nach unten','nach oben');
const form=a=>(a<0?'nach unten':'nach oben')+' geöffnet';
const fact=a=>Math.abs(a)===1?'Normalbreite':(Math.abs(a)>1?'gestreckt':'gestaucht')+' mit Faktor '+M(N(Math.abs(a)));
const pqText='x_{1;2}=-\\frac p2\\pm\\sqrt{\\left(\\frac p2\\right)^2-q}';
/* Erst normieren, dann den Radikanden auswerten. Nur die letzte Zeile runden. */
// Nach dem Einsetzen beginnt die nächste Zeile mit =, x_{1;2} steht nur in den beiden Zeilen davor (Paul, 24.12.2026).
// Bei ± zwei einzelne Gleichungen, erst mit plus, dann mit minus (Paul, 23.12.2026). v1: Blätter der Version 1 bleiben gleich.
// Umformungsschritt rechts neben der Gleichung (Paul, 23.12.2026): strich(':2'), weg(5) → | −5, wegGerade(m,n) → | −mx−n
const strich=s=>'\\quad | '+s,WURZEL=strich('\\sqrt{\\phantom{x}}'),weg=v=>v?strich((v>0?'-':'+')+N(Math.abs(v))):'';
const wegGerade=(m,n)=>m?strich((m>0?'-':'+')+coef(Math.abs(m))+'x'+addN(-n)):weg(n);
// Ohne Zahl allein: nur x ausklammern, nie 4x (Paul, 26.12.2026). immer: trotzdem pq-Formel, wenn die Aufgabe sie verlangt
const satzProdukt='Ein Produkt ist null, wenn ein Faktor null ist.';
function pq(a,b,c,sol,x='x',genau=0,v1=false,immer=false){   // genau: 1 = Wurzel stehen lassen, 2 = danach runden
  if(!c&&b&&!v1&&!immer){
    sol.push(M('0='+nf(a,b,0,x)),'Klammere '+M(x)+' aus:',M('0='+x+'('+coef(a)+x+addN(b)+')'),satzProdukt,M(x+'_1=0')+' oder '+M('0='+coef(a)+x+addN(b)+weg(b)),
      ...(a===1?[]:[M(N(-b)+'='+coef(a)+x+strich(':'+par(a)))]),M(x+'_2='+N(-b/a)));
    return [0,-b/a];
  }
  const p=b/a,q=c/a,h=-p/2,r=h*h-q,rund=z=>(Number.isInteger(16*z)?'=':'\\approx')+N(+z.toFixed(2));
  if(b||a!==1)sol.push(M('0='+nf(a,b,c,x)+(a===1?'':'\\quad | :'+par(a))));
  if(a!==1)sol.push(M('0='+nf(1,p,q,x)+(b||v1?'':weg(q))));
  if(b===0){   // nur x² und eine Zahl: umstellen statt pq-Formel
    sol.push(M(x+'^2='+N(-q)+(q<0&&!v1?WURZEL:'')));
    if(q>0){sol.push('Ein Quadrat ist nie negativ. Keine reelle Lösung.');return []}
    const w=Math.sqrt(-q),xs=q?[w,-w]:[0];
    if(q&&!v1){xs.forEach((z,i)=>sol.push(M(x+'_'+(i+1)+'='+(i?'-':'')+'\\sqrt{'+N(-q)+'}'+rund(z))));return xs}
    if(q)sol.push(M(x+'_{1,2}=\\pm\\sqrt{'+N(-q)+'}'));
    sol.push(M(xs.map((z,i)=>x+'_'+(i+1)+(Number.isInteger(16*z)?'=':'\\approx')+N(+z.toFixed(2))).join(',\\quad ')));
    return xs;
  }
  sol.push(M('p='+N(p)+',\\quad q='+N(q)),M((v1?pqText.replace(';',','):pqText).replace('x',x)));
  sol.push(M(x+(v1?'_{1,2}=':'_{1;2}=')+N(h)+'\\pm\\sqrt{'+par(v1?h:-h)+'^2-'+par(q)+'}'));
  if(r<0){sol.push(M(N(r)+'<0')+' unter der Wurzel. Keine reelle Lösung.');return []}
  const xs=r?[h+Math.sqrt(r),h-Math.sqrt(r)]:[h];
  sol.push(M((v1?x+'_{1,2}=':'=')+N(h)+'\\pm\\sqrt{'+N(r)+'}'));
  if(genau&&!Number.isInteger(16*Math.sqrt(r))){
    sol.push(M(['+','-'].map((v,i)=>x+'_'+(i+1)+'='+N(h)+v+'\\sqrt{'+N(r)+'}').join(',\\quad ')));
    if(genau===1)return xs;
  }else if(r&&!v1){
    const w=Math.sqrt(r),W=Number.isInteger(16*w)?N(w):'\\sqrt{'+N(r)+'}';
    xs.forEach((z,i)=>sol.push(M(x+'_'+(i+1)+'='+N(h)+(i?'-':'+')+W+rund(z))));
    return xs;
  }
  sol.push(M(xs.map((z,i)=>x+'_'+(i+1)+(Number.isInteger(16*z)?'=':'\\approx')+N(+z.toFixed(2))).join(',\\quad ')));
  return xs;
}

/*@include themen/quadratische-funktionen/vertiefung.js*/
const vertiefung=(typeof module==='undefined'?neueAufgaben:require('./vertiefung.js'))({N,M,eq,nf,sp,lin,pt,coef,addN,par,horiz,vert,range,pq,klammer});
/* v1: Blätter der Version 1 behalten ihre alten Aufgaben (Nummern ohne Buchstaben). */
function task(R,typ,l,tr,k=0,v1=false){
  if(byId[typ].choice>=blocks.length+alt.length||typ==='G01'&&l===2&&!v1)return vertiefung(R,typ,l,tr,k);
  const {int,pick,sign}=R, advanced=l===2, base=l===0;
  const nz=(n=4)=>sign()*int(1,n), half=()=>sign()*(int(0,3)+.5);
  let show;   // gedruckte Lösungszeilen bei Wertetabellen
  let a=base?1:pick(advanced?[.25,-.25,1.5,-1.5,-.5,.5]:[1,-1,2,-2,.5,-.5]);
  let d=base?0:nz(3), e=nz(), q='', sol=[], ans={}, extra={}, graph, table;
  const f=x=>a*(x-d)**2+e, S=()=>pt(d,e,'S'), term=()=>sp(a,d,e);
  const expanded=()=>nf(a,-2*a*d,f(0));
  const square=x=>d?'('+N(x)+addN(-d)+')^2':par(x)+'^2';   // (−1,5)² bzw. (−2+3)²
  const insert=x=>(a===1?'':a===-1?'-':N(a)+'\\cdot ')+square(x)+addN(e);
  const value=x=>'f('+N(x)+')='+insert(x)+'='+N(f(x));
  const pic=(points,mode='read',other={})=>{
    const unique=points.filter(([x],i)=>points.findIndex(p=>p[0]===x)===i);
    graph={mode,points:unique,scale:1,...other};
  };
  const makeTable=(xs,free=false,holes=[])=>{
    const ys=xs.map(f);
    table={xs,ys,free,holes};
    ans.ys=ys;
    xs.forEach((x,i)=>sol.push(M(holes.includes(i)?'x='+N(x)+',\\quad '+par(x)+'^2='+N(ys[i]):value(x))));
  };
  const ab=()=>M('a='+N(a)+',\\quad '+S());
  const Y=v1?'Y':'S_y';
  const points=xs=>xs.map(x=>[x,f(x)]);
  const loese=(A,B,C,zeilen,x,genau)=>pq(A,B,C,zeilen,x,genau,v1);
  const um=s=>v1?s:'Verschiebung um '+s;
  const describe=()=>!v1?[M('a='+N(a))+', '+form(a),'Spiegelung an der x-Achse',(Math.abs(a)>1?'Streckung':'Stauchung')+' mit Faktor '+M(N(Math.abs(a))),um(horiz(d)),um(vert(e))]:[M('a='+N(a))+', '+form(a),'An der x-Achse spiegeln,',fact(a)+',',horiz(d)+',',vert(e)];
  const solveA=(x,y)=>{
    sol.push(M('f(x)='+sp(2,d,e).replace(/^2/,'a')), M(N(y)+'=a\\cdot '+square(x)+addN(e)+(v1?'':weg(e))),
      ...((x-d)**2===1?[]:[M(N(y-e)+'='+N((x-d)**2)+'a'+(v1?'':strich(':'+N((x-d)**2))))]),M('a='+N(a)),eq(term()));
  };
  switch(typ){
    case 'A02': {
      const b=nz(5), c=nz(5);
      if(advanced){
        q='Für welches '+M('k')+' ist '+M('(k'+addN(-b)+')x^2'+addN(c)+'x')+' linear?';
        sol=[M('k'+addN(-b)+'=0'),M('k='+N(b)),M('f(x)='+coef(c)+'x')];ans={parameter:b};
      }else{
        const quad=!!int(0,1);
        q='Quadratisch oder linear? Begründe. '+(base?eq(quad?nf(b,c,e):lin(c,e)):eq('x(x'+addN(c)+')'+(quad?'+':'-')+'x^2'+addN(e)));
        sol=[eq(base?(quad?nf(b,c,e):lin(c,e)):(quad?nf(2,c,e):lin(c,e))),quad?'Quadratisch, der Faktor vor '+M('x^2')+' ist ungleich null.':'Linear, kein quadratisches Glied.'];
        ans={quad};
      }
      extra={b,c};break;
    }
    case 'A04': case 'A05': case 'A10': case 'B09': {
      const draw=typ==='A05'||typ==='B09', normal=typ==='A04'||typ==='A05';
      const wt=v1?'Tabelle':'Wertetabelle';
      let h=1;
      if(normal){
        a=draw?sign()*pick(base?[.25,.5,1,2,3,4]:advanced?[1,1.5,2,2.5,3,4]:[.25,.5,1,1.5,2,3,4]):1;d=e=0;
        // Schrittweite 1, bei steilen Parabeln 0,5, damit alle fünf Punkte ins Bild passen
        if(draw)h=advanced||Math.abs(a)>1?.5:1;else if(!base)h=advanced?pick([.25,.5]):.5;
      }
      else {d=nz(draw?1:3);a=base?(draw?sign():1):pick(advanced?[-.5,.5,-.25,.25]:[-1,.5,-.5,1]);e=-Math.sign(a)*int(1,3)}
      let xs=[-2,-1,0,1,2].map(i=>d+i*h),rand=0;
      const wahl=!v1&&advanced&&typ==='A10';
      if(!v1&&advanced&&typ==='A05'){
        // Verschiedene Einheiten auf den Achsen: x-Werte rechts vom Scheitelpunkt, der letzte ist der Rand.
        const [b,r]=pick([[.25,[2,4,6]],[.25,[2,4,7]],[.5,[2,4,5]],[.75,[2,3,4]],[1,[2,3,4]],[1,[2,3,3.5]],[1.5,[1,2,3]],[2,[1,2,2.5]],[3,[1,1.5,2]]]);
        a=sign()*b;rand=r[2];xs=[...r.map(x=>-x).reverse(),0,...r];
      }
      if(wahl){[a,h]=pick([[.25,2],[.5,2],[1,.5],[2,.5]]);a*=sign();e=-Math.sign(a)*int(1,3);xs=[-2,-1,0,1,2].map(i=>d+i*h)}
      if(typ==='A04'){
        const size=advanced?7:pick([5,6,7]);
        const start=int(-size+1,0);
        xs=Array.from({length:size},(_,i)=>(start+i)*h);
      }
      const free=(draw&&!base)||(typ==='A10'&&advanced);
      q=eq(advanced&&typ==='B09'?expanded():term())+'\n';
      if(typ==='A04'&&advanced)q+=(v1?'Ergänze die Lücken.':'Ergänze die Lücken in der Wertetabelle.')+' Die x-Werte haben gleiche Abstände.';
      else if(rand)q+='Zeichne die Parabel für '+M(N(-rand)+'\\le x\\le '+N(rand))+'. Auf der x-Achse ist ein Kästchen '+M('1')+' Einheit, auf der y-Achse '+M('2')+' Einheiten. Fülle zuerst die Wertetabelle aus, auch für die beiden Randwerte.';
      else if(wahl)q+='Erstelle eine Wertetabelle mit fünf '+M('x')+'-Werten von '+M(N(xs[0]))+' bis '+M(N(xs[4]))+'. Die Abstände sollen alle gleich sein.';
      else q+=(free?'Wähle fünf '+M('x')+'-Werte: den des Scheitelpunkts und je zwei links und rechts davon. ':'')+'Fülle die '+wt+' aus.'+(draw?' Zeichne die Parabel.':'');

      if(free){
        if(advanced&&typ==='B09')sol.push(M('d=-\\frac{'+N(-2*a*d)+'}{2\\cdot '+par(a)+'}='+N(d)),M('f('+N(d)+')='+N(e)),'Also '+eq(term())+'.');
        if(wahl)sol.push('Fünf Werte haben vier Abstände:',M('('+N(xs[4])+'-'+par(xs[0])+'):4='+N(h)));
        sol.push(rand?'Eine mögliche Wahl mit den Randwerten:':wahl?'Immer '+M(N(h))+' weiter:':'Eine mögliche Wahl um '+M(S())+':');
        show=sol.length+2;
      }
      makeTable(xs,free,typ==='A04'&&advanced?[1,5]:[]);
      if(draw){
        pic(points(xs),'draw',rand?{rand}:{scale:advanced&&typ==='A05'?.5:1});
        sol.push('Punkte zu einer glatten, symmetrischen Kurve verbinden.');
      }
      break;
    }
    case 'A06': {
      a=1;d=0;e=nz();const m=nz(3),u=int(-3,0),xs=[u,u+1,u+2,u+3],ys=xs.map(f),zs=xs.map(x=>m*x+e);
      const dif=vs=>vs.slice(1).map((v,i)=>N(v-vs[i])).join(',\\;');
      q=eq(term())+', '+eq(lin(m,e),'g')+'\nVergleiche die Zuwächse bei '+M('x='+xs.join(',\\;'))+'.';
      if(base)q+='\n'+M('f:\\ '+ys.join(',\\;'))+'\n'+M('g:\\ '+zs.join(',\\;'));
      else sol.push(M('f:\\ '+ys.join(',\\;')),M('g:\\ '+zs.join(',\\;')));
      sol.push(M('\\Delta f:\\ '+dif(ys)),M('\\Delta g:\\ '+dif(zs)),'Nur bei g sind sie konstant.');
      if(advanced){q+=' Begründe für Schrittweite '+M('h>0')+'.';sol.push(M('\\Delta f=(x+h)^2-x^2'),M((v1?'':'\\Delta f')+'=2xh+h^2'),M('\\Delta g='+coef(m)+'h'))}
      extra={xs,m};ans={ys,zs};break;
    }
    case 'A08': case 'A09': {
      if(typ==='A09'&&base)e=0;
      const x=base?int(1,6):advanced?half():-int(1,5);
      if(typ==='A08'){
        if(advanced)a=pick([-.5,-.25,-1.5]);
        q=eq(term())+'\nBerechne '+M('f('+(advanced?(x<0?'-':'')+'\\frac{'+N(Math.abs(x)*2)+'}{2}':N(x))+')')+'.';
        sol=[M('f('+N(x)+')='+insert(x)),M('='+N(f(x)))];extra={x};ans={y:f(x)};
      }else{
        const P=[x,f(x)+(int(0,1)?0:sign())],Q=[x+1,f(x+1)],g=x=>f(x)+x-P[0];
        const pts=advanced?[P,Q]:[P];
        q=eq(term())+(advanced?'\n'+eq(nf(a,1-2*a*d,f(0)-x),'g'):'')+'\nPrüfe die Zugehörigkeit von '+pts.map(([u,v],i)=>M(pt(u,v,'PQ'[i]))).join(' und ')+'.';
        ans.matches=pts.map(([u,v],i)=>(advanced?[f,g]:[f]).map((fn,j)=>{
          const y=fn(u),ok=y===v;
          sol.push(M('fg'[j]+'('+N(u)+')='+N(y))+' → '+ 'PQ'[i]+(ok?' liegt auf ':' liegt nicht auf ')+'fg'[j]+'.');return ok;
        }));extra={pts};
      }
      break;
    }
    case 'B01': {
      const from=advanced?nz():0;
      a=1;d=0;e=from+(base?nz(6):sign()*(int(0,6)+.5));
      q='Wie verschiebst du '+M('f(x)='+sp(1,0,from))+' zu '+M('g(x)='+term())+'?';
      sol=[...v1?[]:['Abstand der beiden '+M('y')+'-Werte, neuer minus alter:',M('\\Delta y=y_2-y_1')],M('\\Delta y='+N(e)+'-'+par(from)+'='+N(e-from)),um(vert(e-from))];extra={from};ans={dy:e-from};break;
    }
    case 'B02': case 'B07': {
      d=base?nz(6):typ==='B02'?half():nz();
      if(typ==='B02'||base)e=0;
      if(advanced){a=4;d=sign()*(int(0,6)+.5)}
      const expr=advanced?'(2x'+addN(-2*d)+')^2'+addN(e):term();
      q=eq(expr)+'\n'+(typ==='B02'?'Beschreibe die horizontale Verschiebung.':'Gib Scheitelpunkt und Symmetrieachse an.');
      sol=[M((advanced?'2x'+addN(-2*d):'x'+addN(-d))+'=0'+(v1?'':weg(advanced?-2*d:-d))),...advanced&&!v1?[M('2x='+N(2*d)+strich(':2'))]:[],M('x='+N(d)),...typ==='B02'?[um(horiz(d))]:v1?[M(S()+',\\quad x='+N(d))]:['Scheitelpunkt: '+M(S()),'Symmetrieachse: '+M('x='+N(d))]];ans={d,e};break;
    }
    case 'B03': {
      d=e=0;a=base?pick([1,-1,2,-2]):advanced?sign()*pick([.25,.5,.75,1.25,1.5,1.75,2.5]):pick([-.5,-2,.5,2]);
      const b=advanced?-a:base?pick([1,-1,2,-2].filter(v=>v!==a)):pick([-.25,1,-1]);
      q=eq(term())+', '+eq(sp(b,0,0),'g')+'\nVergleiche Öffnung und Breite.';
      const cmp=Math.sign(Math.abs(a)-Math.abs(b));
      sol=['f '+form(a)+', g '+form(b),M('|'+N(a)+'|'+(cmp>0?'>':cmp<0?'<':'=')+'|'+N(b)+'|'),cmp===0?'Gleich breit.':(cmp>0?'f':'g')+' ist schmaler.'];
      if(base)pic([],'read',{second:b});
      extra={b};ans={cmp};break;
    }
    case 'B05': case 'B06': {
      d=nz();if(!base)a=pick(typ==='B05'&&advanced&&!v1?[-1.5,-.25,-2.5,-4]:[-.5,-2,-3]);
      const move=horiz(d)+' und '+vert(advanced?-e:e);
      if(typ==='B05'){
        q=eq(term())+'\nWie entsteht die Parabel aus der Normalparabel?';
        sol=base?[um(horiz(d)),um(vert(e))]:describe();
        if(advanced&&v1){q+=' Welche Verschiebung ist nötig, wenn du zuletzt an der x-Achse spiegelst?';sol.push('Vor der Spiegelung:',move+'.')}
        ans={dy:advanced&&v1?-e:e};
      }else{
        q='Gehe von der Normalparabel aus. '+(base?'':'Multipliziere alle Höhen mit '+M(N(advanced?-a:a))+'. ')+'Verschiebe '+move+'.'+(advanced?' Spiegle dann an der x-Achse.':'')+(v1?' Gib den Term an.':' Gib die Funktionsgleichung '+M('f(x)=\\ldots')+' an.');
        if(advanced)sol.push('Vor der Spiegelung:',M(sp(-a,d,-e)));
        sol.push(ab(),eq(term()));ans={a,d,e};
      }
      break;
    }
    case 'C01': case 'F01': case 'F06': {
      d=base?0:advanced&&typ!=='F06'?sign()*.5:sign();
      a=typ==='F06'?(base?sign():advanced?pick([-.25,.25]):pick([-.5,.5])):base?1:sign();
      const h=base||typ==='F01'?1:2;
      e=nz(2);
      if(typ==='C01'){
        const r=base?1:advanced?pick([.5,1]):pick([1,2]);
        if(base){a=sign()*int(1,4);d=pick([0,1,-1]);if(d!==0){e=0}else e=-a;}
        else{
          d=advanced?sign()*pick([.5,1.5]):sign();
          a=sign()*(advanced?(Math.abs(d)===.5?pick([2,4]):2):r===1?int(1,3):1);
          e=-a*r*r;
        }
        const xs=e===0?[d]:[d-r,d+r];
        q=v1?'Lies Scheitelpunkt und alle Achsenschnittpunkte ab.':'Lies den Scheitelpunkt, den Schnittpunkt mit der y-Achse und die Nullstellen ab.';
        sol=[M(S()),M(pt(0,f(0),Y)),M(xs.map((x,i)=>v1?pt(x,0,'N_'+(i+1)):'x_'+(i+1)+'='+N(x)).join(',\\quad '))];
        pic([[d,e],[0,f(0)],...points(xs)]);ans={d,e,xs,y:f(0)};
      }else{
        if(base){d=nz(1);if(typ==='F01')a=sign()}
        if(typ==='F01'&&!v1){
          // Basis: S auf einer Achse, nach oben. Standard: beide Verschiebungen, b) immer gespiegelt. Experte: halbe Einheiten.
          a=base?1:l===1&&k%2?-1:sign();
          if(base)[d,e]=pick([[0,-4],[0,-3],[0,-2],[0,-1],[0,1],[0,2],[0,3],[-2,0],[-1,0],[1,0],[2,0]]);
          else d=advanced?sign()*pick([.5,1.5]):nz(2);
        }
        const x=d-(Math.sign(d)||1)*h,y=f(x);
        q='Bestimme die Funktionsgleichung.'+(advanced?(typ==='F06'?' Prüfe an einem dritten Punkt.':' Gib auch die allgemeine Form an.'):'');
        sol.push(M(S()));
        if(typ==='F01'){sol.push(form(a)+', '+M('a='+N(a)),eq(term()));if(advanced)sol.push(...v1?[eq(expanded())]:klammer(a,d,e).map(s=>eq(s)))}
        else {sol.push(M(pt(x,y,'P')));solveA(x,y);if(advanced)sol.push('Probe am Spiegelpunkt:',M(value(2*d-x)))}
        const probe=advanced&&typ==='F06';
        pic(probe?points([d,x,2*d-x]):points([d,x]),'read',{given:base&&typ==='F06'?[[x,y]]:[],scale:probe?2:1});
        ans={a,d,e};
      }
      break;
    }
    case 'C02': case 'C03': {
      if(typ==='C03'&&advanced&&!v1){
        // Experte: Das Paar gleicher Höhe steckt in einer Tabelle. P und Q allein legen die Höhe von S nicht fest.
        const mitte=int(-4,4),weit=mitte%2?pick([1,3,5]):pick([2,4]),u=(mitte-weit)/2,v=(mitte+weit)/2;
        d=mitte/2;a=pick([1,-1,2,-2]);e=int(-5,5)-a*d*d;
        const rest=[];while(rest.length<2){const x=int(-5,5);if(x!==d&&![u,v,...rest].some(w=>w===x||w+x===mitte))rest.push(x)}
        const xs=[u,v,...rest].sort((p,q)=>p-q),ys=xs.map(f),y=f(u);
        table={xs,ys,holes:[],filled:true};show=20;
        q='Die Werte gehören zu einer Parabel. Suche zwei Punkte mit gleicher Höhe und bestimme die Symmetrieachse. Kennst du auch die Höhe des Scheitelpunkts, wenn du nur diese beiden Punkte benutzt?';
        sol=['Gleich hoch liegen '+M(pt(u,y,'P'))+' und '+M(pt(v,y,'Q'))+'.',M('d=\\frac{'+N(u)+(v?addN(v):'+0')+'}{2}='+N(d)),M('x='+N(d)),'Nein. Durch zwei Punkte gehen viele Parabeln mit dieser Symmetrieachse, schmale und breite.'];
        ans={d,ys};extra={u,v,y};break;
      }
      if(typ==='C02'&&!v1){
        // Skizze: gegeben sind Punkt und Symmetrieachse, die Lösung zeigt den gleichen Abstand auf beiden Seiten.
        const w=int(1,3),links=sign(),o=sign(),y=advanced?0:o*int(2,4),wo=['links','rechts'],[hier,da]=links>0?wo:wo.slice().reverse();
        d=base?0:sign()*(int(0,2)+.5);const u=d-links*w,v=d+links*w;
        e=advanced?-o*int(1,4):y-o*int(1,3);a=(y-e)/w**2;
        const weit=n=>M(N(w))+' '+(w===1?'Einheit':'Einheiten')+' '+n, lo=Math.min(u,v), hi=Math.max(u,v), min=base?-3.5:d>0?Math.min(-1,Math.floor(lo)):Math.max(1,Math.ceil(hi))-7;
        q=advanced?'Eine Parabel hat den Scheitelpunkt '+M(S())+' und die Nullstelle '+M('x_1='+N(u))+'. Bestimme die zweite Nullstelle. Was passiert mit dem Scheitelpunkt '+M('S')+', wenn du die Parabel an ihrer Symmetrieachse spiegelst?'
          :'Der Punkt '+M(pt(u,y,'P'))+' liegt auf einer Parabel. Ihre Symmetrieachse ist '+M('x='+N(d))+'. Spiegle '+M('P')+' an der Symmetrieachse.';
        const wer=advanced?M('x_1'):M('P');
        sol=[...advanced?['Die Symmetrieachse geht durch '+M('S')+': '+M('x='+N(d))]:[],'Abstand von '+wer+' zur Symmetrieachse:',M(N(Math.max(u,d))+'-'+par(Math.min(u,d))+'='+N(w)),
          wer+' liegt '+weit(hier)+' von der Symmetrieachse.',(advanced?'Die zweite Nullstelle':'Der Spiegelpunkt')+' liegt '+weit(da)+' davon:',M((advanced?'x_2=':'x=')+N(d)+(links>0?'+':'-')+N(w)+'='+N(v)),
          advanced?'Der Scheitelpunkt '+M('S')+' liegt auf der Symmetrieachse. Er bleibt an seinem Platz.':'Die Höhe bleibt gleich: '+M(pt(v,y,"P'"))];
        graph={mode:'skizze',curves:[[a,d,e]],points:advanced?[[d,e],[u,0],[v,0]]:[[u,y],[v,y],[d,e]],namen:advanced?['S','x₁','x₂']:['P',"P'",'S'],vor:advanced?2:1,achse:1,weit:w,hoehe:y,x:{min,max:min+7,box:2},y:(advanced?e:o)<0?{min:-5,max:1,box:2}:{min:-1,max:5,box:2}};
        ans={v,y};extra={u,v,y};break;
      }
      d=base?(typ==='C02'?0:int(2,5)):half();const h=int(1,4),y=typ==='C03'&&base||typ==='C02'&&advanced?0:nz();
      const u=d-h,v=d+h;
      if(typ==='C02'){
        q=advanced?'Eine Parabel hat '+M(pt(d,-h*h,'S'))+' und die Nullstelle '+M('x_1='+N(u))+'. Bestimme die zweite. '+(v1?'Was gilt beim Spiegeln von S?':'Was passiert mit dem Scheitelpunkt '+M('S')+' beim Spiegeln?'):'Spiegle '+M(pt(u,y,'P'))+' an '+M('x='+N(d))+'.';
        sol=[M('x_{2}=2\\cdot '+par(d)+'-'+par(u)+'='+N(v)),M(pt(v,y,advanced?'N_2':"P'"))];
        if(advanced)sol.push(v1?'S bleibt auf der Achse fest.':'Der Scheitelpunkt '+M('S')+' liegt auf der Symmetrieachse. Er bleibt an seinem Platz.');
        ans={v,y};
      }else{
        q=M(pt(u,y,'P'))+', '+M(pt(v,y,'Q'))+' liegen auf einer Parabel. Bestimme ihre '+(v1?'Achse.':'Symmetrieachse.')+(advanced?' Kennst du auch die Höhe des Scheitelpunkts?':'');
        sol=[M('d=\\frac{'+N(u)+addN(v)+'}{2}='+N(d)),M('x='+N(d))];
        if(advanced)sol.push('Nein. Verschiedene Breiten sind möglich.');
        ans={d};
      }
      extra={u,v,y};break;
    }

    case 'C04': case 'C05': case 'C06': {
      if(base)a=sign();
      const up=a>0,ext=up?'Minimum':'Maximum',lo=d-int(1,3),hi=d+int(1,3);
      if(typ==='C04'){
        const left=up?'fallend':'steigend',right=up?'steigend':'fallend';
        q=eq(term())+'\nWo steigt und fällt der Graph?'+(advanced?' Untersuche nur '+M('D='+range(lo,hi))+'.':'');
        sol=[M(S())+', '+form(a),M(advanced?range(lo,d):'(-\\infty;'+N(d)+']')+' '+left,M(advanced?range(d,hi):'['+N(d)+';\\infty)')+' '+right];
        if(base)pic([[d,e]]);
        extra={lo,hi};ans={d,left,right};
      }else if(typ==='C05'){
        const domain=advanced?'('+N(d)+';'+N(hi)+']':'\\mathbb R';
        const w=advanced?(up?'('+N(e)+';'+N(f(hi))+']':'['+N(f(hi))+';'+N(e)+')'):up?'['+N(e)+';\\infty)':'(-\\infty;'+N(e)+']';
        q=eq(term())+'\nGib Definitions- und Wertebereich an.'+(advanced?' Beschränke dich auf '+M(N(d)+'<x\\le '+N(hi))+'.':'');
        sol=[M('D='+domain),M(S())+', '+form(a)];
        if(advanced)sol.push(...v1?['S ausgeschlossen, '+M('f('+N(hi)+')='+N(f(hi)))]:['Der Scheitelpunkt '+M('S')+' gehört nicht dazu.',M('f('+N(hi)+')='+N(f(hi)))]);
        sol.push(M('W='+w));extra={hi};ans={w,domain};
      }else if(advanced){
        const x=d+2,y=f(x);
        q='Bestimme die Parabel mit '+ext+' '+M(N(e))+' bei '+M('x='+N(d))+' durch '+M(pt(x,y,'P'))+'.';
        sol=[M(S())];solveA(x,y);extra={x,y};ans={a,d,e};
      }else{
        q=eq(term())+'\nGib das Extremum an.'+(base?'':' Begründe.');
        sol=[M(S())+', '+form(a),ext+' '+M(N(e))+' bei '+M('x='+N(d))];ans={d,e,ext};
      }
      break;
    }
    case 'C08': {
      if(base)a=sign();
      const exclude=advanced&&k%2===1;
      q=eq(base?expanded():advanced?coef(a)+'(x'+addN(-d)+')(x'+addN(-d)+')'+addN(e):term())+(exclude?', '+M('D=(0;\\infty)'):'')+'\nBestimme den '+(v1?'Schnitt':'Schnittpunkt')+' mit der y-Achse.';
      sol=exclude?[M('0\\notin D'),'Kein Schnittpunkt.']:[M(value(0)),M(pt(0,f(0),Y))];
      extra={exclude};ans={y:exclude?null:f(0)};break;
    }
    case 'C10': {
      a=sign();d=pick([-1,0,1]);e=-a*pick([1,4]);
      const h=Math.sqrt(-e/a),xs=[d-h,d+h];
      q=(base?v1?'Lies ab. ':'Lies am Graphen ab. ':eq(advanced?expanded():term())+'\n')+(v1?'Gib S, Achse und Öffnung an.'+(base?'':' Ergänze Achsenschnitte und Wertebereich.'):'Gib den Scheitelpunkt '+M('S')+', die Symmetrieachse und die Öffnung an.'+(base?'':' Berechne den Schnittpunkt mit der y-Achse und die Nullstellen. Gib den Wertebereich an.'));
      if(base)pic([[d,e]]);
      if(advanced)sol.push(M('d=-\\frac{'+N(-2*a*d)+'}{2\\cdot '+par(a)+'}='+N(d)),v1?M('f('+N(d)+')='+N(e)):'Setze die Stelle ein: '+M('f('+N(d)+')='+(a<0?'-':'')+par(d)+'^2'+(d?(-a*d<0?'-':'+')+'2\\cdot '+par(d):'')+addN(f(0))+'='+N(e)));
      sol.push(...v1?[M(S()+',\\quad x='+N(d)),form(a)]:['Scheitelpunkt: '+M(S()),'Symmetrieachse: '+M('x='+N(d)),'Öffnung: '+form(a)]);ans={d,e,a};
      if(!base){
        const nullsetzen=v1?[]:['Für die Nullstellen setzt du die Höhe gleich null:',...(advanced||!d?[]:[term(),...klammer(a,d,e).slice(0,-1)]).map(s=>M('0='+s))];
        const W=M('W='+(a>0?'['+N(e)+';\\infty)':'(-\\infty;'+N(e)+']'));
        sol.push(M(pt(0,f(0),Y)),...v1?[W]:nullsetzen);
        ans.xs=loese(a,-2*a*d,f(0),sol);
        sol.push(v1?M(xs.map(x=>pt(x,0)).join(',\\quad ')):'Wertebereich: '+W);
      }
      break;
    }
    case 'D02': {
      d=advanced?half():nz();if(l===1)a=pick([-1,-2,-3]);
      q=eq(term())+(v1?'\nMultipliziere aus und fasse zusammen.':'\nMultipliziere aus: Löse die Klammer auf und fasse zusammen.');
      sol=!v1?klammer(a,d,e).map(s=>eq(s)):[M('f(x)='+coef(a)+'('+nf(1,-2*d,d*d)+')'+addN(e)),M('='+nf(a,-2*a*d,a*d*d)+addN(e)),eq(expanded())];
      ans={coeff:[a,-2*a*d,f(0)]};break;
    }
    case 'E01': {
      a=sign();d=nz(2);e=pick([-2,-1,0,1,2]);
      q=(base?'Betrachte das Bild. ':eq(term())+'\n')+(advanced?'Für welche Höhen '+M('k')+' gibt es 0, 1 oder 2 Schnittpunkte mit '+M('y=k')+'?':'Begründe die Anzahl der Nullstellen.')+(base||v1?'':' Eine Skizze hilft dir.');
      const count=a*e<0?2:e===0?1:0,wer=v1?'S':'Der Scheitelpunkt '+M('S');
      sol=[M(S())+', '+form(a)];
      if(base)pic([[d,e]]);
      else if(!v1)graph={mode:'skizze',blank:true,curves:[[a,d,e]],points:advanced?[[d,e],[d-1,e+a],[d+1,e+a]]:[[d,e]],namen:['S','',''],vor:0,hoehen:advanced?[e-1,e,e+1]:[],x:{min:-3.5,max:3.5,box:2},y:{min:-3.5,max:3.5,box:2}};
      if(advanced){
        if(!v1)sol.push('Die Gerade '+M('y=k')+' verläuft waagerecht in der Höhe '+M('k')+'.');
        sol.push(M('k'+(a>0?'<':'>')+N(e))+': kein Schnitt'+(v1?'':'punkt'),M('k='+N(e))+': '+(v1?'Berührung':'ein Schnittpunkt, nämlich '+M('S')),M('k'+(a>0?'>':'<')+N(e))+': zwei Schnitt'+(v1?'e':'punkte'));
        ans={a,e};
      }else{
        sol.push(e===0?wer+' liegt auf der x-Achse.':wer+' liegt '+(e>0?'oberhalb':'unterhalb')+' der x-Achse.',count===1?'Eine Nullstelle.':count===2?'Zwei Nullstellen.':'Keine Nullstelle.');ans={count};
      }
      break;
    }
    case 'C09': case 'E02': case 'E07': case 'E13': {
      const read=typ==='E13', check=typ==='E02',level=typ==='C09'||read;
      if(check&&advanced&&!v1){
        // Experte: gerundete und genaue Nullstelle unterscheiden
        const z=pick([2,3,5,6,7,10]),x=+Math.sqrt(z).toFixed(tr?2:1),name=pick(['Tom','Mia','Ben','Lea']);a=pick([1,1,2,-1]);d=0;e=-a*z;
        q=name+' sagt: „'+M(N(x))+' ist eine Nullstelle von '+eq(expanded())+'.“ Prüfe die Aussage und gib die genauen Nullstellen an.';
        sol=[M('f('+N(x)+')='+(a===1?'':a===-1?'-':N(a)+'\\cdot ')+N(x)+'^2'+addN(e)+'='+N(+f(x).toFixed(4))),'Das ist nicht null. '+M(N(x))+' ist nur ein gerundeter Wert.','Genau:',M('0='+expanded()+'\\quad | '+(e<0?'+':'-')+Math.abs(e)),...(a===1?[]:[M(N(-e)+'='+coef(a)+'x^2\\quad | :'+par(a))]),M(z+'=x^2\\quad | \\sqrt{\\phantom{x}}'),M('x_1=\\sqrt{'+z+'},\\quad x_2=-\\sqrt{'+z+'}')];
        extra={candidates:[x]};ans={ok:[false]};break;
      }
      const irr=advanced&&tr&&!read&&int(0,1);
      const h=base?int(1,typ==='C09'?12:3):pick([1,2,3]), target=typ==='C09'&&base?h*h:level&&!base?nz(3):0;
      a=read?sign():base?1:advanced?pick([.5,-.5,-2]):pick([-1,2,-2]);
      d=typ==='C09'&&base?0:read?int(-1,1):l===1&&typ==='E07'?half():nz(3);
      // pq-Formel: r steht unter der Wurzel. q = d² − r ist nie null, sonst wäre Ausklammern der bessere Weg.
      let wurzel=0;
      if(typ==='E07'&&!v1){
        wurzel=pick(base?[1,4,9,16].filter(r=>r!==d*d):advanced?[2,3,5,6,7,10]:[.25,2.25,6.25].filter(r=>r!==d*d));
        if(advanced&&int(1,4)===1)wurzel=0;   // dann unten: eine oder keine Lösung
      }
      const r=wurzel||(irr?pick([2,3,5]):read?(base?pick([1,4]):1):typ==='E07'&&advanced?pick(v1?[0,-1,1,4,9]:[0,-1,-2]):l===1&&typ==='E07'?2.25:h*h);
      e=target-a*r;
      const b=-2*a*d,c=f(0);
      extra={target};
      if(read){
        const xs=[d-Math.sqrt(r),d+Math.sqrt(r)];
        q='Löse '+M('f(x)='+N(target))+' grafisch.'+(advanced?' Vergleiche mit dem Graphen von '+M('f(x)'+addN(-target))+'.':'');
        pic(points(xs),'level',{target});
        sol=[M('y='+N(target))+' waagerecht einzeichnen.',M('x_1='+N(xs[0])+',\\quad x_2='+N(xs[1]))];
        if(advanced)sol.push('Nach der Verschiebung liegen die Schnitte auf der x-Achse. Die Stellen bleiben gleich.');
        ans={xs};
      }else if(check&&!v1){
        // Basis eine Zahl, Standard zwei Zahlen und die Frage, ob es alle sind. Rechnung mit Einsetzen.
        const candidates=base?[d+h+int(0,1)]:[d+h,d-h],ok=candidates.map(x=>f(x)===0),b0=-2*a*d,c0=f(0),Z=x=>M('x='+N(x));
        const setz=x=>M('f('+N(x)+')='+(a===1?'':a===-1?'-':N(a)+'\\cdot ')+par(x)+'^2'+(b0?(b0<0?'-':'+')+(Math.abs(b0)===1?'':N(Math.abs(b0))+'\\cdot ')+par(x):'')+addN(c0)+'='+N(f(x)));
        q=eq(expanded())+'\n'+(base?'Ist '+Z(candidates[0])+' eine Nullstelle der Funktion? Setze ein und prüfe.':'Sind '+Z(candidates[0])+' und '+Z(candidates[1])+' Nullstellen der Funktion? Setze ein und prüfe. Kann die Funktion noch weitere Nullstellen haben?');
        sol=candidates.flatMap((x,i)=>[setz(x),ok[i]?'Das Ergebnis ist null, also ist '+Z(x)+' eine Nullstelle.':'Das Ergebnis ist nicht null, also ist '+Z(x)+' keine Nullstelle.']);
        if(!base)sol.push(ok.every(Boolean)?'Eine quadratische Funktion hat höchstens zwei Nullstellen. Es gibt also keine weiteren.':'Es kann noch eine weitere Nullstelle geben.');
        extra={candidates};ans={ok};
      }else if(check){
        const candidates=base?[d+h+int(0,1)]:irr?[d+Math.sqrt(r),d-Math.sqrt(r)].map(x=>+x.toFixed(2)):[d+h,d-h+(advanced?1:0)];
        q=eq(expanded())+'\nPrüfe '+M(candidates.map(N).join(',\\;'))+' auf Nullstellen.'+(base?'':irr?' Sind sie exakt?':' Sind das alle?');
        const ok=candidates.map(x=>f(x)===0);
        sol=candidates.map((x,i)=>M('f('+N(x)+')='+N(f(x)))+(ok[i]?' → ja':' → nein'));
        if(!base)sol.push(irr?'Nur Näherungswerte.':ok.every(Boolean)?'Ja, zwei verschiedene sind bei Grad 2 alle.':'Nein, ein Wert ist falsch.');
        extra={candidates};ans={ok};
      }else{
        q=eq(level?term():expanded())+'\n'+(level?'Bestimme alle Stellen zu '+M('f(x)='+N(target))+(advanced?' für '+M('x\\ge '+N(d)):'')+'.':'Berechne die Nullstellen'+(advanced&&!v1?tr?' genau und auf zwei Nachkommastellen gerundet':' genau':'')+'.');
        if(level&&!base&&!v1)sol.push(M(N(target)+'='+term()),...klammer(a,d,e).map((s,i,l)=>M(N(target)+'='+s+(i<l.length-1?'':weg(target)))));
        else if(level)sol.push(M(N(target)+'='+expanded()+(v1?'':b||a!==1?weg(target):WURZEL)));
        const roots=loese(a,b,c-target,sol,'x',typ==='E07'&&!v1?tr?2:1:0);
        if(level&&!v1&&!b&&a===1)sol.splice(1,1);   // steht schon in der ersten Zeile
        if(typ==='E07'&&!v1&&roots.length===1)sol.splice(-1,0,M('0')+' unter der Wurzel. Es gibt nur eine Lösung.');
        ans.xs=advanced&&level?roots.filter(x=>x>=d):roots;
        if(advanced&&level)sol.push('Zulässig ist nur '+M('x_'+(roots.indexOf(ans.xs[0])+1))+'.');
      }
      break;
    }
    case 'F02': case 'F05': {
      if(typ==='F02'){d=0;e=0}
      else d=advanced?half():nz();
      a=base?nz(6):advanced?pick([-2,2,-.5,.5]):pick([-2,-.5,.5]);
      const boundary=typ==='F02'&&advanced&&k%2;
      const x=boundary?0:d+(base?1:advanced&&typ==='F05'?1.5:nz(3));
      const y=boundary?pick([0,nz()]):f(x);
      extra={x,y};
      if(typ==='F02'){
        q='Für welche '+M('a\\ne 0')+' liegt '+M(pt(x,y,'P'))+' auf '+eq('ax^2')+'?';
        sol=[M(N(y)+'=a\\cdot '+par(x)+'^2')];
        if(boundary){ans={possible:y?'none':'all'};sol.push(y?'Widerspruch. Kein a passt.':'Jedes '+M('a\\ne 0')+' passt.')}
        else {sol.push(M('a=\\frac{'+N(y)+'}{'+N(x*x)+'}='+N(a)));ans={a}}
      }else{
        q='Bestimme die Gleichung mit '+M(S())+' durch '+M(pt(x,y,'P'))+'.'+(advanced&&v1?' Prüfe in allgemeiner Form.':'');
        solveA(x,y);
        if(l===1||advanced&&!v1)sol.push('Probe am Spiegelpunkt:',M(value(2*d-x)));
        if(advanced&&v1)sol.push(eq(expanded()),M('f('+N(x)+')='+N(a*x*x)+addN(-2*a*d*x)+addN(f(0))),M('='+N(y)));
        ans={a,d,e};
      }
      break;
    }
    case 'G01': case 'G02': case 'G03': case 'G04': {
      const visual=typ==='G01'||typ==='G04'&&base;
      const m=base&&typ==='G03'?0:sign(),n=visual?int(-1,1):nz(3);
      const u=base||visual?0:nz(2),r=typ==='G04'?pick([-1,0,1]):advanced&&tr&&typ==='G03'?pick([2,3,5]):advanced&&typ==='G03'?2.25:visual?1:int(1,3)**2;
      a=base&&!visual?1:sign();d=u-m/(2*a);e=n+a*(u*u-r)-a*d*d;
      const g=x=>m*x+n, xs=r<0?[]:r===0?[u]:[u+Math.sqrt(r),u-Math.sqrt(r)];
      extra={m,n};
      const pair=eq(expanded())+'\n'+eq(lin(m,n),'g');
      if(visual)pic(points(xs),'compare',{m,n,hideLine:typ==='G01'&&!base});
      if(typ==='G01'){
        q=(base?'':('Zeichne auch '+eq(lin(m,n),'g')+'. '))+'Lies die gemeinsamen Punkte ab.'+(advanced?' Gib die Ablesegenauigkeit an.':'');
        sol=v1?['Suche gleiche Höhen.',M(points(xs).map(p=>pt(...p)).join(',\\quad '))]:[M(points(xs).map(([x,y],i)=>pt(x,y,'S_'+(i+1))).join(',\\quad '))];
        if(advanced)sol.push('Beide liegen auf Gitterpunkten. Ein Kästchen entspricht 0,5.');
        ans={points:points(xs)};
      }else if(typ==='G02'&&!v1){
        // Basis: kleine positive Zahlen. Standard: negative Stelle. Experte: Die Stelle stimmt immer, die Höhe nie.
        const falsch=!advanced&&int(0,1)?sign()*int(1,2):0;let x,b,c,m,n;
        do{
          x=base?int(1,4):advanced?nz(3):-int(1,3);b=base?0:int(-3,3);a=base?1:sign();d=b?-b/(2*a):0;
          c=base?int(Math.max(-3,1-x*x),3):int(-4,4);e=c-a*d*d;m=base?int(1,3):nz(3);n=f(x)-m*x+falsch;
        }while(Math.abs(n)>9);
        const h=x=>m*x+n,y=advanced?f(x)+pick([1,-1,2,-2]):base||int(0,1)?f(x):h(x);
        extra={m,n,x,y};ans={ok:f(x)===y&&h(x)===y};
        const mal=k=>Math.abs(k)===1?'':N(Math.abs(k))+'\\cdot ',vor=k=>k<0?'-':'+',p=M(pt(x,y,'P'));
        q=eq(expanded())+'\n'+eq(lin(m,n),'g')+'\n'+(advanced?pick(['Mia','Ali','Lea','Tom'])+' behauptet: '+p+' ist ein Schnittpunkt beider Graphen. Was stimmt daran, was nicht?':'Prüfe, ob '+p+' auf den Graphen beider Funktionen liegt.');
        sol=[M('f('+N(x)+')='+(a<0?'-':'')+par(x)+'^2'+(b?vor(b)+mal(b)+par(x):'')+addN(c)+'='+N(f(x))),M('g('+N(x)+')='+(m<0?'-':'')+mal(m)+par(x)+addN(n)+'='+N(h(x))),
          ...advanced?['Die Stelle stimmt: Bei '+M('x='+N(x))+' haben beide Graphen dieselbe Höhe.','Die Höhe stimmt nicht: Es ist '+M(N(f(x)))+', nicht '+M(N(y))+'. Der Schnittpunkt ist '+M(pt(x,f(x),'S'))+'.']
          :[ans.ok?'Ja, beide Male kommt '+M(N(y))+' heraus.':'Nein, es kommt nicht beide Male '+M(N(y))+' heraus.']];
      }else if(typ==='G02'){
        const x=advanced?xs[0]:xs[0]+int(0,1),y=g(x)+(advanced&&int(0,1)?sign():0);
        extra={m,n,x,y};ans={ok:f(x)===y&&g(x)===y};
        q=pair+'\nPrüfe, ob '+M(pt(x,y,'P'))+' auf beiden liegt.';
        sol=[M('f('+N(x)+')='+N(f(x))),M('g('+N(x)+')='+N(g(x))),ans.ok?'Ja, beide Male kommt '+M(N(y))+' heraus.':'Nein, es kommt nicht beide Male '+M(N(y))+' heraus.'];
      }else if(typ==='G03'){
        q=pair+'\nBerechne die Schnittpunkte.'+(v1?'':' Setze dafür die Funktionsgleichungen gleich.');
        sol=[...v1?[]:[M('f(x)=g(x)')],...!v1&&!m&&!d&&a===1&&!f(0)?[]:[M(expanded()+'='+lin(m,n)+(v1?'':-2*a*d||a!==1?wegGerade(m,n):weg(f(0))))]];
        const roots=loese(a,-2*a*u,a*(u*u-r),sol);
        const pts=roots.map(x=>[x,g(x)]);
        pts.forEach(([x,y],i)=>sol.push(M('S_'+(i+1)+(Number.isInteger(2*x)?'':'\\approx')+pt(+x.toFixed(2),+y.toFixed(2)))));
        const zahl=v=>N(+v.toFixed(2)),glatt=x=>Number.isInteger(2*x);
        sol.splice(-2,0,...v1?[M('y_i=g(x_i)='+lin(m,n).replace('x','x_i'))]:['Setze beide Stellen in $g(x)$ ein:',
          ...pts.map(([x,y])=>M('g('+zahl(x)+')'+(m?(glatt(x)?'=':'\\approx ')+(m<0?'-':'')+(Math.abs(m)===1?'':N(Math.abs(m))+'\\cdot ')+(x<0?'('+zahl(x)+')':zahl(x))+addN(n):'')+(glatt(x)?'=':'\\approx ')+zahl(y)))]);
        ans={points:pts};
      }else{
        q=(base?'':pair+'\n')+'Ist die Gerade Sekante, Tangente oder Passante? Begründe.'+(advanced?' Gib ggf. den Berührpunkt an.':'');
        if(!base){sol.push(...v1?[]:[M('f(x)=g(x)')],M(expanded()+'='+lin(m,n)+(v1?'':wegGerade(m,n))));loese(a,-2*a*u,a*(u*u-r),sol)}
        sol.push(['Kein gemeinsamer Punkt: Die Gerade ist eine Passante.','Ein gemeinsamer Punkt: Die Gerade ist eine Tangente.','Zwei gemeinsame Punkte: Die Gerade ist eine Sekante.'][xs.length]);
        if(advanced&&r===0)sol.push('Berührpunkt: '+M(pt(u,g(u),'B')));
        ans={count:xs.length};
      }
      break;
    }
    case 'H03': case 'H05': {
      // Halbe Breite und Faktor so, dass die Bögen wie echte Brücken aussehen (nie höher als breit).
      const [w,k0]=pick([[4,-.125],[4,-.25],[4,-.5],[5,-.2],[6,-.125],[6,-.25],[8,-.125],[8,-.25],[10,-.05],[10,-.1],[10,-.125],[12,-.125],[14,-.125],[20,-.05]]),baseY=l===1?int(1,3):0;
      d=typ==='H03'&&advanced?w:0;
      a=k0;e=baseY-a*w*w;
      const x=int(1,w-1),y=f(x);
      extra={w,x};
      if(typ==='H03'){
        q='Ein parabelförmiger Brückenbogen ist '+M(N(2*w))+' m breit. Seine Enden liegen '+(baseY?M(N(baseY))+' m über dem Boden':'am Boden')+', seine höchste Stelle liegt '+M(N(e))+' m hoch. Der Ursprung des Koordinatensystems liegt am Boden '+(d?'am linken Ende des Bogens.':'genau unter der höchsten Stelle.')+' Bestimme die Funktionsgleichung.';
        const u=d+w;
        sol=[M(S()+',\\quad '+pt(u,baseY,'P'))];solveA(u,baseY);
        sol.push(M('D='+range(d-w,d+w))+' (in m)');ans={a,d,e};
      }else{
        const road=advanced?int(1,3)/4:0;
        q='Die Höhe eines Brückenbogens über dem Boden in Metern ist\n'+M('h(x)='+term())+'.\nDie Mitte des Bogens liegt bei '+M('x=0')+'. '+(base?'':'Der Bogen ist '+M(N(2*w))+' m breit. ')+(advanced?'Die Fahrbahn liegt '+M(N(road))+' m über dem Boden. ':'')+(base?'Betrachte die Stelle '+M(N(x))+' m rechts von der Mitte. ':'Betrachte die Stelle '+M(N(w-x))+' m vor dem rechten Ende. ')+(advanced?'Wie viele Zentimeter liegt der Bogen dort über der Fahrbahn?':'Wie hoch ist der Bogen dort?');
        if(!base)sol.push(M('x='+N(w)+'-'+N(w-x)+'='+N(x)));
        sol.push(M('h('+N(x)+')='+insert(x)+'='+N(y)));
        if(advanced)sol.push(M('('+N(y)+'-'+N(road)+')\\cdot100='+N((y-road)*100)));
        ans={height:advanced?(y-road)*100:y};extra.road=road;
        sol.push('Freie Höhe: '+M(N(ans.height))+(advanced?' cm':' m'));
      }
      break;
    }
    case 'H08': case 'H09': {
      a=-5;d=typ==='H09'?int(1,base?12:8)/2:int(1,4);
      const target=advanced&&typ==='H09'?int(1,4):0;
      e=typ==='H08'?5*d*d+int(1,3):5*(d+(base?0:int(1,2)))**2+target;
      const ht=advanced&&typ==='H08'||typ==='H09'?nf(a,-2*a*d,f(0),'t'):sp(a,d,e,'t');
      const ball=e<=25,er=ball?'er':'sie';   // über 25 m passt kein geworfener Ball mehr
      q=(ball?'Ein Ball fliegt ab '+M('t=0')+' nach oben. Seine':'Eine Modellrakete startet bei '+M('t=0')+'. Ihre')+' Höhe in Metern nach '+M('t')+' Sekunden ist\n'+M('h(t)='+ht)+'.\n';
      if(typ==='H08'){
        q+='Nach wie vielen Sekunden ist '+er+' am höchsten? Wie hoch ist '+er+' dann?'+(!base?' Um wie viele Meter ist das höher als beim Start?':'');
        if(advanced){const h=v1?'=':'h(t)=';sol.push(M('h(t)=-5(t^2'+addN(-2*d)+'t)'+addN(f(0))),M(h+'-5((t-'+N(d)+')^2-'+N(d*d)+')'+addN(f(0))),M(h+sp(a,d,e,'t')))}
        sol.push('Der höchste Punkt ist der Scheitelpunkt:',M(S()),'Nach '+M(N(d))+' s auf '+M(N(e))+' m.');
        if(!base)sol.push('Höhe beim Start, also für '+M('t=0')+':',M('h(0)='+(advanced?'':'-5\\cdot(0-'+N(d)+')^2+'+N(e)+'=')+N(f(0))), 'Unterschied: '+M(N(e)+'-'+N(f(0))+'='+N(e-f(0)))+' m');
        ans={d,e,gain:e-f(0)};
      }else{
        q+=target?'Nach wie vielen Sekunden ist '+er+' beim Sinken noch '+M(N(target))+' m hoch?':'Nach wie vielen Sekunden landet '+er+(base?' wieder':'')+' am Boden?';
        sol.push(target?'Setze die Zielhöhe '+M(N(target))+' für '+M('h(t)')+' ein:':'Am Boden ist die Höhe null. Setze 0 für '+M('h(t)')+' ein:');
        if(target)sol.push(M(N(target)+'='+ht+'\\quad | -'+N(target)));
        const zeit=Math.max(...loese(a,-2*a*d,f(0)-target,sol,'t'));
        sol.push(base?'Bei null Sekunden ist der Start.':'Eine negative Zeit gibt es hier nicht.','Nach '+M(N(zeit))+' s.');
        extra={target};ans={t:zeit};
      }
      break;
    }
    default:throw Error('Aufgabentyp '+typ);
  }
  return {typ,l,q,sol,giv:{a,d,e,...extra},ans,graph,table,show,...!v1&&base&&typ==='G04'?{tip:'Wie viele gemeinsame Punkte siehst du im Bild?'}:{},...!v1&&advanced&&typ==='C02'?{tip:'Beide Nullstellen liegen auf gleicher Höhe. Was liegt genau in ihrer Mitte?'}:{},...!v1&&advanced&&typ==='B09'?{tip:'Lies $a$, $b$ und $c$ mit ihren Vorzeichen ab. Welche beiden brauchst du für die Stelle des Scheitelpunkts?'}:{}};
}

// Überschriften auf Blättern der Version 1
const NAME1={C08:'Schnitt mit der y-Achse',A04:'Tabelle der Normalparabel',A10:'Tabelle einer Parabel',B09:'Mit Tabelle zeichnen',B06:'Vom Text zum Term',B07:'Scheitelpunkt und Achse',C03:'Achse aus zwei Punkten'};
// Aus der Auswahl genommen (Paul, 22.12.2026). Generator und Blattnummern bleiben gültig, deshalb hier nicht löschen.
for(const id of ['A07'])byId[id].aus=true;
const allTypes=types;
const heute=t=>({...t,q:TT.gegeben(t.q)});       // nur aktuelle Version, Blätter der Version 1 bleiben gleich
function makeSheet(s){
  const v1=!!s.previous,types=v1?alt:allTypes;
  // Eigene Auswahl: jeder Typ mindestens einmal
  const code=s.previous||encode(s),R=TT.makeRng(+code),n=s.wahl?Math.max(CNT[s.c],2*s.wahl.length):CNT[s.c],groups=[],seen=new Set();
  const single=types[s.choice-blocks.length], mixed=!s.choice&&!s.wahl;
  const order=[];
  if(s.wahl){
    const l=wahlFolge(s.wahl);
    while(order.length<n/2)order.push(byId[l[order.length%l.length]]);
    order.sort((x,y)=>x.block-y.block||l.indexOf(x.id)-l.indexOf(y.id));
  }else if(single)while(order.length<n/2)order.push(single);
  else{
    const word=t=>t.id.startsWith('H');
    if(mixed){
      // Jede Aufgabe aus einem anderen Bereich, mindestens einmal Graph oder Eigenschaften und einmal Rechnen.
      const first=R.shuffle([1,2,3]),second=R.shuffle([4,5,6]);
      const areas=[first.pop(),second.pop(),...R.shuffle(first.concat(second))].slice(0,n/2);
      for(const b of areas){
        const own=types.filter(t=>t.block===b&&!word(t));
        order.push(R.pick(v1?own.concat(own.filter(t=>KERN1.includes(t.id))):own.filter(t=>t.kern)));
      }
      // Ab Standard auf einem Teil der Blätter eine Anwendung, passend zu einem der Bereiche.
      const apps=types.filter(t=>(v1?word(t):ANWENDUNG[t.id])&&areas.includes(t.block));
      if(s.d>0&&n>=6&&apps.length&&R.f()<.4){
        const app=R.pick(apps);order[areas.indexOf(app.block)]=app;
      }
    }else{
      const pool=types.filter(t=>t.block===s.choice&&(v1||t.kern));
      while(order.length<n/2)order.push(...R.shuffle(pool.slice()));
      order.length=n/2;
    }
    order.sort((x,y)=>x.block-y.block);
  }
  for(const type of order){
    const typ=type.id,items=[];
    // Im gemischten Blatt bereitet Teil a die einzige Anwendung in b vor.
    const intro=mixed&&(v1?{H03:'F05',H05:'A08',H08:'C06',H09:'E07'}:ANWENDUNG)[typ] || (mixed && typ.startsWith('H') ? ({1:'A10',2:'B05',3:'C06',4:'E04',5:'D03',6:'G09'})[type.block]:null);
    for(let i=0;i<2;i++){
      let t,key,fn;
      for(let j=0;j<120;j++){
        t=task(R,intro&&i===0?intro:typ,s.d,s.tr,i,!!s.previous);
        // Zufällige Grenzen, die gar nicht im Auftrag stehen, sind keine neue Aufgabe.
        key=JSON.stringify([t.q,t.extraTask?t.graph:t.graph&&[t.giv.a,t.giv.d,t.giv.e,t.graph],t.table]);
        // Beim Zeichnen möglichst jedes Mal eine andere Parabel, nicht nur andere x-Werte.
        if(t.graph?.mode==='draw')fn='f'+[Math.abs(t.giv.a),t.giv.d,t.giv.e];else fn=null;
        if(!seen.has(key)&&(!fn||j>60||!seen.has(fn)))break;
      }
      seen.add(key);if(fn)seen.add(fn);items.push(v1?t:heute(t));
    }
    groups.push({typ,items,title:intro?'Vom Term zur Anwendung':v1&&NAME1[typ]||type.name});
  }
  TT.wechsel(groups,(s.wahl?s.seed%WVAR:s.seed)%2,['E13']);
  const ids=R.shuffle(['T6','T3','T11']);
  const basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,ids[i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {previous,types,wahlFolge,byId,blocks,ANWENDUNG,REIHENFOLGE,UEBERSICHT,MAXWAHL,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,l,tr,seed)=>heute(task(TT.makeRng(seed),typ,l,tr,seed%2)),N,pqText};
})();
if(typeof module!=='undefined')module.exports=MT;
