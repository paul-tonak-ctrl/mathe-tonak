/* Was die gemeinsame Themenseite (shared/thema.html) von diesem Thema wissen muss. Nur uebersicht ist Pflicht:
     uebersicht: ['C02', …]     Aufgaben zum Einschätzen in „Meine Übersicht“, je Bereich die wichtigsten
     blatt(t, alle)             Bild, das schon zur Aufgabe gehört, für Blatt, Hilfe und Test (HTML oder nichts)
     geloest(t)                 fertiges Bild, das auf dem Lösungsblatt an der Stelle von blatt(t) steht, zum Beispiel mit eingezeichneten Punkten (HTML oder nichts)
     ende(t)                    Bild mit Satz am Ende der Lösung in der Hilfe (HTML)
     zeichnung(t)               Bild unter dem Rechenweg auf dem Lösungsblatt, wenn das Zeichnen selbst die Aufgabe ist (HTML oder '')
     breit(t)                   Rechenfeld über die ganze Breite: Nummer der Zeile, mit der die zweite Spalte beginnt (sonst 0)
     skizze(t, d)               Skizze für den Stift am Blatt (HTML oder nichts), sie verrät nichts von der Lösung
     hilfsmittel(st)            Text hinter „Hilfsmittel:“, sonst „ohne Taschenrechner“
     notiz(sheet)               kleine Erklärung rechts oben auf jedem Blatt, zum Beispiel zu einer Schreibweise (Text oder nichts)
     leiste                     weitere Angaben für shared/leiste.js, zum Beispiel wann
   Zur Verfügung stehen MT, MTB, MTH.figHTML, KM, K, text und st. */
const SEITE={
  uebersicht:['A02','A03','B01','C02','C01','C03','D02','D01','D05','E01','E02','E04','F01','F02','F03','G01','G03','G04','H02','H03','H05'],
  blatt:t=>t.graph?.blatt&&MTB.aufgabe(t.graph),
  ende:t=>t.graph?MTH.figHTML(MTB.svg(t.graph))+'<p>'+KM(MTB.text(t.graph))+'</p>':'',
  zeichnung:t=>['E01','E02','E04'].includes(t.typ)?'<div style="margin-top:2mm">'+MTB.klein(t.graph)+'</div>':'',
  breit:t=>{if(t.typ!=='E04'||t.sol.length<26)return 0;const m=(t.sol.length+9)/2;return t.sol.reduce((b,z,i)=>/^\$f'+\(x\)=[^0]|edingung: |^Hinr/.test(z)&&!/^Hinr|edingung: /.test(t.sol[i-1])&&Math.abs(i-m)<Math.abs(b-m)?i:b,0)},
  skizze:(t,d)=>MTB.hat(t.typ)?MTH.figHTML(MTB.skizze(t.typ,d,t))+'<p>'+KM(MTB.skizzeText(t.typ,d))+'</p>':'',
  hilfsmittel:()=>block()===6?'Taschenrechner':block()?'ohne Taschenrechner':'Taschenrechner nur bei Extremwertaufgaben',
  leiste:{wann:{
    1:'Du kennst den Funktionsterm und willst wissen, wie der Graph grob verläuft: woher er kommt, ob er symmetrisch ist und wo er die Achsen trifft.',
    3:'Du suchst Hochpunkte und Tiefpunkte oder den größten und kleinsten Wert. Die erste Ableitung sagt dir, wo der Graph steigt und fällt.',
    4:'Du suchst die Stelle, an der sich etwas am stärksten ändert, oder willst wissen, in welche Richtung sich der Graph krümmt. Dafür brauchst du die zweite Ableitung.',
    5:"Du hast den Graphen oder den Term einer Funktion und sollst daraus auf $f$, $f'$ oder $f''$ schließen, meistens mit einer Skizze.",
    6:'In einer Situation soll etwas möglichst groß werden, zum Beispiel eine Fläche oder ein Gewinn. Zuerst stellst du dafür selbst eine Funktion auf.',
    7:'Du kennst Punkte und Eigenschaften eines Graphen und suchst die Funktionsgleichung dazu.',
    8:'Im Funktionsterm steht neben $x$ noch ein Parameter $a$. Zu jeder Zahl für $a$ gehört ein eigener Graph. Das ist Stoff für den Leistungskurs.'
  }}
};
