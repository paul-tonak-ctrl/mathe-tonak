/* mathe-tonak · Gleichungen lösen · Antworten zur pq-Formel prüfen und typische Fehler erkennen (MTPQ).
   Gehört zu shared/eintippen.js. Die Tipps verraten nie die Lösungen, erst der Lösungsweg nennt sie. */
var MTPQ = (function () {
'use strict';
var M = typeof MT !== 'undefined' ? MT : require('./gen.js'), I = typeof MTI !== 'undefined' ? MTI : require('../../shared/eintippen.js');
var z = function (f) { return f.isInt() ? String(f.n) : String(f.v()).replace('.', '{,}'); };          // p und q enden hier immer (Halbe, Viertel, Sechzehntel)
var kl = function (t) { return t.charAt(0) === '-' ? '(' + t + ')' : t; };
var nah = function (a, b, e) { return Math.abs(a - b) <= (e || 1e-9); };
var sort = function (l) { return l.slice().sort(function (a, b) { return a - b; }); };

/* alles, was man über die Aufgabe wissen muss */
function daten(t) {
  var poly = M.polyOf(t), o = M.F(0), a = poly[2], b = poly[1] || o, c = poly[0] || o, p = b.div(a), q = c.div(a), h = p.div(2), A = h.mul(h), D = A.sub(q), w = Math.sqrt(D.v());
  return { poly: poly, a: a, b: b, c: c, p: p, q: q, h: h, A: A, D: D, loes: D.n < 0 ? [] : D.n === 0 ? [h.neg().v()] : [h.neg().v() - w, h.neg().v() + w], glatt: nah(w * 4, Math.round(w * 4)), norm: M.ptex(M.P([[2, 1], [1, p], [0, q]]), 'x', 'dec') };
}
/* Rechnung mit einem typischen Fehler: welche Zahlen kämen heraus? */
function falsch(d) {
  var m = -d.h.v(), p = d.p.v(), q = d.q.v(), A = d.A.v(), D = d.D.v();
  var paar = function (mitte, r) { return r >= 0 ? [mitte - Math.sqrt(r), mitte + Math.sqrt(r)] : null; };
  var l = [['q', paar(m, A + q)], ['p', paar(-m, D)]];
  if (!d.a.eq(1)) { var b = d.b.v(), c = d.c.v(); l.unshift(['teilen', paar(-b / 2, b * b / 4 - c)]); }
  if (D > 0) l.push(['wurzel', [m - D, m + D]], ['halb', paar(-p, D)]);
  l.push(['quadrat', paar(m, p * p - q)]);
  return l.filter(function (x) { return x[1]; });
}
var schritt1 = function (t, d) {
  return t.kind === 'eq' ? (t.L.raw.indexOf('(') >= 0 ? 'Löse zuerst die Klammer auf und bringe dann alles auf eine Seite, sodass auf der anderen Seite $0$ steht.' : 'Bringe zuerst alles auf eine Seite, sodass auf der anderen Seite $0$ steht.') :
    (t.kind === 'f' ? 'Setze zuerst $f(x) = 0$. ' : '') + (d.a.eq(1) ? 'Lies $p$ und $q$ mit ihren Vorzeichen ab: $p$ ist die Zahl vor $x$, $q$ ist die Zahl ohne $x$.' : 'Vor $x^2$ steht noch eine Zahl. Teile zuerst die ganze Gleichung durch diese Zahl.');
};
function texte(art, t, d) {
  var p = z(d.p), q = z(d.q), A = z(d.A), D = z(d.D), m = z(d.h.neg());
  var norm = 'Vor dem Einsetzen muss da stehen: $0 = ' + d.norm + '$', vor = t.kind === 'eq' || !d.a.eq(1) ? norm + '.\n' : '';
  var unter = '$' + A + ' - ' + kl(q) + (d.q.n < 0 ? ' = ' + A + ' + ' + z(d.q.neg()) : '') + '$';
  var ein = '$x_{1,2} = -\\frac{' + kl(p) + '}{2} \\pm \\sqrt{\\left(\\frac{' + p + '}{2}\\right)^2 - ' + kl(q) + '}$';
  switch (art) {
  case 'q': return { tipp: t.kind === 'eq' ? 'Achte auf das Vorzeichen von $q$: Welches hat es, wenn alles auf einer Seite steht? Und welches Zeichen steht unter der Wurzel vor $q$?' : 'Welches Vorzeichen hat $q$ unter der Wurzel?',
    erkl: vor + 'Unter der Wurzel steht minus $q$. Hier ist $q = ' + q + '$.\nDu rechnest unter der Wurzel also ' + unter + '.' };
  case 'p': return { tipp: 'Schau auf das Vorzeichen der Zahl vor der Wurzel. Dort steht $-\\frac{p}{2}$.',
    erkl: vor + 'Hier ist $p = ' + p + '$.\nVor der Wurzel steht also $-\\frac{' + kl(p) + '}{2} = ' + m + '$.' };
  case 'teilen': return { tipp: d.a.n === -1 && d.a.d === 1 ? 'Vor $x^2$ steht ein Minus. Darfst du $p$ und $q$ dann schon ablesen?' : 'Vor $x^2$ steht noch eine Zahl. Darfst du $p$ und $q$ dann schon ablesen?',
    erkl: 'Die pq-Formel gilt nur, wenn $x^2$ allein steht. Teile die ganze Gleichung durch $' + z(d.a) + '$:\n$0 = ' + d.norm + '$\nErst jetzt liest du $p = ' + p + '$ und $q = ' + q + '$ ab.' };
  case 'wurzel': return { tipp: 'Schau noch einmal auf den letzten Schritt. Hast du die Wurzel gezogen?', erkl: vor + 'Unter der Wurzel kommt $' + D + '$ heraus.\nBevor du plus und minus rechnest, musst du daraus noch die Wurzel ziehen.' };
  case 'halb': return { tipp: 'Schau auf die Zahl vor der Wurzel. Hast du $p$ halbiert?', erkl: vor + 'Vor der Wurzel steht $-\\frac{p}{2}$ und nicht $-p$.\nHier ist $p = ' + p + '$, also steht dort $-\\frac{' + kl(p) + '}{2} = ' + m + '$.' };
  case 'quadrat': return { tipp: 'Schau unter die Wurzel. Was musst du mit $p$ machen, bevor du quadrierst?', erkl: vor + 'Unter der Wurzel steht $\\left(\\frac{p}{2}\\right)^2$: zuerst halbieren, dann quadrieren.\nHier ist das $\\left(\\frac{' + p + '}{2}\\right)^2 = ' + A + '$.' };
  case 'zweite': return { tipp: 'Vor der Wurzel steht $\\pm$. Das sind zwei Rechnungen.', erkl: vor + 'Rechne einmal mit plus und einmal mit minus:\n$x_1 = ' + m + ' + \\sqrt{' + D + '}$\n$x_2 = ' + m + ' - \\sqrt{' + D + '}$' };
  case 'anzahl': return { tipp: 'Rechne aus, was unter der Wurzel steht.\nEine positive Zahl bedeutet zwei Lösungen, $0$ bedeutet eine Lösung, eine negative Zahl bedeutet keine Lösung.',
    erkl: vor + 'Hier ist $p = ' + p + '$ und $q = ' + q + '$.\nUnter der Wurzel steht ' + unter.slice(0, -1) + ' = ' + D + '$.' };
  }
  return { tipp: schritt1(t, d), erkl: (vor || (t.kind === 'f' ? '$0 = ' + d.norm + '$\n' : '')) + 'Hier ist $p = ' + p + '$ und $q = ' + q + '$.\nEingesetzt in die pq-Formel:\n' + ein };
}

/* anzahl: 0, 1, 2 (null = noch nichts eingegeben), ein: Eingaben als Text (alle lesbar) */
function pruefe(t, tr, anzahl, ein) {
  var d = daten(t), L = d.loes, W = t.kind === 'f' ? 'Nullstelle' : 'Lösung';
  var erg = function (art, text) { var x = texte(art, t, d); return { ok: false, art: art, text: text || 'Das stimmt noch nicht. Prüfe deine Rechnung und versuche es noch einmal.', tipp: x.tipp, erkl: x.erkl }; };
  if (anzahl === null) return erg('start');
  var E = ein.map(I.lies), tol = d.glatt ? 1e-9 : tr ? 0.0050001 : 1e-9;
  var trifft = function (e, l) { return nah(e.v, l, tol) || (tr && e.wurzel && nah(e.v, l)); };
  var passt = function (a, b, t2) { return a.length === b.length && sort(a).every(function (x, i) { return nah(x, sort(b)[i], t2); }); };
  var werte = E.map(function (e) { return e.v; }), doppelt = E.length === 2 && nah(werte[0], werte[1]);
  if (doppelt && L.length === 1 && nah(werte[0], L[0])) return E[0].einfach && E[1].einfach ? { ok: true, text: 'Beide Zahlen sind gleich, es gibt also nur eine ' + W + '.' } : { hinweis: 'Die Zahl stimmt. Rechne sie noch ganz aus.' };
  if (!doppelt && E.length === L.length && passt(werte, L, tol)) {
    if (d.glatt && !E.every(function (e) { return e.einfach; })) return { hinweis: 'Das stimmt. Rechne es noch ganz aus.' };
    return { ok: true, text: L.length ? '' : 'Unter der Wurzel steht eine negative Zahl.' };
  }
  if (!d.glatt && L.length === 2 && E.length === 2 && !doppelt && passt(werte, L, 0.051))
    return { hinweis: tr ? 'Fast. Runde beide Zahlen genau auf zwei Nachkommastellen und runde erst ganz am Ende.' : 'Gerundet stimmt das. Gib die Zahlen genau an, also mit Wurzel.' };
  var F = E.length === 2 && !doppelt ? falsch(d).filter(function (f) { return passt(werte, f[1], nah(f[1][0] * 4, Math.round(f[1][0] * 4)) ? 1e-9 : 0.0051); }) : [];
  if (F.length) return erg(F[0][0]);
  var gut = E.map(function (e) { return L.some(function (l) { return trifft(e, l); }); }), n = gut.filter(Boolean).length;
  if (L.length === 2 && n && (E.length === 1 || doppelt)) return erg('zweite', 'Das ist eine ' + W + '. Es gibt aber noch eine zweite.');
  if (L.length === 2 && n) return erg('zweite', 'Eine ' + W + ' stimmt schon: $x_' + (gut[0] ? 1 : 2) + '$. Die andere noch nicht.');
  if (E.length !== L.length) return erg('anzahl', anzahl === 0 ? 'Es gibt hier mindestens eine ' + W + '.' : L.length === 1 && n ? 'Eine der beiden Zahlen stimmt. Wie viele ' + W + (W === 'Lösung' ? 'en' : 'n') + ' gibt es?' : '');
  /* sonst: Probe mit der ersten falschen Zahl, wenn sie sich leicht rechnen lässt */
  var i = gut.indexOf(false), v = werte[i], x = erg('sonst');
  if (t.kind !== 'eq' && Number.isInteger(v) && Math.abs(v) <= 20) {
    var r = Math.round(M.pval(d.poly, v) * 100) / 100;
    x.tipp = 'Mache die Probe: Setzt du $x = ' + v + '$ ein, kommt $' + String(r).replace('.', '{,}') + '$ heraus und nicht $0$.\n' + x.tipp;
  }
  return x;
}
/* was nach einem Test zu üben ist, je Fehlerart */
var UEBEN = { q: 'Vorzeichen von $q$ unter der Wurzel', p: 'Vorzeichen vor der Wurzel: $-\\frac{p}{2}$', teilen: 'Zuerst durch die Zahl vor $x^2$ teilen', wurzel: 'Am Ende die Wurzel ziehen', halb: '$p$ vor der Wurzel halbieren',
  quadrat: 'Unter der Wurzel zuerst halbieren, dann quadrieren', zweite: 'Immer beide Rechnungen machen: plus und minus', anzahl: 'An der Zahl unter der Wurzel erkennen, wie viele Lösungen es gibt', sonst: '$p$ und $q$ richtig ablesen und einsetzen' };
/* Aufgaben für einen Test: keine doppelt, und die Arten (umformen, teilen, weniger als zwei Lösungen, Wurzel) kommen möglichst gleich oft vor */
function art(t) { var d = daten(t); return t.kind === 'eq' ? 'umformen' : !d.a.eq(1) ? 'teilen' : d.loes.length < 2 ? 'anzahl' : d.glatt ? 'einfach' : 'wurzel'; }
function testAufgaben(stufe, tr, n, seed) {
  var max = Math.ceil(n / [1, 3, 3][stufe]), out = [], zahl = {}, da = {};
  for (var s = 0; out.length < n && s < 5000; s++) {
    var t = M.oneTask('P', stufe, tr, seed + s * 7919), k = art(t);
    if (da[t.tex] || (zahl[k] || 0) >= max) continue;
    da[t.tex] = 1; zahl[k] = (zahl[k] || 0) + 1; out.push(t);
  }
  return out;
}
return { pruefe: pruefe, daten: daten, falsch: falsch, UEBEN: UEBEN, art: art, testAufgaben: testAufgaben };
})();
if (typeof module !== 'undefined') module.exports = MTPQ;
