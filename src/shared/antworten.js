/* mathe-tonak · Baustein Antworten (MTAW): macht aus den Angaben eines Themas Testaufgaben zum Eintippen (Oberfläche: shared/eintippen.js, shared/leiste.js).
   Das Thema beschreibt in antworten.js je Aufgabentyp, was eingetippt wird und was richtig ist:
     ANTWORTEN = { C02: { q: t => Aufgabentext, felder: t => [Feld, …] } }          feste Felder
                 { C02: { q, liste: t => ({ frage, namen, wort, leer: () => [Feld, …], da: [[Feld, …], …] }) } }   Anzahl selbst wählen, Reihenfolge egal
                 { D24: { papier: 'Grund' } }                                        lässt sich nicht eintippen, kommt im Test nicht vor
     Mit felder und liste zugleich entscheidet fest: t => true für feste Felder.
     q freiwillig (sonst t.q) · max: höchste Stufe, die sich eintippen lässt · geht: t => nur passende Aufgaben
   Felder:  zahl(vor, Wert, nach, Name) · punkt(Name, x, y) · wahl(vor, [Wörter], richtiges Wort, Name) · term(vor, [Zahl, vor x, vor x²], Name) · grenze(vor, Wert, nach, Name) auch mit ∞
            funktion(vor, x => Wert, 'x^3/3-2x', Name, art) beliebiger Funktionsterm mit einer richtigen Schreibweise für den Test · art: 'stamm' eine Konstante mehr ist egal, 'alle' + C muss dastehen
            exakt(vor, Wert, nach, Name, 'e^2-1') Zahl, die auch e, π, ln oder √ enthalten darf
            menge(vor, '{1;2}', Name) Menge, Reihenfolge egal, auch mit Paaren (1|2) und leer · chance(vor, Wert, nach, Name) Wahrscheinlichkeit, auch mit %
            etwa(vor, Wert, nach, Name, Stellen) gerundeter Wert auf Stellen (sonst 4) nach dem Komma, auch mit %: Die letzte Stelle darf fehlen oder ein wenig abweichen
   Ein Feld mit zu: true steht hinter dem davor. Der richtige Wert steht nur in soll, er kommt nie auf die Seite.
   test/shared/antworten.js prüft bei jedem Thema: jeder Kerntyp hat einen Eintrag, die richtige Antwort zählt, falsche zählen nicht, und die Werte stehen im Rechenweg. */
var MTAW = (function () {
'use strict';
var I = typeof MTI !== 'undefined' ? MTI : require('./eintippen.js');
var zahl = function (vor, soll, nach, name) { return { art: 'zahl', vor: vor, nach: nach || '', name: name || vor, soll: soll }; };
var zu = function (f) { f.zu = true; return f; };
var punkt = function (n, x, y) { return [zahl(n + '(', x, '', 'x-Wert von ' + n), zu(zahl('|', y, ')', 'y-Wert von ' + n))]; };
var wahl = function (vor, opt, soll, name) { return { art: 'wahl', vor: vor, opt: opt, soll: soll, name: name || vor }; };
var term = function (vor, soll, name) { return { art: 'term', vor: vor, soll: soll, name: name || 'der Term' }; };
var liesGrenze = function (x) { var s = String(x).replace(/\s/g, '').replace(/[−–]/g, '-').replace(/unendlich/i, '∞'), m = /^([+-]?)∞$/.exec(s); return m ? { v: m[1] === '-' ? -Infinity : Infinity, einfach: true } : I.lies(x); };
var grenze = function (vor, soll, nach, name) { var f = zahl(vor, soll, nach, name); f.lies = liesGrenze; f.unlesbar = 'Das kann ich nicht lesen. Schreibe eine Zahl oder nimm den Knopf ∞, zum Beispiel -∞.'; return f; };

var liesF = function (x) { return I.liesFunktion(x); };
var funktion = function (vor, f, text, name, art) { return { art: 'term', vor: vor, soll: f, text: text, name: name || 'der Funktionsterm', gilt: art, lies: liesF, unlesbar: 'Das kann ich nicht lesen. Schreibe zum Beispiel x^3/3-2x. Um einen Exponenten mit x gehört eine Klammer, also e^(2x).' }; };
var liesExakt = function (x) { var a = I.lies(x), t; if (a) return a; t = I.liesFunktion(String(x).replace(/^\s*[a-z]\s*=/i, '')); if (!t || !t.fest || t.c) return null; var v = t.f(0); return isFinite(v) ? { v: v, einfach: true, stellen: 0 } : null; };
var exakt = function (vor, soll, nach, name, text) { var f = zahl(vor, soll, nach, name); f.lies = liesExakt; f.text = text; f.unlesbar = 'Das kann ich nicht lesen. Schreibe zum Beispiel e^2-1 oder 9π/2 oder ln(3).'; return f; };
/* Menge als sortierte Liste ohne Doppelte. Trennzeichen ; oder , und Paare als (1|2), (1,2) oder (1;2) */
function liesMenge(x) {
  var s = String(x).replace(/\s/g, '').replace(/[−–]/g, '-').replace(/^(Ω|[A-Za-z])=/, '').toUpperCase();
  if (/^(\{\}|∅)$/.test(s)) return { v: 0, einfach: true, m: [] };
  s = s.replace(/^\{(.*)\}$/, '$1').replace(/\(([^()]*)\)/g, function (_, p) { return '(' + p.replace(/[;,]/g, '|') + ')'; });
  var l = s.split(/[;,]/); if (!l.every(function (e) { return /^(-?[A-ZÄÖÜ0-9]+|\(-?[A-Z0-9]+\|-?[A-Z0-9]+\))$/.test(e); })) return null;
  return { v: 0, einfach: true, m: l.filter(function (e, i) { return l.indexOf(e) === i; }).sort() };
}
var menge = function (vor, text, name) { var f = zahl(vor, liesMenge(text).m.join(), '', name); f.lies = liesMenge; f.text = text; f.lang = true; f.unlesbar = 'Das kann ich nicht lesen. Trenne die Ergebnisse mit einem Strichpunkt, zum Beispiel {1; 2; 3}.'; return f; };
var liesChance = function (x) { var m = /^(.*)%\s*$/.exec(x), a = I.lies(m ? m[1] : x); return a && m ? { v: a.v / 100, einfach: a.einfach, stellen: (a.stellen || 0) + 2 } : a; };
var chance = function (vor, soll, nach, name) { var f = zahl(vor, soll, nach, name); f.lies = liesChance; return f; };
var etwa = function (vor, soll, nach, name, stellen) { var f = chance(vor, Math.round(soll * 1e4) / 1e4, nach, name); f.etwa = stellen || 4; return f; };
/* gleiche Funktion? Verglichen wird an fünf Stellen; bei Stammfunktionen darf eine Konstante dazukommen */
var STELLEN = [0.37, 0.9, 1.6, 2.3, 3.1];
function gleicheF(f, x) {
  var t = I.liesFunktion(x); if (!t) return null;
  var D = STELLEN.map(function (z) { return t.f(z) - f.soll(z); }), k = f.gilt ? D[0] : 0;
  if (!D.every(function (d, i) { return Math.abs(d - k) < 1e-7 * Math.max(1, Math.abs(f.soll(STELLEN[i]))); })) return null;
  return t.c && !f.gilt ? null : f.gilt === 'alle' && !t.c ? 'c' : 'ok';
}

/* 'ok', 'roh' (stimmt, nicht ausgerechnet), 'genau' (stimmt nur gerundet) oder null. tr: Runden auf zwei Stellen ist erlaubt */
function gleich(f, x, tr) {
  if (!x || !x.trim()) return null;
  if (f.art === 'wahl') return x === f.soll ? 'ok' : null;
  if (f.lies === liesMenge) { var l = liesMenge(x); return l && l.m.join() === f.soll ? 'ok' : null; }
  if (f.art === 'term' && f.lies) return gleicheF(f, x);
  if (f.art === 'term') { var t = I.liesTerm(x); return t && [2, 1, 0].every(function (e, i) { return Math.abs(t.k[i] - (f.soll[e] || 0)) < 1e-7; }) ? 'ok' : null; }
  var a = (f.lies || I.lies)(x); if (!a) return null;
  if (a.v === f.soll || Math.abs(a.v - f.soll) < 1e-9 * Math.max(1, Math.abs(f.soll))) return a.einfach || a.wurzel ? 'ok' : 'roh';
  if (f.etwa) { var z = Math.pow(10, 1 - f.etwa), ab = Math.abs(a.v - f.soll); return ab < 0.6 * z && a.stellen >= f.etwa - 1 ? 'ok' : ab < 5.1 * z && a.stellen === f.etwa - 2 ? 'kurz' : null; }
  var glatt = Math.abs(f.soll * 1e4 - Math.round(f.soll * 1e4)) < 1e-6;            // nur was nicht glatt ist, darf gerundet sein
  return !glatt && a.stellen >= 2 && Math.abs(a.v - f.soll) < 0.0050001 ? tr ? 'ok' : 'genau' : null;
}
function neu(M, TYP) {
  var kann = function (id) { return TYP[id] && !TYP[id].papier; };
  /* d: Stufe des Tests. Die Seite ergänzt text, formel und kurz */
  function aufgabe(t, d) {
    var D = TYP[t.typ], L = D.liste && !(D.fest && D.fest(t)) && D.liste(t), q = D.q ? D.q(t) : t.q, felder, anz;
    if (L) {
      felder = [];
      for (var n = 1; n < L.namen.length; n++) L.leer().forEach(function (f) { f.ab = n; delete f.soll; felder.push(f); });
      anz = { frage: L.frage, namen: L.namen, keine: 'keine ' + L.wort };
    } else felder = D.felder(t);
    var mit = function (p) { return felder.some(p); }, term = mit(function (f) { return f.art === 'term'; });
    return { t: t, d: d, q: q, felder: felder, anz: anz, da: L && L.da, zeichen: (mit(function (f) { return f.lies === liesGrenze; }) ? ['∞'] : []).concat(term ? ['²'] : []).concat(mit(function (f) { return f.lies === liesF || f.lies === liesExakt; }) ? ['^'] : [], mit(function (f) { return /√/.test(f.text); }) ? ['√'] : [], mit(function (f) { return f.lies === liesExakt; }) ? ['π'] : []),
      hinweis: (L ? 'Die Reihenfolge ist egal. ' : '') + (mit(function (f) { return f.lies === liesMenge; }) ? 'Schreibe die Menge so: {1; 2; 3}. Ist sie leer, schreibe { }.' : mit(function (f) { return f.art === 'zahl'; }) ? 'Brüche schreibst du so: 3/2.' : mit(function (f) { return f.lies === liesF; }) ? 'Schreibe zum Beispiel x^3/3-2x oder e^(2x).' : term ? 'Schreibe zum Beispiel 3x-4.' : '') };
  }
  function pruefe(a, anzahl, ein) {
    var b = M.byId[a.t.typ], tr = !!(M.mitTr && M.mitTr(a.t.typ, a.d)), falsch = function (text) { return { ok: false, art: 'sonst', erkl: (text ? text + '\n' : '') + b.trap, tipp: b.trap, text: text || 'Das stimmt noch nicht.' }; }, E;
    if (anzahl === null) return falsch();
    if (a.da) {
      var je = a.felder.filter(function (f) { return f.ab === 1; }).length, G = [], frei = a.da.slice(); E = [];
      for (var i = 0; i < ein.length; i += je) G.push(ein.slice(i, i + je));
      if (G.length !== a.da.length) return falsch('Die Anzahl stimmt noch nicht.');
      G.forEach(function (g) {
        var k = frei.findIndex(function (f) { return f.every(function (x, j) { return gleich(x, g[j], tr); }); });
        if (k < 0) E.push(null); else frei.splice(k, 1)[0].forEach(function (x, j) { E.push(gleich(x, g[j], tr)); });
      });
      if (E.some(function (e) { return !e; })) return falsch(G.length > 1 && E.some(Boolean) ? 'Ein Teil deiner Antwort stimmt schon.' : '');
    } else {
      E = a.felder.map(function (f, i) { return gleich(f, ein[i], tr); });
      var nein = a.felder.filter(function (f, i) { return !E[i]; });
      if (nein.length) return falsch(nein.length < a.felder.length ? 'Ein Teil stimmt schon. Prüfe noch: ' + nein.map(function (f) { return f.name; }).join(', ') + '.' : '');
    }
    return E.includes('genau') ? { hinweis: 'Dein Ergebnis ist gerundet. Gib es genau an, zum Beispiel als Bruch.' } : E.includes('kurz') ? { hinweis: 'Das ist zu stark gerundet. Gib mehr Stellen nach dem Komma an.' } : E.includes('c') ? { hinweis: 'Der Term stimmt. Hier sind aber alle Stammfunktionen gesucht. Was fehlt noch?' } : E.includes('roh') ? { hinweis: 'Das stimmt. Rechne es noch ganz aus.' } : { ok: true, text: '' };
  }
  function eine(id, d, rnd) {
    var D = TYP[id], t, k = 0;
    do t = M.oneTask(id, Math.min(d, D.max === undefined ? 2 : D.max), rnd()); while (D.geht && !D.geht(t) && k++ < 500);
    return t;
  }
  /* wahl: 0 gemischt oder Nummer des Bereichs. Bereiche und Typen wechseln sich ab, doppelte Aufgaben nur, wenn es nicht genug verschiedene gibt */
  function test(wahl, d, n, zufall) {
    var rnd = function () { return Math.floor(zufall() * 1e6); }, misch = function (l) { return l.map(function (x) { return [zufall(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); };
    var T = typen(wahl, d), B = [], je = {}, out = [], da = {};
    while (out.length < n) {
      if (!B.length) B = misch(T.map(function (t) { return t.block; }).filter(function (b, i, l) { return l.indexOf(b) === i; }));
      var b = B.pop(), t, k = 0; if (!je[b] || !je[b].length) je[b] = misch(T.filter(function (t) { return t.block === b; }));
      var id = je[b].pop().id; do t = eine(id, d, rnd); while (da[t.q] && k++ < 60);
      da[t.q] = 1; out.push(aufgabe(t, d));
    }
    return out;
  }
  function typen(block, d) { var K = !block || M.types.some(function (t) { return t.kern && t.block === block; });   /* ein Bereich ganz ohne Kern (Leistungskurs) nimmt alle */
    return M.types.filter(function (t) { return (t.kern || !K) && !t.aus && kann(t.id) && (!block || t.block === block) && (d === 2 || !t.nurExperte); }); }
  return { TYP: TYP, kann: kann, aufgabe: aufgabe, pruefe: pruefe, eine: eine, test: test, typen: typen };
}
return { neu: neu, zahl: zahl, punkt: punkt, wahl: wahl, term: term, grenze: grenze, funktion: funktion, exakt: exakt, menge: menge, chance: chance, etwa: etwa, zu: zu };
})();
if (typeof module !== 'undefined') module.exports = MTAW;
