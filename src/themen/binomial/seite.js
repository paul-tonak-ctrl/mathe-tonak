/* Was die gemeinsame Themenseite von diesem Thema wissen muss. Beschreibung der Felder: kurven/seite.js */
const SEITE={
  uebersicht:['A02','A03','A04','B02','B03','B04','C01','C02','C03','D01','D03','D04','E01','E02','E04','F01','F02','F03','G01','G02','G03'],
  /* Taschenrechner nur, wenn eine Aufgabe auf dem Blatt ihn braucht. Für summierte Wahrscheinlichkeiten muss er die Binomialverteilung können */
  hilfsmittel:s=>sheet.groups.some(g=>MT.mitTr(g.typ,s.d))?'Taschenrechner'+(sheet.groups.some(g=>/^(B04|C0[234]|E01|E05|F05|G02)$/.test(g.typ)&&MT.mitTr(g.typ,s.d))?' mit Binomialverteilung':''):'ohne Taschenrechner',
  blatt:t=>t.blatt&&MTB.svg(t.blatt),
  ende:t=>t.graph?MTH.figHTML(MTB.svg(t.graph))+'<p>'+KM(MTB.text(t.graph))+'</p>':'',
  zeichnung:t=>t.typ==='D02'?'<div style="margin-top:2mm">'+MTB.svg(t.graph)+'</div>':'',
  skizze:(t,d)=>MTB.hat(t.typ,d)?MTH.figHTML(MTB.skizze(t.typ))+'<p>'+KM(MTB.skizzeText(t.typ))+'</p>':'',
  leiste:{wann:{
    1:'Etwas wird mehrmals versucht, und jedes Mal gibt es nur Treffer oder Niete. Bevor du rechnest, prüfst du, ob es wirklich eine Bernoulli-Kette ist, und bestimmst $n$ und $p$. $n$ ist die Anzahl der Versuche, $p$ die Wahrscheinlichkeit für einen Treffer.',
    2:'Du willst wissen, wie wahrscheinlich genau $k$ Treffer sind, zum Beispiel genau $3$ Gewinne bei $10$ Drehungen. Dafür gibt es die Bernoulli-Formel.',
    3:'Gefragt ist nicht nach einer einzelnen Trefferzahl, sondern nach mehreren zusammen: höchstens, weniger als, mindestens, mehr als oder zwischen zwei Zahlen.',
    4:'Ein Histogramm zeigt alle Trefferzahlen auf einmal. Jede Säule steht für eine Trefferzahl, ihre Höhe ist die Wahrscheinlichkeit.',
    5:'Der Erwartungswert $\\mu$ sagt, wie viele Treffer es im Durchschnitt sind. Die Standardabweichung $\\sigma$ sagt, wie stark die Anzahl um diesen Wert schwankt.',
    6:'Du kennst das Ergebnis, zum Beispiel den Erwartungswert oder eine Wahrscheinlichkeit, und suchst $n$, $p$ oder die passende Trefferzahl.',
    7:'Du willst fast sicher sein, dass es mindestens einmal klappt, und fragst: Wie oft muss ich es dafür versuchen?'
  }}
};
