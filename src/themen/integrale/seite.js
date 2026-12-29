/* Was die gemeinsame Themenseite von diesem Thema wissen muss. Beschreibung der Felder: kurven/seite.js */
const SEITE={
  uebersicht:['A01','A02','B01','C02','C05','D02','D03','E02','E03','F02','F03','G01','I02','I04','H02'],
  blatt:t=>t.blatt&&MTB.aufgabe(t).join(''),
  ende:t=>t.graph?MTH.figHTML(MTB.svg(t.graph))+'<p>'+KM(MTB.text(t.graph))+'</p>':'',
  skizze:(t,d)=>MTB.hat(t.typ)?MTH.figHTML(MTB.skizze(t.typ,d))+'<p>'+KM(MTB.skizzeText(t.typ,d))+'</p>':'',
  leiste:{wann:'<p>Fragt die Aufgabe nach einem Integral, zählen Flächen unter der x-Achse negativ. Fragt sie nach einem Flächeninhalt, teilst du an den Nullstellen und nimmst Beträge.</p><p>Ist eine Rate gegeben, also etwas „pro Stunde“ oder „pro Minute“, ergibt das Integral die Menge. Für den Bestand brauchst du noch den Anfangswert.</p>'}
};
