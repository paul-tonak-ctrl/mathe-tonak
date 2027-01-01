/* Unterstrichene Grundfertigkeiten je Aufgabentyp, Aufbau wie in kurven/grundwissen.js. Nur Stoff aus früheren Klassen. */
const alle=(wort,name,nur)=>({wort,karte:d=>nur===undefined||[].concat(nur).includes(d)?name:null}),KUERZ=alle(/Kürze den Bruch/,'kuerzen');
const GRUNDWISSEN={
  B01:[KUERZ],B07:[KUERZ],C03:[KUERZ],
  C04:[alle(/Addiere die Wahrscheinlichkeiten dieser Pfade/,'nenner')],
  D01:[alle(/aus den Prozenten/,'prozent',2)],
  D05:[alle(/Löse nach \$x\$ auf/,'linear',2)]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
