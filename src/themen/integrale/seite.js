/* Was die gemeinsame Themenseite von diesem Thema wissen muss. Beschreibung der Felder: kurven/seite.js */
const SEITE={
  uebersicht:['A01','A02','I02','I04','C02','C04','C05','B04','D02','D03','E02','E03','F02','F03','G01','G02','H02','H03'],
  blatt:(t,alle)=>t.blatt&&MTB.aufgabe(t,alle).join(''),
  ende:t=>t.graph?MTH.figHTML(MTB.svg(t.graph))+'<p>'+KM(MTB.text(t.graph))+'</p>':'',
  skizze:(t,d)=>MTB.hat(t.typ)?MTH.figHTML(MTB.skizze(t.typ,d))+'<p>'+KM(MTB.skizzeText(t.typ,d))+'</p>':'',
  leiste:{bild:(typ,d)=>typ==='F05'&&MTH.figHTML(MTB.skizze(typ,d))+'<p>'+KM(MTB.skizzeText(typ,d,1))+'</p>',wann:{
    1:'Du kennst eine Rate, also etwas „pro Stunde“ oder „pro Minute“, und suchst eine Menge. Das Integral der Rate ist die Änderung. Für den Bestand brauchst du noch den Anfangswert.',
    2:'Du kennst $f$ und suchst eine Funktion $F$, deren Ableitung $f$ ist. Das ist Ableiten rückwärts. Du brauchst es für jedes Integral.',
    3:'Du sollst ein Integral berechnen. Flächen unter der x-Achse zählen dabei negativ.',
    4:'Du suchst einen Flächeninhalt. Er ist nie negativ. Deshalb teilst du dort, wo ein Graph die x-Achse oder den anderen Graphen schneidet, und nimmst Beträge.',
    5:'Du suchst einen Durchschnitt für etwas, das sich ständig ändert, zum Beispiel die mittlere Geschwindigkeit.',
    6:'Ein Graph dreht sich um die x-Achse. Dabei entsteht ein Körper, und du suchst sein Volumen.'
  }}
};
