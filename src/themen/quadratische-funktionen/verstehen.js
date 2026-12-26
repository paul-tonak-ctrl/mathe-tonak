/* mathe-tonak · Quadratische Funktionen · Bereich „Verstehen“ (MTV)
   PLAN               Was ist gesucht und was ist der erste Schritt? Dazu frage() und antwort() zum Ausprobieren
   schritte(t)        Lösungsweg in Klicks zerlegen: [{ bis: so viele Zeilen sind zu sehen, satz: was hier passiert }]
   typen(bereich)     Aufgabentypen mit Beispiel, eine(typ, stufe, tr, seed) ein Beispiel dazu */
var MTV = (function () {
'use strict';
var M = typeof MT !== 'undefined' ? MT : require('./gen.js'), Q = typeof MTQ !== 'undefined' ? MTQ : require('./antworten.js');

/* typ: dort steht die ganze Erklärung · quiz: Aufgabentypen zum Ausprobieren · fund: was man mit diesem Schritt findet */
var PLAN = [
  { f: 'Scheitelpunkt, größter oder kleinster Wert', s: 'Lies in $a(x-d)^2+e$ ab: $S(d|e)$', k: 'Scheitelpunkt ablesen', typ: 'B07', quiz: ['B07', 'C06', 'H08'], fund: 'So findest du den Scheitelpunkt.' },
  { f: 'Schnittpunkt mit der y-Achse', s: 'Setze $0$ für $x$ ein', k: '$x=0$ einsetzen', typ: 'C08', quiz: ['C08'], fund: 'So findest du den Schnittpunkt mit der y-Achse.' },
  { f: 'Nullstellen', s: 'Setze $f(x)=0$', k: '$f(x)=0$ setzen', typ: 'E07', quiz: ['E07', 'H09'], fund: 'So findest du Nullstellen, also Stellen mit der Höhe $0$.' },
  { f: 'Stellen zu einem Wert, zum Beispiel $f(x)=7$', s: 'Setze den Term gleich diesem Wert', k: 'Gleich dem Wert setzen', typ: 'C09', quiz: ['C09'], fund: 'So findest du Stellen zu einer bestimmten Höhe.' },
  { f: 'Liegt $P$ auf dem Graphen?', s: 'Setze den $x$-Wert ein und vergleiche mit dem $y$-Wert', k: 'Punkt einsetzen und vergleichen', typ: 'A09', quiz: ['A09'], fund: 'So prüfst du, ob ein Punkt auf dem Graphen liegt.' },
  { f: 'Gleichung aus $S$ und $P$', s: 'Setze $S$ in $a(x-d)^2+e$ ein, dann $P$', k: '$S$ und $P$ einsetzen', typ: 'F05', quiz: ['F05'], fund: 'So findest du die Gleichung einer Parabel.' },
  { f: 'Schnittpunkte mit einer Geraden', s: 'Setze beide Terme gleich', k: 'Terme gleichsetzen', typ: 'G03', quiz: ['G03'], fund: 'So findest du gemeinsame Punkte von zwei Graphen.' }];
function frage(d, rnd) {
  var r = Math.floor(rnd() * PLAN.length), l = PLAN[r].quiz, id = l[Math.floor(rnd() * l.length)], t = Q.eine(id, id === 'H08' ? 0 : Math.min(d, 1), false, Math.floor(rnd() * 1e6));
  return { r: r, t: t, q: Q.aufgabe(t).q };
}
function antwort(x, g) {
  return g === x.r ? { ok: true, text: PLAN[g].fund + ' ' + (x.t.typ === 'H09' ? 'Am Boden ist die Höhe $0$. Setze also $h(t)=0$.' : PLAN[g].s + '.') } : { ok: false, text: PLAN[g].fund + '\nLies noch einmal, was hier gesucht ist.' };
}

/* Was passiert in dieser Zeile? Je Typ zuerst eigene Regeln, dann die gemeinsamen. l: Zeile, v: Zeile davor, t: Aufgabe */
var EBEN = 'Verbinde die Punkte ohne Lineal.', SPIEGEL = 'Prüfe zur Sicherheit einen zweiten Punkt. Er liegt gleich weit vom Scheitelpunkt entfernt auf der anderen Seite und muss dieselbe Höhe haben.';
var ABL = { a: 'Lies den Scheitelpunkt am Graphen ab.', e: 'Setze den Scheitelpunkt in $a(x-d)^2+e$ ein. In der Klammer dreht sich das Vorzeichen um.', p: 'Setze den Punkt $P$ für $x$ und $y$ ein. Jetzt ist nur noch $a$ unbekannt.', t: 'Bringe die Zahl ohne $a$ auf die andere Seite und rechne die Klammer aus.', l: 'Löse nach $a$ auf.', g: 'Setze $a$ ein. Das ist die fertige Gleichung.' };
var STELLE = function (l, v, t) { return t.giv && /^\$f\((-?[\d{},]+)\)/.test(l) && +RegExp.$1.replace('{,}', '.') === t.giv.d ? 'Das ist die Stelle des Scheitelpunkts. Die Klammer wird hier $0$.' : 'Setze die Stelle für $x$ ein. Rechne zuerst die Klammer aus, dann das Quadrat.'; };
/* Klammer auflösen in Schritten: Quadrat, mal Faktor, zusammenfassen */
var KLAMMER = function (l, v) { return /\(x\^2/.test(l) ? 'Löse zuerst das Quadrat mit der binomischen Formel auf. Die Klammer bleibt noch stehen.' : /\(x\^2/.test(v) ? 'Multipliziere jeden Summanden in der Klammer mit dem Faktor davor.' : !v || /\)\^2/.test(v) ? 'Löse die Klammer mit der binomischen Formel auf.' : 'Fasse die Zahlen ohne $x$ zusammen.'; };
var R = {
  A05: [[/^Punkte/, EBEN], [/^Eine/, function (l) { return /Randwerten/.test(l) ? 'Nimm beide Randwerte, den Scheitelpunkt und Stellen dazwischen. Setze sie ein und quadriere zuerst.' : 'Wähle den Scheitelpunkt und je zwei Stellen links und rechts davon. Setze sie ein und quadriere zuerst.'; }], [/^\$f\(0\)/, 'Bei $x=0$ liegt der Scheitelpunkt.'], [/^\$f/, 'Setze die Stelle für $x$ ein. Quadriere zuerst, eine negative Zahl steht dabei in Klammern.']],
  A08: [[/^\$f/, 'Setze die Zahl für jedes $x$ ein. Negative Zahlen stehen in Klammern.'], [/^\$=/, 'Rechne in dieser Reihenfolge: Klammer, Quadrat, mal, dann plus oder minus.']],
  A09: [[/nicht/, 'Setze den $x$-Wert des Punkts ein. Es kommt eine andere Höhe heraus als der $y$-Wert des Punkts.'], [/./, 'Setze den $x$-Wert des Punkts ein. Es kommt genau der $y$-Wert des Punkts heraus.']],
  A10: [[/^Fünf/, 'Zwischen fünf Werten liegen vier Abstände. Teile die ganze Strecke durch $4$. So groß ist jeder Schritt.'], [/^Immer/, 'Beginne beim ersten Wert und gehe immer gleich weit weiter. Setze jede Stelle ein.'], [/^Eine/, 'Wähle den Scheitelpunkt und gleich viele Stellen links und rechts davon. Setze sie ein.'], [/^\$f/, STELLE]],
  B01: [[/^Abstand/, '$\\Delta y$ sprichst du „Delta y“. Es ist der Abstand zwischen zwei $y$-Werten.'], [/y_2/, '$y_2$ ist der neue Wert, $y_1$ der alte.'], [/Delta/, 'Vergleiche die Zahlen am Ende der beiden Terme: neue Zahl minus alte Zahl.'], [/oben/, 'Das Ergebnis ist positiv. Es geht also nach oben.'], [/unten/, 'Das Ergebnis ist negativ. Es geht also nach unten.']],
  B02: [[/=0(\$|\\quad)/, 'Setze die Klammer gleich $0$. So findest du die Stelle des Scheitelpunkts.'], [/^\$x=/, 'Löse nach $x$ auf.'], [/rechts/, 'Die Stelle ist positiv. Die Parabel ist nach rechts verschoben.'], [/links/, 'Die Stelle ist negativ. Die Parabel ist nach links verschoben.']],
  B03: [[/geöffnet/, 'Schau bei beiden Funktionen auf das Vorzeichen der Zahl vor dem Quadrat. Plus heißt nach oben, minus nach unten.'], [/^\$\|/, 'Vergleiche jetzt die beiden Zahlen ohne ihr Vorzeichen. Die senkrechten Striche bedeuten: ohne Vorzeichen.'], [/^Gleich/, 'Beide Zahlen sind ohne Vorzeichen gleich groß. Deshalb sind die Parabeln gleich breit.'], [/schmaler/, 'Die größere Zahl gehört zur schmaleren Parabel.']],
  B05: [[/geöffnet/, 'Schau zuerst auf die Zahl vor der Klammer. Ihr Vorzeichen zeigt die Öffnung.'], [/spiegeln|^Spiegelung/, 'Nach unten geöffnet heißt: Die Normalparabel wird zuerst gespiegelt.'], [/gestreckt|Streckung/, 'Die Zahl ist ohne Vorzeichen größer als $1$. Die Parabel wird schmaler.'], [/gestaucht|Stauchung/, 'Die Zahl liegt ohne Vorzeichen zwischen $0$ und $1$. Die Parabel wird breiter.'],
    [/links|rechts/, 'Die Zahl in der Klammer verschiebt nach links oder rechts. Das Vorzeichen dreht sich dabei um.'], [/oben|unten/, 'Die Zahl hinter der Klammer verschiebt nach oben oder unten.']],
  B06: [[/^\$a=/, 'Schreibe auf, was du weißt: den Faktor $a$ und den Scheitelpunkt.'], [/^Vor der/, 'Stelle zuerst den Term ohne die Spiegelung auf.'], [/^\$f/, function (l, v) { return /^\$/.test(v) && !/S\(/.test(v) ? 'Spiegeln an der x-Achse dreht alle Höhen um. $a$ und die Zahl am Ende wechseln das Vorzeichen.' : 'Setze in $a(x-d)^2+e$ ein. In der Klammer dreht sich das Vorzeichen um.'; }]],
  B07: [[/=0(\$|\\quad)/, 'Setze die Klammer gleich $0$. So findest du die Stelle des Scheitelpunkts.'], [/^\$x=/, 'Löse nach $x$ auf.'], [/S\(/, 'Die Zahl hinter der Klammer ist die Höhe des Scheitelpunkts.'], [/^Symmetrieachse/, 'Die Symmetrieachse ist die senkrechte Gerade durch den Scheitelpunkt. Auf ihr hat jeder Punkt denselben $x$-Wert.']],
  B08: [[/^\$S\(/, 'Lies zuerst den Scheitelpunkt ab. In der Klammer dreht sich das Vorzeichen um.'], [/zur Seite/, function (l) { var n = l.charAt(1); return (n === '1' ? 'Gehe vom Scheitelpunkt $1$ nach rechts und $1$ nach links.' : 'Gehe wieder vom Scheitelpunkt aus, jetzt $' + n + '$ zur Seite.') + ' Quadriere diese Zahl' + (/cdot/.test(l) ? ' und multipliziere mit dem Faktor $a$' : '') + '. So weit geht es nach oben oder unten.'; }]],
  B09: [[/^Punkte/, EBEN], [/^Eine/, 'Wähle den Scheitelpunkt und je zwei Stellen links und rechts davon. Setze sie ein.'], [/^\$d=/, 'Berechne zuerst die Stelle des Scheitelpunkts mit $d=-\\frac{b}{2a}$.'], [/^Also/, 'Damit kennst du die Scheitelpunktform. Wähle jetzt Stellen links und rechts vom Scheitelpunkt.'],
    [/^\$f/, function (l, v, t) { return /^\$d=/.test(v) ? 'Setze diese Stelle ein. So bekommst du die Höhe des Scheitelpunkts.' : STELLE(l, v, t); }]],
  C01: [[/S\(/, 'Suche den tiefsten oder höchsten Punkt der Parabel. Das ist der Scheitelpunkt.'], [/S_y\(/, 'Wo schneidet die Parabel die y-Achse? Dort ist $x=0$.'], [/x_1/, 'Wo trifft die Parabel die x-Achse? Dort ist $y=0$.']],
  C03: [[/^Gleich/, 'Vergleiche die $y$-Werte in der Wertetabelle. Zwei davon sind gleich.'], [/frac/, 'Beide Punkte liegen gleich hoch. Die Symmetrieachse liegt genau in der Mitte: Addiere die $x$-Werte und teile durch $2$.'], [/^\$x=/, 'Die Symmetrieachse ist die senkrechte Gerade an dieser Stelle.'], [/^Nein/, 'Zwei Punkte legen nur die Symmetrieachse fest, nicht die ganze Parabel.']],
  C06: [[/geöffnet/, 'Lies den Scheitelpunkt ab und schau auf das Vorzeichen vor der Klammer.'], [/^Minimum/, 'Nach oben geöffnet: Der Scheitelpunkt ist der tiefste Punkt. Der Wert ist seine Höhe.'], [/^Maximum/, 'Nach unten geöffnet: Der Scheitelpunkt ist der höchste Punkt. Der Wert ist seine Höhe.'],
    [/^\$S\(/, 'Der größte oder kleinste Wert liegt im Scheitelpunkt. Du kennst ihn also schon.'], [/a\(x/, ABL.e], [/a\\cdot/, ABL.p], [/a\$$/, ABL.t], [/^\$a=/, ABL.l], [/^\$f/, ABL.g]],
  C08: [[/^\$f\(0\)/, 'Auf der y-Achse ist $x=0$. Setze $0$ für $x$ ein und rechne aus.'], [/S_y\(/, 'Schreibe das Ergebnis als Punkt auf.']],
  C09: [[/^\$(-?[\d{},]+)=.*x/, function (l, v) { return v ? KLAMMER(l, v) : 'Du kennst die Höhe und suchst die Stellen. Setze den Wert für $f(x)$ ein.'; }], [/^Zulässig/, 'In der Aufgabe steht, welche $x$ erlaubt sind. Vergleiche beide Lösungen damit.']],
  D02: [[/^\$f/, KLAMMER]],
  D03: [[/^\$f.*[+-][\d{},]+-[\d{},]+\)/, 'Halbiere in der Klammer die Zahl vor $x$ und quadriere sie. Addiere das Ergebnis und ziehe es gleich wieder ab.'], [/^\$f\(x\)=x\^2/, 'Halbiere die Zahl vor $x$ und quadriere sie. Addiere das Ergebnis und ziehe es gleich wieder ab.'], [/^\$f.*\(x\^2/, 'Klammere die Zahl vor $x^2$ aus den Summanden mit $x$ aus. Die letzte Zahl bleibt draußen.'], [/^\$f/, function (l, v) { return !/x\^2/.test(v) ? 'Fasse die Zahlen hinter der Klammer zusammen. Das ist die Scheitelpunktform.' : 'Die ersten drei Summanden sind eine binomische Formel. Schreibe sie als Klammer hoch $2$.' + (/\(x\^2/.test(v) ? ' Die abgezogene Zahl kommt aus der Klammer heraus. Multipliziere sie dabei mit dem Faktor davor.' : ''); }], [/^\$S\(/, 'Lies den Scheitelpunkt ab. In der Klammer dreht sich das Vorzeichen um.']],
  E01: [[/S\(/, 'Wo liegt der Scheitelpunkt und wohin ist die Parabel geöffnet?'], [/^Der Scheitelpunkt .*liegt/, 'Vergleiche die Höhe des Scheitelpunkts mit der x-Achse.'], [/^Zwei/, function (l, v, t) { return (t.giv.a > 0 ? 'Der Scheitelpunkt liegt unter der x-Achse und die Parabel ist nach oben geöffnet.' : 'Der Scheitelpunkt liegt über der x-Achse und die Parabel ist nach unten geöffnet.') + ' Sie schneidet die x-Achse links und rechts vom Scheitelpunkt.'; }], [/^Keine/, function (l, v, t) { return (t.giv.a > 0 ? 'Die Parabel ist nach oben geöffnet. Der Scheitelpunkt ist ihr tiefster Punkt und liegt schon über der x-Achse.' : 'Die Parabel ist nach unten geöffnet. Der Scheitelpunkt ist ihr höchster Punkt und liegt schon unter der x-Achse.') + ' Sie trifft die x-Achse nicht.'; }], [/^Eine/, 'Die Parabel berührt die x-Achse nur im Scheitelpunkt.']],
  E04: [[/^\$0=/, 'An einer Nullstelle ist $f(x)=0$. Setze also $0$ für $f(x)$ ein.'], [/^\$-.*=x/, 'Jetzt kommt die zweite Gleichung mit minus.']],
  E05: [[/^\$0=/, function (l, v) { return v ? '' : 'An einer Nullstelle ist $f(x)=0$. Setze also $0$ für $f(x)$ ein.'; }], [/^\$-?[\d{},]*x\^2.*=.*x/, 'Bringe zuerst alles auf eine Seite.']],
  E07: [[/^\$0=/, function (l, v) { return v ? '' : 'An einer Nullstelle ist $f(x)=0$. Setze also $0$ für $f(x)$ ein.'; }], [/^\$0\$ unter/, 'Die Wurzel aus $0$ ist $0$. Plus $0$ und minus $0$ ergeben dasselbe.']],
  E13: [[/waagerecht/, 'Alle Punkte mit dieser Höhe liegen auf einer waagerechten Geraden.'], [/x_1/, 'Wo trifft die Gerade die Parabel? Gehe von dort senkrecht zur x-Achse und lies ab.']],
  F01: [[/S\(/, ABL.a], [/^nach/, 'Wohin zeigt die Öffnung? Die Breite ist hier normal, deshalb ist $a=1$ oder $a=-1$.'], [/^\$f/, 'Setze alles in $a(x-d)^2+e$ ein. In der Klammer dreht sich das Vorzeichen um.']],
  F02: [[/a\\cdot/, 'Setze die Koordinaten des Punkts für $x$ und $y$ ein.'], [/^\$a=/, 'Rechne das Quadrat aus und teile beide Seiten durch diese Zahl.']],
  F05: [[/a\(x/, ABL.e], [/a\\cdot/, ABL.p], [/^\$a=/, ABL.l], [/a\$$/, ABL.t], [/^Probe/, SPIEGEL], [/^\$f\(x\)=.*\(/, ABL.g], [/^\$f\(x\)=/, ABL.g]],
  F06: [[/S\(/, ABL.a], [/^\$P\(/, 'Lies noch einen zweiten Punkt ab, der genau auf dem Gitter liegt.'], [/a\(x/, ABL.e], [/a\\cdot/, ABL.p], [/^\$a=/, ABL.l], [/a\$$/, ABL.t], [/^Probe/, SPIEGEL], [/^\$f/, ABL.g]],
  G01: [[/\(/, 'Suche die Punkte, an denen sich Gerade und Parabel treffen. Lies dort zuerst $x$ und dann $y$ ab.']],
  G02: [[/^\$f/, 'Setze den $x$-Wert von $P$ in die erste Funktion ein.'], [/^\$g/, 'Setze denselben $x$-Wert in die zweite Funktion ein.'], [/^Die Stelle/, 'Vergleiche zuerst beide Ergebnisse miteinander. Sind sie gleich, treffen sich die Graphen an dieser Stelle.'], [/^Die Höhe/, 'Vergleiche das Ergebnis dann mit dem $y$-Wert von $P$.'], [/./, 'Vergleiche beide Ergebnisse mit dem $y$-Wert von $P$.']],
  G03: [[/f\(x\)=g/, 'An einem Schnittpunkt haben beide Graphen denselben $y$-Wert. Setze deshalb die Funktionsgleichungen gleich.'], [/x\^2.*=.+/, function (l, v) { return /g\(x\)\$$/.test(v) ? 'Schreibe für $f(x)$ und $g(x)$ die Terme hin.' : ''; }], [/^Setze beide/, 'Die Gerade ist die einfachere Funktion. Mit ihr rechnest du schneller als mit der Parabel.'], [/^\$g\(/, 'So bekommst du den $y$-Wert zu dieser Stelle.'], [/S_1/, 'Schreibe $x$ und $y$ als Schnittpunkt auf.'], [/S_2/, 'Genauso entsteht der zweite Schnittpunkt.']],
  G04: [[/f\(x\)=g/, 'Gesucht sind die gemeinsamen Punkte. Dort haben beide Graphen denselben $y$-Wert. Setze deshalb die Funktionsgleichungen gleich.'], [/x\^2.*=.+/, function (l, v) { return /g\(x\)\$$/.test(v) ? 'Schreibe für $f(x)$ und $g(x)$ die Terme hin.' : ''; }], [/<0\$ unter/, 'Aus einer negativen Zahl kannst du keine Wurzel ziehen. Die Gleichung hat keine Lösung.'],
    [/Passante/, function (l, v) { return (v ? 'Keine Lösung bedeutet: kein gemeinsamer Punkt.' : 'Am Bild siehst du keinen gemeinsamen Punkt.') + ' Die Gerade geht an der Parabel vorbei. So eine Gerade heißt Passante.'; }],
    [/Tangente/, function (l, v) { return (v ? 'Eine Lösung bedeutet: ein gemeinsamer Punkt.' : 'Am Bild siehst du einen gemeinsamen Punkt.') + ' Die Gerade berührt die Parabel dort nur. So eine Gerade heißt Tangente.'; }],
    [/Sekante/, function (l, v) { return (v ? 'Zwei Lösungen bedeuten: zwei gemeinsame Punkte.' : 'Am Bild siehst du zwei gemeinsame Punkte.') + ' Die Gerade schneidet die Parabel. So eine Gerade heißt Sekante.'; }],
    [/B\(/, 'Setze die Lösung in die Gerade ein. So bekommst du den $y$-Wert des Berührpunkts.']],
  H05: [[/^\$x=/, 'Die Mitte des Bogens liegt bei $x=0$. Rechne halbe Breite minus Abstand vom Ende.'], [/^\$h/, 'Setze diese Stelle in $h(x)$ ein. Das Ergebnis ist die Höhe über dem Boden.'], [/cdot100/, 'Ziehe die Höhe der Fahrbahn ab. Rechne dann Meter in Zentimeter um.'], [/^Freie/, 'Schreibe das Ergebnis mit der Einheit auf.']],
  H08: [[/^Der höchste/, 'Der höchste Punkt ist der Scheitelpunkt. Lies ihn aus der Scheitelpunktform ab.'], [/^Nach/, 'Die erste Koordinate ist die Zeit, die zweite ist die Höhe.'], [/^Höhe beim/, 'Beim Start ist noch keine Zeit vergangen. Setze $0$ für $t$ ein.'], [/^Unterschied/, 'Ziehe die Höhe beim Start von der größten Höhe ab.'],
    [/\(t\^2/, 'Klammere die Zahl vor $t^2$ aus den Summanden mit $t$ aus.'], [/\(\(/, 'Ergänze quadratisch: Aus den Summanden mit $t$ wird eine Klammer hoch $2$ minus eine Zahl.'], [/^\$h\(t\)=/, 'Löse die äußere Klammer auf und fasse zusammen. Das ist die Scheitelpunktform.']],
  H09: [[/^Am Boden/, 'Am Boden ist die Höhe $0$. Setze also $0$ für $h(t)$ ein.'], [/^Setze die Zielhöhe/, 'Du suchst die Zeit zu einer bestimmten Höhe. Setze diese Höhe für $h(t)$ ein.'], [/^Bei null/, 'Die Gleichung liefert auch den Start. Danach ist nicht gefragt.'], [/^Nach/, 'Schreibe die Zeit mit der Einheit auf.'], [/Zeit/, 'Die Zeit beginnt erst beim Start. Eine negative Zeit passt nicht.']]
};
var VAR = function (t) { return t.typ === 'H09' ? '$t$' : '$x$'; };
var ALLE = [
  [/^Klammere/, function (l, v, t) { return 'Es gibt keine Zahl ohne ' + VAR(t) + '. In jedem Summanden steckt also ' + VAR(t) + '. Schreibe es vor die Klammer, der Rest bleibt in der Klammer stehen.'; }],
  [/^Ein Produkt/, function (l, v, t) { return 'Jetzt steht ein Produkt da: ' + VAR(t) + ' mal die Klammer.'; }],
  [/^\$[xt]_1=0\$ oder/, function (l, v, t) { return 'Der erste Faktor ist ' + VAR(t) + ' selbst. Er ist null, wenn ' + VAR(t).slice(0, -1) + '=0$ ist. Setze danach die Klammer gleich $0$.'; }],
  [/frac p2\\pm/, 'Schreibe die pq-Formel auf.'],
  [/p=.*q=/, function (l, v, t) { return 'Lies $p$ und $q$ mit ihren Vorzeichen ab: $p$ steht vor $' + (t.typ === 'H09' ? 't' : 'x') + '$, $q$ ist die Zahl allein.'; }],
  [/^\$[xt]_\{1;2\}=.*\^2-/, 'Setze $p$ und $q$ ein. Negative Zahlen stehen dabei in Klammern.'],
  [/^\$=.*\\pm\\sqrt/, 'Rechne unter der Wurzel zusammen.'],
  [/<0\$ unter/, 'Aus einer negativen Zahl kannst du keine Wurzel ziehen. Es gibt keine Nullstelle.'],
  [/^\$[xt]_1=(?!.*_2).+(=|\\approx)/, 'Ziehe die Wurzel. Die erste Lösung bekommst du mit plus.'],
  [/^\$[xt]_2=/, 'Die zweite Lösung bekommst du mit minus.'],
  [/^\$[xt]_1\\approx/, 'Rechne beide Werte mit dem Taschenrechner aus. Runde erst ganz am Ende.'],
  [/^\$x_1=[^,]*(\{,\}[^,]*)?\$$/, 'Plus $0$ und minus $0$ ergeben dasselbe. Es gibt nur eine Lösung.'],
  [/^\$[xt]_1=.*sqrt/, 'Einmal plus, einmal minus. Die Wurzel bleibt stehen, so ist das Ergebnis genau.'],
  [/^\$x\^2=/, 'Stelle so um, dass $x^2$ allein steht.'],
  [/^\$0=/, 'Bringe alles auf eine Seite, sodass links $0$ steht.']
];
function satz(t, l, v) {
  var op = v && /\| (.+)\$$/.exec(v);
  if (op && /sqrt/.test(op[1])) return 'Ziehe auf beiden Seiten die Wurzel. Die erste Lösung bekommst du mit plus.';
  if (op && !/^\$0=/.test(l)) return /^:/.test(op[1]) ? 'Teile beide Seiten durch $' + op[1].slice(1).replace(/[()]/g, '') + '$.' : 'Rechne auf beiden Seiten $' + op[1] + '$.';
  if (op) return /^:/.test(op[1]) ? 'Teile jeden Summanden durch $' + op[1].slice(1).replace(/[()]/g, '') + '$. Dann steht $' + (t.typ === 'H09' ? 't' : 'x') + '^2$ allein.' : 'Rechne auf beiden Seiten $' + op[1] + '$. Dann steht links $0$.';
  var L = (R[t.typ] || []).concat(ALLE), s = '';
  for (var i = 0; i < L.length && !s; i++) if (L[i][0].test(l)) s = typeof L[i][1] === 'function' ? L[i][1](l, v, t) : L[i][1];
  return s;
}
/* Eine Zeile mit Doppelpunkt gehört zur nächsten. In Wertetabellen stehen nach der ersten Stelle alle weiteren zusammen da */
function schritte(t) {
  var out = [], kopf = '', tab = { A05: 1, A10: 1, B09: 1 }[t.typ], stelle = 0;
  t.sol.forEach(function (l, i) {
    var s = satz(t, l, i ? t.sol[i - 1] : ''), wert = tab && /^\$f\(-?[\d{},]+\)/.test(l) && !/^\$d=/.test(t.sol[i - 1] || '');
    if (/:$/.test(l)) { kopf = s; return; }
    if (wert && ++stelle > 1) { if (stelle === 2) out.push({ bis: i + 1, satz: 'Rechne die anderen Stellen genauso. Gleicher Abstand vom Scheitelpunkt ergibt dieselbe Höhe.' }); else out[out.length - 1].bis = i + 1; return; }
    out.push({ bis: i + 1, satz: kopf || s }); kopf = '';
  });
  return out;
}
/* Zeichnen geht nicht am Bildschirm, verstehen lässt es sich hier trotzdem */
var DAZU = { 1: ['A05', 'B09', 'B08'], 2: ['B03'], 4: ['E05', 'E04'], 5: ['D03'] };
var typen = function (b) { var l = Q.typen(b); return M.types.filter(function (x) { return l.indexOf(x.id) >= 0 || (DAZU[b] || []).indexOf(x.id) >= 0; }).map(function (x) { return x.id; }); };
var stufe = function (id, d) { var D = Q.TYP[id]; return D && D.max !== undefined ? Math.min(d, D.max) : d; };
var eine = function (id, d, tr, seed) { return Q.TYP[id] ? Q.eine(id, d, tr, seed) : M.oneTask(id, d, tr, seed); };
var BLOCK = function (id) { for (var b = 1; b < 7; b++) if (typen(b).indexOf(id) >= 0) return b; return 0; };
return { BLOCK: BLOCK, PLAN: PLAN, frage: frage, antwort: antwort, schritte: schritte, typen: typen, stufe: stufe, eine: eine };
})();
if (typeof module !== 'undefined') module.exports = MTV;
