// Schritte im Kasten „So gehst du vor“, je Aufgabentyp. (Stufe) => Text.
const INTERVALL='Schreibe die Intervalle auf. Die berechneten Stellen bekommen auf beiden Seiten eine eckige Klammer, $\\infty$ immer eine runde.';
const KASTEN={
  C02:d=>[d?"Bestimme $f'(x)$ und berechne alle Stellen mit $f'(x)=0$.":"Bestimme $f'(x)$. Setze die Ableitung gleich $0$ und löse die Gleichung nach $x$ auf.",
    ...(d===1?['Kannst du weder $x$ ausklammern noch nach $x^2$ auflösen, nimmst du die pq-Formel.']:d?['Hat jeder Summand ein $x$, klammerst du aus. Danach hilft der Satz vom Nullprodukt.']:[]),
    d?"Setze jede Stelle in $f''(x)$ ein. Negativ bedeutet Hochpunkt, positiv bedeutet Tiefpunkt."+(d===1?" Du kannst stattdessen auch prüfen, wie $f'$ das Vorzeichen wechselt.":''):"Setze links und rechts der Stelle je eine Zahl in $f'(x)$ ein. Wechsel von plus zu minus: Hochpunkt. Wechsel von minus zu plus: Tiefpunkt.",
    ...(d===2?["Ist $f''(x)$ dort $0$, weißt du noch nichts. Prüfe dann, ob $f'$ das Vorzeichen wechselt."]:[]),
    'Berechne den y-Wert: Setze die Stelle in $f(x)$ ein.'],
  C01:d=>[d===2?"Berechne die Nullstellen von $f'$ mit dem Satz vom Nullprodukt.":d?"Bestimme $f'(x)$ und berechne die Stellen mit $f'(x)=0$.":"Setze $f'(x)$ gleich $0$ und löse die Gleichung nach $x$ auf.",
    ...(d===1?['Hat jeder Summand ein $x$, kannst du ausklammern.']:[]),
    "Setze aus jedem Bereich eine Zahl in $f'(x)$ ein. Positiv heißt, der Graph steigt. Negativ heißt, er fällt.",
    ...(d===2?['Bleibt das Vorzeichen an einer Stelle gleich, läuft das Intervall dort weiter.']:[]),INTERVALL],
  C03:d=>["Berechne die Stellen mit $f'(x)=0$. Behalte nur die, die im Intervall liegen.",'Berechne die y-Werte an diesen Stellen und an beiden Rändern.'+(d<2?' Setze negative Zahlen in Klammern.':''),
    ...(d===1?['Vergleiche alle y-Werte. Kommt der größte oder der kleinste zweimal vor, nennst du beide Stellen.']:d?['An einer runden Klammer wird der y-Wert nicht erreicht. Er zählt nur zum Vergleich.','Liegt genau dort der größte oder kleinste y-Wert, gibt es ihn nicht.']:['Vergleiche die y-Werte. Nenne den größten und den kleinsten mit der Stelle.'])],
  C04:d=>d===2?['Prüfe mit $f\'(x)$, ob der Graph in jedem Teil steigt oder fällt.','Berechne für jeden Teil die y-Werte an den Rändern. Das ergibt je ein Intervall.','Vergleiche beide Intervalle. Überschneiden oder berühren sie sich, wird daraus eines. Sonst verbindest du sie mit $\\cup$.']:
    d?["Berechne die Stelle mit $f'(x)=0$ und den y-Wert dort.",'Berechne auch die y-Werte an den Rändern. Setze negative Zahlen in Klammern.','Schreibe das Intervall vom kleinsten bis zum größten y-Wert auf. Kommt ein Wert wirklich vor, ist die Klammer eckig.']:
    ['Bestimme den Scheitelpunkt $S(d|e)$ der Parabel $f(x)=a\\cdot (x-d)^2+e$.','Vorfaktor positiv: Die Parabel ist nach oben geöffnet, $e$ ist der kleinste Wert.\nVorfaktor negativ: Sie ist nach unten geöffnet, $e$ ist der größte Wert.','Schreibe das Intervall auf. Bei $e$ steht eine eckige Klammer, bei $\\infty$ eine runde.'],
  /*BEREICH-D*/
};
if(typeof module!=='undefined')module.exports=KASTEN;
