/* Was die gemeinsame Themenseite von diesem Thema wissen muss. Beschreibung der Felder: kurven/seite.js */
const SEITE={
  uebersicht:['A01','A03','A05','B01','B03','B04','C01','C02','C04','D01','D02','D03','E01','E02','E03','F01','F02','F04'],
  ende:t=>t.graph?MTH.figHTML(MTB.svg(t.graph))+'<p>'+KM(MTB.text(t.graph))+'</p>':'',
  zeichnung:t=>t.typ==='D07'?'<div style="margin-top:2mm">'+MTB.aufgabe(t)[0]+'</div>':'',
  skizze:t=>MTB.hat(t.typ)?MTH.figHTML(MTB.skizze(t.typ))+'<p>'+KM(MTB.skizzeText(t.typ))+'</p>':'',
  hilfsmittel:()=>[1,2,3].includes(block())?'ohne Taschenrechner':'Taschenrechner für gerundete Werte',
  leiste:{wann:{
    1:'In einem Term stehen $e$ und $\\ln$ zusammen. Beide heben sich gegenseitig auf. Das brauchst du für jede Gleichung mit $e^x$.',
    2:'Die gesuchte Zahl $x$ steht im Exponenten von $e$. Zuerst entscheidest du, welches Verfahren passt.',
    3:'Du suchst die Ableitung einer Funktion mit $e^x$. Steht im Exponenten mehr als $x$, brauchst du die Kettenregel. Steht $x$ auch vor $e$, brauchst du die Produktregel.',
    4:'Du sollst einen Graphen untersuchen. Weil $e^x$ nie null wird, entscheidet bei jeder Gleichung nur der Faktor davor.',
    5:'Ein Bestand wächst oder nimmt ab, und seine Änderungsrate ist immer proportional zum Bestand. Die Ableitung ist die Änderungsrate.',
    6:'Ein Wert nähert sich einer festen Grenze, zum Beispiel eine Temperatur der Raumtemperatur. Rechne dann mit dem Abstand zur Grenze.'
  }}
};
