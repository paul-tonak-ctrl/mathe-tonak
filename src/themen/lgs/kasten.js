const KASTEN={
  gleich:['Setze die beiden Terme für $y$ gleich.','Löse nach $x$ auf und setze den Wert in I ein.'],
  ein:['Ersetze $y$ in II durch den Term aus I in Klammern.','Löse nach $x$ auf und berechne mit I den Wert von $y$.']
};
for(const v of ['x','y']){
  KASTEN['a'+v]=['Mache die Zahlen vor $'+v+'$ zu Gegenzahlen und addiere I und II.',
    'Multipliziere dafür bei Bedarf jede Seite der Gleichung mit demselben Faktor.'];
  KASTEN['s'+v]=['Mache die Zahlen vor $'+v+'$ gleich und ziehe II von I ab.',
    'Multipliziere bei Bedarf zuerst die ganzen Gleichungen. Wechsle beim Abziehen alle Vorzeichen von II.'];
  for(const id of ['a','s'])KASTEN[id+v].push('Bestimme die übrige Variable und setze ihren Wert in I ein.');
}
for(const [id,how] of [['aaa','Addiere'],['sss','Subtrahiere'],['mix','Addiere und subtrahiere']]){
  KASTEN[id]=[how+' so, dass $z$ zweimal wegfällt.',
    'Kombiniere I mit II und I mit III. Vervielfache dafür bei Bedarf die ganzen Gleichungen.',
    'Beseitige $y$ aus IV und V. Berechne $x$, dann mit IV den Wert von $y$ und mit I den von $z$.'];
}
for(const steps of Object.values(KASTEN))steps.push('Prüfe deine Lösung in allen ursprünglichen Gleichungen.');
Object.assign(KASTEN,{
  zeichnen:['Zeichne I durchgezogen und II gestrichelt.','Bestimme je zwei Punkte. Bei $x=a$ verläuft die Gerade senkrecht.','Lies am Schnittpunkt zuerst $x$, dann $y$ ab. Prüfe das Paar in beiden Gleichungen.'],
  ablesen:['Lies den Schnittpunkt als Zahlenpaar ab.','Bestimme für jede Gerade Steigung und Achsenabschnitt. Die durchgezogene Gerade ist I.','Eine senkrechte Gerade hat die Form $x=a$.'],
  anzahl:['Vergleiche die Steigungen und die Achsenabschnitte.','Löse zuerst beide Gleichungen nach $y$ auf.','Verschiedene Steigungen bedeuten einen Schnittpunkt. Bei gleicher Steigung prüfe, ob beide Geraden identisch sind.'],
  rest:['Eliminiere eine Variable und prüfe, was übrig bleibt.','Eine falsche Aussage bedeutet keine Lösung. Bei $0=0$ erfüllen alle Punkte der ersten Geraden das System.','Bleibt eine Variable übrig, berechne beide Werte.'],
  karten:['Zähle zuerst die Karten, dann die Einnahmen.','Setze $x$ für die Zahl der Kinderkarten und $y$ für die der Erwachsenenkarten.','Multipliziere I mit dem Kinderpreis und ziehe das Ergebnis von II ab.'],
  hof:['Stelle je eine Gleichung für Fahrzeuge und Räder auf.','Ein Fahrrad hat zwei Räder, ein Dreirad drei. Ziehe zweimal I von II ab.','Prüfe, ob beide Anzahlen ganzzahlig und mindestens null sind.'],
  tarif:['Addiere zu jedem Grundpreis die Kosten für $x$ Stunden.','Setze die Kosten gleich und bestimme $x$.','Setze die Zeit in beide Tarife ein und vergleiche die Preise.']
});
