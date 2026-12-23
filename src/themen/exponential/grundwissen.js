/* Unterstrichene Grundfertigkeiten je Aufgabentyp (Paul, 23.12.2026), Aufbau wie in themen/ableitungen/grundwissen.js.
   karte(d, tr): Stufe und Taschenrechner. Der Logarithmus ist nur dort verlinkt, wo er Werkzeug ist, nie bei F03 bis F05: Dort wird er gerade geübt. */
const DEZIMAL={wort:/als Dezimalzahl/,karte:()=>'prozent'},WURZEL={wort:/Ziehe (dann )?die (passende )?Wurzel|Ziehe diese Wurzel/,karte:()=>'wurzelziehen'};
const LOG={wort:/Logarithmus/,karte:()=>'logarithmus'},UMSTELLEN={wort:/stelle um|stelle nach|Isoliere die Potenz/,karte:()=>'umstellen'};
const GRUNDWISSEN={
  A02:[DEZIMAL],B02:[DEZIMAL],B03:[DEZIMAL],B05:[DEZIMAL],
  B01:[WURZEL],B09:[WURZEL],B10:[WURZEL],E02:[WURZEL],E04:[WURZEL],
  B08:[{wort:/teile den späteren Wert/,karte:(d,tr)=>tr?null:'dezimalteilen'}],
  E01:[{wort:/Teile ihn durch/,karte:(d,tr)=>tr||d<2?null:'dezimalteilen'}],
  C06:[{wort:/Rechne zuerst die Potenz/,karte:()=>'potenzzuerst'},{wort:/als Bruch und dann als Wurzel/,karte:d=>d===2?'dezimalexponent':null},{wort:/Minus im Exponenten/,karte:()=>'minuspotenz'}],
  C08:[{wort:/Minus im Exponenten/,karte:()=>'minuspotenz'}],
  F04:[{wort:/negativen Exponenten/,karte:()=>'minuspotenz'}],
  G02:[{wort:/Minuten in Stunden|Minuten/,karte:d=>d===2?'stunden':null}],
  D05:[UMSTELLEN],F09:[UMSTELLEN],G07:[UMSTELLEN],
  F07:[{wort:/Potenzen derselben Zahl/,karte:()=>'potenzpotenz'},{wort:/lineare Gleichung/,karte:()=>'linear'}],
  F08:[LOG,UMSTELLEN],G04:[LOG],G05:[LOG]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
