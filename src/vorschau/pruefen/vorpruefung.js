/* Vorprüfung durch Claude (25.12.2026): Hier soll Paul besonders genau hinsehen.
   HINSEHEN[Thema][Typ] = [Stufen (0 Basis, 1 Standard, 2 Experte), Satz für Paul]. Was hier nicht steht, ist durchgesehen und unauffällig.
   Ist ein Punkt geklärt, den Eintrag löschen. Kein Urteil, nur ein Hinweis. Pauls Notizen nicht hierher kopieren, das Repository ist öffentlich. */
const HINSEHEN={
  'quadratische-funktionen':{
    B08:[[1,2],'Neu: Der Kasten sagt jetzt in einem Schritt, wie weit es zur Seite und nach oben geht. Ist der Satz verständlich oder zu voll?'],
    B09:[[2],'Neu: Kasten und Tipp gehen jetzt von der allgemeinen Form aus. Reicht das ohne Hinweis auf die quadratische Ergänzung?'],
    B10:[[0,1,2],'Neu: Der Weg vom Scheitelpunkt zum Ursprung steht jetzt in einem Schritt. Hilft das Beispiel darin?'],
    C02:[[0,1,2],'Neu: Im Kasten steht die Formel, mit der auch die Lösung rechnet. Ist sie für Klasse 9 zu abstrakt?'],
    C09:[[1,2],'Neu: Der Kasten nennt jetzt auch das Auflösen der Klammer. Passt die Reihenfolge der Schritte?'],
    C10:[[2],'Neu: Die Lösung zeigt, wie der y-Wert des Scheitelpunkts entsteht. Ist das ausführlich genug?'],
    D03:[[1,2],'Neu formuliert ist der letzte Schritt: die Zahl aus der Klammer herausnehmen. Das ist die schwerste Stelle.'],
    E01:[[0,1],'Der Kasten ist viel kürzer. Ist „zur x-Achse hin geöffnet“ verständlich?'],
    E14:[[0,1,2],'Kasten neu: Zahlen quadrieren und vergleichen, so wie in der Lösung. In Experte gibt es dazu eine zweite, ganz andere Aufgabe.'],
    F09:[[1,2],'Drei Gleichungen mit drei Unbekannten. Gehört das in Klasse 9?'],
    G01:[[2],'Kasten gekürzt. Die Aufgabe verlangt Zeichnen auf Millimeter genau, das ist sehr anspruchsvoll.'],
    G04:[[1,2],'Neu: Der Kasten nennt Ausklammern, Wurzelziehen und pq-Formel. Die Lösung nimmt aber auch dann die pq-Formel, wenn Ausklammern reicht. Ist das in Ordnung?'],
    G09:[[2],'Vergleich von Parabel und Gerade mit „kleiner als“. Kommt das bei dir in Klasse 9 vor?']},
  exponential:{
    A05:[[2],'Kasten und Achtung sind neu formuliert. Der Unterschied „Prozent vom Anfang“ und „Prozent vom aktuellen Wert“ ist die Falle.'],
    B05:[[0,2],'Ohne Taschenrechner kommen nur 50 % und 100 % vor. Experte unterscheidet sich dann kaum von Standard.'],
    B08:[[1,2],'Ohne Taschenrechner sind Standard und Experte gleich schwer. Was soll Experte mehr verlangen?'],
    C08:[[0,1,2],'Neu: Die Aufgabe nennt die Wertetabelle, und die Lösung rechnet alle fünf Werte vor.'],
    C11:[[0,1,2],'Exponentiell oder antiproportional. Kennen deine Klassen „antiproportional“ noch?'],
    E01:[[0,1,2],'Neu: Der Kasten verlangt zwei Stellen, die 1 auseinanderliegen. Was bei Abstand 2 passiert, steht unter „Achtung“.'],
    F08:[[0,1,2],'Du hattest „Passt“ gewählt. Der erste Schritt im Kasten und die Achtung sind neu formuliert.'],
    F10:[[0,1,2],'Fast dieselbe Aufgabe wie F09 in Experte. Brauchst du beide?'],
    F12:[[0,1,2],'Kasten neu, mit einem Beispiel zum Ausklammern einer Potenz. Ist das für Klasse 10 zu schwer?'],
    G04:[[0,1],'Ohne Taschenrechner steht die Antwort in Basis schon da: 100 % Zunahme in 9 h heißt Verdopplungszeit 9 h. Ist das so gewollt?'],
    G05:[[0,1],'Ohne Taschenrechner steht die Antwort in Basis schon da: 50 % Abnahme in 9 h heißt Halbwertszeit 9 h. Ist das so gewollt?'],
    G06:[[0,1,2],'Neu: Ohne Taschenrechner ist nach dem Wachstumsfaktor als Wurzel gefragt, vorher war es ein Prozentwert mit Wurzel darin.'],
    H01:[[0,1,2],'Umkehrfunktionen (H01 bis H03): Unterrichtest du das in Klasse 10?']},
  lgs:{
    B3:[[0,1],'Neu: Die Achtung spricht nicht mehr von einem Bild, denn nur Experte hat eines.'],
    C1:[[2],'Beide Gleichungen beginnen mit 3y und werden sofort gleichgesetzt, ohne nach y aufzulösen. Machst du das auch so?'],
    C3:[[0,1,2],'Du hattest „Passt“ gewählt. Der Kasten ist jetzt kürzer.'],
    D3:[[2],'Die Zahl k bestimmen: Ist das in Klasse 8 zu schwer?'],
    E1:[[2],'Hühner haben 2 Beine mehr: Auf welche Seite die 2 gehört, ist hier die Hürde. Reicht der Kasten als Hilfe?'],
    E3:[[0],'Die Angaben können absichtlich nicht stimmen, es kommen halbe Tische heraus. Ist das schon in Basis richtig?'],
    C5a:[[0,1,2],'Drei Variablen in Klasse 8. Nur Zusatz, aber sehr lang. Brauchst du alle drei Typen C5a, C5b und C5c?']},
  ableitungen:{
    D03:[[2],'Ungenau abgelesener Punkt, gesucht sind zwei Grenzen für die Steigung. Ungewöhnliche Aufgabe: Willst du sie behalten?'],
    D16:[[2],'h-Methode bei 1/x mit Brüchen im Zähler. Die schwerste Rechnung in diesem Bereich.'],
    D24:[[0,1,2],'Neu: Der Tipp sagt, welchen Grad die Ableitung hat. Die Regel steht jetzt auch bei Extrempunkten und Wendepunkten (Klasse 11/12).'],
    D35:[[2],'Von „Leite ab“ zu „Bestimme n“ ist es ein großer Sprung.'],
    D56:[[2],'Sekantensteigungen nahe 0 als Begründung. Lange Aufgabe mit viel Text.'],
    D63:[[0,1,2],'Neu: Kasten und Lösung beginnen mit der Idee t(x) = mx + n.'],
    D65:[[0,1,2],'Neu: Auch hier steht zuerst die Idee, mit m = 0.']},
  'lineare-funktionen':{
    LF12:[[2],'Zwei Prüfungen in einer Aufgabe und gerundete Messwerte. Viel Text für Klasse 8.'],
    LF18:[[2],'Vier Aufträge hintereinander mit der Zahl a. Auch mit den vier Hilfen schwer.'],
    LF24:[[2],'Ungenaues Ablesen mit Begründung. Prüfe am Bild, ob die Antwort eindeutig ist.'],
    LF27:[[2],'Die Gleichung steht nicht nach y umgestellt da. Kommt das bei dir in Klasse 8 vor?'],
    LF37:[[2],'Falschen Wert finden, Achsen beschriften und zeichnen: drei Aufträge in einer Aufgabe.'],
    LF55:[[2],'Parallel in Abhängigkeit von a, dazu eine allgemeine Begründung. Eher Klasse 9 oder 10?'],
    LF57:[[2],'Die Einteilung der Achsen muss man selbst finden. Reicht der Platz im Koordinatensystem?'],
    LF63:[[2],'Neuer Startzeitpunkt für die Zeit. Der schwerste Gedanke im Bereich Sachaufgaben.'],
    LF74:[[0],'Das Ablesen am Bild ist die ganze Aufgabe. Ist das Bild gut lesbar?']},
  trigonometrie:{
    A03:[[2],'Offene Aufgabe: Gegenbeispiel selbst finden. In der Lösung steht nur eine von vielen Möglichkeiten.'],
    A06:[[0,1,2],'Fehler finden im Text. Klingen die Rechnungen der Schüler echt?'],
    B01:[[0,1,2],'Neu in allen Kästen: Der Satz zum Einstellen auf DEG fehlt dort, er steht oben auf dem Blatt. Reicht dir das?'],
    B06:[[2],'Die Höhe liegt außerhalb des Dreiecks. Sieh dir dazu die Skizze an.'],
    C03:[[2],'Der Taschenrechner zeigt den spitzen Winkel, gesucht ist der stumpfe. Ist das gut genug erklärt?'],
    C04:[[0,1,2],'Kein, ein oder zwei Dreiecke: der schwierigste Typ im Thema. Sieh dir alle drei Stufen an.'],
    D03:[[2],'Zwei Grenzen begründen, eine mit der Dreiecksungleichung. Kennen deine Klassen sie?'],
    D05:[[0,1,2],'Lange Lösung. Passt der Umfang für ein Arbeitsblatt?'],
    D07:[[0,1,2],'Aufgabe und Kasten dürfen nicht verraten, welcher Satz passt. Merkst du irgendwo etwas?']},
  kurven:{
    C01:[[2],'Die Nullstelle ohne Vorzeichenwechsel braucht kein neues Intervall. Ist das gut begründet?'],
    C02:[[1],'Neu: Der Tipp nennt den Grad der Ableitung. Hilft das beim Prüfen?'],
    C03:[[2],'Der größte Wert fehlt, weil der Rand nicht dazugehört. Ist die Begründung streng genug?'],
    C04:[[2],'Definitionsbereich aus zwei Teilen mit dem Zeichen ∪. Kennen deine Klassen das?'],
    D03:[[2],'Dritte Ableitung ist 0 und trotzdem Sattelpunkt. Hier zählt der Vorzeichenwechsel.'],
    D04:[[1,2],'Sachtexte zur stärksten Änderung. Klingen sie natürlich, und ist die Frage eindeutig?'],
    D05:[[2],'Zwei Wendetangenten und dazu ein Dreieck: mit Abstand die längste Lösung. Behalten oder kürzen?']}
};
const hinsehen=(t,y,d)=>{const h=HINSEHEN[t.slug]?.[y.id];return h&&h[0].includes(d)?h[1]:''};
if(typeof module!=='undefined')module.exports={HINSEHEN};
