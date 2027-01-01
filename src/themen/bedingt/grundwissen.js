/* Unterstrichene Grundfertigkeiten je Aufgabentyp, Aufbau wie in kurven/grundwissen.js. Nur Stoff aus früheren Klassen. */
const alle=(wort,name,nur)=>({wort,karte:d=>nur===undefined||[].concat(nur).includes(d)?name:null}),KUERZ=nur=>alle(/Kürze den Bruch/,'kuerzen',nur),PROZ=nur=>alle(/als Dezimalzahl/,'prozent',nur);
const GRUNDWISSEN={
  A02:[KUERZ([0,1])],A03:[KUERZ()],
  B02:[PROZ(0)],B04:[PROZ(1)],
  C01:[KUERZ([0,1])],
  D02:[KUERZ(0)],D03:[KUERZ(0)],D04:[alle(/Löse nach \$x\$ auf/,'linear',2)],
  E02:[alle(/Löse nach der gesuchten Wahrscheinlichkeit auf/,'umstellen',1),alle(/Löse nach \$x\$ auf/,'linear',2)],
  F01:[alle(/Löse die Klammer auf/,'klammer')],F02:[alle(/Löse nach \$x\$ auf/,'linear')]
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
