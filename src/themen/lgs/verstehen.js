/* mathe-tonak · Lineare Gleichungssysteme · Bereich „Verstehen“ (MTV)
   PLAN               Welches Verfahren passt wann? Dazu frage() und antwort() zum Ausprobieren
   schritte(t)        Lösungsweg in Klicks zerlegen: [{ bis: so viele Einträge aus t.sol sind zu sehen, satz: was hier passiert, bild: so viele Geraden sind gezeichnet }]
   typen(bereich)     Kerntypen mit Beispiel, eine(typ, stufe, tr, seed) ein Beispiel dazu
   Die Namen I' und II' in den Sätzen setzt die Seite mit mitStrich (loesung.js). */
var MTV = (function () {
'use strict';
var M = typeof MT !== 'undefined' ? MT : require('./gen.js');
var S = function (s) { return '$' + s + '$'; };

/* f: so sieht das System aus · s: das machst du · k: Knopf beim Ausprobieren · typ: dort steht die ganze Erklärung, ab Stufe d */
var PLAN = [
  { f: 'Beide Gleichungen sind nach derselben Variable aufgelöst, zum Beispiel $y=2x+1$ und $y=x+4$.', s: '**Gleichsetzen:** Setze die rechten Seiten gleich.', k: 'Gleichsetzen', typ: 'C1' },
  { f: 'Nur in einer Gleichung steht eine Variable allein, zum Beispiel $y=2x+1$ und $3x+2y=16$.', s: '**Einsetzen:** Setze den Term in die andere Gleichung ein.', k: 'Einsetzen', typ: 'C2' },
  { f: 'Vor einer Variable stehen Gegenzahlen, zum Beispiel $2y$ und $-2y$.', s: '**Addieren:** Rechne I + II.', k: 'Addieren', typ: 'C3' },
  { f: 'Vor einer Variable steht zweimal dieselbe Zahl, zum Beispiel $3x$ und $3x$.', s: '**Subtrahieren:** Rechne I − II.', k: 'Subtrahieren', typ: 'C4' },
  { f: 'Nichts davon trifft zu, zum Beispiel $2x+3y=8$ und $x-y=1$.', s: '**Zuerst multiplizieren,** dann addieren oder subtrahieren.', k: 'Zuerst multiplizieren', typ: 'C3', d: 1 }
];
/* Vor welcher Variable stehen Gegenzahlen (z = -1) oder gleiche Zahlen (z = 1)? */
var passt = function (r, z) { return [0, 1].filter(function (j) { return r[0][j] && r[0][j] === z * r[1][j]; }); };
var system = function (q) { return q.split('\n').filter(function (z) { return /^II? \$/.test(z); }).join('\n'); };
/* rnd() liefert Zahlen von 0 bis 1. r = richtige Zeile im PLAN */
function frage(d, rnd, r) {
  if (r === undefined) r = Math.floor(rnd() * PLAN.length);
  for (;;) {
    var id = ['C1', 'C2', 'C3', 'C4', rnd() < .5 ? 'C3' : 'C4'][r], t = M.oneTask(id, [Math.min(d, 1), Math.min(d, 1), 0, 0, 1][r], false, Math.floor(rnd() * 1e6)), g = passt(t.rows, -1).length, s = passt(t.rows, 1).length;
    if (r < 2 || (r === 2 ? g && !s : r === 3 ? s && !g : !g && !s)) return { q: system(t.q), t: t, r: r, g: null, a: null };
  }
}
var mal = function (k, w) { return k === 1 ? w : k === -1 ? '-' + w : k + w; };
/* Antwort auf den Knopf g: Warum passt das Verfahren oder warum nicht? Die richtige Zeile nennt sie dabei nicht. */
function antwort(x, g) {
  var r = x.r, R = x.t.rows, Z = x.q.split('\n').map(function (z) { return z.split('$')[1]; }), links = Z[0].split('=')[0];
  var vor = function (j) { var w = 'xy'[j]; return 'Vor $' + w + '$ stehen $' + R[0][j] + '$ und $' + R[1][j] + '$.'; };
  if (g === r) {
    var j = passt(R, r === 2 ? -1 : 1)[0], paar = r === 2 || r === 3 ? S(mal(R[0][j], 'xy'[j])) + ' und ' + S(mal(R[1][j], 'xy'[j])) : '';
    return { ok: true, text: [
      'In beiden Gleichungen steht links $' + links + '$. Dann sind auch die rechten Seiten gleich.',
      'In I steht $' + links + '$ allein. Du kannst es in II sofort ersetzen.',
      paar + ' sind Gegenzahlen. Beim Addieren fällt $' + 'xy'[j] + '$ weg.',
      'In beiden Gleichungen steht ' + S(mal(R[0][j], 'xy'[j])) + '. Beim Subtrahieren fällt $' + 'xy'[j] + '$ weg.',
      vor(0) + ' ' + vor(1) + '\nSo fällt noch nichts weg. Multipliziere deshalb zuerst eine Gleichung.'][r] };
  }
  var allein = 'In einer Gleichung steht schon eine Variable allein. Nutze das aus, dann bist du schneller fertig.';
  return { ok: false, text:
    g === 0 ? (r === 1 ? 'Nur in I steht eine Variable allein. In II müsstest du zuerst umformen.' : 'Dafür müsste links in beiden Gleichungen dasselbe allein stehen.') :
    g === 1 ? (r === 0 ? 'Das geht auch. Sieh dir aber beide linken Seiten an: Es gibt einen kürzeren Weg.' : 'Hier steht noch keine Variable allein. Du müsstest zuerst umformen.') :
    r < 2 ? allein :
    g === 4 ? 'Das ist hier nicht nötig. Vergleiche die Zahlen vor $x$ und die Zahlen vor $y$ noch einmal genau.' :
    vor(0) + ' ' + vor(1) + '\n' + (g === 2 ? 'Beim Addieren fällt nichts weg.' : 'Beim Subtrahieren fällt nichts weg.') };
}

/* ---- Ein Satz zu jedem Schritt ---- */
var UM = '\\quad|\\,';
/* Zeile „II' $…\quad|\,Umformung$“ zerlegen */
function zeile(z) { var m = /^(?:(I{1,3}'*) )?\$([^$]*)\$$/.exec(z); if (!m) return null; var p = m[2].split(UM); return { name: m[1] || '', eq: p[0], op: p[1] || '' }; }
var letzte = function (e) { var z = e ? e.split('\n') : []; return z.length ? zeile(z[z.length - 1]) : null; };
var vars = function (eq) { return ['x', 'y'].filter(function (w) { return eq.indexOf(w) >= 0; }); };
/* Zahl vor der Variable auf der linken Seite */
function zahlVor(eq, w) { var m = new RegExp('(^|[+-])(\\d*)' + w).exec(eq.split('=')[0]); return m ? (m[1] === '-' ? -1 : 1) * (m[2] || 1) : 0; }
var name = function (o) { return o.replace(/\\text\{(I+)\}/g, '$1'); };
/* Variable, die beim Verrechnen wegfällt */
function weg(a, b, plus) { return ['x', 'y'].filter(function (w) { var k = zahlVor(a.eq, w); return k && k === (plus ? -1 : 1) * zahlVor(b.eq, w); })[0]; }
/* „I in II“: { von, in, w: ersetzte Variable, T: Term } */
function einsatz(P) {
  var o = P[0].op || P[1].op, m = /^(I+'*) in (I+'*)$/.exec(name(o).replace('\\text{ in }', ' in ')); if (!m) return null;
  var e = P.filter(function (p) { return p.name === m[1]; })[0].eq.split('='), v = /^[xy]$/.test(e[0]);
  return { von: m[1], in: m[2], w: v ? e[0] : e[1], T: v ? e[1] : e[0] };
}
function paarZeilen(l) { var P = (l || '').replace(/^---\n/, '').split('\n').map(zeile); return P.length === 2 && P[0] && P[1] && P[0].name && P[1].name ? P : null; }

function systemSatz(t, l, i) {
  var P = paarZeilen(l), o = P[0].op || P[1].op, strich = P[0].name.length > 1, jetzt = strich ? 'Jetzt ' : '', n = name(o), m;
  var kopf = /^E4/.test(t.typ) && !strich ? 'Schreibe beide Angaben als Gleichungen auf. ' : '';
  if (/=/.test(o)) return kopf + 'Links steht in beiden Gleichungen ' + S(P[0].eq.split('=')[0]) + '. Dann sind auch die rechten Seiten gleich.';
  if ((m = einsatz(P))) return kopf + (/^-?\d+$/.test(m.T) ? 'Aus ' + m.von + ' weißt du schon: ' + S(m.w + '=' + m.T) + '. Setze die Zahl in ' + m.in + ' ein.' :
    (strich ? 'Jetzt steht ' : 'In ' + m.von + ' steht ') + S(m.w) + (strich ? ' in ' + m.von : '') + ' allein. Setze ' + S(m.T) + ' für ' + S(m.w) + ' in ' + m.in + ' ein.');
  if ((m = /^(I+'*)([+-])(I+'*)$/.exec(n))) {
    var plus = m[2] === '+', w = weg(P[0], P[1], plus), a = S(mal(zahlVor(P[0].eq, w), w)), b = S(mal(zahlVor(P[1].eq, w), w));
    return kopf + (plus ? (strich ? 'Jetzt stehen vor ' : 'Vor ') + S(w) + (strich ? '' : ' stehen') + ' Gegenzahlen: ' + a + ' und ' + b + '. Addiere deshalb beide Gleichungen.' :
      (strich ? 'Jetzt steht in beiden Gleichungen ' : 'In beiden Gleichungen steht ') + a + '. Ziehe deshalb ' + m[3] + ' von ' + m[1] + ' ab.');
  }
  var f = P.filter(function (p) { return /^\\cdot /.test(p.op); });
  if (f.length) {                                                   // Ziel steht im nächsten System
    var N = paarZeilen(t.sol[i + 1]), pl = /\+/.test(N[1].op), v = weg(N[0], N[1], pl);
    return kopf + 'Multipliziere ' + f.map(function (p) { return p.name + ' mit ' + S(p.op.slice(6)); }).join(' und ') + ', und zwar beide Seiten. Dann ' + (pl ? 'stehen vor ' + S(v) + ' Gegenzahlen.' : 'steht vor ' + S(v) + ' zweimal dieselbe Zahl.');
  }
  var e = einsatz(paarZeilen(t.sol[i + 1])), u = P.filter(function (p) { return p.op; })[0];
  return kopf + 'Stelle ' + u.name + ' nach ' + S(e.w) + ' um. Dann kannst du einsetzen.';
}
/* eine Gleichung allein in der Zeile */
function gleichungSatz(t, l, v) {
  var g = letzte(l), p = letzte(v), P = paarZeilen(v), o = p && p.op, da = vars(g.eq), nur = da.length ? ' Es gibt nur noch ' + S(da[0]) + '.' : '';
  if (/^---/.test(l)) {
    var op = P[0].op || P[1].op, e = einsatz(P);
    if (/=/.test(op)) return 'Setze die rechten Seiten gleich.' + nur;
    if (e) return 'Statt ' + S(e.w) + ' steht jetzt ' + S(e.T) + ' da' + (/[+-]/.test(e.T.slice(1)) ? ', und zwar in Klammern' : '') + '.' + nur;
    if (/k/.test(g.eq)) return da.length ? '$x$ fällt weg. Vor $y$ steht jetzt eine Klammer mit $k$.' : '$x$ und $y$ fallen beide weg. Übrig bleibt nur noch $k$.';
    return da.length ? S(da[0] === 'x' ? 'y' : 'x') + ' fällt weg.' + nur : '$x$ und $y$ fallen beide weg. Übrig bleibt eine Gleichung ohne Variable.';
  }
  if (o) return /^\{:\}/.test(o) ? 'Teile beide Seiten durch ' + S(o.slice(5).replace(/^\((.*)\)$/, '$1')) + '.' : 'Rechne auf beiden Seiten ' + S(o) + '.';
  var k = /(^|[^(])(-?)(?:(\d+)\\cdot )?\(([^()]*[xy][^()]*)\)/.exec(p.eq);
  if (k) return k[3] ? 'Löse die Klammer auf: Multipliziere jeden Summanden darin mit ' + S(k[2] + k[3]) + '.' : k[2] ? 'Löse die Klammer auf. Das Minus davor dreht alle Vorzeichen in der Klammer um.' :
    'Vor der Klammer steht ein Plus. Du kannst sie weglassen und zusammenfassen.';
  if (/^\d*[xy]=/.test(p.eq)) return 'Rechne die rechte Seite aus.';
  if (/\\cdot/.test(p.eq)) return 'Rechne das Produkt aus.';
  return 'Fasse zusammen.';
}
var bruch = function (v) { return Number.isInteger(v) ? String(v) : (v < 0 ? '-' : '') + '\\tfrac{' + Math.abs(v * 2) + '}{2}'; };
var zahlen = function (s) { var m = /\(([^|()]+)\|([^|]+)\)\$/.exec(s); return m; };
/* Sätze im Lösungsweg: je Typ zuerst eigene Regeln, dann die gemeinsamen. l: Eintrag, v: Eintrag davor, t: Aufgabe */
var EINSETZEN = function (l, v, t) { var m = zahlen(/^Paar/.test(l) ? l : t.q); return 'Setze ' + S(m[1]) + ' für $x$ und ' + S(m[2]) + ' für $y$ in I ein. Vergleiche dann beide Seiten.'; };
var FRAGE = 'Beantworte die Frage aus dem Text in einem ganzen Satz.';
var R = {
  A1: [[/^Paar|^Einsetzen in I:/, EINSETZEN], [/^II \$|^Einsetzen in II/, 'Setze dieselben Zahlen in II ein.'], [/^Beide|erfüllt beide/, 'Eine Lösung muss beide Gleichungen erfüllen. Das ist hier so.'], [/./, 'Eine Lösung muss beide Gleichungen erfüllen. Das ist hier nicht so.']],
  B1: [[/geht durch/, function (l, v, t) { var g = t.graph.lines[/^II/.test(l) ? 1 : 0]; return 'Beginne auf der $y$-Achse bei ' + S(bruch(g.b)) + '. Gehe mit der Steigung ' + S(bruch(g.m)) + ' zum zweiten Punkt und zeichne die Gerade.'; }], [/senkrecht/, 'In der Gleichung kommt kein $y$ vor. $y$ kann also jede Zahl sein, und die Gerade ist senkrecht.'],
    [/^Schnittpunkt/, 'Wo treffen sich beide Geraden? Lies zuerst $x$ ab, dann $y$.'], [/^Probe in (I+)/, function (l) { return 'Beim Zeichnen kann man sich leicht vertun. Setze den Punkt deshalb in ' + /^Probe in (I+)/.exec(l)[1] + ' ein.'; }], [/^Lösung/, 'Der Schnittpunkt liegt auf beiden Geraden. Er ist die Lösung des Systems.']],
  B3: [[/^II \$[^\n]*$/, function (l) { return 'Links steht ' + S(l.split('$')[1].split('=')[0]) + '. Teile II, damit $y$ allein steht.'; }], [/^II' /, 'Jetzt haben beide Gleichungen die Form $y=mx+n$.'], [/^Steigungen/, 'Die Steigung ist die Zahl vor $x$. Lies beide ab und vergleiche sie.'],
    [/^y-Achsen/, 'Die Steigungen sind gleich. Vergleiche deshalb auch die Zahlen ohne $x$.'], [/^Die Steigungen sind versch/, 'Geraden mit verschiedenen Steigungen treffen sich in genau einem Punkt.'], [/^Gleiche/, 'Beide Geraden sind gleich steil, liegen aber verschieden hoch.'], [/^Alles/, 'Stimmen $m$ und $n$ überein, liegen die Geraden aufeinander.'],
    [/^Es gibt genau/, 'Der Schnittpunkt ist die einzige Lösung.'], [/^Es gibt keine/, 'Ohne gemeinsamen Punkt gibt es keine Lösung.'], [/^Es gibt unend/, 'Jeder Punkt der Geraden ist eine Lösung.'],
    [/^Sie sind versch/, 'Verschiedene Steigungen: Die Geraden treffen sich, auch wenn man es im Bild nicht sieht.'], [/^Sie sind gleich/, 'Bei gleicher Steigung entscheiden die Zahlen ohne $x$.'], [/parallel/, 'Beide Geraden sind gleich steil, liegen aber verschieden hoch.'], [/außerhalb/, 'Vergleiche den Schnittpunkt mit den Achsen im Bild.'], [/recht\./, 'Beantworte jetzt die Frage.']],
  D1: [[/verfahren$/, 'Sieh dir an, was schon dasteht. Daran erkennst du das passende Verfahren.'], [/^Vor /, 'Vergleiche die Zahlen vor $x$ und die Zahlen vor $y$.'], [/^Beide Gleich/, 'Sieh dir die linken Seiten an.'], [/^In I/, 'Suche eine Gleichung, in der eine Variable allein steht.'], [/^Bei I \+/, 'Gegenzahlen ergeben zusammen $0$.'], [/^Bei I/, 'Ziehst du eine Zahl von sich selbst ab, bleibt $0$.'],
    [/^Du kannst/, 'Du musst vorher nichts umformen.'], [/^Du ersetzt/, 'Der Term steht beim Einsetzen in Klammern.'], [/^Danach/, 'Das ist das Ziel jedes Verfahrens: Nur eine Variable bleibt übrig.'], [/^Andere/, 'Die Lösung wäre dieselbe, nur der Weg ist länger.'],
    [/^Weg \d: /, function (l) { return 'Suche einen Weg, bei dem $' + l.split('$')[1] + '$ wegfällt.'; }], [/kürzer/, 'Vergleiche beide Wege. Bei Weg 1 musstest du nichts multiplizieren, bei Weg 2 beide Gleichungen.'], [/^Beide Wege/, 'Rechnest du weiter, kommt auf beiden Wegen dieselbe Lösung heraus.']],
  D3: [[/immer falsch/, 'Diese Gleichung stimmt nie, egal welche Zahlen du für $x$ und $y$ wählst.'], [/^Das ist immer wahr/, 'Diese Gleichung stimmt immer, egal welche Zahlen du für $x$ und $y$ wählst.'], [/parallel/, 'So sieht das im Koordinatensystem aus: Die Geraden treffen sich nie.'], [/dieselbe Gerade/, 'Stelle beide Gleichungen nach $y$ um. Es kommt zweimal dasselbe heraus.'], [/^Lösungen/, 'Wähle eine Zahl für $x$ und berechne das passende $y$.'],
    [/bleibt übrig/, 'Eine Zahl für $x$, eine Zahl für $y$: Das ist genau ein Paar.'], [/^Für \$/, function (l, v, t) { return t.giv.wo === 1 ? 'Wann wird die Klammer $0$? Dann fällt auch $y$ weg.' : 'Für welches $k$ steht auf beiden Seiten $0$?'; }],
    [/^Für alle/, function (l, v, t) { return t.giv.wo === 1 ? 'Ist die Klammer nicht $0$, bleibt $y$ übrig.' : 'Bei jeder anderen Zahl steht rechts nicht $0$.'; }], [/nie/, 'Beide Variablen fallen immer gleichzeitig weg.']],
  E1: [[/^Es gibt/, 'Beginne mit dem, was $x$ und $y$ bedeuten.'], [/^Zusammen sind/, 'Zähle beide Anzahlen zusammen.'], [/^Ein/, 'Lies im Text, was zu einem einzelnen Stück gehört.'], [/^Die .*zusammen/, function (l) { var m = /\$(\d+)([xy])\$/.exec(l); return 'Rechne Anzahl mal Wert: ' + S(m[2]) + ' mal ' + S(m[1]) + ' ergibt ' + S(m[1] + m[2]) + '.'; }],
    [/^Insgesamt/, 'Zähle beide Teile zusammen. So entsteht die Gleichung.'], [/^Es sind/, 'Das ist die zweite Angabe im Text. Wovon gibt es mehr?'], [/^Nimmst/, 'Die kleinere Anzahl wird vervielfacht, damit beide Seiten gleich sind.'], [/^Kontrolle/, 'Setze eine einfache Zahl ein und vergleiche mit dem Text.'], [/mehr als/, 'Der Text vergleicht beide Mengen. Welche ist größer?'], [/^Rechne zu/, 'Die kleinere Seite bekommt den Unterschied dazu.']],
  E4: [[/^\$x\$:/, 'Lege zuerst fest, wofür $x$ und $y$ stehen.'], [/^I zählt/, 'Überlege, was im Text zusammengezählt wird. Jede Angabe ergibt eine Gleichung.'], [/^I beschreibt/, 'Im Umfang kommt jede Seite zweimal vor.'], [/^Bei \d/, FRAGE], [/günstiger/, 'Ab dieser Stelle zählt der Preis je Stück oder Stunde.'], [/^(Es sind|Die lange|Die erste|.* wird )/, FRAGE]]
};
var ALLE = [
  [/^\$([xy])\$ in (I+'*) einsetzen/, function (l, v) { var m = /^\$([xy])\$ in (I+'*) einsetzen/.exec(l), p = letzte(v), w = p && p.eq.split('=')[1]; return 'Du kennst jetzt ' + S(m[1] + '=' + w) + '. Setze die Zahl in ' + m[2] + ' ein. So findest du ' + S(m[1] === 'x' ? 'y' : 'x') + '.'; }],
  [/^Lösung/, 'Schreibe beide Zahlen als Paar auf: zuerst $x$, dann $y$.'],
  [/^Probe in/, function (l) { return 'Setze beide Zahlen in ' + /^Probe in (I+)/.exec(l)[1] + ' ein. Steht am Ende auf beiden Seiten dieselbe Zahl, stimmt deine Lösung.'; }]
];
function satz(t, i) {
  var l = t.sol[i], v = t.sol[i - 1] || '', L = (R[t.typ] || []).concat(ALLE);
  if (paarZeilen(l)) return systemSatz(t, l, i);
  if (t.typ !== 'E1' && /^(---\n)?\$[^$]*\$$/.test(l)) return gleichungSatz(t, l, v);
  for (var k = 0; k < L.length; k++) if (L[k][0].test(l)) return typeof L[k][1] === 'function' ? L[k][1](l, v, t) : L[k][1];
  return '';
}
/* Ein Eintrag mit Doppelpunkt am Ende gehört zum nächsten */
function schritte(t) {
  var out = [], kopf = '', bild = 0;
  t.sol.forEach(function (l, i) {
    if (/geht durch|ist senkrecht/.test(l)) bild++;
    if (/:$/.test(l)) { kopf = satz(t, i); return; }
    out.push({ bis: i + 1, satz: kopf || satz(t, i), bild: bild }); kopf = '';
  });
  return out;
}
var typen = function (b) { return M.types.filter(function (x) { return x.kern && x.block === b; }).map(function (x) { return x.id; }); };
return { PLAN: PLAN, frage: frage, antwort: antwort, schritte: schritte, typen: typen, eine: M.oneTask };
})();
if (typeof module !== 'undefined') module.exports = MTV;
