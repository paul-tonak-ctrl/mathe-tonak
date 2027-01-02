/* Unterstrichene Grundfertigkeiten je Aufgabentyp, Aufbau wie in kurven/grundwissen.js. Nur Stoff aus früheren Klassen. */
const alle=(wort,name,nur)=>({wort,karte:d=>nur===undefined||[].concat(nur).includes(d)?name:null});
const GRUNDWISSEN={
  A06:[alle(/Löse die Gleichungen/,'umstellen',2)],
  C04:[alle(/beim Quadrieren in Klammern/,'einsetzen',1)],
  C07:[alle(/Teile alle Einträge durch diese Zahl/,'kuerzen',0)],
  D01:[alle(/löse nach \$t\$ auf/,'umstellen',2)],
  D03:[alle(/Löse die beiden Gleichungen/,'umstellen',0)],
  E01:[alle(/Setze negative Zahlen in Klammern/,'einsetzen',1)],
  E06:[alle(/löse nach \$t\$ auf/,'umstellen',0),alle(/Löse nach \$z\$ auf/,'umstellen',1)],
  F01:[alle(/löse nach \$t\$ auf/,'binom',2)],
  F02:[alle(/Nebenwinkel/,'nebenwinkel')],
  F05:[alle(/gleich und löse nach \$t\$ auf/,'quadrat',2)],
  G02:[alle(/Löse nach \$t\$ auf/,'quadrat',2)],
  G03:[alle(/löse nach \$t\$ auf/,'umstellen',2)]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
