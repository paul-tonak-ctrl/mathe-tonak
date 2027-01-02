/* Unterstrichene Grundfertigkeiten je Aufgabentyp, Aufbau wie in kurven/grundwissen.js. Nur Stoff aus früheren Klassen. */
const alle=(wort,name,nur)=>({wort,karte:d=>nur===undefined||[].concat(nur).includes(d)?name:null});
const GRUNDWISSEN={
  C01:[alle(/Rechne die Prozentzahlen in Anzahlen um/,'prozent',2)],
  B04:[alle(/Rechne zuerst die Potenzen aus/,'potenzzuerst',0)],
  D03:[alle(/ziehe die Wurzel/,'wurzelziehen',[1,2])],
  E03:[alle(/Löse die Klammer auf/,'klammer',2)],
  F01:[alle(/teile durch den Faktor/,'umstellen',[0,1])],
  F03:[alle(/Ziehe die Wurzel/,'wurzelziehen',[0,1]),alle(/pq-Formel/,'pq',2)],
  G01:[alle(/Logarithmiere/,'logarithmus',1)],G03:[alle(/Logarithmiere/,'logarithmus',1)]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
