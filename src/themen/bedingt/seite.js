/* Was die gemeinsame Themenseite von diesem Thema wissen muss. Beschreibung der Felder: kurven/seite.js */
const SEITE={
  uebersicht:['A01','A02','A03','B01','B03','B04','C01','C02','C04','D01','D02','D03','E01','E02','E05','F01','F02','F04'],
  blatt:t=>t.blatt&&MTB.svg(t.blatt),
  ende:t=>t.graph?MTH.figHTML(MTB.svg(t.graph))+'<p>'+KM(MTB.text(t.graph))+'</p>':'',
  zeichnung:t=>['B02','C02'].includes(t.typ)?'<div style="margin-top:2mm">'+MTB.svg(t.graph)+'</div>':'',
  skizze:(t,d)=>MTB.hat(t.typ,d)?MTH.figHTML(MTB.skizze(t.typ))+'<p>'+KM(MTB.skizzeText(t.typ))+'</p>':'',
  /* nur, wenn P(A | B) in einer Aufgabe, einer Lösung oder im Kasten des Blatts vorkommt */
  notiz:s=>s.groups.some(g=>g.items.some(t=>(t.q+t.sol.join()).includes('\\mid')))||kastenHTML().includes('\\mid')?'$P(A\\mid B)=P_B(A)$ ist die\nWahrscheinlichkeit für $A$, wenn $B$ schon\nbekannt ist: „$P$ von $A$ gegeben $B$“.':'',
  leiste:{wann:{
    1:'Du weißt schon etwas und schaust deshalb nur noch auf einen Teil, zum Beispiel nur auf alle mit Hund. $P(A\\mid B)$ liest man „$P$ von $A$ gegeben $B$“. Das ist die Wahrscheinlichkeit für $A$, wenn $B$ schon bekannt ist. Manchmal steht dafür auch $P_B(A)$, das bedeutet dasselbe.',
    2:'Zwei Merkmale kommen nacheinander, und das zweite hängt vom ersten ab. An den hinteren Ästen stehen bedingte Wahrscheinlichkeiten.',
    3:'Du kennst das Ergebnis und fragst nach der Gruppe davor, zum Beispiel: Die Tasche ist fehlerhaft, aus welcher Werkstatt kommt sie wohl?',
    4:'Ein Test kann sich irren. Du willst wissen, wie sicher ein positives oder negatives Ergebnis wirklich ist.',
    5:'Du fragst, ob ein Merkmal etwas über das andere verrät. Wenn nicht, sind die beiden unabhängig.',
    6:'Ein Anteil ist nicht angegeben. Mit einer Gleichung findest du ihn, oder du merkst, dass die Angaben nicht reichen.'
  }}
};
