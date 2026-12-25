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
  A1:d=>['Setze $x$ und $y$ in beide Gleichungen ein. Die erste Zahl im Paar ist $x$, die zweite $y$.',...(d?['Setze negative Zahlen in Klammern.']:[]),'Stimmen beide Gleichungen, ist das Paar eine Lösung.'],
  A2:['Setze Zahlen für $x$ in I ein und prüfe das Paar in II.','Schreibe dir jedes Paar auf und gehe der Reihe nach vor.','Wird die gesuchte Zahl übersprungen, probiere dazwischen weiter.'],
  A3:d=>d===2?['Vergleiche I und II: Ist eine Gleichung ein Vielfaches der anderen?','Stelle dann I nach $y$ um.','Jede Zahl für $x$ ergibt ein passendes $y$.']:
    d?['Setze beide Paare in Gleichung II ein.','Das Paar, das auch II erfüllt, ist die Lösung des Systems.']:['Wähle eine Zahl für $x$ und berechne $y$.','Wähle dann eine andere Zahl für $x$.'],
  B1:['Zeichne beide Geraden und lies den Schnittpunkt ab.','Beginne bei $n$ auf der $y$-Achse. Gehe mit der Steigung zu einem zweiten Punkt.','Lies zuerst $x$ ab, dann $y$. Prüfe das Paar in beiden Gleichungen.'],
  B2:['Lies den Schnittpunkt ab. Bestimme dann $n$ und $m$ jeder Geraden.','$n$ liest du auf der $y$-Achse ab, $m$ am Steigungsdreieck.','Setze beides in $y=mx+n$ ein. Eine senkrechte Gerade heißt $x=a$.'],
  B3:['Vergleiche zuerst die Steigungen, dann die y-Achsenabschnitte.','Verschiedene Steigungen: genau eine Lösung.','Gleiche Steigung, verschiedene y-Achsenabschnitte: keine Lösung.','Beides gleich: unendlich viele Lösungen.'],
  C1:['Steht links in beiden Gleichungen dasselbe, setze die rechten Seiten gleich. Sonst forme zuerst um.','Löse nach der Variable auf, die übrig bleibt.','Setze ihren Wert in I oder II ein und berechne die andere Variable.','Prüfe das Paar in der anderen Gleichung.'],
  C2:d=>[d===2?'Stelle eine Gleichung nach einer Variable um. Setze den Term in die andere Gleichung ein.':d?'Eine Gleichung ist schon nach einer Variable aufgelöst. Setze diesen Term in die andere ein.':'Eine Variable ist schon bekannt. Setze ihren Wert in die andere Gleichung ein.',
    ...(d?['Setze den Term in Klammern. Löse die Klammer auf und fasse zusammen.','Berechne die eine Variable, dann damit die andere.']:['Löse nach der anderen Variable auf.']),'Prüfe das Paar in der Gleichung, in die du eingesetzt hast.'],
  C3:d=>[d?'Vervielfache eine oder beide Gleichungen, bis vor einer Variable Gegenzahlen stehen, zum Beispiel $6y$ und $-6y$. Addiere sie dann.':'Suche die Variable, vor der Gegenzahlen stehen, zum Beispiel $2y$ und $-2y$. Addiere dann beide Gleichungen.',
    'Diese Variable fällt weg. Berechne die andere.','Setze ihren Wert in I oder II ein und berechne die zweite Variable.','Prüfe das Paar in der anderen Gleichung.'],
  C4:d=>[d?'Vervielfache eine oder beide Gleichungen, bis vor einer Variable dieselbe Zahl steht. Ziehe dann eine Gleichung von der anderen ab.':'Suche die Variable, vor der in beiden Gleichungen dieselbe Zahl steht. Ziehe dann eine Gleichung von der anderen ab.',
    'Du kannst I − II oder II − I rechnen. Alle Vorzeichen der abgezogenen Gleichung wechseln.','Berechne die übrige Variable. Setze ihren Wert in I oder II ein und berechne die andere.','Prüfe das Paar in der anderen Gleichung.'],
  D1:d=>d===2?['Rechne zwei Wege: Einmal soll $x$ wegfallen, einmal $y$. Vergleiche dann den Aufwand.','Musst du eine Gleichung vervielfachen? Oder beide? Oder keine?']:
    ['Sieh dir an, was schon dasteht, und wähle danach das Verfahren.','Beide Gleichungen nach derselben Variable aufgelöst: gleichsetzen.','Eine Variable steht allein: einsetzen.','Gegenzahlen vor einer Variable: addieren. Gleiche Zahlen: subtrahieren.'],
  D2:['Prüfe jede Zeile: Folgt sie wirklich aus der Zeile davor?','Achte auf Vorzeichen, Klammern und die rechte Seite.','Rechne ab der falschen Zeile neu und mache die Probe.'],
  D3:d=>d===2?['Vervielfache I so, dass bei $x$ in beiden Gleichungen dieselbe Zahl steht. Ziehe dann II ab.','Kommt $0=0$ heraus, gibt es unendlich viele Lösungen. Bei einer falschen Gleichung wie $0=4$ gibt es keine.','Überlege: Für welches $k$ kommt $0=0$ heraus?']:
    [d?'Vervielfache zuerst eine Gleichung, bis vor $x$ in beiden dieselbe Zahl steht. Ziehe dann ab.':'Ziehe eine Gleichung von der anderen ab und sieh dir an, was übrig bleibt.','Falsche Gleichung wie $0=4$: keine Lösung.','Wahre Gleichung $0=0$: unendlich viele Lösungen.','Bleibt eine Variable übrig: genau eine Lösung.'],
  E1:d=>['Übersetze jede Angabe in eine eigene Gleichung.',...(d?['Anzahlen zusammen: $x+y=\\ldots$']:[]),d===2?'Überlege bei „mehr als“ und „doppelt so viele“, welche Seite kleiner ist. Dort rechnest du plus oder mal, damit beide Seiten gleich sind.':'Räder, Beine, Plätze oder Geld: Rechne für jede Sorte Anzahl mal Wert und zähle dann zusammen.'],
  E2:['Denke dir zuerst aus, wofür $x$ und $y$ stehen.','Erkläre dann mit deiner Geschichte jede Gleichung und jede Zahl.','Prüfe, ob die Lösung zu deiner Geschichte passt.'],
  E3:d=>d===2?['Setze zwei Angaben zusammen und prüfe damit die dritte.','„Gleich viele“ heißt $x=y$.','Alle drei Angaben müssen gleichzeitig stimmen.']:['Stelle beide Gleichungen auf, löse sie und prüfe das Ergebnis.','Anzahlen müssen ganze Zahlen sein und dürfen nicht negativ sein.'],
  E4:d=>d===2?['Schreibe für jeden Tarif eine Gleichung für den Preis $y$.','$x$ ist die Anzahl. Setze beide Preise gleich und berechne $x$.','Danach ist der Tarif günstiger, der weniger je Stück oder Stunde nimmt.','Antworte in einem kurzen Satz.']:
    ['Schreibe auf, wofür $x$ und $y$ stehen, und stelle zwei Gleichungen auf.','Löse das System mit dem Verfahren, das am besten passt.','Prüfe das Ergebnis am Text und antworte in einem kurzen Satz.'],
});
for(const [id,how] of [['C5a','Addiere und subtrahiere'],['C5b','Addiere'],['C5c','Subtrahiere']])KASTEN[id]=[how+' so, dass $z$ zweimal wegfällt.',
  'Verrechne I mit II und I mit III. Vervielfache vorher, wo es nötig ist. So entstehen $\\text{II}\'$ und $\\text{III}\'$.',
  'Verrechne $\\text{II}\'$ und $\\text{III}\'$ so, dass auch $y$ wegfällt. Berechne $x$.','Berechne mit $\\text{II}\'$ den Wert von $y$ und dann mit I den Wert von $z$. Prüfe alle drei Gleichungen.'];
if(typeof module!=='undefined')module.exports=KASTEN;
