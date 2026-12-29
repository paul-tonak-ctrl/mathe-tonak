/* Was die gemeinsame Themenseite (shared/thema.html) von diesem Thema wissen muss. Nur uebersicht ist Pflicht:
     uebersicht: ['C02', …]     Aufgaben zum Einschätzen in „Meine Übersicht“, je Bereich die wichtigsten
     blatt(t, alle)             Bild, das schon zur Aufgabe gehört, für Blatt, Hilfe und Test (HTML oder nichts)
     ende(t)                    Bild mit Satz am Ende der Lösung in der Hilfe (HTML)
     zeichnung(t)               Bild unter dem Rechenweg auf dem Lösungsblatt, wenn das Zeichnen selbst die Aufgabe ist (HTML oder '')
     skizze(t, d)               Skizze für den Stift am Blatt (HTML oder nichts), sie verrät nichts von der Lösung
     hilfsmittel(st)            Text hinter „Hilfsmittel:“, sonst „ohne Taschenrechner“
     leiste                     weitere Angaben für shared/leiste.js, zum Beispiel wann
   Zur Verfügung stehen MT, MTB, MTH.figHTML, KM, K, text und st. */
const SEITE={
  uebersicht:['C02','C01','C03','D02','D01','D05'],
  blatt:t=>t.graph.blatt&&MTB.aufgabe(t.graph),
  ende:t=>MTH.figHTML(MTB.svg(t.graph))+'<p>'+KM(MTB.text(t.graph))+'</p>',
  skizze:(t,d)=>MTH.figHTML(MTB.skizze(t.typ,d))+'<p>'+KM(MTB.skizzeText(t.typ,d))+'</p>'
};
