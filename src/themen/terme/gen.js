/* mathe-tonak · Terme und Rechenregeln · Blattaufbau und Blattnummer
   Die Aufgaben selbst kommen aus dem gemeinsamen Baustein shared/terme.js (MTT), den auch die anderen Themen
   für ihr Grundlagen-Training nutzen. Läuft im Browser und in Node. */
var MT = (function () {
'use strict';
var TT = typeof MTT !== 'undefined' ? MTT : require('../../shared/terme.js');

/* Typen je Bereich: 1 Terme · 2 Binomische Formeln · 3 Brüche · 4 Potenzen und Wurzeln · 5 Einsetzen */
var BT = { 1: ['T2', 'T3', 'T4', 'T5'], 2: ['T6', 'T7'], 3: ['T1', 'T8'], 4: ['T9', 'T10', 'T11', 'T12'], 5: ['T13'] };
var PARTNER = { T6: 'T7', T7: 'T6', T1: 'T8', T8: 'T1' };          // Gegenstücke stehen bei „Gemischt“ nicht direkt hintereinander

/* ---------- Blattnummer: 6 Stellen = Einstellungen + Variante ----------
   b: Bereich 0 gemischt, 1 … 5 · d: Stufe · c: Index in CNT · fmt: 0 Rechnen, 1 Fehler finden, 2 beides
   tp: Teilaufgaben je Aufgabe, 0 = zwei (a, b), 1 = vier (a–d); „Fehler finden“ hat immer zwei
   ty: 0 = nach Einstellungen, 1 … 16 = nur ein Aufgabentyp (Hilfe: „Ganzes Arbeitsblatt“; bisher 1 … 13 vergeben)
   cfg = ty ? 432 + (((ty-1)*3 + d)*4 + c)*2 + tp : ((((b*3 + d)*4 + c)*3 + fmt)*2 + tp   →   816 Einstellungen
   code = cfg * VAR + seed (sechsstellig) */
var CNT = [4, 6, 8, 12], MAXTY = 16, NSET = 432, NCFG = NSET + MAXTY * 24, VAR = Math.floor(1000000 / NCFG);
function encode(s) {
  var cfg = s.ty ? NSET + (((s.ty - 1) * 3 + s.d) * 4 + s.c) * 2 + s.tp : (((s.b * 3 + s.d) * 4 + s.c) * 3 + s.fmt) * 2 + s.tp;
  return String(cfg * VAR + s.seed).padStart(6, '0');
}
function decode(code) {
  var n = parseInt(String(code).replace(/\D/g, ''), 10); if (isNaN(n) || n < 0 || n > 999999) return null;
  var r = Math.floor(n / VAR), s = { b: 0, d: 0, c: 0, fmt: 0, tp: 0, ty: 0, seed: n % VAR }; if (r >= NCFG) return null;
  if (r >= NSET) { r -= NSET; s.tp = r % 2; r = Math.floor(r / 2); s.c = r % 4; r = Math.floor(r / 4); s.d = r % 3; s.ty = Math.floor(r / 3) + 1; if (s.ty > TT.TYPES.length) return null; s.b = TT.TYPES[s.ty - 1].b; }
  else { s.tp = r % 2; r = Math.floor(r / 2); s.fmt = r % 3; r = Math.floor(r / 3); s.c = r % 4; r = Math.floor(r / 4); s.d = r % 3; s.b = Math.floor(r / 3); }
  return s;
}

/* Welche Typen in welcher Reihenfolge (nur die Rechenaufgaben) */
function plan(R, s, m) {
  var list = [], i, ord = function (a, b) { return TT.TIDX[a] - TT.TIDX[b]; };
  if (s.ty) { for (i = 0; i < m; i++) list.push(TT.TYPES[s.ty - 1].id); return list; }
  if (s.b === 0) {
    var bs = R.shuffle([1, 2, 3, 4, 5]), used = {};
    for (i = 0; list.length < m && i < 100; i++) {
      var pool = BT[bs[i % 5]].filter(function (t) { return !used[t]; }); if (!pool.length) continue;
      var t = R.pick(pool); used[t] = 1; list.push(t);
    }
    list.sort(ord);
    for (i = 1; i < list.length; i++) if (PARTNER[list[i]] === list[i - 1]) {
      var j = list.length - 1; while (j > i && PARTNER[list[j]] === list[i - 1]) j--;      // Gegenstück nach hinten tauschen
      if (j > i) { var tmp = list[i]; list.splice(i, 1); list.splice(j, 0, tmp); }
    }
    return list;
  }
  var own = m >= 3 ? m - 1 : m;                                      // letzte Aufgabe aus einem anderen Bereich (Wiederholung)
  while (list.length < own) list = list.concat(R.shuffle(BT[s.b]));
  list = list.slice(0, own).sort(ord);
  if (own < m) { var other = R.shuffle([1, 2, 3, 4, 5].filter(function (b) { return b !== s.b; }))[0]; list.push(R.pick(BT[other])); }
  return list;
}

/* ---------- Ein ganzes Blatt ---------- */
function makeSheet(s) {
  var code = encode(s), R = TT.makeRng(s.seed * 7919 + parseInt(code, 10)), n = CNT[s.c];
  var nf = s.ty ? 0 : s.fmt === 1 ? n : s.fmt === 2 ? 2 : 0, list = plan(R, s, n - nf), sheet = { code: code, s: s, tasks: [] };
  list.forEach(function (id) { var g = TT.grund(R, id, s.d); if (!s.tp) g.items = g.items.slice(0, 2); sheet.tasks.push(g); });   // zwei Teilaufgaben: a) und b)
  for (var i = 0; i < nf; i++) sheet.tasks.push(TT.fehler(R, s.b || 1 + ((R.int(0, 4) + i) % 5), s.d, { mix: s.b && i % 2 ? i : 0 }));   // Bereichs-Blatt: jede zweite Fehler-Aufgabe gemischt
  return sheet;
}

/* Ein einzelnes Beispiel desselben Typs (Hilfe: „Zweites Beispiel“) */
function oneItem(id, d, seed, gap) {
  var R = TT.makeRng(seed);
  if (id === 'FF') return null;
  return TT.one(R, id, d, { gap: gap, off: R.int(0, 11), k: R.int(0, 3) });
}
function oneFehler(b, d, seed) { return TT.fehler(TT.makeRng(seed), b, d).items[0]; }

return { makeSheet: makeSheet, encode: encode, decode: decode, plan: plan, oneItem: oneItem, oneFehler: oneFehler,
  BT: BT, CNT: CNT, VAR: VAR, NCFG: NCFG, TT: TT, makeRng: TT.makeRng };
})();
if (typeof module !== 'undefined') module.exports = MT;
