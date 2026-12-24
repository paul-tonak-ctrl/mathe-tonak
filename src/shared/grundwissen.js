/* mathe-tonak · Grundfertigkeiten zum Nachschlagen: unterstrichene Wörter in Aufgabe, Kasten und Hilfe öffnen ein kleines
   Fenster mit Erklärung, Beispiel und Übung (Paul, 22.12.2026). Aussehen in shared/grundwissen.css, braucht MTT und MTC.
   Welche Wörter bei welchem Aufgabentyp unterstrichen sind, legt das Thema fest (grundwissen.js des Themas):
     { D38: [{ wort: /…/, karte: d => 'klammern' }] }      karte liefert null, wenn es in dieser Stufe keinen Verweis gibt
   Nur am Bildschirm: Die Wörter stehen als <span> auf dem Blatt, unterstrichen wird nur über #pages, .help und das Fenster.
   Terme in der Schreibweise von shared/terme.js, damit test/shared/grundwissen.js jede Zeile nachrechnen kann. */
var MTW = (function () {
'use strict';
var TT = typeof MTT !== 'undefined' ? MTT : require('./terme.js');
var pm = function (a) { return (a < 0 ? ' - ' : ' + ') + Math.abs(a); };
var glied = function (a) { return (a < 0 ? ' - ' : ' + ') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + 'x'; };
var nz = function (R, m) { return R.sign() * R.int(1, m); };

function zweiKlammern(p, q, r) {
  var P = p === 1 ? '' : p, s = p * r + q;
  return { auftrag: 'Multipliziere aus und fasse zusammen.', qs: '(' + P + 'x' + pm(q) + ')(x' + pm(r) + ')',
    ss: [P + 'x^{2}' + glied(p * r) + glied(q) + pm(q * r), P + 'x^{2}' + (s ? glied(s) : '') + pm(q * r)] };
}
var ggt = function (a, b) { a = Math.abs(a); b = Math.abs(b); return b ? ggt(b, a % b) : a; };
var kl = function (a) { return a < 0 ? '(' + a + ')' : String(a); }, S = function (t) { return '$' + t + '$'; };
var strich = function (a) { return '\\quad |' + (a < 0 ? '+' : '-') + Math.abs(a); }, vz = function (a) { return (a < 0 ? '-' : '+') + Math.abs(a); };
/* Steigung durch P(a|b) und Q(c|d) */
function steig(a, b, c, d) {
  var o = d - b, u = c - a, m = o / u;
  return { auftrag: 'Berechne die Steigung der Geraden durch $P(' + a + '|' + b + ')$ und $Q(' + c + '|' + d + ')$.', punkte: [a, b, c, d], vor: 'm', ss: ['frac(' + d + ' - ' + kl(b) + ', ' + c + ' - ' + kl(a) + ')', 'frac(' + o + ', ' + u + ')', String(m)],
    satz: ['Setze die Punkte ein. Negative Zahlen kommen in Klammern.', 'Rechne oben und unten getrennt aus.', 'Teile.'] };
}
/* Gleichungen: gl = Aufgabe, z = Zeilen (beides TeX), x = Lösungen, wert(x) = linke minus rechte Seite */
function gerade(m, x, y) {
  var p = m * x, n = y - p;
  return { auftrag: 'Eine Gerade hat die Steigung ' + S(m) + ' und geht durch ' + S('P(' + x + '|' + y + ')') + '. Berechne ' + S('n') + '.', z: ['y=' + m + 'x+n', y + '=' + m + '\\cdot ' + kl(x) + '+n', y + '=' + p + '+n' + strich(p), 'n=' + n], x: [n], wert: function (n) { return m * x + n - y; },
    satz: ['Schreibe die Gleichung mit der Steigung auf.', 'Setze die Koordinaten des Punkts für $x$ und $y$ ein.', 'Rechne das Produkt aus. Bringe die Zahl dann auf die andere Seite.', 'Das ist der y-Achsenabschnitt.'] };
}
function lin(a, b, c) {
  return { auftrag: 'Löse die Gleichung.', gl: a + 'x' + vz(b) + '=' + c, z: [a + 'x' + vz(b) + '=' + c + strich(b), a + 'x=' + (c - b) + '\\quad |{:}\\,' + a, 'x=' + (c - b) / a], x: [(c - b) / a], wert: function (x) { return a * x + b - c; },
    satz: ['Bringe die ' + S(b) + ' auf die andere Seite.', 'Teile durch die Zahl vor $x$.', 'Das ist die Lösung.'] };
}
function quad(a, w) {
  w = Math.abs(w); var c = a * w * w;
  return { auftrag: 'Löse die Gleichung.', gl: a + 'x^2-' + c + '=0', z: [a + 'x^2-' + c + '=0\\quad |+' + c, a + 'x^2=' + c + '\\quad |{:}\\,' + a, 'x^2=' + w * w + '\\quad |\\sqrt{\\ }', 'x_1=' + w + ',\\; x_2=-' + w], x: [w, -w], wert: function (x) { return a * x * x - c; },
    satz: ['Bringe die Zahl ohne $x$ auf die andere Seite.', 'Teile durch die Zahl vor $x^2$.', 'Ziehe die Wurzel. Denk an beide Vorzeichen.', 'Das sind die beiden Lösungen.'] };
}
function produkt(a, b) {
  return { auftrag: 'Löse die Gleichung.', gl: '(x' + vz(-a) + ')\\cdot (x' + vz(-b) + ')=0', z: ['x' + vz(-a) + '=0\\;\\text{ oder }\\;x' + vz(-b) + '=0', 'x_1=' + a + ',\\; x_2=' + b], x: [a, b], wert: function (x) { return (x - a) * (x - b); },
    satz: ['Setze jeden Faktor gleich $0$.', 'Löse beide Gleichungen einzeln.'] };
}
/* 0 = x² + px + q mit den ganzen Lösungen m − w und m + w */
function pqF(m, w) {
  var p = -2 * m, q = m * m - w * w, gl = 'x^2' + (p ? glied(p).replace(/ /g, '') : '') + vz(q) + '=0';
  return { auftrag: 'Löse die Gleichung.', gl: gl, z: ['p=' + p + ',\\quad q=' + q, 'x_{1,2}=-\\frac{p}{2}\\pm\\sqrt{\\left(\\frac{p}{2}\\right)^2-q}', 'x_{1,2}=' + m + '\\pm\\sqrt{' + kl(-m) + '^2-' + kl(q) + '}', 'x_{1,2}=' + m + '\\pm\\sqrt{' + w * w + '}', 'x_1=' + (m - w) + ',\\; x_2=' + (m + w)], x: [m - w, m + w], wert: function (x) { return x * x + p * x + q; },
    satz: ['Lies $p$ und $q$ mit dem Vorzeichen ab. $p$ steht vor $x$, $q$ ist die Zahl ohne $x$.', 'Schreibe die Formel auf.', 'Setze ein. ' + S('-\\frac{p}{2}') + ' ist hier ' + S(m) + '.', 'Rechne die Zahl unter der Wurzel aus.', 'Rechne einmal mit Minus und einmal mit Plus.'] };
}
function vorherAusklammern(b) {
  return { auftrag: 'Löse die Gleichung.', gl: 'x^2' + vz(-b) + 'x=0', z: ['x\\cdot (x' + vz(-b) + ')=0', 'x=0\\;\\text{ oder }\\;x' + vz(-b) + '=0', 'x_1=0,\\; x_2=' + b], x: [0, b], wert: function (x) { return x * x - b * x; },
    satz: ['Klammere $x$ aus. Jetzt steht links ein Produkt.', 'Setze jeden Faktor gleich $0$.', 'Löse beide Gleichungen einzeln. Die Lösung $x=0$ gehört dazu.'] };
}
/* Rechnungen mit Dezimalzahlen: gl = Aufgabe, kette = Zeilen mit „=“ davor, z mit wahr = jede Zeile ist eine wahre Gleichung (alles TeX) */
var de = function (v) { return String(+v.toFixed(6)).replace('.', '{,}'); };
function proz(p, zurueck) {
  return zurueck ? { auftrag: 'Schreibe in Prozent.', gl: de(p / 100), kette: [de(p / 100) + '\\cdot 100\\,\\%', de(p) + '\\,\\%'], satz: ['Multipliziere mit $100$.', 'Das Komma rückt zwei Stellen nach rechts.'] } :
    { auftrag: 'Schreibe als Dezimalzahl.', gl: de(p) + '\\,\\%', kette: ['\\frac{' + de(p) + '}{100}', de(p / 100)], satz: ['Teile die Prozentzahl durch $100$.', 'Das Komma rückt zwei Stellen nach links.'] };
}
function minusP(b, n) {
  return { auftrag: 'Berechne ohne Minus im Exponenten.', gl: b + '^{-' + n + '}', kette: (n > 1 ? ['\\frac{1}{' + b + '^{' + n + '}}'] : []).concat('\\frac{1}{' + Math.pow(b, n) + '}'), satz: ['Bilde den Kehrwert. Der Exponent wird dadurch positiv.', 'Rechne die Potenz im Nenner aus.'].slice(0, n > 1 ? 2 : 1) };
}
function erstP(a, b, n) {
  return { auftrag: 'Berechne.', gl: a + '\\cdot ' + b + '^{' + n + '}', kette: [a + '\\cdot ' + Math.pow(b, n), String(a * Math.pow(b, n))], satz: ['Rechne zuerst die Potenz aus: ' + S(b + '^{' + n + '}=' + Math.pow(b, n)) + '.', 'Multipliziere danach mit der Zahl davor.'] };
}
function wurz(b, n) {
  var p = de(Math.pow(b, n)), w = '\\sqrt' + (n > 2 ? '[' + n + ']' : '') + '{' + p + '}';
  return { auftrag: 'Berechne die positive Zahl $b$.', gl: 'b^{' + n + '}=' + p, z: ['b=' + w, 'b=' + de(b)], wahr: { b: b }, satz: [n === 2 ? 'Der Exponent ist $2$. Ziehe die Quadratwurzel.' : 'Der Exponent ist ' + S(n) + '. Ziehe die ' + (n === 3 ? 'dritte' : 'vierte') + ' Wurzel.', 'Probe: ' + S(de(b) + '^{' + n + '}=' + p) + '.'] };
}
function dezE(b, m, n) {
  var w = '\\sqrt' + (n > 2 ? '[' + n + ']' : '') + '{' + (m > 1 ? b + '^{' + m + '}' : b) + '}', q = '\\frac{' + m + '}{' + n + '}';
  return { auftrag: 'Schreibe als Wurzel und berechne.', gl: b + '^{' + de(m / n) + '}', kette: [b + '^{' + q + '}', w, de(Math.pow(b, m / n))], satz: ['Schreibe den Exponenten als Bruch: ' + S(de(m / n) + '=' + q) + '.', n === 2 ? 'Der Nenner $2$ bedeutet Quadratwurzel.' : 'Der Nenner ' + S(n) + ' bedeutet ' + (n === 4 ? 'vierte' : 'fünfte') + ' Wurzel.', 'Rechne aus.'] };
}
function dezT(q, t) {
  var s = Number.isInteger(+(t * 10).toFixed(6)) ? 10 : 100;
  return { auftrag: 'Berechne ohne Taschenrechner.', gl: '\\frac{' + de(q * t) + '}{' + de(t) + '}', kette: ['\\frac{' + de(q * t * s) + '}{' + de(t * s) + '}', de(q)], satz: ['Multipliziere oben und unten mit ' + S(s) + '. Dann steht unten eine ganze Zahl.', 'Teile.'] };
}
function minH(m) {
  return { auftrag: 'Rechne in Stunden um.', gl: m + '\\,\\text{min}', kette: ['\\frac{' + m + '}{60}\\,\\text{h}', de(m / 60) + '\\,\\text{h}'], satz: ['Teile durch $60$, denn eine Stunde hat $60$ Minuten.', 'Rechne aus.'] };
}
function potP(b, m, n) {
  var B = Math.pow(b, m);
  return { auftrag: 'Schreibe als Potenz mit der Basis ' + S(b) + '.', gl: B + '^{' + n + '}', kette: ['(' + b + '^{' + m + '})^{' + n + '}', b + '^{' + m + '\\cdot ' + n + '}', b + '^{' + m * n + '}'], satz: ['Schreibe ' + S(B) + ' als Potenz von ' + S(b) + '.', 'Multipliziere die Exponenten.', 'Rechne den Exponenten aus.'] };
}
function logG(b, x) {
  var y = Math.pow(b, x);
  return { auftrag: 'Löse die Gleichung.', gl: b + '^x=' + y, z: ['x=\\log_{' + b + '}(' + y + ')', 'x=' + x], wahr: { x: x }, satz: ['Schreibe den Exponenten als Logarithmus. Die Basis bleibt unten stehen.', S(b) + ' hoch wie viel ergibt ' + S(y) + '? Es ist ' + S(b + '^{' + x + '}=' + y) + '.'] };
}
var ohne = function (g) { delete g.satz; return g; };
/* titel, kurz (Sätze), bsp: [{ auftrag, qs, ss, satz (je Zeile einer) }], ueben(R, k), typ und d = Aufgabentyp und Stufe im Thema Terme, sonst blatt = [Thema, Blattnummer], ohne beides kein Link, gesetze = alle Potenzgesetze zeigen */
var KARTEN = {
  klammer: { titel: 'Ausmultiplizieren', typ: 'T3', kurz: ['Ausmultiplizieren heißt: Du löst die Klammer auf. Multipliziere dazu den Faktor vor der Klammer mit jedem Summanden in der Klammer.'],
    bsp: [{ auftrag: 'Multipliziere aus.', qs: '7x(x - 2)', ss: ['7x * x - 7x * 2', '7x^{2} - 14x'], satz: ['Multipliziere $7x$ mit $x$ und mit $2$. Das Minus bleibt stehen.', 'Rechne beide Produkte aus.'] }],
    ueben: function (R) { var a = R.int(2, 9), b = nz(R, 9); return { auftrag: 'Multipliziere aus.', qs: a + 'x(x' + pm(b) + ')', ss: [a + 'x * x' + (b < 0 ? ' - ' : ' + ') + a + 'x * ' + Math.abs(b), a + 'x^{2}' + glied(a * b)] }; } },
  klammern: { titel: 'Ausmultiplizieren', typ: 'T4', kurz: ['Ausmultiplizieren heißt: Du löst die Klammern auf. Multipliziere dazu jeden Summanden der ersten Klammer mit jedem Summanden der zweiten.', 'Das Vorzeichen gehört immer dazu.'],
    bsp: [{ auftrag: 'Multipliziere aus und fasse zusammen.', qs: '(x + 10)(x - 2)', ss: ['x * x - x * 2 + 10 * x - 10 * 2', 'x^{2} - 2x + 10x - 20', 'x^{2} + 8x - 20'],
      satz: ['Erst $x$ mit beiden Summanden der zweiten Klammer, dann $10$ mit beiden.', 'Rechne die vier Produkte aus.', 'Fasse $-2x$ und $10x$ zusammen.'] }],
    ueben: function (R) { return zweiKlammern(1, nz(R, 9), nz(R, 9)); } },
  klammern2: { titel: 'Ausmultiplizieren', typ: 'T4', kurz: ['Ausmultiplizieren heißt: Du löst die Klammern auf. Multipliziere dazu jeden Summanden der ersten Klammer mit jedem Summanden der zweiten.', 'Das Vorzeichen gehört immer dazu.'],
    bsp: [{ auftrag: 'Multipliziere aus und fasse zusammen.', qs: '(6x + 1)(x - 2)', ss: ['6x * x - 6x * 2 + 1 * x - 1 * 2', '6x^{2} - 12x + x - 2', '6x^{2} - 11x - 2'],
      satz: ['Erst $6x$ mit beiden Summanden der zweiten Klammer, dann $1$ mit beiden.', 'Rechne die vier Produkte aus.', 'Fasse $-12x$ und $x$ zusammen.'] }],
    ueben: function (R) { return zweiKlammern(R.int(2, 5), nz(R, 9), nz(R, 9)); } },
  bruch: { titel: 'Potenzgesetze: Bruch als Potenz', typ: 'T10', gesetze: true, kurz: ['Ein Bruch mit einer Potenz im Nenner lässt sich ohne Bruch schreiben: $\\frac{1}{x^n}=x^{-n}$. Der Exponent wird dabei negativ.'],
    bsp: [{ auftrag: 'Schreibe als Potenz.', qs: 'frac(3, x^{5})', ss: ['3 * frac(1, x^{5})', '3x^{-5}'], satz: ['Ziehe die $3$ als Faktor vor den Bruch.', 'Schreibe den Bruch als Potenz. Die $3$ bleibt stehen.'] }],
    ueben: function (R, k) {
      var a = R.int(2, 9), n = R.int(2, 7), b = 'frac(' + a + ', x^{' + n + '})', p = a + 'x^{-' + n + '}';
      return k % 2 ? { auftrag: 'Schreibe als Bruch.', qs: p, ss: [b] } : { auftrag: 'Schreibe als Potenz.', qs: b, ss: [p] };
    } },
  teilen: { titel: 'Potenzgesetze: Potenzen teilen', typ: 'T10', gesetze: true, kurz: ['Beim Teilen ziehst du die Exponenten voneinander ab: $\\frac{x^m}{x^n}=x^{m-n}$.', 'Steht im Zähler nur eine Zahl, wird der Exponent negativ: $\\frac{1}{x^n}=x^{-n}$.'],
    bsp: [{ auftrag: 'Schreibe ohne Bruch.', qs: 'frac(x^{9} + 6, x^{4})', ss: ['frac(x^{9}, x^{4}) + frac(6, x^{4})', 'x^{9 - 4} + 6x^{-4}', 'x^{5} + 6x^{-4}'],
      satz: ['Teile jeden Summanden im Zähler durch den Nenner.', 'Ziehe die Exponenten ab. Schreibe den zweiten Bruch als Potenz.', 'Rechne den Exponenten aus.'] }],
    ueben: function (R) {
      var n = R.int(2, 5), m = n + R.int(2, 4), a = R.int(2, 9), N = 'x^{' + n + '}';
      return { auftrag: 'Schreibe ohne Bruch.', qs: 'frac(x^{' + m + '} + ' + a + ', ' + N + ')', ss: ['frac(x^{' + m + '}, ' + N + ') + frac(' + a + ', ' + N + ')', 'x^{' + (m - n) + '} + ' + a + 'x^{-' + n + '}'] };
    } },
  wurzel: { titel: 'Potenzgesetze: Wurzel als Potenz', typ: 'T12', d: 1, gesetze: true, kurz: ['Jede Wurzel ist eine Potenz mit einem Bruch im Exponenten: $\\sqrt{x}=x^{\\frac{1}{2}}$.', 'Allgemein gilt $\\sqrt[n]{x^m}=x^{\\frac{m}{n}}$. Der Exponent $m$ steht im Zähler, die Zahl an der Wurzel im Nenner.'],
    bsp: [{ auftrag: 'Schreibe als Potenz.', qs: 'root(5, x^{3})', ss: ['x^{frac(3,5)}'], satz: ['Der Exponent $3$ kommt in den Zähler, die $5$ von der Wurzel in den Nenner.'] },
      { auftrag: 'Schreibe mit Wurzel.', qs: 'x^{frac(2,3)}', ss: ['root(3, x^{2})'], satz: ['Der Nenner $3$ sagt, welche Wurzel es ist. Der Zähler $2$ ist der Exponent unter der Wurzel.'] },
      { auftrag: 'Schreibe mit Wurzel.', qs: 'x^{-frac(1,3)}', ss: ['frac(1, x^{frac(1,3)})', 'frac(1, root(3, x))'], satz: ['Das Minus im Exponenten bringt die Potenz in den Nenner.', 'Der Exponent $\\frac{1}{3}$ ist die dritte Wurzel.'] }],
    ueben: function (R, k) {
      var a = R.int(2, 9), n = R.int(4, 7), m = R.pick([2, 3, 4, 5, 6].filter(function (z) { return z < n && ggt(z, n) === 1 && !(z === 3 && n === 5); }));
      var e = 'x^{frac(' + m + ',' + n + ')}', w = 'root(' + n + ', x^{' + m + '})', p = 'x^{frac(1,' + n + ')}', v = 'root(' + n + ', x)';
      return [{ auftrag: 'Schreibe als Potenz.', qs: w, ss: [e] }, { auftrag: 'Schreibe mit Wurzel.', qs: e, ss: [w] }, { auftrag: 'Schreibe als Potenz.', qs: a + ' * ' + v, ss: [a + p] },
        { auftrag: 'Schreibe mit Wurzel.', qs: a + 'x^{-frac(1,' + n + ')}', ss: ['frac(' + a + ', ' + p + ')', 'frac(' + a + ', ' + v + ')'] }][k % 4];
    } },
  kuerzen: { titel: 'Brüche kürzen', typ: 'T1', kurz: ['Kürzen heißt: Du teilst Zähler und Nenner durch dieselbe Zahl. Der Wert bleibt gleich.', 'Eine ganze Zahl multiplizierst du nur mit dem Zähler.'],
    bsp: [{ auftrag: 'Multipliziere und kürze.', qs: '9 * frac(5, 6)', ss: ['frac(9 * 5, 6)', 'frac(45, 6)', 'frac(15, 2)'], satz: ['Multipliziere die $9$ mit dem Zähler.', 'Rechne den Zähler aus.', 'Teile Zähler und Nenner durch $3$.'] }],
    ueben: function (R) { for (;;) { var a = R.int(2, 9), z = R.int(1, 7), n = R.int(3, 10), g = ggt(a * z, n); if (ggt(z, n) === 1 && g > 1 && g < n) return { auftrag: 'Multipliziere und kürze.', qs: a + ' * frac(' + z + ', ' + n + ')', ss: ['frac(' + a * z + ', ' + n + ')', 'frac(' + a * z / g + ', ' + n / g + ')'] }; } } },
  nenner: { titel: 'Gemeinsamer Nenner', typ: 'T1', kurz: ['Brüche kannst du erst addieren oder subtrahieren, wenn sie denselben Nenner haben.', 'Erweitere dazu beide Brüche. Rechne danach nur mit den Zählern.'],
    bsp: [{ auftrag: 'Berechne.', qs: 'frac(3, 4) - frac(2, 5)', ss: ['frac(15, 20) - frac(8, 20)', 'frac(7, 20)'], satz: ['Der gemeinsame Nenner ist $20$. Erweitere den ersten Bruch mit $5$ und den zweiten mit $4$.', 'Subtrahiere die Zähler. Der Nenner bleibt.'] },
      { auftrag: 'Berechne.', qs: 'frac(5, 6) - 2', ss: ['frac(5, 6) - frac(12, 6)', '-frac(7, 6)'], satz: ['Schreibe die $2$ als Bruch mit dem Nenner $6$.', 'Subtrahiere die Zähler.'] }],
    ueben: function (R) { for (;;) { var a = R.int(1, 5), b = R.int(2, 7), c = R.int(1, 5), e = R.int(2, 7), z = a * e - c * b; if (a < b && c < e && ggt(a, b) === 1 && ggt(c, e) === 1 && ggt(b, e) === 1 && z && ggt(z, b * e) === 1) return { auftrag: 'Berechne.', qs: 'frac(' + a + ', ' + b + ') - frac(' + c + ', ' + e + ')', ss: ['frac(' + a * e + ', ' + b * e + ') - frac(' + c * b + ', ' + b * e + ')', (z < 0 ? '-' : '') + 'frac(' + Math.abs(z) + ', ' + b * e + ')'] }; } } },
  nennerx: { titel: 'Gemeinsamer Nenner', typ: 'T1', kurz: ['Brüche kannst du erst subtrahieren, wenn sie denselben Nenner haben.', 'Multipliziere die beiden Nenner miteinander. Das ist immer ein gemeinsamer Nenner. Jeder Zähler wird dabei mit dem anderen Nenner multipliziert.'],
    bsp: [{ auftrag: 'Schreibe als einen Bruch.', qs: 'frac(1, x) - frac(1, 3)', ss: ['frac(3, 3x) - frac(x, 3x)', 'frac(3 - x, 3x)'], satz: ['Der gemeinsame Nenner ist $3x$. Erweitere den ersten Bruch mit $3$ und den zweiten mit $x$.', 'Subtrahiere die Zähler. Der Nenner bleibt.'] }],
    ueben: function (R) { var a = R.int(2, 9), n = R.int(2, 9); return { auftrag: 'Schreibe als einen Bruch.', qs: 'frac(' + a + ', x) - frac(1, ' + n + ')', ss: ['frac(' + a * n + ', ' + n + 'x) - frac(x, ' + n + 'x)', 'frac(' + a * n + ' - x, ' + n + 'x)'] }; } },
  binom: { titel: 'Klammer mit Quadrat auflösen', typ: 'T6', kurz: ['Hier hilft die erste binomische Formel: $(a+b)^2=a^2+2ab+b^2$.', 'Steht ein Minus in der Klammer, gilt $(a-b)^2=a^2-2ab+b^2$.'],
    bsp: [{ auftrag: 'Löse die Klammer auf.', qs: '(10 + x)^{2}', ss: ['10^{2} + 2 * 10 * x + x^{2}', '100 + 20x + x^{2}'], satz: ['Setze $a=10$ und $b=x$ in die Formel ein.', 'Rechne aus. Der mittlere Summand gehört immer dazu.'] }],
    ueben: function (R) { var a = R.int(2, 9), m = R.f() < .4, z = m ? ' - ' : ' + '; return { auftrag: 'Löse die Klammer auf.', qs: '(' + a + z + 'x)^{2}', ss: [a + '^{2}' + z + '2 * ' + a + ' * x + x^{2}', a * a + z + 2 * a + 'x + x^{2}'] }; } },
  binom3: { titel: 'Dritte binomische Formel', typ: 'T7', kurz: ['Zwei Quadrate mit Minus dazwischen lassen sich als Produkt schreiben: $a^2-b^2=(a+b)\\cdot (a-b)$.'],
    bsp: [{ auftrag: 'Schreibe als Produkt.', qs: 'x^{2} - 49', ss: ['x^{2} - 7^{2}', '(x + 7)(x - 7)'], satz: ['Schreibe $49$ als Quadrat.', 'Setze $a=x$ und $b=7$ in die Formel ein.'] }],
    ueben: function (R) { var a = R.pick([2, 3, 4, 5, 6, 8, 9, 10]); return { auftrag: 'Schreibe als Produkt.', qs: 'x^{2} - ' + a * a, ss: ['x^{2} - ' + a + '^{2}', '(x + ' + a + ')(x - ' + a + ')'] }; } },
  ausklammern: { titel: 'Ausklammern', typ: 'T5', d: 1, kurz: ['Ausklammern ist das Gegenteil von Ausmultiplizieren. Was in jedem Summanden als Faktor steckt, kommt vor die Klammer.', 'In der Klammer steht, was übrig bleibt.'],
    bsp: [{ auftrag: 'Klammere aus.', qs: '7x + x^{2}', ss: ['x * 7 + x * x', 'x * (7 + x)'], satz: ['In beiden Summanden steckt der Faktor $x$.', 'Schreibe $x$ vor die Klammer.'] },
      { auftrag: 'Klammere aus.', qs: '6x^{3} - 54x', ss: ['6x * x^{2} - 6x * 9', '6x * (x^{2} - 9)'], satz: ['In beiden Summanden steckt der Faktor $6x$.', 'Schreibe $6x$ vor die Klammer.'] }],
    ueben: function (R, k) {
      var a = R.int(2, 9), b = R.int(2, 9), z = R.sign() < 0 ? ' - ' : ' + ';
      return k % 2 ? { auftrag: 'Klammere aus.', qs: a + 'x^{3}' + z + a * b + 'x', ss: [a + 'x * x^{2}' + z + a + 'x * ' + b, a + 'x * (x^{2}' + z + b + ')'] } : { auftrag: 'Klammere aus.', qs: a + 'x' + z + 'x^{2}', ss: ['x * ' + a + z + 'x * x', 'x * (' + a + z + 'x)'] };
    } },
  einsetzen: { titel: 'Negative Zahlen einsetzen', typ: 'T13', kurz: ['Setzt du eine negative Zahl ein, kommt sie in Klammern. Sonst gehen Vorzeichen verloren.', 'Es gilt $(-3)^2=9$, denn Minus mal Minus ist Plus. Ohne Klammer gehört das Minus nicht zum Quadrat: $-3^2=-9$.'],
    bsp: [{ auftrag: 'Setze $x=-5$ ein und berechne.', qs: 'x^{2} - 10x', env: { x: '-5' }, ss: ['(-5)^{2} - 10 * (-5)', '25 + 50', '75'], satz: ['Ersetze jedes $x$ durch $(-5)$.', 'Rechne erst das Quadrat und das Produkt aus.', 'Addiere.'] }],
    ueben: function (R) { var x = -R.int(2, 6), a = R.pick([1, 2, 3]), b = nz(R, 6), A = a === 1 ? '' : a, q = a * x * x, r = b * x; return { auftrag: 'Setze $x=' + x + '$ ein und berechne.', qs: A + 'x^{2}' + glied(b), env: { x: String(x) }, ss: [(a === 1 ? '' : a + ' * ') + '(' + x + ')^{2}' + pm(b) + ' * (' + x + ')', q + pm(r), String(q + r)] }; } },
  steigung: { titel: 'Steigung aus zwei Punkten', blatt: [7, '219690'], kurz: ['Für die Steigung einer Geraden teilst du den Unterschied der y-Werte durch den Unterschied der x-Werte: $m=\\frac{y_2-y_1}{x_2-x_1}$.', 'Ziehe oben und unten in derselben Reihenfolge ab.'],
    bsp: [steig(-1, 6, 2, -3)], ueben: function (R) { for (;;) { var a = R.int(-5, 4), n = R.int(1, 5), m = nz(R, 4), b = R.int(-6, 6); if (Math.abs(b + m * n) < 12) { var s = steig(a, b, a + n, b + m * n); delete s.satz; return s; } } } },
  nberechnen: { titel: 'Den y-Achsenabschnitt n berechnen', blatt: [7, '229638'], kurz: ['Kennst du die Steigung $m$ und einen Punkt der Geraden, fehlt in $y=mx+n$ nur noch $n$.', 'Setze $m$ und die Koordinaten des Punkts ein. Löse dann nach $n$ auf.'],
    bsp: [gerade(3, 5, 7)], ueben: function (R) { for (;;) { var m = nz(R, 5), x = nz(R, 5), y = R.int(-9, 9), g = gerade(m, x, y); if (Math.abs(m) > 1 && y !== m * x) { delete g.satz; return g; } } } },
  linear: { titel: 'Lineare Gleichung lösen', blatt: [7, '120210'], kurz: ['Bringe zuerst die Zahl ohne $x$ auf die andere Seite. Teile danach durch die Zahl vor $x$.', 'Rechne auf beiden Seiten immer dasselbe.'],
    bsp: [lin(3, -5, 7)], ueben: function (R) { for (;;) { var a = R.int(2, 6), b = nz(R, 9), x = nz(R, 6), g = lin(a, b, a * x + b); if (Math.abs(a * x + b) < 30) { delete g.satz; return g; } } } },
  quadrat: { titel: 'Gleichung mit x² lösen', blatt: [1, '285557'], kurz: ['Löse zuerst nach $x^2$ auf. Ziehe dann die Wurzel.', 'Es gibt zwei Lösungen, denn $3^2=9$ und $(-3)^2=9$. Steht rechts eine negative Zahl, gibt es keine Lösung.'],
    bsp: [quad(5, -7)], ueben: function (R) { for (;;) { var g = quad(R.int(2, 6), R.int(2, 9)); delete g.satz; return g; } } },
  pq: { titel: 'pq-Formel', blatt: [1, '571111'], kurz: ['Mit der pq-Formel löst du Gleichungen der Form $x^2+px+q=0$: $x_{1,2}=-\\frac{p}{2}\\pm\\sqrt{\\left(\\frac{p}{2}\\right)^2-q}$.', 'Vor $x^2$ darf keine Zahl mehr stehen. Teile sonst zuerst die ganze Gleichung durch diese Zahl.', 'Ist die Zahl unter der Wurzel negativ, gibt es keine Lösung. Ist sie $0$, gibt es genau eine.'],
    bsp: [pqF(5, 2)], ueben: function (R) { for (;;) { var m = nz(R, 6), w = R.int(1, 5); if (Math.abs(m) !== w) return ohne(pqF(m, w)); } } },
  nullprodukt: { titel: 'Satz vom Nullprodukt', blatt: [1, '142781'], kurz: ['Ein Produkt ist genau dann $0$, wenn mindestens ein Faktor $0$ ist.', 'Setze deshalb jeden Faktor einzeln gleich $0$. Ausmultiplizieren brauchst du nicht.', 'Steht noch kein Produkt da, hat aber jeder Summand ein $x$? Dann klammere zuerst $x$ aus. Danach hilft der Satz vom Nullprodukt.'],
    bsp: [produkt(-7, 9), vorherAusklammern(12)], ueben: function (R, k) { if (k % 2) { var v = vorherAusklammern(nz(R, 9)); if (Math.abs(v.x[1]) === 1) v = vorherAusklammern(5); delete v.satz; return v; } for (;;) { var a = nz(R, 9), b = nz(R, 9); if (a !== b) { var g = produkt(a, b); delete g.satz; return g; } } } }
};
Object.assign(KARTEN, {
  prozent: { titel: 'Prozent als Dezimalzahl', kurz: ['Prozent heißt „von hundert“. Teile die Zahl vor dem Prozentzeichen durch $100$, dann hast du die Dezimalzahl.'],
    bsp: [proz(97), proz(8.25)], ueben: function (R, k) { return ohne(proz(R.pick([3, 4, 6, 9, 13, 17, 24, 45, 60, 1.5, 3.5, 0.8, 130, 250]), k % 2)); } },
  minuspotenz: { titel: 'Potenzgesetze: Minus im Exponenten', typ: 'T10', gesetze: true, kurz: ['Ein Minus im Exponenten bedeutet Kehrwert: $b^{-n}=\\frac{1}{b^n}$. Das Ergebnis wird dadurch nicht negativ.'],
    bsp: [minusP(6, 2), { auftrag: 'Berechne ohne Minus im Exponenten.', gl: '0{,}5^{-4}', kette: ['(\\frac{1}{2})^{-4}', '2^{4}', '16'], satz: ['Schreibe $0{,}5$ als Bruch.', 'Der Kehrwert von $\\frac{1}{2}$ ist $2$. Das Minus fällt weg.', 'Rechne die Potenz aus.'] }],
    ueben: function (R) { return ohne(minusP(R.int(2, 10), R.int(1, 3))); } },
  dezimalexponent: { titel: 'Dezimalzahl im Exponenten', typ: 'T12', d: 1, gesetze: true, kurz: ['Schreibe die Dezimalzahl im Exponenten zuerst als Bruch und kürze ihn. Der Bruch wird dann zur Wurzel: $b^{\\frac{m}{n}}=\\sqrt[n]{b^m}$.', 'Der Nenner sagt, welche Wurzel es ist. Der Zähler ist der Exponent unter der Wurzel.'],
    bsp: [dezE(32, 1, 5), dezE(4, 5, 2)], ueben: function (R) { return ohne(dezE.apply(null, R.pick([[36, 1, 2], [49, 1, 2], [64, 1, 2], [81, 1, 2], [100, 1, 2], [16, 1, 4], [81, 1, 4], [243, 1, 5], [100, 3, 2], [16, 3, 4], [32, 2, 5], [32, 3, 5]]))); } },
  potenzzuerst: { titel: 'Erst die Potenz, dann mal', kurz: ['Der Exponent gehört nur zu der Zahl, an der er steht. Rechne deshalb zuerst die Potenz aus und multipliziere danach.', 'Bei $5\\cdot 3^2$ darfst du also nicht mit $15^2$ rechnen.'],
    bsp: [erstP(5, 3, 2)], ueben: function (R) { var b = R.pick([2, 3, 4, 5, 10]); return ohne(erstP(R.int(2, 9), b, R.int(2, b > 3 ? 2 : 4))); } },
  wurzelziehen: { titel: 'Wurzel ziehen', kurz: ['Kennst du $b^2$, bekommst du $b$ mit der Quadratwurzel. Bei $b^3$ nimmst du die dritte Wurzel, bei $b^4$ die vierte.', 'Die Wurzel macht das Potenzieren rückgängig. Beim Wachstum ist $b$ immer positiv, deshalb gibt es nur eine Lösung.'],
    bsp: [wurz(0.7, 2), wurz(0.6, 3)], ueben: function (R) { var n = R.int(2, 4); return ohne(wurz(R.pick(n === 2 ? [3, 4, 5, 6, 0.2, 0.3, 0.4, 0.6, 1.1, 1.2] : [2, 3, 0.2, 0.3, 0.4, 10]), n)); } },
  dezimalteilen: { titel: 'Durch eine Dezimalzahl teilen', kurz: ['Multipliziere beide Zahlen mit $10$ oder $100$, bis du durch eine ganze Zahl teilst. Das Ergebnis bleibt dabei gleich.', 'Teilst du durch eine Zahl zwischen $0$ und $1$, wird das Ergebnis größer.'],
    bsp: [dezT(30, 0.6), dezT(300, 0.04)], ueben: function (R) { return ohne(dezT(R.int(2, 12) * R.pick([1, 5, 10]), R.pick([0.2, 0.3, 0.4, 0.6, 0.7, 0.9, 1.5, 0.05, 0.25]))); } },
  stunden: { titel: 'Minuten in Stunden umrechnen', kurz: ['Eine Stunde hat $60$ Minuten. Teile die Minuten durch $60$, dann hast du die Stunden.'],
    bsp: [minH(150)], ueben: function (R) { return ohne(minH(30 * R.int(1, 15))); } },
  umstellen: { titel: 'Gleichung umstellen', blatt: [7, '120210'], kurz: ['Bringe zuerst die Zahl, die einzeln steht, auf die andere Seite. Teile danach durch den Faktor vor der Unbekannten.', 'Steht statt $x$ eine Potenz wie $b^x$ da, gehst du genauso vor. Behandle die ganze Potenz wie eine einzige Unbekannte.'],
    bsp: [lin(4, -3, 17)], ueben: function (R) { return KARTEN.linear.ueben(R); } },
  potenzpotenz: { titel: 'Potenzgesetze: Potenz einer Potenz', typ: 'T9', gesetze: true, kurz: ['Wird eine Potenz noch einmal potenziert, multiplizierst du die Exponenten: $(b^m)^n=b^{m\\cdot n}$.', 'So kannst du eine Zahl wie $8$ durch eine kleinere Basis ersetzen, denn $8=2^3$.'],
    bsp: [potP(2, 3, 5)], ueben: function (R) { var b = R.pick([2, 3, 5]); return ohne(potP(b, R.int(2, b === 2 ? 5 : 3), R.int(2, 7))); } },
  logarithmus: { titel: 'Logarithmus', blatt: [6, '514805'], kurz: ['Der Logarithmus sucht den Exponenten: $\\log_b(z)$ ist die Antwort auf die Frage „$b$ hoch wie viel ergibt $z$?“', 'Deshalb wird aus $b^x=z$ die Gleichung $x=\\log_b(z)$.', 'Für den Taschenrechner darfst du die Basis wechseln: $\\log_b(z)=\\frac{\\ln(z)}{\\ln(b)}$. Auch ln ist ein Logarithmus. Seine Basis ist die feste Zahl $e\\approx 2{,}718$.'],
    bsp: [logG(3, 4), { auftrag: 'Löse die Gleichung mit dem Taschenrechner.', gl: '1{,}5^x=4', z: ['x=\\log_{1{,}5}(4)', 'x=\\frac{\\ln(4)}{\\ln(1{,}5)}', 'x\\approx 3{,}42'], wahr: { x: Math.log(4) / Math.log(1.5) }, satz: ['Schreibe den Exponenten als Logarithmus.', 'Wechsle die Basis. Beide Zeilen haben genau denselben Wert, nur die zweite kannst du mit der Taste ln eintippen.', 'Runde erst am Ende.'] }],
    ueben: function (R) { var b = R.pick([2, 3, 4, 5, 6, 10]); return ohne(logG(b, R.int(2, b === 2 ? 7 : 4))); } }
});
/* Dreiecke berechnen (Trigonometrie): z / x = b, Einheiten, Nebenwinkel */
function bruchX(x, b) {
  var z = de(+(x * b).toFixed(4)), B = de(b);
  return { auftrag: 'Löse die Gleichung.', gl: '\\frac{' + z + '}{x}=' + B, z: ['\\frac{' + z + '}{x}=' + B + '\\quad |\\cdot x', z + '=' + B + '\\cdot x\\quad |{:}\\,' + B, 'x=' + de(x)], wahr: { x: x },
    satz: ['Multipliziere mit $x$. Dann steht $x$ nicht mehr im Nenner.', 'Teile durch die Zahl vor $x$.', 'Das ist die Lösung.'] };
}
function einheit(v, von) {
  var k = { mm: .1, dm: 10, m: 100 }[von], t = '\\,\\text{', mm = von === 'mm';
  return { auftrag: 'Rechne in cm um.', gl: de(v) + t + von + '}', kette: [(mm ? '\\frac{' + de(v) + '}{10}' : de(v) + '\\cdot ' + k) + t + 'cm}', de(+(v * k).toFixed(4)) + t + 'cm}'],
    satz: [mm ? '$10$ mm sind $1$ cm. Teile deshalb durch $10$.' : '$1$ ' + von + ' sind $' + k + '$ cm. Multipliziere deshalb mit $' + k + '$.', 'Rechne aus.'] };
}
function neben(w) {
  var g = '^{\\circ}';
  return { auftrag: 'Zwei Winkel ergeben zusammen eine gerade Linie. Einer ist $' + w + g + '$ groß. Berechne den anderen.', gl: '\\alpha+' + w + g + '=180' + g, z: ['\\alpha=180' + g + '-' + w + g, '\\alpha=' + (180 - w) + g], wahr: { x: 180 - w },
    satz: ['Eine gerade Linie entspricht $180' + g + '$. Ziehe den bekannten Winkel ab.', 'Rechne aus.'] };
}
function dritter(a, b) {
  var g = '^{\\circ}';
  return { auftrag: 'In einem Dreieck sind zwei Winkel $' + a + g + '$ und $' + b + g + '$ groß. Berechne den dritten.', gl: '\\alpha+' + a + g + '+' + b + g + '=180' + g, z: ['\\alpha=180' + g + '-' + a + g + '-' + b + g, '\\alpha=' + (180 - a - b) + g], wahr: { x: 180 - a - b },
    satz: ['Alle drei Winkel ergeben zusammen $180' + g + '$. Ziehe die beiden bekannten ab.', 'Rechne aus.'] };
}
Object.assign(KARTEN, {
  winkelsumme: { titel: 'Winkelsumme im Dreieck', kurz: ['In jedem Dreieck ergeben die drei Winkel zusammen $180^{\\circ}$.', 'Kennst du zwei Winkel, bekommst du den dritten durch Abziehen.'],
    bsp: [dritter(64, 39)], ueben: function (R) { return ohne(dritter(R.int(21, 88), R.int(21, 88))); } },
  xnenner: { titel: 'Unbekannte im Nenner', kurz: ['Steht die gesuchte Größe unten im Bruch, multipliziere beide Seiten mit ihr. Danach steht sie nicht mehr im Nenner.', 'Teile dann durch die Zahl, mit der sie multipliziert wird.'],
    bsp: [bruchX(4, 3), bruchX(20, 0.6)], ueben: function (R, k) { return ohne(bruchX(R.int(2, 12), k % 2 ? R.pick([0.2, 0.4, 0.5, 0.8, 1.5]) : R.int(2, 9))); } },
  einheiten: { titel: 'Längen umrechnen', kurz: ['Du darfst zwei Längen nur dann durcheinander teilen, wenn sie dieselbe Einheit haben.', 'Es gilt: $1$ cm $=10$ mm, $1$ dm $=10$ cm und $1$ m $=100$ cm.'],
    bsp: [einheit(85, 'mm'), einheit(2.4, 'm')], ueben: function (R) { var e = R.pick(['mm', 'dm', 'm']); return ohne(einheit(e === 'mm' ? 5 * R.int(3, 60) : R.int(3, 90) / 10, e)); } },
  nebenwinkel: { titel: 'Nebenwinkel und Außenwinkel', kurz: ['Verlängerst du eine Seite über eine Ecke hinaus, entsteht neben dem Winkel im Dreieck ein zweiter Winkel. Er heißt Nebenwinkel oder Außenwinkel.', 'Beide ergeben zusammen eine gerade Linie, also $180^{\\circ}$.'],
    bsp: [neben(131)], ueben: function (R) { return ohne(neben(R.int(21, 159))); } }
});
var GESETZE = [['Mal', 'x^m\\cdot x^n=x^{m+n}'], ['Geteilt', '\\frac{x^m}{x^n}=x^{m-n}'], ['Potenz einer Potenz', '(x^m)^n=x^{m\\cdot n}'], ['Negativer Exponent', 'x^{-n}=\\frac{1}{x^n}'], ['Wurzel', '\\sqrt[n]{x^m}=x^{\\frac{m}{n}}'], ['Exponent Null', 'x^0=1']];

/* Übung Nr. k; nie derselbe Term wie in der Aufgabe, von der man kommt */
var glatt = function (s) { return s.replace(/\\cdot|\\left|\\right|[\s{}]/g, ''); };
function uebung(name, seed, k, aufgabe) {
  var n = 0;
  var R = TT.makeRng(seed), a = glatt(aufgabe || ''), u, t;
  do { u = KARTEN[name].ueben(R, n++ < 60 ? k : k + n); t = glatt(u.gl ? u.gl.replace(/=0$/, '') : u.qs ? TT.tex(u.qs) : u.auftrag); } while (a.indexOf(t) >= 0);
  return u;
}
/* Blattnummer im Thema Terme: nur dieser Aufgabentyp, vier Aufgaben a) bis d) (Kodierung in themen/terme/gen.js, der Test vergleicht) */
function blattNr(name, seed) { return String((433 + TT.TIDX[KARTEN[name].typ] * 24 + (KARTEN[name].d || 0) * 8) * 1225 + seed % 1225).padStart(6, '0'); }

/* Erstes passendes Wort im fertigen HTML unterstreichen; je Aufgabentyp eine Liste, höchstens ein Wort je Text */
function link(html, v, typ, d, tr) {
  (v && v[typ] || []).some(function (e, i) {
    var neu = e.karte(d, tr) ? html.replace(e.wort, function (w) { return '<span class="gw" data-gw="' + typ + '.' + i + '" role="button" tabindex="0" aria-haspopup="dialog">' + w + '</span>'; }) : html, ja = neu !== html;
    html = neu; return ja;
  });
  return html;
}

/* o: { v: Verweise des Themas, stufe(), KM, K, BASE, aufgabe(el): Text der Aufgabe } */
function init(o) {
  var dlg = document.createElement('dialog'), name, k, seed = function () { return Math.floor(Math.random() * 1e6); };
  dlg.className = 'film out gwf'; dlg.setAttribute('aria-labelledby', 'gwT'); document.body.appendChild(dlg);
  var zeilen = function (b) { return '<div class="sol">' + (b.z || b.kette || b.ss).map(function (z, i) { return '<div>' + o.K(b.z ? z : b.kette ? '=' + z : (!i && b.vor || '') + '=' + TT.tex(z)) + (b.satz ? '<small>' + o.KM(b.satz[i]) + '</small>' : '') + '</div>'; }).join('') + '</div>'; };
  var term = function (b) { return '<p>' + o.KM(b.auftrag) + '</p>' + (b.gl || b.qs ? '<div class="gt">' + o.K(b.gl || TT.tex(b.qs)) + '</div>' : ''); };
  var text = '';
  function neu() {
    var u = uebung(name, seed(), k++, text), e = dlg.querySelector('.gu');
    e.innerHTML = term(u) + '<div class="row"><button type="button" class="btn" data-g="l">Lösung zeigen</button> <button type="button" class="btn o" data-g="n">Neue Aufgabe</button></div><div class="gl" hidden>' + zeilen(u) + '</div>';
  }
  function open(el) {
    var w = el.dataset.gw.split('.'); name = o.v[w[0]][+w[1]].karte(o.stufe(), o.tr && o.tr()); k = 0; text = o.aufgabe(w[0]);
    var c = KARTEN[name], b = c.blatt || c.typ && [2, blattNr(name, seed())], t = b && MTC.thema(b[0]);
    dlg.innerHTML = '<div class="fi"><div class="fh"><h4 id="gwT">' + c.titel + '</h4><button type="button" class="btn o fx">Zurück zur Aufgabe</button></div>'
      + c.kurz.map(function (s) { return '<p>' + o.KM(s) + '</p>'; }).join('')
      + (c.gesetze ? '<details><summary>Alle Potenzgesetze</summary><dl>' + GESETZE.map(function (g) { return '<div><dt>' + g[0] + '</dt><dd>' + o.K(g[1]) + '</dd></div>'; }).join('') + '</dl></details>' : '')
      + '<h4>' + (c.bsp.length > 1 ? 'Beispiele' : 'Beispiel') + '</h4>' + c.bsp.map(function (b) { return term(b) + zeilen(b); }).join('')
      + '<h4>Selbst üben</h4><div class="gu"></div>'
      + (b ? '<p class="gb"><a target="_blank" rel="noopener" href="' + MTC.themaUrl(o.BASE, t, MTC.fmtNr(b[0], b[1], t.version)) + '">Ganzes Übungsblatt dazu öffnen</a> (neuer Tab)</p>' : '') + '</div>';
    neu(); dlg.showModal(); dlg.scrollTop = 0;
  }
  dlg.onclick = function (e) {
    var b = e.target.closest('button');
    if (e.target === dlg || b && b.classList.contains('fx')) return dlg.close();
    if (!b) return;
    if (b.dataset.g === 'n') { neu(); dlg.querySelector('[data-g=n]').focus(); }
    if (b.dataset.g === 'l') { var l = dlg.querySelector('.gl'); l.hidden = !l.hidden; b.textContent = l.hidden ? 'Lösung zeigen' : 'Lösung verbergen'; if (!l.hidden) l.scrollIntoView({ block: 'nearest' }); }
  };
  dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') e.stopPropagation(); });      // Esc schließt nur dieses Fenster, nicht auch die Hilfe
  // vor dem Klick auf die Aufgabe abfangen, sonst ginge zugleich die Hilfe auf
  document.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('.gw'); if (g) { e.stopPropagation(); e.preventDefault(); open(g); } }, true);
  document.addEventListener('keydown', function (e) { var g = e.target.closest && e.target.closest('.gw'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(g); } });
}
return { KARTEN: KARTEN, uebung: uebung, blattNr: blattNr, link: link, init: init };
})();
if (typeof module !== 'undefined') module.exports = MTW;
