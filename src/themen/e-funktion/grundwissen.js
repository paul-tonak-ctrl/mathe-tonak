/* Unterstrichene Grundfertigkeiten je Aufgabentyp, Aufbau wie in kurven/grundwissen.js. Nur Stoff aus früheren Klassen. */
const alle=(wort,name,nur)=>({wort,karte:d=>nur===undefined||[].concat(nur).includes(d)?name:null});
const GRUNDWISSEN={
  A03:[alle(/Schreibe Brüche und Wurzeln als Potenz/,'wurzel',[1,2])],
  A04:[alle(/Berechne die Nullstellen/,'pq',2)],
  B01:[alle(/Löse nach \$x\$ auf/,'linear',[0,1])],
  B02:[alle(/Löse die Gleichung/,'linear',0),alle(/pq-Formel/,'pq',[1,2])],
  B03:[alle(/Satz vom Nullprodukt/,'nullprodukt')],
  B04:[alle(/pq-Formel/,'pq')],
  C04:[alle(/fasse in der Klammer zusammen/,'ausklammern')],
  D01:[alle(/setze jeden Faktor ohne \$e\$ gleich \$0\$/,'nullprodukt',[1,2])],
  D03:[alle(/Löse die Gleichung/,'linear',0)],
  D05:[alle(/Löse die Gleichung/,'linear',0)],
  E05:[alle(/Setze den Zeitpunkt/,'einsetzen',[1,2])]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
