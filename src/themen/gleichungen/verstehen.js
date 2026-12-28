/* mathe-tonak · Gleichungen lösen · Bereich „Verstehen“ (MTG)
   schritte(t, rows)  Lösungsweg in Klicks zerlegen: [{ bis: so viele Zeilen sind zu sehen, satz: was hier passiert }]
   frage / antwort    „Welches Verfahren passt?“ mit den Fragen des Ablaufplans (fünf, in Klasse 9 drei) */
var MTG = (function () {
'use strict';
var M = typeof MT !== 'undefined' ? MT : require('./gen.js');

/* Die Fragen des Ablaufplans in ihrer Reihenfolge */
var PLAN = [
  { v: 'N', f: 'Steht da ein Produkt $= 0$?', b: '0 = (x - 2) \\cdot (x + 5)', nein: 'Hier steht kein Produkt, sondern eine Summe.' },
  { v: 'U', f: 'Kommt $x$ nur in einem Summanden vor?', b: '0 = 2x^2 - 32', nein: 'Hier kommt $x$ in mehreren Summanden vor.' },
  { v: 'A', f: 'Hat jeder Summand ein $x$?', b: M.VERF.indexOf('N') < 0 ? '0 = x^2 - 9x' : '0 = x^3 - 9x', nein: 'Hier gibt es einen Summanden ohne $x$.' },
  { v: 'P', f: 'Ist der höchste Exponent $2$?', b: '0 = x^2 - 2x - 15', nein: 'Hier ist der höchste Exponent größer als $2$.' },
  { v: 'S', f: 'Gibt es nur $x^4$, $x^2$ und eine Zahl?', b: '0 = x^4 - 13x^2 + 36', nein: '' }].filter(function (p) { return M.VERF.indexOf(p.v) >= 0; });
var nr = function (v) { return PLAN.findIndex(function (p) { return p.v === v; }); };
var eineSeite = function (t) { return t.kind === 'eq' ? 'Bringe zuerst alles auf eine Seite: $0 = ' + M.ptex(M.polyOf(t)) + '$\n' : ''; };
function antwort(t, v) {
  var r = nr(t.verf), g = nr(v);
  if (g === r) return { ok: true, text: eineSeite(t) + PLAN.slice(0, r + 1).map(function (p, i) { return 'Frage ' + (i + 1) + ': ' + p.f + (i === r ? ' Ja.' : ' Nein.'); }).join('\n') };
  if (g > r) return { ok: false, text: eineSeite(t) + 'Vorher kommt Frage ' + (r + 1) + ': ' + PLAN[r].f + ' Schau dir die Gleichung daraufhin noch einmal an.' };
  return { ok: false, text: eineSeite(t) + 'Das wäre Frage ' + (g + 1) + ': ' + PLAN[g].f + ' ' + (t.factors ? '' : PLAN[g].nein) };
}

/* Was passiert in Zeile i? Die Zeilen kommen aus MT.solveTask. */
var WURZEL = /^\\sqrt(\[(\d)\])?\{\\phantom/;
function satz(t, rows, i) {
  var r = rows[i], v = rows[i - 1], tx = r.parts ? r.parts.map(function (p) { return p[1]; }).join('') : '';
  if (r.t === 'pd') return 'Teile Schritt für Schritt: teilen, malnehmen, abziehen, nächsten Summanden herunterholen. Am Ende muss $0$ herauskommen.';
  if (/Wurzel aus einer negativen|^Unter der Wurzel/.test(tx)) return 'Aus einer negativen Zahl kannst du keine Wurzel ziehen. Hier gibt es keine Lösung.';
  if (v && v.op) {
    var w = WURZEL.exec(v.op), o = v.op;
    if (w) return w[2] === '3' ? 'Ziehe auf beiden Seiten die dritte Wurzel.' : 'Ziehe auf beiden Seiten die ' + (w[2] === '4' ? 'vierte ' : '') + 'Wurzel. Denke an beide Lösungen: plus und minus.';
    if (o.indexOf('{:}') === 0) return 'Teile beide Seiten durch $' + o.replace(/^\{:\}\\,/, '') + '$.' + (/[xu]\^\{2\}/.test(v.r) && /[+-]/.test(v.r.slice(1)) ? ' Vergiss keinen Summanden.' : '');
    if (o.indexOf('\\cdot') === 0) return 'Nimm beide Seiten mal $' + o.replace(/^\\cdot\s*/, '') + '$.';
    return 'Rechne auf beiden Seiten $' + o + '$.';
  }
  if (r.t === 'row') {
    if (i === 0) return t.kind === 'f' ? 'An einer Nullstelle ist $f(x) = 0$. Setze also $0$ für $f(x)$ ein.' : t.kind === 'eq' ? 'Schreibe die Gleichung ab.' : 'Schreibe die Gleichung ab. Auf einer Seite steht schon $0$.';
    if (r.r.indexOf('\\frac{p}{2}') >= 0) return 'Schreibe die pq-Formel auf.';
    if (/^[xu]_\{\d;\d\}$/.test(r.l)) return 'Setze $p$ und $q$ ein. Negative Zahlen stehen dabei in Klammern.';
    if (r.l === '') {
      if (/^[xu]_/.test(v.l)) return 'Rechne zwei Teile einzeln aus: die Zahl vor der Wurzel und das Quadrat unter der Wurzel.';
      if (/\\sqrt\{0\}/.test(r.r)) return 'Rechne unter der Wurzel zusammen. Die Wurzel aus $0$ ist $0$.';
      if (/\\sqrt\{-/.test(r.r)) return 'Rechne unter der Wurzel zusammen.';
      return r.r.indexOf('=') >= 0 ? 'Rechne unter der Wurzel zusammen und ziehe dann die Wurzel.' : 'Rechne unter der Wurzel zusammen. Diese Wurzel geht nicht glatt auf.';
    }
    var aus = /^(x(?:\^\{\d\})?) \\cdot \(/.exec(r.r);
    if (aus) return 'Jeder Summand hat ein $x$. Klammere $' + aus[1] + '$ aus.';
    if (v.t === 'row' && /\(/.test(v.l + v.r)) return 'Löse die Klammer auf.';
    if (v.t === 'row') return 'Fasse die Summanden mit $x$ zusammen.';
    return /^Faktor/.test(v.parts[0][1]) ? 'Setze diesen Faktor $= 0$ und löse die kleine Gleichung.' : 'Setze jetzt die Klammer $= 0$.';
  }
  if (i === 0 && t.factors) return (t.kind === 'f' ? 'An einer Nullstelle ist $f(x) = 0$. ' : '') + 'Hier steht ein Produkt $= 0$. Du musst nichts ausmultiplizieren.';
  if (/jeden Faktor/.test(tx)) return 'Ein Produkt ist nur dann $0$, wenn ein Faktor $0$ ist.';
  if (/^Faktor \d: /.test(tx)) return 'Dieser Faktor ist nur $x$. Er ist $0$, wenn $x = 0$ ist.';
  if (/^p = /.test(tx)) { var u = /^u = /.test(v && v.parts ? v.parts[0][1] : ''); return 'Lies $p$ und $q$ mit ihren Vorzeichen ab: $p$ steht vor $' + (u ? 'u' : 'x') + '$, $q$ ist die Zahl allein.'; }
  if (/nur eine Lösung\)/.test(tx)) return 'Plus $0$ und minus $0$ ergeben dasselbe. Es gibt nur eine Lösung.';
  if (/^Ungerade/.test(tx)) return 'Bei einem ungeraden Exponenten gibt es genau eine Lösung.';
  if (/ und$/.test(tx)) return 'Ein Produkt ist $0$, wenn ein Faktor $0$ ist. Der Faktor vor der Klammer liefert die erste Lösung.';
  if (/^u = /.test(tx)) return 'Schreibe $u$ statt $' + (/x\^\{3\}/.test(tx) ? 'x^3' : 'x^2') + '$. Dann ist der höchste Exponent $2$ und die pq-Formel passt.';
  if (/^Zurück/.test(tx)) return 'Du kennst jetzt $u$, gesucht ist aber $x$. Setze für $u$ wieder $' + (/x\^\{3\}/.test(tx) ? 'x^3' : 'x^2') + '$ ein.';
  if (/^x\^\{\d\} = /.test(tx)) return /keine Lösung/.test(tx) ? '$x^2$ ist nie negativ. Dieser Wert von $u$ liefert keine Lösung.' : /sqrt\[3\]/.test(tx) ? 'Ziehe die dritte Wurzel.' : /= 0$/.test(tx) ? 'Das ist nur für $x = 0$ richtig.' : 'Ziehe die Wurzel. Denke an plus und minus.';
  if (/^Gegeben/.test(tx)) return 'Diese Lösung steht schon in der Aufgabe.';
  if (/^Raten/.test(tx)) return 'Die erste Lösung findest du durch Probieren. Es kommen nur Teiler der Zahl ohne $x$ infrage.';
  if (/\\times/.test(tx)) return 'Hier kommt nicht $0$ heraus. Probiere den nächsten Teiler.';
  if (/\\checkmark/.test(tx)) return 'Jetzt kommt $0$ heraus. Das ist die erste Lösung.';
  if (/fehlender Exponent/.test(tx)) return 'Ein Exponent fehlt. Schreibe dafür eine $0$ hin, damit nichts verrutscht.';
  if (/array/.test(tx)) return 'Hole die erste Zahl herunter. Dann immer malnehmen und addieren. Die letzte Zahl muss $0$ sein.';
  if (/^Neue Gleichung/.test(tx)) return 'In der neuen Gleichung ist der höchste Exponent um $1$ kleiner. Löse sie mit dem Ablaufplan.';
  if (/^Alle Lösungen/.test(tx)) return 'Schreibe alle Lösungen auf. Vergiss die erste nicht.';
  if (/^[xu]_\{\d\} \\approx/.test(tx)) return 'Rechne einmal mit plus und einmal mit minus. Runde erst ganz am Ende.';
  if (/quad/.test(tx) && /sqrt/.test(tx)) return 'Einmal plus, einmal minus. Die Wurzel bleibt stehen, so ist das Ergebnis genau.';
  var erg = /^[xu]_\{\d\} = (.+) ([+-]) ([^+-]+) = /.exec(tx);
  if (erg) return erg[2] === '+' ? 'Rechne zuerst mit plus.' : 'Rechne dann mit minus.';
  return '';
}
function schritte(t, rows) {
  var out = [];
  rows.forEach(function (r, i) {
    var tx = r.parts ? r.parts.map(function (p) { return p[1]; }).join('') : '';
    if (/^Faktor \d:( \(.*\))?$/.test(tx) || /^(Horner-Schema mit|Polynomdivision durch)/.test(tx)) return;      // Überschrift gehört zur nächsten Zeile
    out.push({ bis: i + 1, satz: satz(t, rows, i) });
  });
  return out;
}
return { PLAN: PLAN, antwort: antwort, schritte: schritte };
})();
if (typeof module !== 'undefined') module.exports = MTG;
