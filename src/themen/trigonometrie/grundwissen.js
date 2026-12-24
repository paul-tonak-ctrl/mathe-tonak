/* Unterstrichene Grundfertigkeiten je Aufgabentyp, Aufbau wie in ableitungen/grundwissen.js. Nur Stoff aus früheren Klassen. */
const NENNER=/Multipliziere (?:zuerst )?mit der gesuchten Seite|multipliziere zuerst mit ihr|steht im Nenner/;
const GRUNDWISSEN={
  A03:[{wort:/durch Kürzen|kürze/,karte:d=>d?null:'kuerzen'}],
  A06:[{wort:/richtig umgeformt/,karte:d=>d===1?'xnenner':null}],
  B02:[{wort:NENNER,karte:()=>'xnenner'}],
  B03:[{wort:NENNER,karte:d=>d?'xnenner':null},{wort:/Außenwinkel/,karte:d=>d===2?'nebenwinkel':null}],
  B04:[{wort:/in dieselbe Einheit/,karte:d=>d===2?'einheiten':null}],
  B06:[{wort:/Nebenwinkel/,karte:d=>d===2?'nebenwinkel':null}],
  C01:[{wort:/Winkelsumme/,karte:d=>d===1?'winkelsumme':null},{wort:/durch seinen (?:Nebenwinkel)/,karte:d=>d===2?'nebenwinkel':null}],
  C02:[{wort:/Winkelsumme/,karte:d=>d===1?'winkelsumme':null},{wort:/minus Nebenwinkel/,karte:d=>d===2?'nebenwinkel':null}],
  D01:[{wort:/minus Nebenwinkel/,karte:d=>d===2?'nebenwinkel':null}],
  D02:[{wort:/in dieselbe Einheit/,karte:d=>d===2?'einheiten':null}],
  D05:[{wort:/Winkelsumme/,karte:()=>'winkelsumme'}],
  D07:[{wort:/Winkelsumme/,karte:d=>d===1?'winkelsumme':null}]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
