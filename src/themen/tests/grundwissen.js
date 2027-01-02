/* Unterstrichene Grundfertigkeiten je Aufgabentyp, Aufbau wie in kurven/grundwissen.js. Nur Stoff aus früheren Klassen. */
const alle=(wort,name,nur)=>({wort,karte:d=>nur===undefined||[].concat(nur).includes(d)?name:null});
const GRUNDWISSEN={
  B01:[alle(/löse nach \$p\$ auf/,'umstellen',1)],
  C01:[alle(/Multipliziere den Anteil/,'prozent',1)],
  C05:[alle(/Rechne die Prozentangabe in eine Anzahl um/,'prozent',1)],
  E01:[alle(/schreibe ihn in Prozent/,'prozent',0)]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
