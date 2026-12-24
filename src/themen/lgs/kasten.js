// Oben die Aufgabentypen der Version 1, unten die nach dem Katalog. Text oder (Stufe) => Text.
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
    'Verrechne IV und V so, dass $y$ wegfällt. Berechne $x$, dann mit IV den Wert von $y$ und mit I den von $z$.'];
}
for(const steps of Object.values(KASTEN))steps.push('Prüfe deine Lösung in allen ursprünglichen Gleichungen.');
Object.assign(KASTEN,{
  A1:d=>['Setze $x$ und $y$ in beide Gleichungen ein.','Die erste Zahl im Paar ist $x$, die zweite ist $y$.',...(d?['Setze negative Zahlen in Klammern.']:[]),'Nur wenn beide Gleichungen stimmen, ist das Paar eine Lösung.'],
  A2:['Setze Zahlen für $x$ in I ein und prüfe das Paar in II.','Schreibe dir jedes Paar auf und gehe der Reihe nach vor.','Wird die gesuchte Zahl übersprungen, probiere dazwischen weiter.'],
  A3:d=>d===2?['Vergleiche I und II: Ist eine Gleichung ein Vielfaches der anderen?','Stelle dann I nach $y$ um.','Jede Zahl für $x$ ergibt ein passendes $y$.']:
    d?['Setze beide Paare in Gleichung II ein.','Das Paar, das auch II erfüllt, ist die Lösung des Systems.']:['Wähle eine Zahl für $x$ und berechne $y$.','Wähle dann eine andere Zahl für $x$.'],
  B1:['Zeichne beide Geraden und lies den Schnittpunkt ab.','Beginne bei $n$ auf der $y$-Achse. Gehe mit der Steigung zu einem zweiten Punkt.','Lies zuerst $x$ ab, dann $y$. Prüfe das Paar in beiden Gleichungen.'],
  B2:['Lies den Schnittpunkt ab. Bestimme dann $n$ und $m$ jeder Geraden.','$n$ liest du auf der $y$-Achse ab, $m$ am Steigungsdreieck.','Setze beides in $y=mx+n$ ein. Eine senkrechte Gerade heißt $x=a$.'],
  B3:['Vergleiche zuerst die Steigungen, dann die Achsenabschnitte.','Verschiedene Steigungen: genau eine Lösung.','Gleiche Steigung, verschiedene Achsenabschnitte: keine Lösung.','Beides gleich: unendlich viele Lösungen.'],
  C1:['Setze die beiden rechten Seiten gleich.','Löse nach der Variable auf, die übrig bleibt.','Setze ihren Wert in I ein und berechne die andere.','Prüfe das Paar in II.'],
  C2:d=>[d===2?'Stelle I nach einer Variable um. Setze den Term in II ein.':'Setze die bekannte Variable aus I in II ein.',d?'Setze den Term in Klammern. Löse die Klammer auf und fasse zusammen.':'Jetzt gibt es nur noch eine Variable. Löse nach ihr auf.',d?'Berechne die eine Variable, dann mit I die andere.':'Schreibe die Lösung als Paar $(x|y)$.','Prüfe das Paar in II.'],
  C3:d=>['Addiere I und II so, dass eine Variable wegfällt.',d?'Vervielfache vorher, bis vor einer Variable Gegenzahlen stehen, zum Beispiel $6y$ und $-6y$.':'Vor der Variable, die wegfällt, stehen Gegenzahlen.','Schreibe die Umformung rechts neben die Gleichung.'+(d?' Die neue Gleichung bekommt einen Strich: Aus II wird $\\text{II}\'$.':''),'Berechne die übrige Variable. Setze ihren Wert in I ein.','Prüfe das Paar in II.'],
  C4:d=>['Ziehe II von I ab, sodass eine Variable wegfällt.',d?'Vervielfache vorher, bis vor einer Variable zweimal dieselbe Zahl steht.':'Vor der Variable, die wegfällt, steht zweimal dieselbe Zahl.','Schreibe die Umformung rechts neben die Gleichung.'+(d?' Die neue Gleichung bekommt einen Strich: Aus II wird $\\text{II}\'$.':''),'Wechsle beim Abziehen alle Vorzeichen von II.','Berechne die übrige Variable, setze ihren Wert in I ein und prüfe in II.'],
  D1:d=>d===2?['Rechne zwei Wege: Einmal soll $x$ wegfallen, einmal $y$. Vergleiche dann den Aufwand.','Musst du eine Gleichung vervielfachen? Oder beide? Oder keine?']:
    ['Sieh dir an, was schon dasteht, und wähle danach das Verfahren.','Beide Gleichungen nach derselben Variable aufgelöst: gleichsetzen.','Eine Variable steht allein: einsetzen.','Gegenzahlen vor einer Variable: addieren. Gleiche Zahlen: subtrahieren.'],
  D2:['Prüfe jede Zeile: Folgt sie wirklich aus der Zeile davor?','Achte auf Vorzeichen, Klammern und die rechte Seite.','Rechne ab der falschen Zeile neu und mache die Probe.'],
  D3:d=>d===2?['Vervielfache I so, dass bei $x$ in beiden Gleichungen dieselbe Zahl steht. Ziehe dann II ab.','Überlege: Für welches $k$ fallen beide Variablen weg?','$0=0$: unendlich viele Lösungen. Falsche Gleichung wie $0=4$: keine Lösung.']:
    ['Ziehe die Gleichungen voneinander ab und sieh dir an, was übrig bleibt.','Falsche Gleichung wie $0=4$: keine Lösung.','Wahre Gleichung $0=0$: unendlich viele Lösungen.','Bleibt eine Variable übrig: genau eine Lösung.'],
  E1:d=>['Übersetze jede Angabe in eine eigene Gleichung.','Anzahlen zusammen: $x+y=\\ldots$',d===2?'Bei „mehr als“ oder „doppelt so viele“: Überlege, welche Seite größer ist, und gleiche die kleinere aus.':'Räder, Beine, Plätze oder Geld: Anzahl mal Wert für jede Sorte, dann zusammenzählen.'],
  E2:['Denke dir zuerst aus, wofür $x$ und $y$ stehen.','Erkläre dann mit deiner Geschichte jede Gleichung und jede Zahl.','Prüfe, ob die Lösung zu deiner Geschichte passt.'],
  E3:d=>d===2?['Setze zwei Angaben zusammen und prüfe damit die dritte.','„Gleich viele“ heißt $x=y$.','Alle drei Angaben müssen gleichzeitig stimmen.']:['Stelle beide Gleichungen auf, löse sie und prüfe das Ergebnis.','Anzahlen müssen ganze Zahlen sein und dürfen nicht negativ sein.'],
  E4:d=>d===2?['Schreibe für jeden Tarif eine Gleichung für den Preis $y$.','$x$ ist die Anzahl. Setze beide Preise gleich und berechne $x$.','Danach ist der Tarif günstiger, der weniger je Stück oder Stunde nimmt.','Antworte in einem kurzen Satz.']:
    ['Schreibe auf, wofür $x$ und $y$ stehen, und stelle zwei Gleichungen auf.','Löse das System mit dem Verfahren, das am besten passt.','Prüfe das Ergebnis am Text und antworte in einem kurzen Satz.'],
});
for(const [id,how] of [['C5a','Addiere und subtrahiere'],['C5b','Addiere'],['C5c','Subtrahiere']])KASTEN[id]=[how+' so, dass $z$ zweimal wegfällt.',
  'Verrechne I mit II und I mit III. Vervielfache dafür bei Bedarf die ganzen Gleichungen. Die neuen Gleichungen heißen $\\text{II}\'$ und $\\text{III}\'$.',
  'Verrechne $\\text{II}\'$ und $\\text{III}\'$ so, dass auch $y$ wegfällt, und berechne $x$.','Setze $x$ in $\\text{II}\'$ ein und berechne $y$. Setze dann beide Werte in I ein und berechne $z$.','Prüfe deine Lösung in allen drei Gleichungen.'];
