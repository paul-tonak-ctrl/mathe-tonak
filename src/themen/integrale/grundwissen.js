/* Unterstrichene Grundfertigkeiten je Aufgabentyp, Aufbau wie in kurven/grundwissen.js. Nur Stoff aus früheren Klassen. */
const alle=(wort,name,nur)=>({wort,karte:d=>nur===undefined||[].concat(nur).includes(d)?name:null});
const GRUNDWISSEN={
  C02:[alle(/Teile jeden Summanden/,'teilen',2)],
  C04:[alle(/löse nach \$C\$ auf/,'umstellen')],
  C06:[alle(/als Potenz/,'wurzel',[0,1])],
  D02:[alle(/negativ. Setze sie in Klammern/,'einsetzen',1)],
  E02:[alle(/berechne die Nullstellen/,'quadrat',1),alle(/berechne die Nullstellen/,'pq',2)],
  E03:[alle(/berechne alle Nullstellen/,'pq',1)],
  F01:[alle(/Setze \$g\(x\)\$ in Klammern/,'klammer')],
  F02:[alle(/berechne die Schnittstellen/,'pq',[1,2])],
  F03:[alle(/berechne die Schnittstellen/,'pq',[1,2])],
  F05:[alle(/Setze Punkt und Steigung/,'nberechnen',[1,2])],
  G03:[alle(/Addiere die beiden Randwerte/,'nenner',1)],
  H02:[alle(/binomische Formel/,'binom',1)],
  I03:[alle(/Löse die Gleichung/,'linear',0),alle(/pq-Formel/,'pq',[1,2])],
  I04:[alle(/Berechne die Zeitpunkte/,'linear',1),alle(/Berechne die Zeitpunkte/,'pq',2)]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
