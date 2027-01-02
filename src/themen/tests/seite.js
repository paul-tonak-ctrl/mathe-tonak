/* Was die gemeinsame Themenseite von diesem Thema wissen muss. Beschreibung der Felder: kurven/seite.js */
const SEITE={
  uebersicht:['A01','A02','A03','B01','B02','B03','C02','C03','C04','D01','D02','D03','E01','E03','E04','F01','F02','F03'],
  /* Taschenrechner nur, wenn eine Aufgabe auf dem Blatt ihn braucht */
  hilfsmittel:s=>sheet.groups.some(g=>g.items.some(t=>MT.mitTr(t.typ,s.d)))?'Taschenrechner mit '+(sheet.groups.some(g=>g.items.some(t=>t.typ[0]==='F'))?'Normalverteilung':'Binomialverteilung'):'ohne Taschenrechner',
  blatt:t=>t.blatt&&MTB.svg(t.blatt),
  ende:t=>t.graph?MTH.figHTML(MTB.svg(t.graph))+'<p>'+KM(MTB.text(t.graph))+'</p>':'',
  skizze:(t,d)=>MTB.hat(t.typ,d)?MTH.figHTML(MTB.skizze(t.typ))+'<p>'+KM(MTB.skizzeText(t.typ))+'</p>':'',
  /* nur, wenn das Wort auf dem Blatt vorkommt */
  notiz:s=>s.groups.some(g=>g.items.some(t=>t.q.includes('Signifikanzniveau')))||kastenHTML().includes('Signifikanzniveau')?'Signifikanzniveau: So groß darf die\nWahrscheinlichkeit höchstens sein, dass\n$H_0$ stimmt und trotzdem abgelehnt wird.':'',
  leiste:{wann:{
    1:'Du kennst nur einen Teil und willst etwas über alle sagen. Dafür muss die Stichprobe zufällig sein, und du musst wissen, welche Ergebnisse noch normal sind. Dieser Teil kommt oft auch im Grundkurs dran.',
    2:'Vor jedem Test steht die Frage: Was soll gezeigt werden? Daraus entstehen die Nullhypothese $H_0$ und die Gegenhypothese $H_1$.',
    3:'Du legst vorher fest, bei welchen Trefferzahlen $H_0$ abgelehnt wird. Im Unterricht heißt es manchmal auch „verworfen“, das bedeutet dasselbe. Danach entscheidest du mit dem Ergebnis der Stichprobe.',
    4:'Ein Test kann sich irren. Der Fehler 1. Art lehnt $H_0$ ab, obwohl sie stimmt. Der Fehler 2. Art lehnt sie nicht ab, obwohl sie falsch ist. Seine Wahrscheinlichkeit heißt oft auch $\\beta$.',
    5:'Der Test ist fertig, und du willst das Ergebnis richtig deuten: Was ist gezeigt, was bleibt offen, und was hätte eine größere Stichprobe gebracht?',
    6:'Hier wird gemessen und nicht gezählt, zum Beispiel Gramm oder Millimeter. Die Messwerte sind normalverteilt, und $\\sigma$ ist bekannt. Das brauchst du vor allem im Leistungskurs in Brandenburg.'
  }}
};
