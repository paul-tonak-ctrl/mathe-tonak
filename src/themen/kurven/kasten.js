// Schritte im Kasten „So gehst du vor“, je Aufgabentyp. (Stufe) => Text.
const INTERVALL='Schreibe die Intervalle auf: eckige Klammern an den berechneten Stellen, runde bei $\\infty$.';
const KASTEN={
  C02:d=>[d?"Notwendige Bedingung: Bestimme $f'(x)$ und berechne alle Stellen mit $f'(x)=0$.":"Notwendige Bedingung: Bestimme $f'(x)$. Setze die Ableitung gleich $0$ und löse die Gleichung nach $x$ auf.",
    ...(d===1?['Löse durch Wurzelziehen, durch Ausklammern oder mit der pq-Formel.']:d?['Klammere aus und nutze den Satz vom Nullprodukt.']:[]),
    d?"Hinreichende Bedingung: Setze jede Stelle in $f''(x)$ ein. Negativ: Hochpunkt. Positiv: Tiefpunkt."+(d===2?" Bei $0$ prüfst du, ob $f'$ dort das Vorzeichen wechselt.":''):"Hinreichende Bedingung: Setze links und rechts der Stelle je eine Zahl in $f'(x)$ ein. Von plus zu minus: Hochpunkt. Von minus zu plus: Tiefpunkt.",
    'Berechne den y-Wert: Setze die Stelle in $f(x)$ ein.'],
  C01:d=>[d===2?"Berechne die Stellen mit $f'(x)=0$. Nutze den Satz vom Nullprodukt.":d?"Bestimme $f'(x)$ und berechne die Stellen mit $f'(x)=0$. Hat jeder Summand ein $x$, kannst du ausklammern.":"Setze $f'(x)$ gleich $0$ und löse die Gleichung nach $x$ auf.",
    "Setze aus jedem Bereich eine Zahl in $f'(x)$ ein. Positiv: Der Graph steigt. Negativ: Er fällt.",
    ...(d===2?['Bleibt das Vorzeichen an einer Stelle gleich, läuft das Intervall dort weiter.']:[]),INTERVALL],
  C03:d=>["Berechne die Stellen mit $f'(x)=0$. Behalte nur die, die im Intervall liegen.",'Berechne die y-Werte an diesen Stellen und an beiden Rändern.'+(d<2?' Setze negative Zahlen in Klammern.':''),
    d===2?'An einer runden Klammer wird der y-Wert nicht erreicht. Wäre er der größte, gibt es keinen größten Wert. Beim kleinsten ist es genauso.':'Vergleiche die y-Werte. Nenne den größten und den kleinsten'+(d?' mit allen Stellen, an denen sie vorkommen.':' mit der Stelle.')],
  C04:d=>d===2?['Prüfe mit $f\'(x)$, ob der Graph in jedem Teil steigt oder fällt.','Berechne für jeden Teil die y-Werte an den Rändern. Das ergibt je ein Intervall.','Überschneiden oder berühren sich beide Intervalle, wird daraus eines. Sonst verbindest du sie mit $\\cup$.']:
    d?["Berechne die Stelle mit $f'(x)=0$ und den y-Wert dort.",'Berechne auch die y-Werte an den Rändern. Setze negative Zahlen in Klammern.','Schreibe das Intervall vom kleinsten bis zum größten y-Wert auf. Kommt ein Wert wirklich vor, ist die Klammer eckig.']:
    ['Lies den Scheitelpunkt $S(d|e)$ an der Form $f(x)=a\\cdot (x-d)^2+e$ ab.','Ist $a$ positiv, ist $e$ der kleinste Wert. Ist $a$ negativ, ist $e$ der größte Wert.','Schreibe das Intervall auf: eckige Klammer bei $e$, runde Klammer bei $\\infty$.'],
  D02:d=>[d?"Notwendige Bedingung: Bestimme $f''(x)$ und berechne alle Stellen mit $f''(x)=0$.":"Notwendige Bedingung: Bestimme $f''(x)$. Setze die zweite Ableitung gleich $0$ und löse die Gleichung nach $x$ auf.",
    ...(d===1?['Löse durch Wurzelziehen, durch Ausklammern oder mit der pq-Formel.']:d?['Klammere aus und nutze den Satz vom Nullprodukt.']:[]),
    "Hinreichende Bedingung: Setze aus jedem Bereich eine Zahl in $f''(x)$ ein. Von plus zu minus: Links-Rechts-Wendepunkt. Von minus zu plus: Rechts-Links-Wendepunkt."+(d===2?' Kein Wechsel: kein Wendepunkt.':''),
    'Berechne den y-Wert: Setze die Wendestelle in $f(x)$ ein.'],
  D03:d=>d===1?["Setze $f''(x)$ gleich $0$ und löse die Gleichung nach $x$ auf.","Setze links und rechts der Stelle eine Zahl in $f''(x)$ ein. Wechselt das Vorzeichen, liegt dort ein Wendepunkt.","Setze die Wendestelle in $f'(x)$ ein. Nur bei $0$ ist es ein Sattelpunkt."]:
    d?["Setze die Stelle in $f'(x)$ ein. Kommt $0$ heraus, ist die Tangente dort waagerecht.","Setze links und rechts der Stelle eine Zahl in $f''(x)$ ein. Wechselt das Vorzeichen, liegt dort ein Sattelpunkt.","Wechselt es nicht, prüfe das Vorzeichen von $f'$. So erkennst du einen Hochpunkt oder Tiefpunkt."]:
    ["Setze die Stelle in $f'(x)$ und in $f''(x)$ ein. Kommt nicht beide Male $0$ heraus, ist es kein Sattelpunkt.","Setze sonst links und rechts der Stelle eine Zahl in $f''(x)$ ein. Wechselt das Vorzeichen, ist es ein Sattelpunkt.",'Berechne dann seinen y-Wert mit $f(x)$.'],
  D01:d=>d===2?["Berechne die Stellen mit $f'(x)=0$ und gib an, wo der Graph steigt.","Berechne die Stelle mit $f''(x)=0$. Linksgekrümmt ist der Graph dort, wo $f''(x)$ positiv ist.",'Suche den Bereich, in dem beides zutrifft. Schreibe ihn als Intervall.','Wird die Steigung dort größer, steigt der Graph immer steiler. Nähert sie sich der $0$, wird er flacher.']:
    [d?"Bestimme $f''(x)$ und berechne die Stellen mit $f''(x)=0$.":"Setze $f''(x)$ gleich $0$ und löse die Gleichung nach $x$ auf.",
    ...(d?['Kommt $x$ nur als $x^2$ vor, kannst du die Wurzel ziehen. Sonst hilft die pq-Formel.']:[]),
    "Setze aus jedem Bereich eine Zahl in $f''(x)$ ein. Positiv: linksgekrümmt. Negativ: rechtsgekrümmt.",INTERVALL],
  D04:d=>d?["Die Änderungsrate ist $f'(t)$. Bestimme $f'(t)$ und $f''(t)$.","Berechne die Wendestelle mit $f''(t)=0$ und prüfe den Vorzeichenwechsel.","Berechne $f'(t)$ an der Wendestelle und an beiden Rändern. "+(d===2?'Vergleiche die Zahlen ohne Vorzeichen.':'Vergleiche die Werte.'),d===2?'Entscheide, ob die Behauptung stimmt. Nenne Zeitpunkt, Wert und Einheit.':'Antworte mit Zeitpunkt, Wert und Einheit.']:
    ['Lies am Term ab, für welches $t$ die Klammer $0$ wird. Dort liegt der Scheitelpunkt $S(d|e)$.','Berechne $r(t)$ an dieser Stelle.','Antworte in einem Satz. Nenne Zeitpunkt, Wert und Einheit.'],
  D05:d=>['Idee: Die Tangente ist eine Gerade, also $t(x)=mx+n$. Gesucht sind $m$ und $n$.',...(d?["Berechne "+(d===2?'beide Wendepunkte':'den Wendepunkt')+" mit $f''(x)=0$ und prüfe den Vorzeichenwechsel."]:[]),
    "Setze die Wendestelle in $f'(x)$ ein. Das ergibt $m$. Setze Punkt und Steigung in $t(x)$ ein und berechne $n$.",
    ...(d===2?['Dreieck: Die Grundseite liegt zwischen den Nullstellen der Tangenten. Die Höhe liest du auf der y-Achse ab.']:[])]
};
if(typeof module!=='undefined')module.exports=KASTEN;
