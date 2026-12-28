/* mathe-tonak · Gleichungen lösen · Antworten zu allen Verfahren prüfen (MTA4, für die pq-Formel ist MTPQ aus eintippen.js zuständig).
   pruefe(t, tr, anzahl, Eingaben) wie in shared/eintippen.js beschrieben. Die Tipps verraten nie die gesuchten Lösungen.
   Nullprodukt, Umstellen und Ausklammern werden gleich behandelt: eine Liste von Faktoren, beim Umstellen nur einer. */
var MTA4 = (function () {
'use strict';
var M = typeof MT !== 'undefined' ? MT : require('./gen.js'), I = typeof MTI !== 'undefined' ? MTI : require('../../shared/eintippen.js'), PQ = typeof MTPQ !== 'undefined' ? MTPQ : require('./eintippen.js');
/* so viele Lösungen kann es bei einem Verfahren höchstens geben (Auswahl über den Eingabefeldern) */
var MAX = { N: 3, U: 2, A: 3, P: 2, S: 4 };
var nah = function (a, b, e) { return Math.abs(a - b) <= (e || 1e-9); };
var in_ = function (l, v, e) { return l.some(function (x) { return nah(x, v, e); }); };
var einmal = function (l) { return l.filter(function (v, i) { return l.findIndex(function (x) { return nah(x, v); }) === i; }); };
var bruch = function (x) { for (var d = 1; d <= 60; d++) if (nah(x * d, Math.round(x * d), 1e-7)) return d; return 0; };   // Nenner, 0 = Wurzel
var zahl = function (f) { return M.ptex(M.P([[0, f]])); };
var kl = function (t) { return t.charAt(0) === '-' ? '(' + t + ')' : t; };
var hoch = function (p) { return Object.keys(p).map(Number).filter(function (e) { return !p[e].isZero(); }).sort(function (a, b) { return b - a; }); };
var pot = function (n) { return n === 1 ? 'x' : 'x^' + n; };
var und = function (l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1]; };

/* Faktor untersuchen: art 'x' (nur x bzw. x²), 'U' (a·xⁿ + b) oder 'P' (drei Summanden) */
function faktor(p) {
  var e = hoch(p), n = e[0];
  if (e.length === 1) return { art: 'x', p: p, n: n };
  if (e.length === 2 && e[1] === 0) return { art: 'U', p: p, n: n, a: p[n], b: p[0], k: p[0].neg().div(p[n]) };
  return { art: 'P', p: p, n: n };
}
function zerlege(t) {
  if (t.factors) return t.factors.map(faktor);
  var p = M.polyOf(t);
  if (t.verf !== 'A') return [faktor(p)];
  var e = hoch(p), k = e[e.length - 1], innen = {};
  e.forEach(function (x) { innen[x - k] = p[x]; });
  return [faktor(M.P([[k, 1]])), faktor(innen)];
}
var tex = function (f) { return '$0 = ' + M.ptex(f.p) + '$'; };
var umgestellt = function (f) { return '$' + zahl(f.b.neg()) + ' = ' + M.ptex(M.P([[f.n, f.a]])) + '$'; };
var allein = function (f) { return '$' + pot(f.n) + ' = ' + zahl(f.k) + '$'; };
var wurzelname = function (n) { return n === 3 ? 'dritte Wurzel' : n === 4 ? 'vierte Wurzel' : 'Wurzel'; };

/* Substitution: u-Werte aus 0 = u² + pu + q */
function subst(t) {
  var p = M.polyOf(t), e = hoch(p), h = e[0] / 2, a = p[e[0]], b = p[h].div(a), c = p[0].div(a), w = Math.sqrt(b.v() * b.v() / 4 - c.v());
  return { h: h, a: a, u: [-b.v() / 2 + w, -b.v() / 2 - w], tex: M.ptex(M.P([[2, a], [1, p[h]], [0, p[0]]]), 'u') };
}

/* Welcher typische Fehler führt zu der falschen Zahl v? */
function ursache(t, F, s, v) {
  var gl = function (w) { return nah(v, w, bruch(w) && bruch(w) <= 10 ? 1e-9 : 0.0051); }, i, f;
  if (s) {
    if (s.u.some(function (u) { return u >= 0 && gl(u); })) return { art: 'zurueck' };
    if (s.h === 2 && s.u.some(function (u) { return u < 0 && (gl(Math.sqrt(-u)) || gl(-Math.sqrt(-u)) || gl(u)); })) return { art: 'negativ', u: s.u.filter(function (u) { return u < 0; })[0] };
    if (s.h === 3 && s.u.some(function (u) { return gl(-Math.cbrt(u)); })) return { art: 'ungerade', n: 3 };
    return null;
  }
  for (i = 0; i < F.length; i++) {
    f = F[i]; if (f.art !== 'U') continue;
    var k = f.k.v(), roh = -f.b.v(), W = function (x) { return f.n === 1 ? x : f.n % 2 ? Math.cbrt(x) : Math.pow(Math.abs(x), 1 / f.n); };
    if (f.n % 2 === 0 && k < 0) { if (gl(W(k)) || gl(-W(k)) || gl(k) || gl(-k)) return { art: 'negativ', f: f }; continue; }
    if (f.n === 1 && gl(-k)) return { art: 'vorz', f: f };
    if (f.n > 1 && f.n % 2 && gl(-W(k))) return { art: 'ungerade', f: f, n: f.n };
    if (f.n > 1 && (gl(k) || gl(-k))) return { art: 'wurzel', f: f };
    if (!f.a.eq(1) && (gl(W(roh)) || gl(-W(roh)))) return { art: 'teilen', f: f };
  }
  for (i = 0; i < F.length; i++) if (F[i].art === 'P') return { art: 'pqteil', f: F[i] };
  return null;
}

function texte(x, t, F, s) {
  var f = x.f, Fak = t.verf === 'U' ? 'diese Gleichung' : 'diesen Faktor', setz = F && F.filter(function (g) { return g.art !== 'x'; }).map(tex).join('\n'), U = F && F[0];
  switch (x.art) {
  case 'vorz': return { tipp: 'Achte auf das Vorzeichen, wenn du eine Zahl auf die andere Seite bringst.',
    erkl: 'Schau auf ' + Fak + ':\n' + tex(f) + '\nBringe die Zahl ohne $x$ auf die andere Seite. Rechne dafür auf beiden Seiten $' + (f.b.n > 0 ? '-' : '+') + zahl(f.b.abs()) + '$.' + (f.a.eq(1) ? '' : '\nDann steht da: ' + umgestellt(f)) };
  case 'teilen': return { tipp: 'Steht $' + pot(f.n) + '$ schon allein? Schau auf die Zahl davor.', erkl: 'Nach dem Umstellen steht da: ' + umgestellt(f) + '\nTeile noch beide Seiten durch $' + zahl(f.a) + '$.' };
  case 'wurzel': return { tipp: 'Du hast $' + pot(f.n) + '$ ausgerechnet. Gesucht ist aber $x$.', erkl: 'Du bist bei ' + allein(f) + '.\nZiehe jetzt noch die ' + wurzelname(f.n) + '.' };
  case 'negativ': return { tipp: 'Kann ein Quadrat negativ sein?', erkl: (f ? 'Aus ' + tex(f) + ' wird ' + allein(f) + '.' : 'Für einen Wert von $u$ steht da: $x^2 = ' + String(Math.round(x.u * 100) / 100).replace('.', '{,}') + '$.') + '\nEine Zahl mal sich selbst ist nie negativ. Hier gibt es also keine Lösung.' };
  case 'ungerade': return { tipp: 'Der Exponent ist ungerade. Mache die Probe mit beiden Vorzeichen.', erkl: 'Bei $x^' + x.n + '$ gibt es nur eine Lösung.\nMinus mal minus mal minus ergibt minus. Das Vorzeichen bleibt also gleich.' };
  case 'plusminus': return { tipp: 'Beim Wurzelziehen kann es zwei Lösungen geben. Hast du beide?', erkl: 'Bei $x^2$ passt immer auch die negative Zahl, denn minus mal minus ergibt plus.\nBeispiel: $3^2 = 9$ und $(-3)^2 = 9$.' };
  case 'null': return { tipp: 'Du hast $x$ ausgeklammert. Welche Lösung liefert dieser Faktor vor der Klammer?', erkl: 'Ausgeklammert steht da: $0 = ' + M.ptex(F[0].p) + ' \\cdot (' + M.ptex(F[1].p) + ')$\nEin Produkt ist $0$, wenn ein Faktor $0$ ist. Das gilt auch für den Faktor vor der Klammer.\nTeile deshalb nie durch $x$.' };
  case 'pqteil': return { tipp: 'Einen Teil der Aufgabe löst du mit der pq-Formel. Prüfe dort die Vorzeichen.', erkl: 'Diese Gleichung löst du mit der pq-Formel:\n' + tex(f) + '\nHier ist $p = ' + zahl((f.p[1] || M.F(0)).div(f.p[2])) + '$ und $q = ' + zahl(f.p[0].div(f.p[2])) + '$.' };
  case 'zurueck': return { tipp: 'Du hast $u$ ausgerechnet. Gesucht ist aber $x$.', erkl: 'Am Anfang war $u = x^' + s.h + '$. Setze das wieder ein:\n' + s.u.map(function (u) { return '$x^' + s.h + ' = ' + String(Math.round(u * 100) / 100).replace('.', '{,}') + '$'; }).join('\n') + '\nDiese Gleichungen musst du noch lösen.' };
  }
  if (s) return x.art === 'fehlt' ? { tipp: 'Die pq-Formel liefert zwei Werte für $u$. Hast du mit beiden weitergerechnet?', erkl: texte({ art: 'zurueck' }, t, F, s).erkl } :
    { tipp: 'Schreibe $u$ statt $x^' + s.h + '$. Welche Gleichung bekommst du?', erkl: 'Mit $u = x^' + s.h + '$ steht da:\n$0 = ' + s.tex + '$\n' + (s.a.eq(1) ? '' : 'Teile zuerst durch $' + zahl(s.a) + '$. ') + 'Löse das mit der pq-Formel. Danach setzt du für $u$ wieder $x^' + s.h + '$ ein.' };
  if (t.verf === 'N') return { tipp: x.art === 'fehlt' ? 'Jeder Faktor kann Lösungen liefern. Hast du alle Faktoren $= 0$ gesetzt?' : 'Ein Produkt ist $0$, wenn ein Faktor $0$ ist. Setze jeden Faktor einzeln $= 0$.',
    erkl: 'Löse diese Gleichungen einzeln:\n' + F.map(tex).join('\n') };
  if (t.verf === 'A') return { tipp: x.art === 'fehlt' ? 'Auch die Klammer kann $0$ sein. Hast du sie $= 0$ gesetzt?' : 'Jeder Summand hat ein $x$. Was kannst du ausklammern?',
    erkl: 'Ausgeklammert steht da: $0 = ' + M.ptex(F[0].p) + ' \\cdot (' + M.ptex(F[1].p) + ')$\nJetzt setzt du beide Faktoren einzeln $= 0$.' };
  return { tipp: t.kind === 'eq' && hoch(t.L.poly).concat(hoch(t.R.poly)).filter(function (e) { return e > 0; }).length > 1 ? 'Bringe alles mit $x$ auf eine Seite und die Zahlen auf die andere.' : M.taskTex(t).indexOf('frac') >= 0 && U.n === 1 ? 'Fasse zuerst die Summanden mit $x$ zusammen.' : 'Bringe $' + pot(U.n) + '$ Schritt für Schritt allein auf eine Seite.',
    erkl: (U.n === 1 && U.a.eq(1) ? 'Auf einer Seite steht: ' + tex(U) + '\nBringe noch die Zahl auf die andere Seite.' : 'Umgestellt steht da: ' + umgestellt(U)) + (U.a.eq(1) ? '' : '\nTeile beide Seiten durch $' + zahl(U.a) + '$.') + (U.n > 1 ? '\nZiehe dann die ' + wurzelname(U.n) + '.' : '') };
}

function pruefe(t, tr, anzahl, ein) {
  if (t.verf === 'P') {
    if (anzahl > 2) {                                       // mehr als zwei Zahlen gibt es bei der pq-Formel nie
      var e2 = ein.filter(function (x, i) { return ein.findIndex(function (y) { return nah(I.lies(x).v, I.lies(y).v); }) === i; });
      if (e2.length > 2) { var z = PQ.pruefe(t, tr, 0, []); if (z.ok) z = PQ.pruefe(t, tr, 1, ['99']); return { ok: false, art: 'anzahl', text: 'Das sind zu viele Zahlen. Bei der pq-Formel gibt es höchstens zwei.', tipp: z.tipp, erkl: z.erkl }; }
      return PQ.pruefe(t, tr, e2.length, e2);
    }
    return PQ.pruefe(t, tr, anzahl, ein);
  }
  var W = t.kind === 'f' ? 'Nullstelle' : 'Lösung', s = t.verf === 'S' ? subst(t) : null, F = s ? null : zerlege(t), L = einmal(M.solveTask(t, tr).sols);
  var erg = function (x, text) { var y = texte(x, t, F, s); return { ok: false, art: x.art, text: text || 'Das stimmt noch nicht. Prüfe deine Rechnung und versuche es noch einmal.', tipp: y.tipp, erkl: y.erkl }; };
  if (anzahl === null) return erg({ art: 'start' });
  if (!L.length && anzahl === 0) return { ok: true, text: '' };
  if (anzahl === 0) return erg({ art: 'start' }, 'Es gibt hier mindestens eine ' + W + '.');
  var E = ein.map(I.lies), V = einmal(E.map(function (e) { return e.v; }));
  var tol = function (l) { return nah(l * 100, Math.round(l * 100), 1e-7) || !tr ? 1e-9 : 0.0050001; };                  // nur was nicht glatt ist, darf gerundet sein
  var zu = function (v, e) { return L.find(function (l) { return nah(v, l, e || tol(l)); }); };
  var R = V.filter(function (v) { return zu(v) !== undefined; }), falsch = V.filter(function (v) { return zu(v) === undefined; }), fehlt = L.filter(function (l) { return !V.some(function (v) { return nah(v, l, tol(l)); }); });
  if (!falsch.length && !fehlt.length) {
    if (E.some(function (e) { return !e.einfach && bruch(zu(e.v)); })) return { hinweis: 'Das stimmt. Rechne es noch ganz aus.' };
    return { ok: true, text: E.length > V.length ? 'Eine Zahl hast du doppelt eingetragen. Jede ' + W + ' zählt nur einmal.' : '' };
  }
  /* richtige Zahlen, nur ungenau gerundet (Abstand bis 0,05, und es fehlt keine) */
  if (falsch.length && V.length === L.length && V.every(function (v) { var l = L.find(function (x) { return nah(v, x, tol(x)) || (!nah(x * 100, Math.round(x * 100), 1e-7) && nah(v, x, 0.051)); }); return l !== undefined; }))
    return { hinweis: tr ? 'Fast. Runde genau auf zwei Nachkommastellen und runde erst ganz am Ende.' : 'Gerundet stimmt das. Gib die Zahlen genau an, also mit Wurzel oder als Bruch.' };
  /* welche Eingaben schon stimmen, so wie sie eingetippt sind */
  var gut = und(ein.filter(function (x, i) { return zu(E[i].v) !== undefined && E.findIndex(function (e) { return nah(e.v, E[i].v); }) === i; }).map(function (x) { return x.trim().replace(/-/g, '−'); }));
  if (!falsch.length) {
    var text = (R.length === 1 ? gut + ' stimmt. ' : gut + ' stimmen. ') + 'Es gibt aber noch mehr ' + (W === 'Lösung' ? 'Lösungen' : 'Nullstellen') + '.';
    if (t.verf === 'A' && fehlt.length === 1 && nah(fehlt[0], 0)) return erg({ art: 'null' }, text);
    var paar = s ? s.h === 2 : F.some(function (f) { return f.art === 'U' && f.n % 2 === 0 && f.k.v() > 0 && fehlt.some(function (l) { return nah(Math.pow(Math.abs(l), f.n), f.k.v(), 1e-6) && in_(R, -l, 0.0051); }); });
    if (paar && fehlt.some(function (l) { return in_(R, -l, 0.0051); })) return erg({ art: 'plusminus' }, text);
    return erg({ art: 'fehlt' }, text);
  }
  var u = null; falsch.some(function (v) { return (u = ursache(t, F, s, v)); });
  var satz = !R.length ? '' : (R.length === 1 ? gut + ' stimmt schon. ' : gut + ' stimmen schon. ') + (!fehlt.length ? 'Mehr ' + (W === 'Lösung' ? 'Lösungen' : 'Nullstellen') + ' gibt es aber nicht.' : 'Der Rest stimmt noch nicht.');
  if (u) return erg(u, satz);
  var x = erg({ art: 'sonst' }, satz), v = falsch.find(function (w) { return Number.isInteger(w) && Math.abs(w) <= 12; });
  if (t.kind !== 'eq' && v !== undefined) {
    var r = Math.round(M.pval(M.polyOf(t), v) * 100) / 100;
    x.tipp = 'Mache die Probe: Setzt du $x = ' + v + '$ ein, kommt $' + String(r).replace('.', '{,}') + '$ heraus und nicht $0$.\n' + x.tipp;
  }
  return x;
}

/* was nach einem Test zu üben ist */
var UEBEN = { vorz: 'Vorzeichen beim Umstellen', teilen: 'Durch die Zahl vor dem $x$ teilen', wurzel: 'Am Ende die Wurzel ziehen', negativ: 'Wann es keine Lösung gibt: Ein Quadrat ist nie negativ', ungerade: 'Bei einem ungeraden Exponenten gibt es nur eine Lösung',
  plusminus: 'Beim Wurzelziehen an plus und minus denken', null: 'Nach dem Ausklammern die Lösung $x = 0$ nicht vergessen', pqteil: 'Die pq-Formel in einem Faktor anwenden', zurueck: 'Nach der Substitution von $u$ zurück zu $x$ rechnen' };
var ALLGEMEIN = { N: 'Jeden Faktor einzeln $= 0$ setzen', U: '$x$ Schritt für Schritt allein auf eine Seite bringen', A: '$x$ ausklammern und beide Faktoren $= 0$ setzen', S: '$u$ für $x^2$ einsetzen und die neue Gleichung lösen' };
var ueben = function (verf, art) { return verf === 'P' ? PQ.UEBEN[art] || PQ.UEBEN.sonst : UEBEN[art] || ALLGEMEIN[verf]; };

/* Bauart einer Aufgabe, damit ein Test nicht fünfmal dasselbe enthält */
function art(t) {
  if (t.verf === 'P') return PQ.art(t);
  if (t.verf === 'S') { var s = subst(t); return s.h + (s.a.eq(1) ? '' : 'a') + s.u.filter(function (u) { return u > 0; }).length; }
  return (t.kind === 'eq' ? 'eq' : '') + zerlege(t).map(function (f) { return f.art + f.n + (f.k && f.n % 2 === 0 && f.k.v() < 0 ? '-' : ''); }).sort().join();
}
/* n Aufgaben für einen Test: keine doppelt, die Bauarten möglichst gleich oft. verf 'mix' = alle Verfahren des Themas, gut gemischt */
function testAufgaben(verf, d, tr, n, seed) {
  var rnd = M.makeRng(seed), alle = M.VERF.filter(function (v) { return v !== 'mix' && v !== 'I'; }), out = [], da = {}, zahl = {}, arten = {}, s, t, k;
  if (verf === 'mix') {
    var reihe = [];
    while (reihe.length < n) { var r = alle.slice(); while (r.length) reihe.push(r.splice(rnd.int(0, r.length - 1), 1)[0]); }
    return reihe.slice(0, n).map(function (v, i) { do { t = M.oneTask(v, d, tr, rnd.int(0, 999999)); } while (da[t.tex]); da[t.tex] = 1; return t; });
  }
  for (s = 0; s < 80; s++) arten[art(M.oneTask(verf, d, tr, s))] = 1;
  var max = Math.ceil(n / Object.keys(arten).length);
  for (s = 0; out.length < n; s++) {
    if (s % 400 === 399) max++;                              // seltene Bauart: lieber eine zweite gleiche als endlos suchen
    t = M.oneTask(verf, d, tr, seed + s * 7919); k = art(t);
    if (da[t.tex] || (zahl[k] || 0) >= max) continue;
    da[t.tex] = 1; zahl[k] = (zahl[k] || 0) + 1; out.push(t);
  }
  return out;
}
return { pruefe: pruefe, MAX: MAX, ueben: ueben, art: art, testAufgaben: testAufgaben };
})();
if (typeof module !== 'undefined') module.exports = MTA4;
