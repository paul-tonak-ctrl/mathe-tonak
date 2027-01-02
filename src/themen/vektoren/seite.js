/* Was die gemeinsame Themenseite von diesem Thema wissen muss. Beschreibung der Felder: kurven/seite.js */
const SEITE={
  uebersicht:['A02','A05','A06','B01','B03','B04','C01','C04','C05','D01','D03','D04','E01','E04','E05','F01','F02','F04','G01','G02'],
  hilfsmittel:s=>sheet.groups.some(g=>MT.mitTr(g.typ,s.d))?'Taschenrechner':'ohne Taschenrechner',
  blatt:t=>t.blatt&&MTB.svg(t.blatt),
  ende:t=>t.graph?MTH.figHTML(MTB.svg(t.graph))+'<p>'+KM(MTB.text(t.graph))+'</p>':'',
  geloest:t=>t.graph&&t.graph.art==='raum'?MTB.svg(t.graph):'',
  breit:t=>t.breit||0,
  skizze:(t,d)=>MTB.hat(t.typ,d)?MTH.figHTML(MTB.skizze(t.typ,d))+'<p>'+KM(MTB.skizzeText(t.typ,d))+'</p>':'',
  leiste:{wann:{
    1:'Ein Punkt sagt, wo etwas im Raum liegt. Ein Vektor sagt, wie du von einem Punkt zum anderen kommst. Diese Grundlage brauchst du in allen anderen Bereichen.',
    2:'Mehrere Verschiebungen hintereinander werden zu einer einzigen. Oder du willst einen Pfeil verlängern, verkürzen oder umdrehen.',
    3:'Gesucht ist die Mitte zwischen zwei Punkten, eine Entfernung oder ein Pfeil mit einer bestimmten Länge.',
    4:'Du willst wissen, ob Pfeile parallel sind, ob Punkte auf einer Geraden liegen oder ob sich ein Vektor aus anderen zusammensetzen lässt.',
    5:'Gesucht ist ein Winkel, oder du sollst prüfen, ob zwei Richtungen senkrecht aufeinander stehen.',
    6:'Gegeben sind die Ecken einer Figur. Gesucht sind ihre Seiten, Winkel, ihre Fläche oder eine fehlende Ecke.',
    7:'Du brauchst einen Vektor, der zu zwei anderen senkrecht steht, oder die Fläche, die zwei Vektoren aufspannen.'
  }}
};
