/* Bedingte Wahrscheinlichkeit · Bilder: Vierfeldertafel und Baumdiagramm wie bei den Wahrscheinlichkeiten, dazu eigene Skizzen ohne Zahlen der Aufgabe. */
/*@include themen/wahrscheinlichkeit/bilder.js*/
var MTB=(B=>{
const baum=(a,b)=>()=>B.svg({art:'baum',k:[{t:a,w:'?',k:[{t:b,w:'?'},{t:'!'+b,w:'?'}]},{t:'!'+a,w:'?',k:[{t:b,w:'?'},{t:'!'+b,w:'?'}]}]});
const kreise=()=>B.skizze('A03'), PFAD='Trage die Zahlen aus dem Text an die passenden Äste ein. In der zweiten Stufe steht immer der Anteil in der Gruppe davor. Überlege dann, welche Pfade du brauchst.';
const ALLG={A02:[kreise,'Ist $B$ die Bedingung, zählt nur der ganze Kreis $B$. Überlege, welcher Teil davon auch in $A$ liegt.'],E03:[kreise,'So sieht es aus, wenn beide Ereignisse gemeinsame Ergebnisse haben. Überlege, ob das hier auch so ist.'],F04:[kreise,'Stell dir vor, du schiebst die Kreise zusammen oder auseinander. Der gemeinsame Teil wird dabei größer oder kleiner.'],
  B03:[baum('A','B'),PFAD],B04:[baum('A','B'),PFAD],C01:[baum('A','B'),PFAD],F01:[baum('A','B'),PFAD],F02:[baum('A','B'),PFAD],D02:[baum('K','T'),PFAD],D03:[baum('K','T'),PFAD],D04:[baum('K','T'),PFAD]};
/* B03, B04, C01 nur in Standard: sonst stehen schon Bäume, vertauschte Buchstaben oder drei Gruppen in der Aufgabe */
return {...B,hat:(typ,d)=>!!ALLG[typ]&&(!['B03','B04','C01'].includes(typ)||d===1),skizze:typ=>ALLG[typ][0](),skizzeText:typ=>'Diese Skizze gehört nicht zu den Zahlen der Aufgabe. '+ALLG[typ][1]};
})(typeof MTB!=='undefined'?MTB:require('../wahrscheinlichkeit/bilder.js'));
if(typeof module!=='undefined')module.exports=MTB;
