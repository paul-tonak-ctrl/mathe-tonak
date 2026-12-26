/* mathe-tonak · Quadratische Funktionen · Antworten am Bildschirm prüfen (MTQ).
   Je Aufgabentyp: felder (siehe shared/eintippen.js), soll (richtige Werte aus t.ans) und fehler (typische Fehler mit den Zahlen, die dabei herauskommen).
   Nicht jeder Typ eignet sich zum Eintippen. Zeichnen und Begründen bleibt auf dem Papier. Die Tipps verraten nie das Ergebnis, Beispiele darin haben andere Zahlen. */
var MTQ = (function () {
'use strict';
var M = typeof MT !== 'undefined' ? MT : require('./gen.js'), I = typeof MTI !== 'undefined' ? MTI : require('../../shared/eintippen.js'), KA = typeof KASTEN !== 'undefined' ? KASTEN : require('./kasten.js');
var nah = function (a, b, e) { return Math.abs(a - b) <= (e || 1e-9); };
var Z = function (vor, nach, name, zu) { return { art: 'zahl', vor: vor, nach: nach || '', name: name, zu: zu }; };
var P = function (n, name, ab) { var a = Z(n + '(', '', 'x-Wert von ' + name), b = Z('|', ')', 'y-Wert von ' + name, true); if (ab) a.ab = b.ab = ab; return [a, b]; };
var W = function (vor, opt, name, zu) { return { art: 'wahl', vor: vor, opt: opt, name: name, zu: zu }; };
var T = function () { return [{ art: 'term', vor: 'f(x) = ', name: 'der Term' }]; };
var X = function (v) { return [1, 2].map(function (i) { return { art: 'zahl', vor: v + (i === 1 ? '₁' : '₂') + ' = ', ab: i, name: v + i }; }); };
var anz = function (frage, wort) { return { frage: frage, namen: ['keine', 'eine', 'zwei'], keine: 'keine ' + wort }; };
var poly = function (a, d, e) { return [a, -2 * a * d, a * d * d + e]; };
var f = function (g, x) { return g.a * Math.pow(x - g.d, 2) + g.e; };
var betrag = Math.abs;
/* Typische Fehler beim Lösen von 0 = ax² + bx + c. Ohne c wird ausgeklammert, ohne b die Wurzel gezogen, sonst hilft die pq-Formel */
function pq(a, b, c) {
  if (nah(c, 0) && !nah(b, 0)) return [['xvorz', [0, b / a]]].concat(nah(a, 1) ? [] : [['xteilen', [0, -b]]]);
  var p = b / a, q = c / a, paar = function (m, r) { return r > 1e-9 ? [m + Math.sqrt(r), m - Math.sqrt(r)] : null; }, D = p * p / 4 - q;
  return [nah(a, 1) ? null : ['teilen', paar(-b / 2, b * b / 4 - c)], ['q', paar(-p / 2, p * p / 4 + q)], ['p', paar(p / 2, D)], D > 0 ? [nah(b, 0) ? 'wurzelx' : 'wurzel', [-p / 2 + D, -p / 2 - D]] : null, ['halb', paar(-p, D)]].filter(function (x) { return x && x[1]; });
}
/* falsche Terme zu a(x − d)² + e */
function terme(g) {
  return [['dvorz', poly(g.a, -g.d, g.e)], ['evorz', poly(g.a, g.d, -g.e)], ['afehlt', poly(1, g.d, g.e)], ['avorz', poly(-g.a, g.d, g.e)], ['tausch', poly(g.a, g.e, g.d)], ['dvorz', poly(g.a, -g.d, -g.e)]];
}
var T_ = function (t) { return [poly(t.ans.a, t.ans.d, t.ans.e)]; }, FT = function (t) { return { term: terme(t.ans) }; };
var LIEGT = ['liegt darauf', 'liegt nicht darauf'], JA = ['Ja', 'Nein'];
var ri = function (d) { return d > 0 ? 'rechts' : 'links'; }, ho = function (e) { return e > 0 ? 'oben' : 'unten'; };
var xy = function (l) { return l.map(function (p) { return Array.isArray(p) ? p : [p]; }); };
function start(t) { return t.q.indexOf('beim Start') >= 0; }
function de(x) { return String(Math.round(x * 1e4) / 1e4).replace('.', ',').replace('-', '−'); }
/* Einsetzen: typische Rechenfehler je Stelle */
function rechenfehler(g, xs) {
  var l = [];
  xs.forEach(function (x, i) { var k = x - g.d; l.push(['minusquadrat', i, k < 0 ? -g.a * k * k + g.e : null], ['verdoppelt', i, 2 * g.a * k + g.e], ['reihenfolge', i, Math.pow(g.a * k, 2) + g.e], ['dvorz', i, f({ a: g.a, d: -g.d, e: g.e }, x)], ['evergessen', i, g.e ? g.a * k * k : null]); });
  return l;
}

/* block: Bereich wie auf dem Blatt · max: höchste Stufe, die sich eintippen lässt · geht: nur passende Aufgaben · q: anderer Aufgabentext */
var TYP = {
  C01: { block: 1, felder: function () { return P('S', 'S').concat([Z('S_y(0|', ')', 'der y-Wert')], X('x')); }, anz: anz('Wie viele Nullstellen gibt es?', 'Nullstellen'), q: function () { return 'Lies den Scheitelpunkt, den Schnittpunkt mit der y-Achse und die Nullstellen ab.'; },
    soll: function (t) { return [t.ans.d, t.ans.e, t.ans.y]; }, menge: function (t) { return xy(t.ans.xs); }, fehler: function (t) { return { werte: [['tausch', 0, t.ans.e], ['tausch', 1, t.ans.d]] }; } },
  A10: { block: 1, felder: function (t) { return t.table.xs.map(function (x) { return Z('f(' + de(x) + ') = ', '', 'f(' + de(x) + ')'); }); }, q: function (t) { return t.q.split('\n')[0] + '\nBerechne die Funktionswerte für eine Wertetabelle.'; },
    soll: function (t) { return t.table.xs.map(function (x) { return f(t.giv, x); }); }, fehler: function (t) { return { werte: rechenfehler(t.giv, t.table.xs) }; } },
  B01: { block: 2, felder: function () { return [Z('', ' Einheiten nach', 'die Anzahl'), W('', ['oben', 'unten'], 'die Richtung', true)]; }, soll: function (t) { var y = t.giv.e - t.giv.from; return [betrag(y), ho(y)]; },
    fehler: function (t) { var v = t.giv.from, y = t.giv.e - v; return { werte: [['minus', 0, -betrag(y)], ['zuletzt', 0, v ? betrag(t.giv.e) : null], ['zuletzt', 0, v ? betrag(t.giv.e + v) : null], ['richtungy', 1, ho(-y)]] }; } },
  B02: { block: 2, felder: function () { return [Z('', ' Einheiten nach', 'die Anzahl'), W('', ['links', 'rechts'], 'die Richtung', true)]; }, q: function (t) { return t.q.split('\n')[0] + '\nWie weit ist die Parabel nach links oder rechts verschoben?'; }, soll: function (t) { return [betrag(t.giv.d), ri(t.giv.d)]; },
    fehler: function (t) { return { werte: [['minus', 0, -betrag(t.giv.d)], ['innen', 0, 2 * betrag(t.giv.d)], ['richtungx', 1, ri(-t.giv.d)]] }; } },
  B05: { block: 2, max: 1, felder: function (t) { var F = [Z('', ' Einheiten nach', 'die Anzahl nach links oder rechts'), W('', ['links', 'rechts'], 'links oder rechts', true), Z('', ' Einheiten nach', 'die Anzahl nach oben oder unten'), W('', ['oben', 'unten'], 'oben oder unten', true)];
      return nah(t.giv.a, 1) ? F : F.concat([W('An der x-Achse gespiegelt? ', JA, 'die Spiegelung'), W('Breite: ', ['schmaler', 'gleich breit', 'breiter'], 'die Breite')].map(function (x) { x.zeile = true; return x; })); },
    geht: function (t) { return t.giv.d && t.giv.e; }, q: function (t) { return t.q + (nah(t.giv.a, 1) ? '' : ' Vergleiche auch die Breite.'); },
    soll: function (t) { var g = t.giv, b = betrag(g.a), r = [betrag(g.d), ri(g.d), betrag(g.e), ho(g.e)]; return nah(g.a, 1) ? r : r.concat([g.a < 0 ? 'Ja' : 'Nein', nah(b, 1) ? 'gleich breit' : b > 1 ? 'schmaler' : 'breiter']); },
    fehler: function (t) { var g = t.giv; return { werte: [['tausch', 0, nah(betrag(g.d), betrag(g.e)) ? null : betrag(g.e)], ['minus', 0, -betrag(g.d)], ['minus', 2, -betrag(g.e)], ['richtungx', 1, ri(-g.d)], ['richtungy', 3, ho(-g.e)], ['spiegel', 4, g.a < 0 ? 'Nein' : 'Ja'], ['breite', 5, 'schmaler'], ['breite', 5, 'breiter'], ['breite', 5, 'gleich breit']] }; } },
  B06: { block: 2, felder: T, soll: T_, fehler: FT },
  A08: { block: 3, felder: function (t) { return [Z('f(' + de(t.giv.x) + ') = ', '', 'der Funktionswert')]; }, soll: function (t) { return [t.ans.y]; }, fehler: function (t) { return { werte: rechenfehler(t.giv, [t.giv.x]) }; } },
  A09: { block: 3, felder: function (t) { var m = t.ans.matches; return m.length < 2 && m[0].length < 2 ? [W('P ', LIEGT, 'die Antwort')] : m.reduce(function (l, z, i) { return l.concat(z.map(function (_, j) { return W('Graph von ' + 'fg'[j] + ': ' + 'PQ'[i] + ' ', LIEGT, 'PQ'[i] + ' bei ' + 'fg'[j]); })); }, []); },
    q: function (t) { var l = t.q.split('\n'), p = l.pop().replace(/^.*?von /, '').replace(/\.$/, ''); return l.join('\n') + '\n' + (/^Gegeben sind/.test(l[0]) ? 'Prüfe, ob ' + p + ' auf den Graphen liegen.' : 'Liegt ' + p + ' auf dem Graphen?'); },
    soll: function (t) { return t.ans.matches.reduce(function (l, m) { return l.concat(m); }, []).map(function (b) { return LIEGT[b ? 0 : 1]; }); } },
  B07: { block: 3, felder: function () { return P('S', 'S').concat([Z('Symmetrieachse: x = ', '', 'die Symmetrieachse')]); }, soll: function (t) { return [t.ans.d, t.ans.e, t.ans.d]; },
    fehler: function (t) { var d = t.ans.d, e = t.ans.e; return { werte: [['dvorz', 0, -d], ['dvorz', 2, -d], ['innen', 0, 2 * d], ['innen', 0, -2 * d], ['evorz', 1, -e], ['tausch', 0, e], ['achse', 2, e]] }; } },
  C03: { block: 3, felder: function () { return [Z('x = ', '', 'die Symmetrieachse')]; }, soll: function (t) { return [t.ans.d]; }, fehler: function (t) { var g = t.giv; return { werte: [['summe', 0, g.u + g.v], ['abstand', 0, betrag(g.v - g.u) / 2], ['hoehe', 0, g.y]] }; } },
  C06: { block: 3, felder: function (t) { return t.ans.ext ? [W('', ['Minimum', 'Maximum'], 'die Art'), Z('mit dem Wert ', '', 'der Wert'), Z('an der Stelle x = ', '', 'die Stelle')] : T(); }, q: function (t) { return t.ans.ext ? t.q.split('\n')[0] + '\nHat $f$ ein Minimum oder ein Maximum? Gib den Wert und die Stelle an.' : t.q; },
    soll: function (t) { return t.ans.ext ? [t.ans.ext, t.ans.e, t.ans.d] : T_(t); },
    fehler: function (t) { var n = t.ans; return n.ext ? { werte: [['oeffnung', 0, n.ext === 'Minimum' ? 'Maximum' : 'Minimum'], ['stelle', 1, n.d], ['stelle', 2, n.e], ['dvorz', 2, -n.d], ['evorz', 1, -n.e]] } : FT(t); } },
  C08: { block: 3, geht: function (t) { return t.ans.y !== null; }, felder: function () { return [Z('S_y(0|', ')', 'der y-Wert')]; }, q: function (t) { return t.q.split('\n')[0] + '\nBestimme den Schnittpunkt mit der y-Achse.'; }, soll: function (t) { return [t.ans.y]; },
    fehler: function (t) { return { werte: [['hoehexy', 0, t.giv.e], ['stelle0', 0, t.giv.d]].concat(rechenfehler(t.giv, [0])) }; } },
  H05: { block: 3, felder: function (t) { return [Z('Höhe: ', t.giv.road ? ' cm' : ' m', 'die Höhe')]; }, soll: function (t) { return [t.ans.height]; },
    fehler: function (t) { var g = t.giv, u = g.road ? 100 : 1; return { werte: [['rand', 0, t.q.indexOf('vor dem') < 0 ? null : (f(g, g.w - g.x) - g.road) * u], ['bahn', 0, g.road ? f(g, g.x) * u : null], ['cm', 0, g.road ? f(g, g.x) - g.road : null]].concat(g.road ? [] : rechenfehler(g, [g.x])) }; } },
  H08: { block: 3, felder: function (t) { var F = [Z('Zeit: ', ' s', 'die Zeit'), Z('Größte Höhe: ', ' m', 'die größte Höhe')]; return start(t) ? F.concat([Z('Unterschied zum Start: ', ' m', 'der Unterschied')]) : F; },
    soll: function (t) { var r = [t.ans.d, t.ans.e]; return start(t) ? r.concat([t.ans.gain]) : r; }, fehler: function (t) { return { werte: [['tausch', 0, t.ans.e], ['dvorz', 0, -t.ans.d], ['unterschied', 2, t.ans.e - t.ans.gain], ['unterschied', 2, t.ans.e]] }; } },
  E07: { block: 4, felder: function () { return X('x'); }, anz: anz('Wie viele Nullstellen gibt es?', 'Nullstellen'), soll: function () { return []; }, menge: function (t) { return xy(t.ans.xs); }, fehler: function (t) { var k = poly(t.giv.a, t.giv.d, t.giv.e); return { menge: pq(k[0], k[1], k[2]) }; } },
  C09: { block: 4, felder: function () { return X('x'); }, anz: anz('Wie viele Stellen gibt es?', 'Stellen'), soll: function () { return []; }, menge: function (t) { return xy(t.ans.xs); },
    q: function (t) { var m = /zu \$f\(x\)=([^$]*)\$(?: für (\$[^$]*\$))?/.exec(t.q); return t.q.split('\n')[0] + '\nFür welche $x$ ist $f(x)=' + m[1] + '$?' + (m[2] ? ' Erlaubt sind nur Stellen mit ' + m[2] + '.' : ''); },
    fehler: function (t) { var g = t.giv, k = poly(g.a, g.d, g.e), r = -g.e / g.a, m = []; if (t.ans.xs.length === 1) m.push(['erlaubt', [t.ans.xs[0], 2 * g.d - t.ans.xs[0]]], ['erlaubt', [2 * g.d - t.ans.xs[0]]]); m = m.concat(pq(k[0], k[1], k[2] - g.target)); if (r > 0) m.push(['ziel', [g.d + Math.sqrt(r), g.d - Math.sqrt(r)]]); return { menge: m }; } },
  E13: { block: 4, max: 1, felder: function () { return X('x'); }, anz: anz('Wie viele Lösungen gibt es?', 'Lösung'), q: function (t) { return 'Löse $f(x)=' + M.N(t.giv.target) + '$ mit dem Graphen.'; }, soll: function () { return []; }, menge: function (t) { return xy(t.ans.xs); },
    fehler: function (t) { var g = t.giv, r = -g.e / g.a; return { menge: g.target && r > 0 ? [['ziel', [g.d + Math.sqrt(r), g.d - Math.sqrt(r)]]] : [] }; } },
  E01: { block: 4, max: 1, felder: function () { return [W('Anzahl: ', ['keine', 'eine', 'zwei'], 'die Anzahl')]; }, q: function (t) { var l = t.q.split('\n'); return (l.length > 1 ? l[0] + '\n' : '') + 'Wie viele Nullstellen hat die Funktion?'; }, soll: function (t) { return [['keine', 'eine', 'zwei'][t.ans.count]]; } },
  H09: { block: 4, felder: function () { return [Z('Zeit: ', ' s', 'die Zeit')]; }, soll: function (t) { return [t.ans.t]; },
    fehler: function (t) { var g = t.giv, k = poly(g.a, g.d, g.e - g.target), l = [['anderezeit', 0, 2 * g.d - t.ans.t], ['scheitel', 0, g.d]]; pq(k[0], k[1], k[2]).forEach(function (x) { x[1].forEach(function (v) { l.push([x[0], 0, v]); }); }); return { werte: l }; } },
  F01: { block: 5, max: 1, felder: T, soll: T_, fehler: FT },
  F06: { block: 5, felder: T, soll: T_, fehler: FT },
  F05: { block: 5, felder: T, soll: T_, fehler: FT },
  F02: { block: 5, geht: function (t) { return t.ans.a !== undefined; }, felder: function () { return [Z('a = ', '', 'a')]; }, soll: function (t) { return [t.ans.a]; },
    q: function (t) { var m = /liegt (\$[^$]*\$) auf (\$[^$]*\$)/.exec(t.q); return 'Der Punkt ' + m[1] + ' liegt auf dem Graphen von ' + m[2] + '. Berechne $a$.'; },
    fehler: function (t) { var x = t.giv.x, y = t.giv.y; return { werte: [['ohnequadrat', 0, y / x], ['ohnequadrat', 0, y / 2 / x], ['minusquadrat', 0, -t.ans.a], ['kehrwert', 0, x * x / y], ['mal', 0, y * x * x]] }; } },
  D02: { block: 5, felder: T, form: true, soll: function (t) { return [t.ans.coeff]; },
    fehler: function (t) { var a = t.giv.a, d = t.giv.d, e = t.giv.e, k = a * d * d + e, m = -2 * a * d; return { term: [['mitte', [a, 0, k]], ['mitte', [a, 0, -a * d * d + e]], ['nurerster', [a, -2 * d, d * d + e]], ['ealles', [a, m, a * (d * d + e)]], ['mittevorz', [a, -m, k]], ['zwei', [a, m / 2, k]], ['dquadrat', [a, m, -a * d * d + e]]] }; } },
  G01: { block: 6, max: 0, felder: function () { return P('S₁', 'S₁', 1).concat(P('S₂', 'S₂', 2)); }, anz: anz('Wie viele gemeinsame Punkte gibt es?', 'gemeinsamen Punkte'), soll: function () { return []; }, menge: function (t) { return t.ans.points; } },
  G02: { block: 6, felder: function (t) { var x = de(t.giv.x); return t.l === 2 ? [Z('f(' + x + ') = ', '', 'f(' + x + ')'), Z('g(' + x + ') = ', '', 'g(' + x + ')'), W('Stimmt die Behauptung? ', JA, 'die Antwort')] : [W('', JA, 'die Antwort')]; },
    q: function (t) { return t.q.replace(/Prüfe, ob (.*) auf (?:beiden|den Graphen beider Funktionen) liegt\./, function (_, p) { return 'Liegt ' + p + ' auf den Graphen beider Funktionen?'; }).replace('Was stimmt daran, was nicht?', 'Rechne beide Höhen aus und entscheide.'); },
    soll: function (t) { var v = t.giv, y = f(v, v.x), a = JA[t.ans.ok ? 0 : 1]; return t.l === 2 ? [y, v.m * v.x + v.n, a] : [a]; },
    fehler: function (t) { var v = t.giv; return t.l === 2 && v.x < 0 ? { werte: [['minusquadrat', 0, f(v, v.x) - 2 * v.a * v.x * v.x]] } : {}; } },
  G03: { block: 6, felder: function () { return P('S₁', 'S₁', 1).concat(P('S₂', 'S₂', 2)); }, anz: anz('Wie viele Schnittpunkte gibt es?', 'Schnittpunkte'), soll: function () { return []; }, menge: function (t) { return t.ans.points; },
    fehler: function (t) { var g = t.giv, k = poly(g.a, g.d, g.e); return { menge: pq(k[0], k[1] - g.m, k[2] - g.n) }; } },
  G04: { block: 6, felder: function () { return [W('', ['Sekante', 'Tangente', 'Passante'], 'die Antwort')]; }, soll: function (t) { return [['Passante', 'Tangente', 'Sekante'][t.ans.count]]; } }
};

/* je Fehler: Tipp, genauere Erklärung und was nach einem Test zu üben ist */
var HILFE = {
  dvorz: ['Achte auf das Vorzeichen in der Klammer.', 'In der Klammer dreht sich das Vorzeichen um.\nBeispiel: Bei $(x-4)^2$ liegt der Scheitelpunkt bei $x=4$, bei $(x+4)^2$ liegt er bei $x=-4$.', 'Vorzeichen in der Klammer'],
  evorz: ['Achte auf das Vorzeichen der Zahl hinter der Klammer.', 'Die Zahl hinter der Klammer behält ihr Vorzeichen.\nBeispiel: $(x-1)^2-5$ hat den Scheitelpunkt $S(1|-5)$.', 'Vorzeichen der Zahl hinter der Klammer'],
  tausch: ['Prüfe, welche Zahl zu welcher Richtung gehört.', 'Der $x$-Wert sagt, wie weit es nach rechts oder links geht. Der $y$-Wert ist die Höhe.\nBeispiel: $(x-1)^2+4$ hat den Scheitelpunkt $S(1|4)$.', '$x$-Wert und $y$-Wert nicht vertauschen'],
  afehlt: ['Hat die Parabel wirklich die normale Breite?', 'Vor der Klammer steht noch der Faktor $a$. Du findest ihn in der Aufgabe, oder du berechnest ihn mit einem weiteren Punkt.', 'Den Faktor $a$ bestimmen'],
  avorz: ['In welche Richtung ist die Parabel geöffnet?', 'Ist die Parabel nach oben geöffnet, ist $a$ positiv. Ist sie nach unten geöffnet, ist $a$ negativ.', 'Vorzeichen von $a$'],
  minusquadrat: ['Was passiert mit dem Minus, wenn du quadrierst?', 'Minus mal minus ergibt plus. Setze negative Zahlen deshalb immer in Klammern.\nBeispiel: $(-7)^2=49$', 'Negative Zahlen quadrieren'],
  verdoppelt: ['Schau auf das Quadrat. Was bedeutet hoch $2$?', 'Hoch $2$ heißt: Die Zahl wird mit sich selbst malgenommen, nicht mit $2$.\nBeispiel: $7^2=7\\cdot 7=49$', 'Quadrieren statt verdoppeln'],
  reihenfolge: ['In welcher Reihenfolge rechnest du? Was kommt vor dem Malnehmen?', 'Erst die Klammer, dann das Quadrat, dann mal, zuletzt plus und minus.\nBeispiel: $2\\cdot 7^2=2\\cdot 49=98$', 'Reihenfolge: erst quadrieren, dann malnehmen'],
  evergessen: ['Hast du alle Teile des Terms benutzt?', 'Am Ende musst du die Zahl hinter dem Quadrat noch addieren oder abziehen.', 'Die Zahl am Ende des Terms nicht vergessen'],
  minus: ['Die Richtung steckt schon im Wort. Brauchst du das Minus noch?', 'Gib an, wie viele Einheiten es sind. Das ist immer eine positive Zahl. Die Richtung wählst du daneben aus.', 'Verschiebungen mit Anzahl und Richtung angeben'],
  zuletzt: ['Wo steht der Graph von $f$ schon, bevor du ihn verschiebst?', 'Gesucht ist der Weg von der alten Höhe zur neuen Höhe. Rechne neue Zahl minus alte Zahl.\nBeispiel: Von $-7$ bis $8$ sind es $8-(-7)=15$.', 'Verschiebung: neue Zahl minus alte Zahl'],
  richtungy: ['Geht es nach oben oder nach unten? Schau auf die Zahl am Ende des Terms.', 'Wird die Zahl am Ende größer, geht es nach oben. Wird sie kleiner, geht es nach unten.', 'Verschiebung nach oben oder unten'],
  richtungx: ['Für welches $x$ wird die Klammer null?', 'Bei $(x-4)^2$ wird die Klammer für $x=4$ null. Die Parabel ist nach rechts verschoben.\nBei $(x+4)^2$ ist es $x=-4$. Die Parabel ist nach links verschoben.', 'Verschiebung nach links oder rechts'],
  innen: ['Für welches $x$ wird die Klammer wirklich null?', 'Setze die Klammer gleich null und löse nach $x$ auf.\nBeispiel: Aus $2x-18=0$ wird $2x=18$ und dann $x=9$.', 'Klammer gleich null setzen und nach $x$ auflösen'],
  spiegel: ['Schau auf das Vorzeichen vor der Klammer.', 'Steht vor der Klammer ein Minus, ist die Parabel an der x-Achse gespiegelt und nach unten geöffnet.', 'Spiegelung am Vorzeichen von $a$ erkennen'],
  breite: ['Vergleiche die Zahl vor der Klammer mit $1$. Das Vorzeichen zählt dabei nicht.', 'Ist die Zahl ohne Vorzeichen größer als $1$, ist die Parabel schmaler. Liegt sie zwischen $0$ und $1$, ist sie breiter.', 'Breite am Faktor $a$ erkennen'],
  achse: ['Die Symmetrieachse ist eine senkrechte Gerade. Welche Koordinate ist dort überall gleich?', 'Die Symmetrieachse geht senkrecht durch den Scheitelpunkt. Alle Punkte darauf haben denselben $x$-Wert.', 'Die Symmetrieachse angeben'],
  summe: ['Du hast addiert. Was fehlt noch bis zur Mitte?', 'Die Mitte zwischen zwei Zahlen ist ihre Summe geteilt durch $2$.\nBeispiel: Die Mitte von $10$ und $30$ ist $\\frac{10+30}{2}=20$.', 'Die Mitte zwischen zwei Stellen berechnen'],
  abstand: ['Du hast den Abstand zur Symmetrieachse berechnet. Gesucht ist die Stelle der Symmetrieachse.', 'Die Mitte zwischen zwei Zahlen ist ihre Summe geteilt durch $2$.\nBeispiel: Die Mitte von $10$ und $30$ ist $\\frac{10+30}{2}=20$.', 'Die Mitte zwischen zwei Stellen berechnen'],
  hoehe: ['Du hast die Höhe der Punkte angegeben. Die Symmetrieachse steht aber senkrecht.', 'Für die Symmetrieachse brauchst du nur die $x$-Werte der beiden Punkte.', 'Die Mitte zwischen zwei Stellen berechnen'],
  oeffnung: ['In welche Richtung ist die Parabel geöffnet?', 'Nach oben geöffnet: Der Scheitelpunkt ist der tiefste Punkt, also ein Minimum.\nNach unten geöffnet: Er ist der höchste Punkt, also ein Maximum.', 'Minimum und Maximum unterscheiden'],
  stelle: ['Wert und Stelle sind zwei verschiedene Angaben. Welche ist die Höhe?', 'Der Wert ist die Höhe des Scheitelpunkts, also sein $y$-Wert. Die Stelle ist sein $x$-Wert.', 'Extremwert und Stelle unterscheiden'],
  hoehexy: ['Das ist die Höhe des Scheitelpunkts. Liegt er auf der y-Achse?', 'Auf der y-Achse ist $x=0$. Setze also $0$ für $x$ ein und rechne den ganzen Term aus.', 'Schnittpunkt mit der y-Achse: $0$ für $x$ einsetzen'],
  stelle0: ['Das ist die Stelle des Scheitelpunkts. Gesucht ist eine Höhe.', 'Auf der y-Achse ist $x=0$. Setze also $0$ für $x$ ein und rechne den ganzen Term aus.', 'Schnittpunkt mit der y-Achse: $0$ für $x$ einsetzen'],
  rand: ['Von wo aus zählt das $x$ in der Gleichung?', 'Die Mitte liegt bei $x=0$. Der Abstand vom Ende ist also noch nicht dein $x$-Wert.\nRechne halbe Breite minus Abstand vom Ende.', 'Die Stelle $x$ von der Mitte aus bestimmen'],
  bahn: ['Von wo aus sollst du die Höhe angeben?', 'Du hast die Höhe über dem Boden. Ziehe noch die Höhe der Fahrbahn ab.', 'Die Frage genau lesen: Höhe über der Fahrbahn'],
  cm: ['Schau auf die Einheit.', 'Deine Zahl ist in Metern. Gesucht sind Zentimeter. Ein Meter hat $100$ Zentimeter.', 'Meter in Zentimeter umrechnen'],
  unterschied: ['Gesucht ist, um wie viele Meter die größte Höhe über der Höhe beim Start liegt.', 'Berechne zuerst die Höhe beim Start, also für $t=0$. Ziehe sie dann von der größten Höhe ab.', 'Die Höhe beim Start berücksichtigen'],
  teilen: ['Steht $x^2$ schon allein? Schau auf die Zahl davor.', 'Teile zuerst alle Summanden durch die Zahl vor $x^2$. Erst danach ziehst du die Wurzel oder benutzt die pq-Formel.', 'Zuerst durch die Zahl vor $x^2$ teilen'],
  xvorz: ['Für welche Zahl wird die Klammer null?', 'Setze die Klammer gleich null und löse nach $x$ auf.\nBeispiel: Aus $0=x+17$ wird $x=-17$.', 'Ausklammern: die Klammer gleich null setzen'],
  xteilen: ['Steht $x$ am Ende wirklich allein?', 'Teile im letzten Schritt durch die Zahl vor $x$.\nBeispiel: Aus $34=2x$ wird $x=17$.', 'Ausklammern: am Ende durch die Zahl vor $x$ teilen'],
  wurzelx: ['Schau auf den letzten Schritt. Steht dort $x$ oder noch $x^2$?', 'Ziehe auf beiden Seiten die Wurzel.\nBeispiel: Aus $x^2=121$ wird $x_1=11$ und $x_2=-11$.', 'Am Ende die Wurzel ziehen'],
  q: ['Welches Vorzeichen hat $q$ unter der Wurzel?', 'Unter der Wurzel steht $\\left(\\frac p2\\right)^2-q$. Ist $q$ negativ, wird daraus plus.\nBeispiel: Für $q=-13$ rechnest du $-(-13)=+13$.', 'pq-Formel: Vorzeichen von $q$ unter der Wurzel'],
  p: ['Schau auf das Vorzeichen der Zahl vor der Wurzel. Dort steht $-\\frac p2$.', 'Vor der Wurzel steht minus $\\frac p2$.\nBeispiel: Für $p=-20$ steht dort $-\\frac{-20}{2}=10$.', 'pq-Formel: Vorzeichen vor der Wurzel'],
  wurzel: ['Schau auf den letzten Schritt. Hast du die Wurzel gezogen?', 'Rechne zuerst unter der Wurzel zusammen. Ziehe dann die Wurzel und rechne erst danach plus und minus.', 'pq-Formel: am Ende die Wurzel ziehen'],
  halb: ['Schau auf die Zahl vor der Wurzel. Hast du $p$ halbiert?', 'Vor der Wurzel steht $-\\frac p2$ und nicht $-p$.', 'pq-Formel: $p$ vor der Wurzel halbieren'],
  ziel: ['Du hast die Nullstellen bestimmt. Welche Höhe ist hier gesucht?', 'Setze den Term gleich dem gegebenen Wert und nicht gleich $0$. Am Bild hilft eine waagerechte Gerade in dieser Höhe.', 'Den Term gleich dem gegebenen Wert setzen'],
  erlaubt: ['Lies die Aufgabe noch einmal. Sind alle Stellen erlaubt?', 'In der Aufgabe steht, welche $x$ erlaubt sind. Vergleiche jede deiner Lösungen damit.', 'Prüfen, welche Lösungen erlaubt sind'],
  anderezeit: ['Die Gleichung hat zwei Lösungen. Passt deine zur Frage?', 'Überlege, was im Flug passiert: Eine Landung oder das Sinken kommt erst nach dem Start und nach dem höchsten Punkt.', 'Prüfen, welche Lösung zur Frage passt'],
  scheitel: ['Das ist der Zeitpunkt des höchsten Punkts. Was ist gefragt?', 'Setze die gesuchte Höhe für $h(t)$ ein und löse die Gleichung.', 'Höhe einsetzen und nach $t$ auflösen'],
  ohnequadrat: ['Was passiert mit dem $x$-Wert, bevor du teilst?', 'In $ax^2$ wird der $x$-Wert zuerst quadriert, also mit sich selbst malgenommen. Teile dann durch dieses Ergebnis.', 'Den $x$-Wert zuerst quadrieren'],
  kehrwert: ['Welche Zahl teilst du durch welche?', 'In $y=a\\cdot x^2$ steht $a$ allein, wenn du beide Seiten durch $x^2$ teilst.', 'Nach $a$ auflösen'],
  mal: ['Wie wirst du den Faktor neben $a$ los?', 'In $y=a\\cdot x^2$ steht $a$ allein, wenn du beide Seiten durch $x^2$ teilst.', 'Nach $a$ auflösen'],
  mitte: ['Beim Quadrieren der Klammer entstehen drei Summanden. Welcher fehlt?', 'Die binomische Formel lautet $(x-d)^2=x^2-2dx+d^2$.\nBeispiel: $(x-7)^2=x^2-14x+49$', 'Binomische Formel: der Summand in der Mitte'],
  mittevorz: ['Schau auf das Vorzeichen des Summanden mit $x$.', 'Plus in der Klammer ergibt plus in der Mitte, minus ergibt minus.\nBeispiel: $(x+7)^2=x^2+14x+49$', 'Binomische Formel: Vorzeichen in der Mitte'],
  zwei: ['Schau auf den Summanden mit $x$. Fehlt dort ein Faktor?', 'In der Mitte steht das Doppelte.\nBeispiel: $(x-7)^2=x^2-2\\cdot 7x+49$', 'Binomische Formel: in der Mitte steht das Doppelte'],
  dquadrat: ['Schau auf das Quadrat der Zahl in der Klammer. Welches Vorzeichen hat es?', 'Das Quadrat einer Zahl ist nie negativ.\nBeispiel: $(x-7)^2=x^2-14x+49$', 'Binomische Formel: letzter Summand'],
  nurerster: ['Auf welche Summanden wirkt der Faktor vor der Klammer?', 'Der Faktor vor der Klammer wird mit jedem Summanden in der Klammer malgenommen.\nBeispiel: $2(x^2-14x+49)=2x^2-28x+98$', 'Faktor mit jedem Summanden malnehmen'],
  ealles: ['Steht die letzte Zahl in der Klammer oder dahinter?', 'Die Zahl hinter der Klammer wird nicht mit dem Faktor malgenommen. Sie kommt erst am Ende dazu.', 'Die Zahl hinter der Klammer erst am Ende addieren'],
  anzahl: ['Prüfe zuerst, wie viele es sind.', 'Ziehst du eine Wurzel, schau auf die Zahl darunter: Positiv heißt zwei, $0$ heißt eine, negativ heißt keine.\nKlammerst du $x$ aus, liefert jeder der beiden Faktoren eine Lösung.', 'Erkennen, wie viele Lösungen es gibt'],
  fehltm: ['Eine Lösung hast du. Aus welchem Rechenschritt kommt die zweite?', 'Wurzel: Rechne einmal mit plus und einmal mit minus.\nAusklammern: Setze jeden der beiden Faktoren gleich null.', 'Beide Lösungen angeben'],
  ywert: ['Die Stellen stimmen. Prüfe die zweite Koordinate.', 'Setze jede Stelle in die Gerade ein. So bekommst du den $y$-Wert des Schnittpunkts.', 'Die $y$-Werte der Schnittpunkte berechnen']
};
/* Beim Ablesen am Bild passen Rechentipps nicht */
var AM_BILD = { C01: 1, E13: 1, G01: 1 };
var ABLESEN = { anzahl: ['Zähle zuerst am Bild.', 'Gehe den Graphen von links nach rechts ab und zähle jede gesuchte Stelle.'], fehltm: ['Schau auf beide Seiten der Parabel.', 'Eine Parabel ist symmetrisch. Suche auf der anderen Seite in derselben Höhe.'],
  ywert: ['Die Stellen stimmen. Prüfe die zweite Koordinate.', 'Gehe vom Punkt waagerecht zur y-Achse und lies dort die Höhe ab.'] };
var amBild = function (t, art) { return AM_BILD[t.typ] && ABLESEN[art]; };
var kasten = function (t, d) { var k = KA[t.typ]; return typeof k === 'function' ? k(d) : k; };
/* Tipp, wenn noch nichts eingetippt ist oder kein bekannter Fehler passt: [Tipp, Genauer]. Immer mit den Zahlen und Wörtern der Aufgabe. Ohne Eintrag gilt der Tipp des Aufgabentyps, ohne „Genauer“ der Kasten */
var TIPP = {
  C01: function () { return ['Suche zuerst den tiefsten oder höchsten Punkt der Parabel. Das ist der Scheitelpunkt.', 'Scheitelpunkt: der tiefste oder höchste Punkt.\nSchnittpunkt mit der y-Achse: dort ist $x=0$.\nNullstellen: dort trifft die Parabel die x-Achse.']; },
  A10: function () { return ['Setze die erste Stelle für $x$ ein. Rechne zuerst die Klammer aus, dann das Quadrat.']; },
  B01: function () { return ['Vergleiche die Zahlen am Ende der beiden Terme.']; },
  B05: function () { return ['Wo liegt der Scheitelpunkt der neuen Parabel? Bei der Normalparabel liegt er bei $S(0|0)$.']; },
  B07: function () { return ['Bei welchem $x$ wird die Klammer null?']; },
  A09: function (t) { var p = t.giv.pts; return [p.length < 2 && t.ans.matches[0].length < 2 ? 'Hat $f$ bei $x=' + M.N(p[0][0]) + '$ den $y$-Wert $' + M.N(p[0][1]) + '$?' : 'Setze den $x$-Wert des Punkts ein. Kommt sein $y$-Wert heraus?']; },
  C03: function () { return ['Beide Punkte liegen gleich hoch. Welche Stelle liegt genau in der Mitte?']; },
  H05: function () { return ['Die Mitte des Bogens liegt bei $x=0$. Welches $x$ gehört zur gesuchten Stelle?']; },
  H09: function (t) { return [t.giv.target ? 'Welche Höhe ist gesucht? Setze sie für $h(t)$ ein.' : 'Welche Höhe hat der Boden? Setze sie für $h(t)$ ein.']; },
  E01: function () { return ['Liegt der Scheitelpunkt über, unter oder auf der x-Achse?']; },
  F06: function () { return ['Lies den Scheitelpunkt ab und einen zweiten Punkt, der genau auf dem Gitter liegt.']; },
  F02: function () { return ['Setze den $x$-Wert und den $y$-Wert von $P$ in die Gleichung ein.']; },
  G01: function () { return ['Suche die Punkte, die auf der Geraden und auf der Parabel liegen.']; },
  G02: function (t) { var x = M.N(t.giv.x), y = M.N(t.giv.y); return ['Haben $f$ und $g$ bei $x=' + x + '$ beide den $y$-Wert $' + y + '$?', 'Setze $' + x + '$ für $x$ ein, zuerst in $f(x)$ und dann in $g(x)$.\nKommt beide Male $' + y + '$ heraus, liegt $P$ auf beiden Graphen. Sonst nicht.']; },
  G03: function () { return ['In einem Schnittpunkt haben $f$ und $g$ denselben $y$-Wert. Setze die beiden Funktionsgleichungen gleich.']; },
  G04: function (t) { return [t.graph ? 'Wie viele gemeinsame Punkte siehst du am Bild?' : 'Berechne die gemeinsamen Punkte. Setze dafür die beiden Funktionsgleichungen gleich.']; }
};
function hilfe(art, t, d) {
  var h = amBild(t, art) || HILFE[art] || (TIPP[t.typ] || function () { return [M.byId[t.typ].tip]; })(t);
  return { tipp: h[0], erkl: h[1] || kasten(t, d).join('\n') };
}

/* d: Stufe. anzahl: gewählte Anzahl (nur bei Aufgaben mit anz), null = noch nichts eingegeben */
function pruefe(t, d, tr, anzahl, ein) {
  var D = TYP[t.typ], S = D.soll(t), F = D.felder(t), L = D.menge ? D.menge(t) : null, E = D.fehler ? D.fehler(t) : {};
  var erg = function (art, text) { var h = hilfe(art, t, d); return { ok: false, art: art, text: text || 'Das stimmt noch nicht. Prüfe deine Rechnung und versuche es noch einmal.', tipp: h.tipp, erkl: h.erkl }; };
  if (anzahl === null) return erg('start');
  var A = ein.map(function (x, i) { var a = F[i].art; return !x || !x.trim() ? null : a === 'wahl' ? { v: x } : a === 'term' ? I.liesTerm(x) : I.lies(x); });
  var glatt = function (v) { return nah(v * 1e4, Math.round(v * 1e4), 1e-6); };                     // nur was nicht glatt ist, darf gerundet sein
  var gleich = function (a, v, weit) { return !a ? false : typeof v === 'string' ? a.v === v : nah(a.v, v, glatt(v) || !tr ? 1e-9 : weit || 0.0050001); };
  var gleichT = function (a, k) { return a && a.k.every(function (c, i) { return nah(c, k[i], 1e-7); }); };
  if (F[0].art === 'term') {
    if (gleichT(A[0], S[0])) return D.form && !A[0].fertig ? { hinweis: A[0].klammer ? 'Der Term ist richtig, aber noch nicht ausmultipliziert. Löse die Klammer auf.' : 'Das stimmt. Fasse noch zusammen.' } : { ok: true, text: '' };
    var x = E.term.filter(function (e) { return gleichT(A[0], e[1]); })[0];
    return erg(x ? x[0] : 'sonst');
  }
  var roh = A.some(function (a, i) { return a && F[i].art === 'zahl' && !a.einfach && !a.wurzel; });
  /* feste Felder */
  var falsch = S.map(function (v, i) { return i; }).filter(function (i) { return !gleich(A[i], S[i]); }), art = null;
  falsch.some(function (i) { var w = (E.werte || []).filter(function (e) { return e[1] === i && e[2] !== null && gleich(A[i], e[2]); })[0]; if (w) art = w[0]; return w; });
  if (falsch.length) return erg(art || 'sonst', falsch.length < S.length ? 'Ein Teil stimmt schon. Prüfe noch: ' + falsch.map(function (i) { return F[i].name; }).join(', ') + '.' : '');
  if (L) {
    /* Menge: Stellen oder Punkte in beliebiger Reihenfolge */
    var b = F[F.length - 1].zu ? 2 : 1, G = [], k, vor = S.length ? 'Der Scheitelpunkt und der Schnittpunkt mit der y-Achse stimmen. ' : '';
    for (k = S.length; k < A.length; k += b) G.push(A.slice(k, k + b));
    var punkt = function (g, l, nur) { return g.every(function (a, i) { return nur && i ? true : gleich(a, l[i], i ? 0.0150001 : 0); }); };
    var tref = function (nur) { return L.filter(function (l) { return G.some(function (g) { return punkt(g, l, nur); }); }).length; };
    var richtig = function (nur) { return G.filter(function (g) { return L.some(function (l) { return punkt(g, l, nur); }); }).length; };
    var doppelt = G.length === 2 && G[0].every(function (a, i) { return a && G[1][i] && nah(a.v, G[1][i].v); });
    if (tref() < L.length || richtig() < G.length) {
      if (b > 1 && tref(true) === L.length && richtig(true) === G.length) return erg('ywert', 'Die Stellen stimmen schon, aber nicht alle Höhen.');
      if (tr && G.length === L.length && L.every(function (l) { return G.some(function (g) { return g.every(function (a, i) { return a && (gleich(a, l[i]) || !glatt(l[i]) && nah(a.v, l[i], 0.051)); }); }); })) return { hinweis: 'Fast. Runde genau auf zwei Nachkommastellen und runde erst ganz am Ende.' };
      var m = doppelt || !G.length ? null : (E.menge || []).filter(function (e) { return e[1].length === G.length && e[1].every(function (v) { return G.some(function (g) { return g[0] && nah(g[0].v, v, glatt(v) ? 1e-9 : 0.0051); }); }); })[0];
      if (m) return erg(m[0], vor && vor + 'Der Rest stimmt noch nicht.');
      if (L.length === 2 && richtig() && (G.length === 1 || doppelt)) return erg('fehltm', vor + (b > 1 ? 'Dieser Punkt stimmt. Es gibt aber noch einen zweiten.' : 'Eine Stelle stimmt. Es gibt aber noch eine zweite.'));
      if (richtig()) return erg(G.length > L.length ? 'anzahl' : 'sonst', vor + 'Eine Angabe stimmt schon, die andere noch nicht.');
      return erg(G.length !== L.length ? 'anzahl' : 'sonst', vor && vor + 'Die Nullstellen stimmen noch nicht.');
    }
  }
  return roh ? { hinweis: 'Das stimmt. Rechne es noch ganz aus.' } : { ok: true, text: '' };
}

/* alles, was die Seite zum Anzeigen braucht (Text mit $Formeln$) */
function aufgabe(t) {
  var D = TYP[t.typ], F = D.felder(t), term = F[0].art === 'term';
  var q = (D.q ? D.q(t) : t.q).replace(/ (Prüfe an einem dritten Punkt\.|Kennst du auch .*\?|Gib ggf\. .*\.)$/, '').replace(/ Begründe\.$/, '');
  return { q: q, felder: F, anz: D.anz, zeichen: term ? ['²'] : [], hinweis: term ? 'Schreibe zum Beispiel ' + (D.form ? '2x^2-8x+3' : '-2(x-3)^2+1') + '. Der Knopf x² fügt das Quadrat ein.' : D.menge ? 'Die Reihenfolge ist egal.' : '' };
}
/* kern: nur die Kerntypen, so üben und testen „Gemischt“ und ganze Bereiche */
var typen = function (block, kern) { return M.types.filter(function (b) { return TYP[b.id] && (!kern || b.kern) && (!block || TYP[b.id].block === block); }).map(function (b) { return b.id; }); };
function eine(id, d, tr, seed) {
  var t, k = 0, D = TYP[id];
  do t = M.oneTask(id, Math.min(d, D.max === undefined ? 2 : D.max), tr, seed + 7 * k); while (D.geht && !D.geht(t) && k++ < 200);
  return t;
}
var gleiche = function (t) { return t.typ + t.q + JSON.stringify(t.giv); };
/* Test: wahl = Bereich (0 gemischt, 1 bis 6), Aufgabentyp oder eine Liste von Aufgabentypen. Die Typen wechseln sich ab, gleiche Aufgaben nur, wenn es nicht genug verschiedene gibt */
function testAufgaben(wahl, d, tr, n, seed) {
  var z = seed % 2147483646 + 1, rnd = function (k) { z = z * 48271 % 2147483647; return z % k; }, out = [], da = {}, bloecke = [], je = {};
  var misch = function (l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = rnd(i + 1), x = l[i]; l[i] = l[j]; l[j] = x; } return l; };
  for (var i = 0; i < 5; i++) rnd(2);
  while (out.length < n) {
    var b = wahl, t, k = 0;
    if (!b) { if (!bloecke.length) bloecke = misch([1, 2, 3, 4, 5, 6]); b = bloecke.pop(); }
    if (!je[b] || !je[b].length) je[b] = typeof b === 'string' ? [b] : Array.isArray(b) ? misch(b) : misch(typen(b, true));
    var id = je[b].pop();
    do t = eine(id, d, tr, rnd(1000000)); while (da[gleiche(t)] && k++ < 60);
    da[gleiche(t)] = 1; out.push(t);
  }
  return out;
}
var ueben = function (t, d, art) {
  var n = M.byId[t.typ].name + ': ', s = HILFE[art] && !amBild(t, art) ? HILFE[art][2] : kasten(t, d)[0];
  return s.indexOf(n) ? n + s : s;                          // nicht „pq-Formel: pq-Formel: …“
};
return { TYP: TYP, HILFE: HILFE, pruefe: pruefe, aufgabe: aufgabe, typen: typen, eine: eine, testAufgaben: testAufgaben, ueben: ueben };
})();
if (typeof module !== 'undefined') module.exports = MTQ;
