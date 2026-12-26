/* mathe-tonak · Lineare Gleichungssysteme · Antworten am Bildschirm prüfen (MTLG).
   Je Kerntyp: felder (siehe shared/eintippen.js), soll (richtige Werte), q (Aufgabentext am Bildschirm) und fehler.
   fehler(t, Werte, falsch) nennt den typischen Fehler: { art, text, tipp, erkl }. Nur art ist Pflicht, der Rest kommt dann aus HILFE.
   Zeichnen und Begründen bleibt auf dem Papier. Die Tipps verraten nie das Ergebnis, Beispiele darin haben andere Zahlen. */
var MTLG = (function () {
'use strict';
var M = typeof MT !== 'undefined' ? MT : require('./gen.js'), I = typeof MTI !== 'undefined' ? MTI : require('../../shared/eintippen.js'), KA = typeof KASTEN !== 'undefined' ? KASTEN : require('./kasten.js');
var V = typeof MTV !== 'undefined' ? MTV : require('./verstehen.js');
var nah = function (a, b) { return Math.abs(a - b) <= 1e-9; }, S = function (s) { return '$' + s + '$'; };
var ggt = function (a, b) { return b ? ggt(b, a % b) : Math.abs(a); };
/* „y = 3“ und „k = 3“ sind auch richtig geschrieben */
var liesZahl = function (s) { return I.lies(String(s).replace(/^\s*[a-z]\s*=/i, '')); };
var Z = function (vor, nach, name, zu) { return { art: 'zahl', vor: vor, nach: nach || '', name: name, zu: zu, lies: liesZahl }; };
var W = function (vor, opt, name) { return { art: 'wahl', vor: vor, opt: opt, name: name, zeile: true }; };
var PAAR = function (n) { return [Z(n + ' (', '', 'x'), Z('|', ')', 'y', true)]; };
var ANZ = { one: 'genau eine Lösung', none: 'keine Lösung', same: 'unendlich viele Lösungen' }, ANZAHL = [ANZ.none, ANZ.one, ANZ.same];
var system = function (t) { return t.q.split('\n').filter(function (z) { return /^II? \$/.test(z); }); };
var formel = function (t, i) { return system(t)[i].split('$')[1]; };
/* Zahl für den Tipp: 3 · 1/2 */
function br(v) { for (var d = 1; d < 7; d++) { var n = Math.round(v * d); if (nah(v * d, n)) return d === 1 ? String(n) : (n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(n) + '}{' + d + '}'; } return String(v); }
var mal = function (k, w) { return k === 1 ? w : k === -1 ? '-' + w : br(k) + w; };
var passt = function (r, p) { return nah(r[0] * p[0] + r[1] * p[1], r[2]); };

/* Gleichung mit x und y lesen: 2x+3y=12 · y = 3·x · 2(x+1)=y -> { r: [a, b, c] für ax + by = c } oder null */
function gleichung(text) {
  var s = String(text === undefined || text === null ? '' : text).toLowerCase().replace(/[−–]/g, '-').replace(/€|euro/g, '').replace(/^\s*i{1,2}\s*[:)]?\s*(?=[\dxy(-])/, '').replace(/\s+/g, '').replace(/[·×]/g, '*').replace(/:/g, '/').replace(/,/g, '.'), T = s.split('=');
  if (T.length !== 2 || !T[0] || !T[1] || /[^0-9.+\-*\/()xy]/.test(T[0] + T[1])) return null;
  var kaputt = false;
  function wert(s, x, y) {
    var i = 0;
    function atom() {
      var c = s[i], v, m;
      if (c === '(') { i++; v = summe(); if (s[i] !== ')') kaputt = true; i++; return v; }
      if (c === 'x' || c === 'y') { i++; return c === 'x' ? x : y; }
      m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) { kaputt = true; return NaN; }
      i += m[0].length; return parseFloat(m[0]);
    }
    function vorz() { if (s[i] === '-') { i++; return -atom(); } return atom(); }
    function produkt() {
      var v = atom();
      while (!kaputt && i < s.length) { if (s[i] === '*') { i++; v *= vorz(); } else if (s[i] === '/') { i++; v /= vorz(); } else if (/[xy(]/.test(s[i])) v *= atom(); else break; }
      return v;
    }
    function summe() {
      var z = 1; if (s[i] === '-' || s[i] === '+') { z = s[i] === '-' ? -1 : 1; i++; }
      var v = z * produkt();
      while (!kaputt && (s[i] === '+' || s[i] === '-')) { z = s[i] === '-' ? -1 : 1; i++; v += z * produkt(); }
      return v;
    }
    var v = summe(); if (i !== s.length) kaputt = true; return v;
  }
  var f = function (x, y) { return wert(T[0], x, y) - wert(T[1], x, y); };
  var c = -f(0, 0), a = f(1, 0) + c, b = f(0, 1) + c;
  if (kaputt || !isFinite(a + b + c) || nah(a, 0) && nah(b, 0)) return null;
  if ([[2, 3], [-1, 4], [5, -2]].some(function (p) { return Math.abs(f(p[0], p[1]) - (a * p[0] + b * p[1] - c)) > 1e-7; })) return null;      // nicht linear
  return { r: [a, b, c].map(function (v) { return Math.round(v * 1e9) / 1e9; }) };
}
/* dieselbe Gleichung, auch vervielfacht oder umgestellt */
var gleichR = function (p, q) { return nah(p[0] * q[1], p[1] * q[0]) && nah(p[0] * q[2], p[2] * q[0]) && nah(p[1] * q[2], p[2] * q[1]); };

/* Typische Fehler: [Tipp, genauere Erklärung, was zu üben ist] */
var HILFE = {
  tausch: ['Welche Zahl gehört zu $x$ und welche zu $y$?', 'In einem Paar steht zuerst $x$, dann $y$.\nBeispiel: $x=8$ und $y=1$ ergibt das Paar $(8|1)$.', '$x$ und $y$ nicht vertauschen'],
  zweite: ['Setze die richtige Zahl noch einmal in eine der beiden Gleichungen ein.', 'Schreibe die Gleichung auf und direkt darunter dieselbe Gleichung mit der richtigen Zahl. Forme dann Zeile für Zeile um. Setze negative Zahlen in Klammern.', 'Den gefundenen Wert einsetzen'],
  seite: ['Prüfe, wie du die Zahlen auf die andere Seite gebracht hast.', 'Du musst auf beiden Seiten dasselbe rechnen. Steht links $+5$, rechnest du auf beiden Seiten $-5$.\nBeispiel: Aus $2x+5=11$ wird $2x=6$.', 'Gleichungen umformen: auf beiden Seiten dasselbe rechnen'],
  teilen: ['Bist du schon fertig? Sieh dir die Zahl vor der Variable an.', 'Am Ende muss die Variable allein stehen. Teile deshalb beide Seiten durch die Zahl davor.\nBeispiel: Aus $4x=12$ wird $x=3$.', 'Am Ende durch die Zahl vor der Variable teilen'],
  klammer: ['Prüfe, wie du die Klammer aufgelöst hast.', 'Die Zahl vor der Klammer gehört zu jedem Summanden in der Klammer. Ein Minus davor dreht alle Vorzeichen um.\nBeispiele: $3\\cdot (x+5)=3x+15$ und $-(x-7)=-x+7$', 'Klammern nach dem Einsetzen auflösen'],
  rechts: ['Hast du auch die rechten Seiten verrechnet?', 'Was du links rechnest, rechnest du auch rechts. Addierst du die Gleichungen, addierst du auch die rechten Seiten. Beim Subtrahieren ziehst du auch rechts ab.', 'Auch die rechten Seiten addieren oder subtrahieren'],
  spalte: ['Prüfe die Variable, die übrig bleibt. Wie viele sind es?', 'Rechne in jeder Spalte dasselbe. Beim Subtrahieren wird aus Minus ein Plus.\nBeispiel: $5y-(-2y)=7y$', 'Beim Addieren und Subtrahieren in jeder Spalte gleich rechnen'],
  seitemal: ['Hast du beim Vervielfachen beide Seiten malgenommen?', 'Nimmst du eine Gleichung mal, gilt das für jeden Summanden und auch für die rechte Seite.\nBeispiel: Aus $x+4y=5$ wird mit $3$ die Gleichung $3x+12y=15$.', 'Beim Vervielfachen auch die rechte Seite malnehmen'],
  vorz: ['Prüfe das Vorzeichen beim letzten Schritt.', 'Teilst du durch eine negative Zahl, dreht sich das Vorzeichen um.\nBeispiel: Aus $-2x=14$ wird $x=-7$.', 'Vorzeichen beim Teilen'],
  schluss: ['Was muss gelten, damit ein Paar das ganze System löst?', 'Ein Paar löst das System nur, wenn beide Gleichungen stimmen. Stimmt nur eine, reicht das nicht.', 'Eine Lösung muss beide Gleichungen erfüllen'],
  lage: ['Jeder gemeinsame Punkt der Geraden ist eine Lösung. Wie viele gemeinsame Punkte haben sie?', 'Zeichne dir zwei Geraden in dieser Lage auf. Zähle dann die Punkte, die auf beiden liegen.', 'Von der Lage der Geraden auf die Anzahl der Lösungen schließen'],
  deuten: ['Überlege: Für welche Zahlen $x$ und $y$ stimmt deine letzte Gleichung?', 'Es gibt drei Fälle.\nDie Gleichung stimmt immer: Jedes Paar auf der Geraden ist eine Lösung.\nDie Gleichung stimmt nie: Kein Paar passt.\nEine Variable bleibt übrig: Du kannst sie ausrechnen.', 'Die letzte Gleichung deuten'],
  andere: ['Setze eine andere Zahl für $k$ ein und sieh dir die letzte Gleichung an.', 'Bleibt eine Variable übrig, kannst du sie ausrechnen. Bleibt keine übrig, prüfe, ob die Gleichung stimmt.', 'Fälle mit $k$ unterscheiden'],
  nichtmal: ['Hast du I schon vervielfacht?', 'Vor $x$ muss in beiden Gleichungen dieselbe Zahl stehen. Nimm dafür I mal, und zwar jeden Summanden und auch die rechte Seite.', 'Zuerst eine Gleichung vervielfachen'],
  geloest: ['Du sollst noch nichts ausrechnen. Welche Angabe steht im Text?', 'Eine Gleichung beschreibt eine Angabe aus dem Text. Darin kommen $x$ und $y$ vor.', 'Gleichungen aufstellen, ohne sie schon zu lösen'],
  doppelt: ['Vergleiche deine beiden Gleichungen miteinander.', 'Beide Gleichungen sagen dasselbe. Im Text stehen aber zwei verschiedene Angaben. Jede ergibt eine eigene Gleichung.', 'Zu jeder Angabe eine eigene Gleichung aufstellen'],
  ganz: ['Gibt es die Hälfte davon wirklich, oder eine negative Anzahl?', 'Anzahlen sind ganze Zahlen und nicht negativ. Prüfe deine Gleichungen am Text und rechne neu.', 'Prüfen, ob das Ergebnis zum Text passt']
};

/* ---- Fehler beim Rechnen: Mit welchem falschen Schritt kommt dieser Wert heraus? Liste [Fehlerart, Wert, Variable: 0 = x, 1 = y] ---- */
function kandidaten(t) {
  var R = t.rows, a, b, zu = function (u, L) { return L.map(function (e) { return [e[0], e[1], u]; }); };
  if (t.typ === 'C1' || t.giv && t.giv.tarif) {                      // k·w = m·u + b und k·w = n·u + c
    var j = /^\d*y=/.test(formel1(t)) ? 1 : 0, o = 1 - j, m = -R[0][o], n = -R[1][o], bb = R[0][2], c = R[1][2];
    return zu(o, [['seite', (c + bb) / (m - n)], ['seite', (c + bb) / (n - m)], ['seite', (c - bb) / (m + n)], ['vorz', -(c - bb) / (m - n)], ['teilen', c - bb], ['teilen', bb - c]]);
  }
  if (t.typ === 'C2') {
    var P = einsetzen(t), w = P.w, u = 1 - w, k = P.k, T = P.T, z = P.z;      // w = k·u + T eingesetzt in z
    a = z[u] + z[w] * k; b = z[w] * T;
    return zu(u, (P.zahl ? [] : [['klammer', (z[2] - T) / a], ['klammer', (z[2] + b) / a], ['klammer', (z[2] - b) / (z[u] - z[w] * k)]]).concat([['seite', (z[2] + b) / a], ['vorz', -(z[2] - b) / a], ['teilen', z[2] - b]]));
  }
  if (t.typ === 'C3' || t.typ === 'C4') {
    /* Man darf auch die andere Variable wegfallen lassen */
    return [t.giv.j, 1 - t.giv.j].reduce(function (out, i) { var q = 1 - i, x = Math.abs(R[0][i]), y = Math.abs(R[1][i]), g = ggt(x, y), f1 = y / g, f2 = x / g, s = t.typ === 'C3' ? 1 : -1;
    var A = f1 * R[0][q] + s * f2 * R[1][q], C = f1 * R[0][2] + s * f2 * R[1][2];
    var L = f1 * f2 === 1 ? [] : [[R[0][2], R[1][2]], [R[0][2], f2 * R[1][2]], [f1 * R[0][2], R[1][2]]].map(function (r) { return ['seitemal', (r[0] + s * r[1]) / A]; });
    return out.concat(zu(q, L.concat([['rechts', (f1 * R[0][2] - s * f2 * R[1][2]) / A], ['spalte', C / (f1 * R[0][q] - s * f2 * R[1][q])], ['vorz', -C / A], ['teilen', C]]))); }, []);
  }
  return [];
}
var formel1 = function (t) { var z = system(t)[0]; return z ? z.split('$')[1] : 'y='; };
/* C2: Welcher Term wird für welche Variable eingesetzt? */
function einsetzen(t) {
  var R = t.rows, m = /^([xy])=/.exec(formel1(t)) || /I' \$([xy])=/.exec(t.sol.join('\n')), w = 'xy'.indexOf(m[1]);      // I' : zuerst umgestellt
  return { w: w, k: -R[0][1 - w] / R[0][w], T: R[0][2] / R[0][w], z: R[1], zahl: R[0][1 - w] === 0 };
}
/* Zahlenpaar mit zwei Feldern: vertauscht, eine Zahl richtig, bekannter Rechenfehler, passt nur zu einer Gleichung */
function paarFehler(t, A, namen) {
  var v = t.v, p = [A[0].v, A[1].v], N = namen || [S('x'), S('y')], sach = !!namen;
  if (nah(p[0], v[1]) && nah(p[1], v[0])) return { art: 'tausch', tipp: sach ? 'Welche Zahl gehört zu „' + N[0] + '“ und welche zu „' + N[1] + '“?' : null, erkl: sach ? 'Lies noch einmal nach, wofür $x$ und $y$ stehen. Prüfe dann beide Zahlen am Text.' : null };
  var i = nah(p[0], v[0]) ? 0 : nah(p[1], v[1]) ? 1 : -1;
  if (i >= 0) return { art: 'zweite', text: 'Ein Teil stimmt schon: ' + N[i] + '. Prüfe noch: ' + N[1 - i] + '.' };
  if (sach && t.typ === 'E4' && !(t.giv && (t.giv.tarif || t.giv.k)) && p.some(function (z) { return z < 0 || !Number.isInteger(z); })) return { art: 'ganz' };
  var x = kandidaten(t).filter(function (e) { return isFinite(e[1]) && nah(e[1], p[e[2]]) && !nah(e[1], v[e[2]]); })[0];
  var nur = t.rows.map(function (r) { return passt(r, p); }), eine = nur[0] !== nur[1], g = nur[0] ? 'I' : 'II', h = nur[0] ? 'II' : 'I';
  var text = !eine ? '' : sach ? 'Deine Zahlen passen erst zu einer der beiden Angaben.' : 'Dein Paar passt zu ' + g + ', aber nicht zu ' + h + '.';
  if (x) return { art: x[0], text: text };
  if (eine && t.typ === 'B1') return { art: 'gerade' + h, text: text, tipp: 'Dein Punkt liegt auf ' + g + '. Zeichne ' + h + ' noch einmal.', erkl: gerade(t, nur[0] ? 1 : 0) };
  return { art: 'sonst', text: text };
}
/* so zeichnet man eine der beiden Geraden */
function gerade(t, i) {
  var l = t.graph.lines[i], n = i ? 'II' : 'I';
  return l.x !== undefined ? n + ' heißt ' + S('x=' + l.x) + '. Alle Punkte mit diesem $x$-Wert liegen auf einer senkrechten Geraden.' :
    'Beginne bei ' + n + ' auf der $y$-Achse bei ' + S(l.b) + '. Die Steigung ist ' + S(br(l.m)) + ': ' + (Number.isInteger(l.m) ? 'Gehe $1$ nach rechts und ' + S(Math.abs(l.m)) : 'Gehe $2$ nach rechts und ' + S(Math.abs(2 * l.m))) + ' nach ' + (l.m > 0 ? 'oben' : 'unten') + '.';
}
/* A1: Die Zeile nach dem Einsetzen steht im Lösungsweg an zweiter Stelle */
function eingesetzt(t, k, j) { var z = t.sol[t.giv.paare ? 4 * k + 1 + j : j].split('\n'), g = z[z.length - 2]; return 'Nach dem Einsetzen in ' + (j ? 'II' : 'I') + ' steht da: ' + g + '\nRechne die linke Seite aus und vergleiche sie mit der rechten.'; }
var ERF = ['beide', 'nur I', 'nur II', 'keine'], stimmen = function (R, p) { var a = passt(R[0], p), b = passt(R[1], p); return a && b ? 0 : a ? 1 : b ? 2 : 3; };
var paare = function (t) { return t.giv.paare || [t.giv.p]; };
function a1Fehler(t, A, falsch) {
  var i = falsch[0], P = paare(t);
  if (i >= P.length) return { art: 'schluss' };
  var p = P[i], g = ERF.indexOf(A[i].v), r = stimmen(t.rows, p), sagt = function (n) { return [n === 0 || n === 1, n === 0 || n === 2]; }, a = sagt(g), b = sagt(r), j = a[0] !== b[0] ? 0 : 1, N = j ? 'II' : 'I';
  return { art: 'einsetzen' + i + j, text: P.length > 1 && falsch.length < P.length ? 'Ein Paar stimmt schon. Prüfe noch ' + S('(' + p.join('|') + ')') + '.' : '', tipp: 'Prüfe Gleichung ' + N + ' noch einmal. Setze ' + S(br(p[0])) + ' für $x$ und ' + S(br(p[1])) + ' für $y$ ein.', erkl: eingesetzt(t, i, j) };
}

/* ---- E1: Gleichungen aus dem Text ---- */
var gleichFeld = function (vor) { return { art: 'term', vor: vor, name: vor ? 'Gleichung ' + vor.trim() : 'Gleichung', lies: gleichung, zeile: true,
  unlesbar: 'Das kann ich nicht lesen. Schreibe eine Gleichung mit x, y und einem Gleichheitszeichen, zum Beispiel 8x-3y=20.' }; };
/* Welcher Fehler macht aus der richtigen Gleichung r die eingetippte g? */
function gleichFehler(t, r, g) {
  var G = t.giv, c = G.c, wert = nah(r[2], G.s) && !(nah(r[0], 1) && nah(r[1], 1)), hat = function (q) { return gleichR(g, q); };
  if (nah(g[0], 0) || nah(g[1], 0)) return { art: 'geloest' };
  if (wert) {
    if (hat([c.b, c.a, G.s])) return { art: 'zuordnung', tipp: 'Welche Zahl gehört zu $x$ und welche zu $y$?', erkl: 'Im Text steht: $x$ ist die Anzahl der ' + c.A + '. Suche die Zahl, die im Text dazu gehört, und nimm sie mal $x$.' };
    if (hat([1, 1, G.s])) return { art: 'ohnewert', tipp: 'Welche Zahl gehört im Text zu jeder Sorte? Kommt sie in deiner Gleichung vor?', erkl: 'Links stehen bei dir nur Anzahlen. Nimm jede Anzahl mit der Zahl mal, die im Text zu dieser Sorte gehört.' };
  }
  if (c && G.s !== undefined && (hat([c.a, c.b, G.n]) || hat([1, 1, G.s]))) return { art: 'summen', tipp: 'Zählst du auf beiden Seiten dasselbe?', erkl: 'Steht links nur $x+y$, gehört rechts hin, wie viele es zusammen sind. Lies nach, was die andere Zahl im Text zählt.' };
  if (G.k && !(nah(r[0], 1) && nah(r[1], 1))) {
    var um = nah(r[2], 0) ? [r[1], r[0], 0] : [r[0], r[1], -r[2]];
    if (hat(um)) return { art: 'umgekehrt', tipp: 'Wovon gibt es im Text mehr? Prüfe das an deiner Gleichung.', erkl: 'Setze zur Kontrolle eine Zahl für die eine Variable ein und rechne die andere aus. Ist dann wirklich die richtige Seite größer?' };
    if (!nah(r[2], 0) && (hat([1, -1, r[2] * r[0] > 0 ? r[2] : -r[2]]) || hat([1, -1, G.k]) || hat([1, -1, -G.k]))) return { art: 'ohnewert', tipp: 'Vergleicht der Text die Anzahlen oder etwas anderes?', erkl: 'Links und rechts stehen bei dir nur Anzahlen. Nimm jede Anzahl mit der Zahl mal, die im Text zu dieser Sorte gehört.' };
  }
  return null;
}
function e1Fehler(t, A) {
  var R = t.rows, G = A.map(function (a) { return a.r; });
  if (R.length === 1) return gleichFehler(t, R[0], G[0]) || { art: 'sonst' };
  if (gleichR(G[0], G[1])) return { art: 'doppelt' };
  var da = R.map(function (r) { return G.findIndex(function (g) { return gleichR(g, r); }); }), frei = [0, 1].filter(function (i) { return da.indexOf(i) < 0; }), offen = [0, 1].filter(function (i) { return da[i] < 0; });
  var text = frei.length === 1 ? 'Gleichung ' + ['I', 'II'][1 - frei[0]] + ' stimmt schon. Prüfe noch Gleichung ' + ['I', 'II'][frei[0]] + '.' : '', x = null;
  frei.some(function (i) { return offen.slice().reverse().some(function (o) { x = gleichFehler(t, R[o], G[i]); return x; }); });
  x = x || { art: frei.length === 1 ? 'eine' + offen[0] : 'sonst' };
  if (!x.tipp && /^eine/.test(x.art)) { var h = TIPP.E1(t, offen[0]); x.tipp = h[0]; x.erkl = h[1]; }
  x.text = text; return x;
}

/* ---- Die Kerntypen ---- */
var WEG = ['Gleichsetzen', 'Einsetzen', 'Addieren', 'Subtrahieren'], ARTEN = ['C1', 'C2', 'C3', 'C4'];
var LAGE = { one: 'schneiden sich in einem Punkt', none: 'sind parallel', same: 'liegen aufeinander' }, ENDE = { same: '0 = 0', none: '0 = andere Zahl', one: 'eine Variable' };
var rechnen = function (block) { return { block: block, felder: function () { return PAAR('Lösung:'); }, soll: function (t) { return t.v; }, fehler: function (t, A) { return paarFehler(t, A); } }; };
/* Namen der beiden gesuchten Größen in einer Sachaufgabe */
function groessen(t) {
  if (t.giv.c) return [t.giv.c.A, t.giv.c.B];
  return t.sol[0].split('$').filter(function (x, i) { return i % 2 === 0 && x; }).map(function (x) { return x.replace(/^: |, $/g, ''); });
}
var mehr = function (t) { return groessen(t)[0].replace('Anzahl der ', ''); }, anbieter = function (t) { var n = t.giv.gut.replace(/ [AB]$/, ''); return [n + ' A', n + ' B']; };
var TYP = {
  A1: { block: 1,
    q: function (t) { return t.giv.paare ? 'Setze beide Zahlenpaare ein. Welche Gleichungen erfüllen sie?\n' + system(t).join('\n') : t.q; },
    felder: function (t) { return t.giv.paare ? t.giv.paare.map(function (p) { var n = '(' + p.join('|') + ')'; return W(n + ' erfüllt', ERF, 'Paar ' + n); }) : [W('Das Paar erfüllt', ERF, 'erfüllte Gleichungen'), W('Lösung des Systems?', ['Ja', 'Nein'], 'Lösung des Systems')]; },
    soll: function (t) { var s = paare(t).map(function (p) { return ERF[stimmen(t.rows, p)]; }); return t.giv.paare ? s : s.concat(s[0] === ERF[0] ? 'Ja' : 'Nein'); }, fehler: a1Fehler },
  B1: { block: 2, q: function (t) { return t.q.replace('Zeichne beide Geraden und', 'Zeichne beide Geraden auf Karopapier und'); }, felder: function () { return PAAR('Lösung:'); }, soll: function (t) { return t.v; }, fehler: function (t, A) { return paarFehler(t, A); } },
  B3: { block: 2, q: function (t) { return t.graph ? t.q.replace(' Begründe.', '') : t.q.replace('Begründe mit der Lage der Geraden, ohne die Lösung zu berechnen.', 'Vergleiche dazu die Geraden. Du musst die Lösung nicht berechnen.'); },
    felder: function (t) { return [t.graph ? W('Hat ' + wer(t) + ' recht?', ['Ja', 'Nein'], 'Hat ' + wer(t) + ' recht?') : W('Die Geraden', [LAGE.one, LAGE.none, LAGE.same], 'Lage der Geraden'), W('Das System hat', ANZAHL, 'Anzahl der Lösungen')]; },
    soll: function (t) { return [t.graph ? t.kind === 'none' ? 'Ja' : 'Nein' : LAGE[t.kind], ANZ[t.kind]]; },
    fehler: function (t, A, falsch) { return falsch[0] === 0 ? { art: 'sonst' } : t.graph ? { art: 'recht', tipp: 'Passt deine zweite Antwort zu dem, was ' + wer(t) + ' sagt?', erkl: wer(t) + ' sagt, dass es keine Lösung gibt. Entscheide, ob das stimmt, und gib dann die Anzahl an.' } : { art: 'lage' }; } },
  C1: rechnen(3), C2: rechnen(3), C3: rechnen(3), C4: rechnen(3),
  D1: { block: 4, max: 1, q: function (t) { return 'Welches Verfahren passt hier am besten? Du musst die Lösung nicht berechnen.\n' + system(t).join('\n'); },
    felder: function () { return [W('Am besten passt', WEG, 'Verfahren')]; }, soll: function (t) { return [WEG[ARTEN.indexOf(t.giv.art)]]; },
    fehler: function (t, A) { var g = WEG.indexOf(A[0].v); return { art: 'weg' + g, text: 'Es gibt einen kürzeren Weg.', tipp: V.antwort({ r: ARTEN.indexOf(t.giv.art), t: t, q: system(t).join('\n') }, g).text }; } },
  D3: { block: 4, q: function (t) { return t.giv ? t.q.replace(/, für welche keine\?/, '? Wie viele Lösungen hat es für alle anderen $k$?').replace('Für welche Zahlen $k$', 'Für welche Zahl $k$') : 'Rechne, bis eine Variable wegfällt. Was bleibt übrig, und wie viele Lösungen hat das System?\n' + system(t).join('\n'); },
    felder: function (t) { return t.giv ? [Z('k = ', '', 'k'), W('Für alle anderen k gibt es', ANZAHL, 'Anzahl für alle anderen k')] : [W('Übrig bleibt', [ENDE.same, ENDE.none, ENDE.one], 'letzte Gleichung'), W('Das System hat', ANZAHL, 'Anzahl der Lösungen')]; },
    soll: function (t) { return t.giv ? [t.giv.k, t.giv.wo === 2 ? ANZ.none : ANZ.one] : [ENDE[t.kind], ANZ[t.kind]]; },
    fehler: function (t, A, falsch) {
      if (falsch[0] === 1) return { art: t.giv ? 'andere' : 'deuten' };
      if (!t.giv) return { art: 'sonst' };
      return { art: nah(A[0].v, t.rows[0][t.giv.wo]) ? 'nichtmal' : nah(A[0].v, -t.giv.k) ? 'kvorz' : 'sonst', tipp: nah(A[0].v, -t.giv.k) ? 'Prüfe das Vorzeichen von $k$.' : null, erkl: nah(A[0].v, -t.giv.k) ? 'Setze deine Zahl für $k$ in II ein. Vergleiche dann II mit der vervielfachten Gleichung I.' : null };
    } },
  E1: { block: 5, felder: function (t) { return t.rows.length === 1 ? [gleichFeld('')] : [gleichFeld('I '), gleichFeld('II ')]; }, soll: function (t) { return t.rows; }, fehler: e1Fehler },
  E4: { block: 5, q: function (t) { return t.giv.tarif ? t.q.replace(/ Wann kosten beide gleich viel\?.*$/, ' Bei welcher Anzahl kosten beide gleich viel? Wie hoch ist dann der Preis? Was ist günstiger, wenn es mehr ' + mehr(t) + ' werden?') : t.q.replace(/ Lege zuerst fest.*$/, ''); },
    felder: function (t) { return groessen(t).map(function (n) { var f = Z(n + ': ', '', n); f.zeile = true; return f; }).concat(t.giv.tarif ? [W('Bei mehr ' + /mehr als \d+ (\S+)/.exec(t.sol[t.sol.length - 1])[1] + ' ist günstiger:', anbieter(t), 'das günstigere Angebot')] : []); },
    soll: function (t) { return t.giv.tarif ? t.v.concat(t.giv.gut) : t.v; },
    fehler: function (t, A, falsch) {
      if (falsch[0] === 2) return { art: 'guenstig', tipp: 'Welcher der beiden Preise steigt langsamer?', erkl: 'Beim gleichen Preis ist kein Angebot besser. Danach zählt nur noch, um wie viel Euro der Preis jedes Mal steigt.' };
      return paarFehler(t, A, groessen(t));
    } }
};
var wer = function (t) { return / Hat (\S+) recht/.exec(t.q)[1]; };
var kasten = function (t, d) { var k = KA[t.typ]; return typeof k === 'function' ? k(d) : k; };

/* Tipp, wenn noch nichts eingetippt ist oder kein bekannter Fehler passt: [Tipp, Genauer]. Immer mit den Zahlen der Aufgabe. Ohne „Genauer“ gilt der Kasten */
var TIPP = {
  A1: function (t) { var p = paare(t)[0]; return ['Setze ' + S(br(p[0])) + ' für $x$ und ' + S(br(p[1])) + ' für $y$ zuerst in I ein. Was kommt links heraus?', eingesetzt(t, 0, 0)]; },
  B1: function (t) { var i = t.graph.lines[0].x === undefined ? 0 : 1; return ['Wo schneidet Gerade ' + (i ? 'II' : 'I') + ' die $y$-Achse? Welche Steigung hat sie?', gerade(t, i)]; },
  B3: function (t) {
    var k = t.rows[1][1];
    if (t.graph) return ['Das Bild zeigt nur einen Ausschnitt. Vergleiche die Steigungen: Welche Zahl steht in I vor $x$, welche in II?', 'Verschiedene Steigungen: Die Geraden treffen sich, auch außerhalb des Bildes.\nGleiche Steigung und verschiedene y-Achsenabschnitte: Die Geraden sind parallel.'];
    return [k !== 1 ? 'In II steht links ' + S(k + 'y') + '. Was musst du tun, damit $y$ allein steht?' : 'Welche Zahl steht in I vor $x$, welche in II?'];
  },
  C1: function (t) { var a = formel(t, 0).split('='), b = formel(t, 1).split('='); return ['Links steht beide Male ' + S(a[0]) + '. Was gilt dann für ' + S(a[1]) + ' und ' + S(b[1]) + '?']; },
  C2: function (t) {
    var g = formel(t, 0).split('='), w = einsetzen(t).w ? 'y' : 'x';
    return [/^[xy]$/.test(g[0]) ? 'In I steht ' + S(g[0]) + ' allein. Was kannst du in II für ' + S(g[0]) + ' schreiben?' : 'Keine Variable steht allein. Stelle I so um, dass ' + S(w) + ' allein steht.'];
  },
  C3: function (t) { return verrechnen(t, 'addierst', 'Gegenzahlen werden'); },
  C4: function (t) { return verrechnen(t, 'subtrahierst', 'zweimal dieselbe Zahl wird'); },
  D1: function (t) { var z = [formel(t, 0), formel(t, 1)]; return ['Sieh dir ' + S(z[0]) + ' und ' + S(z[1]) + ' an. Steht schon eine Variable allein? Vergleiche sonst die Zahlen vor $x$ und vor $y$.']; },
  D3: function (t) {
    var a = t.rows[0][0], b = t.rows[1][0];
    return [a === b ? 'In beiden Gleichungen steht ' + S(mal(a, 'x')) + '. Was passiert, wenn du I von II abziehst?' : t.kind === 'one' ? 'Vor $y$ steht zweimal dieselbe Zahl. Was passiert, wenn du I von II abziehst?' :
      'In I steht ' + S(mal(a, 'x')) + ', in II ' + S(mal(b, 'x')) + '. Womit musst du I malnehmen, damit beide gleich sind?'];
  },
  E1: function (t, welche) {
    var c = t.giv.c, i = welche === undefined ? 0 : welche, zwei = t.rows.length === 1 ? t.giv.zwei : i === 1;
    if (!zwei) return ['Im Text steht die Zahl ' + S(t.giv.n) + '. Was wird damit gezählt?', 'Die Zahl ' + S(t.giv.n) + ' zählt beide Sorten zusammen, also ' + c.A + ' und ' + c.B + '. Schreibe das mit $x$ und $y$ auf.'];
    if (t.giv.k) return nah(t.rows[1][2], 0) ? ['Gibt es mehr ' + c.A + ' oder mehr ' + c.B + '?', 'Rechne immer auf der kleineren Seite: Vervielfache die kleinere Anzahl, dann ist sie so groß wie die andere.'] :
      ['Im Text steht „mehr als“. Welche Seite ist kleiner?', 'Schreibe zuerst mit $x$ und mit $y$ auf, was zu jeder Sorte gehört. Rechne dann auf der kleineren Seite ' + S(t.giv.k) + ' dazu.'];
    return ['Im Text steht die Zahl ' + S(t.giv.s) + '. Was wird damit gezählt?', 'Lies zuerst nach, welche Zahl zu jeder Sorte gehört. Nimm sie mal die Anzahl, einmal für $x$ und einmal für $y$. Zähle dann zusammen.'];
  },
  E4: function (t) {
    var g = t.giv, N = groessen(t);
    if (g.tarif) return ['$x$ ist die ' + N[0] + ', $y$ der Preis. Wie rechnest du bei jedem Angebot den Preis aus?', 'Nimm den Betrag, der jedes Mal dazukommt, mal $x$. Zähle dann den festen Betrag dazu. So erhältst du zwei Gleichungen für $y$. Beide Preise sollen gleich sein.'];
    if (g.recht) return ['Eine Angabe beschreibt alle vier Seiten zusammen, die andere vergleicht zwei Seiten. Welche Gleichungen ergeben sich?', 'Jede Seitenlänge kommt im Rechteck zweimal vor. Für den Vergleich gilt: Die lange Seite ist so lang wie die kurze plus ' + S(g.k) + '.'];
    if (g.c) return ['$x$ und $y$ zählen zusammen ' + S(g.n) + '. Was wird mit der Zahl ' + S(g.s) + ' gezählt?', 'Stelle zwei Gleichungen auf, eine für die Anzahl und eine für ' + S(g.s) + '. Löse dann das System.'];
    return ['Zusammen sind es ' + S(g.n) + '. Welche zweite Angabe steht im Text?', 'Nenne „' + N[0] + '“ $x$ und „' + N[1] + '“ $y$. Schreibe jede Angabe als eigene Gleichung auf. Setze dann eine in die andere ein.'];
  }
};
function verrechnen(t, tust, ziel) {
  var j = t.giv.j, w = 'xy'[j], a = S(mal(t.rows[0][j], w)), b = S(mal(t.rows[1][j], w));
  return [Math.abs(t.rows[0][j]) === Math.abs(t.rows[1][j]) ? (a === b ? 'In beiden Gleichungen steht ' + a : 'In I steht ' + a + ', in II ' + b) + '. Was passiert damit, wenn du ' + tust + '?' : 'In I steht ' + a + ', in II ' + b + '. Womit musst du malnehmen, damit daraus ' + ziel + '?'];
}

/* d: Stufe. anzahl null = noch nichts eingegeben */
function pruefe(t, d, tr, anzahl, ein) {
  var D = TYP[t.typ], F = D.felder(t), soll = D.soll(t);
  var erg = function (x) {
    var h = HILFE[x.art], s = TIPP[t.typ](t);
    return { ok: false, art: x.art, text: x.text || 'Das stimmt noch nicht. Prüfe deine Rechnung und versuche es noch einmal.', tipp: x.tipp || (h || s)[0], erkl: x.erkl || (h || s)[1] || kasten(t, d).join('\n') };
  };
  if (anzahl === null) return erg({ art: 'start' });
  var A = F.map(function (f, i) { var x = ein[i]; return !x || !x.trim() ? null : f.art === 'wahl' ? { v: x } : f.lies(x); });
  if (A.some(function (a) { return !a; })) {                         // im Test darf etwas fehlen
    return erg({ art: 'start', text: 'Es fehlt noch etwas.' });
  }
  if (t.typ === 'E1') {
    var R = t.rows, ja = R.length === 1 ? gleichR(A[0].r, R[0]) : [[0, 1], [1, 0]].some(function (p) { return gleichR(A[p[0]].r, R[0]) && gleichR(A[p[1]].r, R[1]); });
    return ja ? { ok: true, text: '' } : erg(D.fehler(t, A));
  }
  var falsch = soll.map(function (v, i) { return i; }).filter(function (i) { return typeof soll[i] === 'string' ? A[i].v !== soll[i] : !nah(A[i].v, soll[i]); });
  if (falsch.length) {
    var x = D.fehler(t, A, falsch);
    if (!x.text && falsch.length < soll.length) x.text = 'Ein Teil stimmt schon. Prüfe noch: ' + falsch.map(function (i) { return F[i].name; }).join(', ') + '.';
    return erg(x);
  }
  return A.some(function (a, i) { return F[i].art === 'zahl' && !a.einfach; }) ? { hinweis: 'Das stimmt. Rechne es noch ganz aus.' } : { ok: true, text: '' };
}

/* alles, was die Seite zum Anzeigen braucht (Text mit $Formeln$) */
function aufgabe(t) {
  var D = TYP[t.typ];
  return { q: D.q ? D.q(t) : t.q, felder: D.felder(t), zeichen: [], hinweis: t.typ === 'E1' ? (t.rows.length > 1 ? 'Die Reihenfolge ist egal. ' : '') + 'Schreibe zum Beispiel 8x-3y=20.' : '' };
}
var typen = function (block) { return M.KERN.filter(function (id) { return TYP[id] && (!block || TYP[id].block === block); }); };
function eine(id, d, tr, seed) { var m = TYP[id].max; return M.oneTask(id, m === undefined ? d : Math.min(d, m), tr, seed); }
var gleiche = function (t) { return t.typ + t.q + JSON.stringify(t.graph ? t.graph.lines : ''); };
/* Test: wahl = Bereich (0 gemischt, 1 bis 5) oder Aufgabentyp. Gemischt: jede Runde beginnt mit einem Rechenverfahren, dann kommen die anderen Bereiche */
function testAufgaben(wahl, d, tr, n, seed) {
  var z = seed % 2147483646 + 1, rnd = function (k) { z = z * 48271 % 2147483647; return z % k; }, out = [], da = {}, bloecke = [], je = {};
  var misch = function (l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = rnd(i + 1), x = l[i]; l[i] = l[j]; l[j] = x; } return l; };
  for (var i = 0; i < 5; i++) rnd(2);
  while (out.length < n) {
    var b = wahl, t, k = 0;
    if (!b) { if (!bloecke.length) bloecke = misch([1, 2, 4, 5]).concat(3); b = bloecke.pop(); }
    if (!je[b] || !je[b].length) je[b] = typeof b === 'string' ? [b] : Array.isArray(b) ? misch(b) : misch(typen(b));
    var id = je[b].pop();
    do t = eine(id, d, tr, rnd(1000000)); while (da[gleiche(t)] && k++ < 60);
    da[gleiche(t)] = 1; out.push(t);
  }
  return out;
}
/* Was ist zu üben, wenn kein bestimmter Fehler zu erkennen ist? */
var UEBEN = { A1: 'Zahlen einsetzen und beide Gleichungen prüfen', B1: 'Geraden zeichnen und den Schnittpunkt ablesen', B3: 'Steigungen und y-Achsenabschnitte vergleichen', C1: 'Die rechten Seiten gleichsetzen', C2: 'Einen Term für eine Variable einsetzen',
  C3: 'Gegenzahlen herstellen und addieren', C4: 'Dieselbe Zahl herstellen und subtrahieren', D1: 'Das kürzeste Verfahren erkennen', D3: 'Rechnen, bis eine Variable wegfällt, und die letzte Gleichung deuten', E1: 'Jede Angabe in eine Gleichung übersetzen', E4: 'Gleichungen aufstellen und lösen' };
var ueben = function (t, d, art) { return M.byId[t.typ].name + ': ' + (HILFE[art] ? HILFE[art][2] : UEBEN[t.typ]); };
return { TYP: TYP, HILFE: HILFE, gleichung: gleichung, pruefe: pruefe, aufgabe: aufgabe, typen: typen, eine: eine, testAufgaben: testAufgaben, ueben: ueben };
})();
if (typeof module !== 'undefined') module.exports = MTLG;
