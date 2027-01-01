/* Was die gemeinsame Themenseite von diesem Thema wissen muss. Beschreibung der Felder: kurven/seite.js */
const SEITE={
  uebersicht:['A01','A03','A06','B01','B07','B08','C01','C04','C05','D01','D03','D05','E02','E03','E04','F01','F03','F04'],
  blatt:t=>t.blatt&&MTB.svg(t.blatt),
  ende:t=>t.graph?MTH.figHTML(MTB.svg(t.graph))+'<p>'+KM(MTB.text(t.graph))+'</p>':'',
  zeichnung:t=>['C01','D01','E02','E04'].includes(t.typ)?'<div style="margin-top:2mm">'+MTB.svg(t.graph)+'</div>':'',
  skizze:t=>MTB.hat(t.typ)?MTH.figHTML(MTB.skizze(t.typ))+'<p>'+KM(MTB.skizzeText(t.typ))+'</p>':'',
  leiste:{wann:{
    1:'Du willst genau aufschreiben, was bei einem Zufallsversuch passieren kann. Ein Ereignis fasst alle Ergebnisse zusammen, die zu einer Beschreibung passen.',
    2:'Du suchst eine einzelne Wahrscheinlichkeit. Sind alle Ergebnisse gleich wahrscheinlich, reicht Zählen. Sonst brauchst du Daten oder weitere Angaben.',
    3:'Ein Versuch läuft in mehreren Schritten ab, zum Beispiel zweimal ziehen. Der Baum zeigt alle Möglichkeiten nacheinander.',
    4:'Es geht um zwei Merkmale zugleich, zum Beispiel „hat einen Garten“ und „hat einen Hund“. Die Tafel zeigt, wie oft beide, eines oder keines vorkommt.',
    5:'Zu jedem Ergebnis gehört eine Zahl, zum Beispiel eine Punktzahl. Die Verteilung sagt, wie wahrscheinlich jede dieser Zahlen ist.',
    6:'Du willst wissen, was im Durchschnitt herauskommt, wenn man sehr oft spielt. So findest du heraus, ob sich ein Spiel lohnt.'
  }}
};
