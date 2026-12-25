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
  D02:d=>[d?"Bestimme $f''(x)$ und berechne alle Stellen mit $f''(x)=0$.":"Bestimme $f''(x)$. Setze die zweite Ableitung gleich $0$ und löse die Gleichung nach $x$ auf.",
    ...(d===1?['Kannst du weder $x$ ausklammern noch nach $x^2$ auflösen, nimmst du die pq-Formel.']:d?['Hat jeder Summand ein $x$, klammerst du aus. Danach hilft der Satz vom Nullprodukt.']:[]),
    "Setze aus jedem Bereich eine Zahl in $f''(x)$ ein. Wechsel von plus zu minus: Links-Rechts-Wendepunkt. Wechsel von minus zu plus: Rechts-Links-Wendepunkt.",
    ...(d===2?['Ohne Wechsel des Vorzeichens gibt es dort keinen Wendepunkt.']:d?["Probe: Ist $f'''(x)$ an der Stelle nicht $0$, liegt dort ein Wendepunkt. Ein negativer Wert passt zu Links-Rechts, ein positiver zu Rechts-Links."]:[]),
    'Berechne den y-Wert: Setze die Wendestelle in $f(x)$ ein.'],
  D03:d=>[...(d===1?["Setze $f''(x)$ gleich $0$ und löse die Gleichung nach $x$ auf."]:["Setze die Stelle in $f'(x)$ ein. Kommt $0$ heraus, ist die Tangente dort waagerecht."+(d?'':' Bei jeder anderen Zahl gibt es keinen Sattelpunkt.')]),
    ...(d?[]:["Setze die Stelle in $f''(x)$ ein. Nur wenn auch hier $0$ herauskommt, kann dort ein Wendepunkt liegen."]),
    "Setze links und rechts der Stelle eine Zahl in $f''(x)$ ein. Wechselt das Vorzeichen, liegt dort ein Wendepunkt.",
    d===1?"Setze die Wendestelle in $f'(x)$ ein. Nur bei $0$ ist es ein Sattelpunkt.":d?"Bleibt das Vorzeichen gleich, untersuchst du $f'$. Wechselt $f'$ das Vorzeichen, ist es ein Hochpunkt oder ein Tiefpunkt.":'Hast du einen Sattelpunkt gefunden, berechnest du noch den y-Wert mit $f(x)$.'],
  D01:d=>[d===2?"Berechne die Nullstellen von $f'$ und gib an, wo der Graph steigt und wo er fällt.":d?"Bestimme $f''(x)$ und berechne die Wendestellen mit $f''(x)=0$.":"Setze $f''(x)$ gleich $0$ und löse die Gleichung nach $x$ auf. Das ist die mögliche Wendestelle.",
    ...(d===1?['Kommt $x$ nur als $x^2$ vor, kannst du die Wurzel ziehen.']:d?["Berechne danach die Nullstelle von $f''$."]:[]),
    "Setze aus jedem Bereich eine Zahl in $f''(x)$ ein. Positiv heißt linksgekrümmt, negativ heißt rechtsgekrümmt.",
    d===2?'Suche den Bereich, in dem beide Eigenschaften zutreffen. Schreibe ihn als Intervall.':INTERVALL,
    ...(d===2?['Nähert sich die Steigung der $0$, wird der Graph flacher. Sonst wird er steiler.']:[])],
  D04:d=>d?["Die Änderungsrate ist $f'(t)$. Bestimme $f'(t)$ und $f''(t)$.","Berechne die Wendestelle mit $f''(t)=0$ und prüfe den Vorzeichenwechsel.","Berechne $f'(t)$ an der Wendestelle und an beiden Rändern. "+(d===2?'Vergleiche die Zahlen ohne Vorzeichen.':'Vergleiche die Werte.'),d===2?'Entscheide, ob die Behauptung stimmt. Nenne Zeitpunkt, Wert und Einheit.':'Antworte mit Zeitpunkt, Wert und Einheit.']:
    ['Lies am Term ab, für welches $t$ die Klammer $0$ wird. Dort liegt der Scheitelpunkt $S(d|e)$.','Berechne $r(t)$ an dieser Stelle.','Antworte in einem Satz. Nenne Zeitpunkt, Wert und Einheit.'],
  D05:d=>[...(d?["Berechne "+(d===2?'beide Wendepunkte':'den Wendepunkt')+" mit $f''(x)=0$ und prüfe den Vorzeichenwechsel."]:[]),"Berechne die Steigung $m$: Setze die Wendestelle in $f'(x)$ ein.",'Setze Punkt und Steigung in $t(x)=mx+n$ ein und berechne $n$.',
    ...(d===2?['Die Grundseite des Dreiecks liegt auf der x-Achse. Berechne dazu die Nullstellen der Tangenten.','Die Höhe liest du auf der y-Achse ab. Dort schneiden sich die Tangenten.']:[])]
};
if(typeof module!=='undefined')module.exports=KASTEN;
