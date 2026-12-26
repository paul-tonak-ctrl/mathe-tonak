/* Unterstrichene Grundfertigkeiten je Aufgabentyp (Paul, 23.12.2026): wort = was in Aufgabe, Kasten und Hilfe anklickbar ist,
   karte = Fenster je Stufe (shared/grundwissen.js), null = in dieser Stufe kein Verweis. Nur Stoff aus früheren Klassen. */
const NEGATIV={wort:/negative Zahlen in Klammern/,karte:()=>'einsetzen'};
const GRUNDWISSEN={
  D03:[{wort:/Steigung der Sekante|Unterschied der y-Werte/,karte:()=>'steigung'}],
  D04:[{wort:/dritten binomischen Formel/,karte:d=>d===2?'binom3':null},NEGATIV],
  D16:[{wort:/Löse die Klammer auf/,karte:d=>d?null:'binom'},{wort:/Klammere/,karte:d=>d===2?null:'ausklammern'},{wort:/gemeinsamen Nenner/,karte:()=>'nennerx'}],
  D26:[{wort:/Satz vom Nullprodukt/,karte:()=>'nullprodukt'}],
  D35:[{wort:/Potenzgesetzen?/,karte:d=>d===2?'potenzpotenz':null}],
  D37:[{wort:/Kürze die Brüche/,karte:()=>'kuerzen'}],
  D38:[{wort:/Löse zuerst die Klammern? auf|Multipliziere zuerst aus|ausmultiplizierst/,karte:d=>['klammer','klammern','klammern2'][d]}],
  D39:[{wort:/Potenzgesetzen?|Potenz mit negativem Exponenten/,karte:d=>d===2?'teilen':'bruch'}],
  D41:[{wort:/gemeinsamen Nenner/,karte:()=>'nenner'},NEGATIV],
  D49:[{wort:/Löse die Klammern auf|Klammere/,karte:d=>['klammer',null,'ausklammern'][d]}],
  D56:[{wort:/Potenzgesetzen?/,karte:()=>'wurzel'}],
  D95:[{wort:/Potenzgesetzen?/,karte:()=>'wurzel'}],
  D63:[{wort:/Setze Punkt und Steigung/,karte:()=>'nberechnen'}],
  D65:[{wort:/[Kk]lammere/,karte:()=>'ausklammern'},{wort:/zwei Lösungen/,karte:d=>d===1?'quadrat':null}],
  D66:[{wort:/Löse die Gleichung/,karte:()=>'linear'},{wort:/zwei Lösungen/,karte:d=>d?'quadrat':null}]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
