/* Unterstrichene Grundfertigkeiten je Aufgabentyp: wort = was in Aufgabe, Kasten und Hilfe anklickbar ist,
   karte = Fenster je Stufe (shared/grundwissen.js), null = in dieser Stufe kein Verweis. Nur Stoff aus früheren Klassen. */
const NEGATIV={wort:/negative Zahlen in Klammern/,karte:()=>'einsetzen'};
const GRUNDWISSEN={
  C02:[{wort:/löse die Gleichung/,karte:d=>d?null:'linear'},{wort:/pq-Formel/,karte:d=>d===1?'pq':null},{wort:/Satz vom Nullprodukt/,karte:d=>d===2?'nullprodukt':null}],
  C01:[{wort:/löse die Gleichung/,karte:d=>d?null:'linear'},{wort:/ausklammern/,karte:d=>d===1?'ausklammern':null},{wort:/Satz vom Nullprodukt/,karte:d=>d===2?'nullprodukt':null}],
  C03:[NEGATIV],
  C04:[NEGATIV],
  D02:[{wort:/löse die Gleichung/,karte:d=>d?null:'linear'},{wort:/pq-Formel/,karte:d=>d===1?'pq':null},{wort:/Satz vom Nullprodukt/,karte:d=>d===2?'nullprodukt':null}],
  D03:[{wort:/löse die Gleichung/,karte:d=>d===1?'linear':null}],
  D01:[{wort:/löse die Gleichung/,karte:d=>d?null:'linear'},{wort:/Wurzel ziehen/,karte:d=>d===1?'quadrat':null}],
  D05:[{wort:/Setze Punkt und Steigung/,karte:()=>'nberechnen'}]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
