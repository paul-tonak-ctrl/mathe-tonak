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
