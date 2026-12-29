/* mathe-tonak · Baustein „Antwort eintippen“ (MTI): „Üben am Bildschirm“, eine Aufgabe nach der anderen.
   lies(text)  liest eine Schülereingabe: 3 · -2,5 · 3/2 · 2+√3 · 2-wurzel(3) · x=4
               -> { v: Zahlenwert, einfach: fertige Zahl oder Bruch, wurzel: enthält √, stellen: Nachkommastellen } oder null
   start(opt)  Oberfläche mit Hilfe in vier Stufen: stimmt noch nicht -> Tipp -> Fehlerstelle -> ganzer Lösungsweg.
   Das Thema liefert in opt:
     box      Element, in das die Aufgabe kommt
     KM       Text mit $Formel$ -> HTML
     neu()    neue Aufgabe { text, formel (HTML), wort: 'Lösung'|'Nullstelle', hinweis, wurzel: Knopf √ zeigen, max: höchste wählbare Anzahl (2) }
              Statt einer Lösungsmenge auch eigene Felder: felder: [{ art: 'zahl'|'term'|'wahl', vor, nach: Text davor und danach, opt: [Wörter] bei wahl,
              zu: gehört zur selben Gruppe wie das Feld davor, ab: erst zu sehen, wenn so viele gewählt sind, zeile: steht allein in einer Zeile,
              lies: freiwillig eine eigene Lesefunktion (Text -> Ergebnis oder null), dazu unlesbar: Hinweis, wenn sie null liefert, lang: breites Feld }], anz: { frage, namen: ['Keine', 'Eine', 'Zwei'], keine },
              zeichen: ['√', '²'] Knöpfe zum Einfügen, kurz: Aufgabe als HTML für die Auswertung. Felder mit ab stehen am Ende der Liste.
     pruefe(aufgabe, anzahl, [Eingabe, …])   anzahl null = noch nichts eingegeben
              -> { ok, art, text, tipp, erkl }  oder  { hinweis: Text } (Zahl stimmt, nur die Form noch nicht; kostet nichts)
     loesung(aufgabe)  Lösungsweg als HTML
   test(opt)   dieselben Aufgaben ohne Hilfe, Auswertung am Ende (Beschreibung bei der Funktion)
   Es wird nichts gespeichert und nichts verschickt. */
var MTI = (function () {
'use strict';

function lies(text) {
  var s = String(text === undefined || text === null ? '' : text).toLowerCase().replace(/[−–]/g, '-').trim();
  if (/\d\s+\d/.test(s)) return null;                      // „1 1/2“ nicht als 11/2 lesen
  s = s.replace(/\s+/g, '').replace(/^[a-z][₁₂12]?=/, '').replace(/wurzel|sqrt/g, '√').replace(/[·×]/g, '*').replace(/:/g, '/').replace(/,/g, '.');
  if (!s || /[^0-9.+\-*\/()√]/.test(s)) return null;
  var i = 0, kaputt = false;
  function zahl() {
    var m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (!m) { kaputt = true; return NaN; }
    i += m[0].length; return parseFloat(m[0]);
  }
  function atom() {
    if (s[i] === '(') { i++; var v = summe(); if (s[i] !== ')') kaputt = true; i++; return v; }
    if (s[i] === '√') { i++; return Math.sqrt(atom()); }
    return zahl();
  }
  function produkt() {
    var v = atom();
    while (!kaputt && i < s.length) {
      if (s[i] === '*') { i++; v *= atom(); }
      else if (s[i] === '/') { i++; v /= atom(); }
      else if (s[i] === '√' || s[i] === '(') v *= atom();   // 2√3
      else break;
    }
    return v;
  }
  function summe() {
    var v = 0, z = 1;
    if (s[i] === '-' || s[i] === '+') { z = s[i] === '-' ? -1 : 1; i++; }
    v = z * produkt();
    while (!kaputt && (s[i] === '+' || s[i] === '-')) { z = s[i] === '-' ? -1 : 1; i++; v += z * produkt(); }
    return v;
  }
  var v = summe();
  if (kaputt || i !== s.length || !isFinite(v)) return null;
  var d = /\.(\d+)$/.exec(s);
  return { v: v, einfach: /^[+-]?\d+(\.\d+)?(\/\d+)?$/.test(s), wurzel: s.indexOf('√') >= 0, stellen: d ? d[1].length : 0 };
}

/* Term mit x (oder t) lesen: -2(x+3)^2-1 · 1/2x² + 4x -> { k: [a, b, c] für ax² + bx + c, klammer, fertig: zusammengefasst } oder null */
function liesTerm(text) {
  var s = String(text === undefined || text === null ? '' : text).toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/^([fght]\([xt]\)|y)=/, '').replace(/t/g, 'x').replace(/²/g, '^2').replace(/[·×]/g, '*').replace(/:/g, '/').replace(/,/g, '.');
  if (!s || /[^0-9.+\-*\/()x^]/.test(s)) return null;
  var kaputt = false;
  function wert(x) {
    var i = 0;
    function atom() {
      var v;
      if (s[i] === '(') { i++; v = summe(); if (s[i] !== ')') kaputt = true; i++; }
      else if (s[i] === 'x') { i++; v = x; }
      else { var m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) { kaputt = true; return NaN; } i += m[0].length; v = parseFloat(m[0]); }
      if (s[i] === '^') { if (s[i + 1] !== '2' || /\d/.test(s[i + 2] || '')) kaputt = true; i += 2; v *= v; }
      return v;
    }
    function produkt() {
      var v = atom();
      while (!kaputt && i < s.length) {
        if (s[i] === '*') { i++; v *= vorz(); } else if (s[i] === '/') { i++; v /= vorz(); }
        else if (s[i] === 'x' || s[i] === '(') v *= atom(); else break;
      }
      return v;
    }
    function vorz() { if (s[i] === '-') { i++; return -atom(); } return atom(); }
    function summe() {
      var z = 1; if (s[i] === '-' || s[i] === '+') { z = s[i] === '-' ? -1 : 1; i++; }
      var v = z * produkt();
      while (!kaputt && (s[i] === '+' || s[i] === '-')) { z = s[i] === '-' ? -1 : 1; i++; v += z * produkt(); }
      return v;
    }
    var v = summe(); if (i !== s.length) kaputt = true; return v;
  }
  var c = wert(0), p = wert(1), m = wert(-1), a = (p + m) / 2 - c, b = (p - m) / 2;
  if (kaputt || !isFinite(a + b + c)) return null;
  if ([2, -3, 5].some(function (x) { return Math.abs(wert(x) - (a * x * x + b * x + c)) > 1e-7 * (1 + Math.abs(a) * 25); })) return null;   // kein quadratischer Term
  var rund = function (v) { return Math.round(v * 1e9) / 1e9; }, teile = s.replace(/^[+-]/, '').split(/[+-]/), q = 0, l = 0, z = 0;
  teile.forEach(function (w) { if (w.indexOf('x^2') >= 0) q++; else if (w.indexOf('x') >= 0) l++; else z++; });
  return { k: [rund(a), rund(b), rund(c)], klammer: s.indexOf('(') >= 0, fertig: s.indexOf('(') < 0 && q < 2 && l < 2 && z < 2 && !/\d\*\d/.test(s) && teile.every(function (w) { return w.split('x').length < 3; }) };
}

/* Funktionsterm frei lesen: x^3/3 - 2x · 1/2 e^(2x) + C · -2/x · √x · sin(3x) · ln(3)
   -> { f: x => Wert, c: mit „+ C“ geschrieben, fest: kommt ohne x aus } oder null. Verglichen wird über Werte, die Schreibweise ist egal.
   e^2x ist nicht eindeutig und wird nicht gelesen. */
var HOCHZ = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function liesFunktion(text) {
  var s = String(text === undefined || text === null ? '' : text).toLowerCase().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/^([a-z]\([xtab]\)|y)=/, '').replace(/wurzel|sqrt/g, '√').replace(/pi/g, 'π')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function (m) { return '^' + (m[0] === '⁻' ? '-' : '') + m.replace('⁻', '').split('').map(function (z) { return HOCHZ.indexOf(z); }).join(''); })
    .replace(/t/g, 'x').replace(/[·×]/g, '*').replace(/:/g, '/').replace(/,/g, '.');
  var c = /[+-]c$/.test(s); if (c) s = s.slice(0, -2);
  if (!s || /[^0-9.+\-*\/()x^√eπlnsico]/.test(s) || /\^-?\d+(\.\d+)?[xe(√π]/.test(s)) return null;
  var kaputt = false;
  function wert(x) {
    var i = 0;
    var da = function (w) { if (s.substr(i, w.length) !== w) return false; i += w.length; return true; };
    function klammer() { if (!da('(')) { kaputt = true; return NaN; } var v = summe(); if (!da(')')) kaputt = true; return v; }
    function basis() {
      if (s[i] === '(') return klammer();
      if (da('√')) return Math.sqrt(s[i] === '(' ? klammer() : basis());
      if (da('sin')) return Math.sin(klammer());
      if (da('cos')) return Math.cos(klammer());
      if (da('ln')) return Math.log(s[i] === '(' ? klammer() : basis());
      if (da('x')) return x;
      if (da('e')) return Math.E;
      if (da('π')) return Math.PI;
      var m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) { kaputt = true; return NaN; }
      i += m[0].length; return parseFloat(m[0]);
    }
    function atom() { var v = basis(); if (da('^')) { v = Math.pow(v, da('-') ? -basis() : basis()); if (s[i] === '^') kaputt = true; } return v; }
    function vorz() { return da('-') ? -atom() : atom(); }
    function produkt() {
      var v = atom();
      while (!kaputt && i < s.length) {
        if (da('*')) v *= vorz(); else if (da('/')) v /= vorz();
        else if (/[x(√eπsicl]/.test(s[i])) v *= atom(); else break;
      }
      return v;
    }
    function summe() {
      var z = da('-') ? -1 : (da('+'), 1), v = z * produkt();
      while (!kaputt && (s[i] === '+' || s[i] === '-')) { z = da('-') ? -1 : (da('+'), 1); v += z * produkt(); }
      return v;
    }
    var v = summe(); if (i !== s.length) kaputt = true; return v;
  }
  wert(1.3); return kaputt ? null : { f: wert, c: c, fest: s.indexOf('x') < 0 };
}

/* Eigene Felder einer Aufgabe (Punkte, Terme, Auswahl) */
var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
function gruppen(a) { var G = []; a.felder.forEach(function (f, i) { if (f.zu) G[G.length - 1].push(i); else G.push([i]); }); return G; }
function eigene(a, knopf) {
  var feld = function (i) {
    var f = a.felder[i], vor = esc(f.vor || '').replace('S_y', 'S<sub>y</sub>'), nach = esc(f.nach || ''), name = esc(f.name || f.vor || '');
    return '<span>' + vor + '</span>' + (f.art === 'wahl' ? '<span class="seg ei-o" role="group" aria-label="' + name + '">' + f.opt.map(function (o) { return '<button type="button" data-v="' + esc(o) + '" aria-pressed="false">' + esc(o) + '</button>'; }).join('') + '<input type="hidden"></span>' :
      '<input type="text" inputmode="text" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="40"' + (f.art === 'term' || f.lang ? ' class="lang"' : '') + ' aria-label="' + name + '">') + '<span>' + nach + '</span>';
  };
  var G = gruppen(a), z = function (g) { var ab = a.felder[g[0]].ab; return '<div class="ei-g' + (a.felder[g[0]].zeile ? ' zl' : '') + '"' + (ab ? ' data-ab="' + ab + '"' : '') + '>' + g.map(feld).join('') + '</div>'; };
  var da = function (g) { return !a.felder[g[0]].ab; };
  return '<form autocomplete="off" novalidate><div class="ei-e">' + G.filter(da).map(z).join('') + '</div>' +
    (a.anz ? '<p class="ei-a">' + esc(a.anz.frage) + '</p><div class="seg ei-n" role="group" aria-label="' + esc(a.anz.frage) + '">' + a.anz.namen.map(function (n, i) { return '<button type="button" data-n="' + i + '">' + esc(n) + '</button>'; }).join('') + '</div><div class="ei-e">' + G.filter(function (g) { return !da(g); }).map(z).join('') + '</div>' : '') +
    '<div class="ei-e">' + (a.zeichen || []).map(function (c) { return '<button type="button" class="btn o ei-w" data-c="' + c + '" aria-label="' + ({ '√': 'Wurzelzeichen', '∞': 'Unendlich', '^': 'Hoch', 'π': 'Pi' }[c] || 'hoch 2') + ' einfügen">' + ({ '²': 'x²', '^': 'xⁿ' }[c] || c) + '</button>'; }).join('') + '<button class="btn ei-p" type="submit">' + knopf + '</button></div></form>' +
    (a.hinweis ? '<p class="ei-h">' + a.hinweis + '</p>' : '');
}
/* wie viele Felder sind zu sehen, wenn n gewählt ist? */
function sichtbar(a, n) { return a.felder ? a.felder.filter(function (f) { return !f.ab || f.ab <= n; }).length : n; }
function lesbar(a, i, x) { var f = a.felder && a.felder[i]; return f && f.lies ? !!f.lies(x) : !f || f.art === 'zahl' ? !!lies(x) : f.art === 'wahl' || !!liesTerm(x); }
function antwortText(a, n, w) {                             // Antwort als Text für die Auswertung
  if (!a.felder) return n || w.length ? w.join(' und ').replace(/-/g, '−') : 'Keine ' + a.wort;
  var T = gruppen(a).filter(function (g) { return g[0] < w.length; }).map(function (g) { return g.map(function (i) { var f = a.felder[i]; return (f.vor || '') + (w[i].trim() || '…').replace(/-/g, '−') + (f.nach || ''); }).join('').replace(/(nach)(?=[a-z])/, '$1 '); });
  if (a.anz && n === 0) T.push(a.anz.keine);
  return T.join(', ');
}

/* Eingabefelder: Anzahl der Lösungen wählen, dann die Zahlen eintippen. Gemeinsam für Üben und Testen.
   Am Anfang ist keine Anzahl gewählt (n = null), eine Vorauswahl würde wie ein Hinweis wirken */
function felder(a, knopf) {
  if (a.felder) return eigene(a, knopf);
  var W = a.wort, viele = W === 'Lösung' ? 'Lösungen' : 'Nullstellen';
  var max = a.max || 2, wahl = []; for (var n = max; n >= 0; n--) wahl.push(n);
  return '<form autocomplete="off" novalidate>' + (max > 2 ? '<p class="ei-a">Wie viele ' + viele + ' gibt es?</p>' : '') + '<div class="seg" role="group" aria-label="Wie viele ' + viele + ' gibt es?">' +
    (max > 2 ? wahl.slice().reverse() : wahl).map(function (n) { return '<button type="button" data-n="' + n + '">' + (max > 2 ? n || 'keine' : ['Keine ' + W, 'Eine ' + W, 'Zwei ' + viele][n]) + '</button>'; }).join('') + '</div>' +
    '<div class="ei-e">' + wahl.filter(Boolean).reverse().map(function (i) { return '<label><i>x</i><sub>' + i + '</sub> = <input type="text" inputmode="text" autocapitalize="off" spellcheck="false" maxlength="24" aria-label="x ' + i + '"></label>'; }).join('') +
    (a.wurzel ? '<button type="button" class="btn o ei-w" aria-label="Wurzelzeichen einfügen">√</button>' : '') + '<button class="btn ei-p" type="submit">' + knopf + '</button></div></form>' +
    '<p class="ei-h">' + a.hinweis + '</p>';
}
function verbinde(a, form, vor, ab) {                          // vor: { n, w: [Text, …] }
  var fe = [].slice.call(form.querySelectorAll('input')), zuletzt = fe[0], F = { fe: fe, n: vor ? vor.n : a.felder && !a.anz ? 0 : null, zu: false }, seg = form.querySelector(a.felder ? '.ei-n' : '.seg');
  F.werte = function () { return fe.slice(0, sichtbar(a, F.n)).map(function (f) { return f.value; }); };
  F.wahl = function () {
    if (seg) seg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.n === F.n); });
    if (a.felder) {
      form.querySelectorAll('[data-ab]').forEach(function (g) { g.hidden = +g.dataset.ab > F.n; });
      form.querySelectorAll('.ei-o').forEach(function (o) { var v = o.querySelector('input').value; o.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); });
      return;
    }
    form.querySelectorAll('label').forEach(function (l, i) { l.hidden = i >= F.n; });
    form.querySelector('label sub').hidden = F.n === 1;
    form.querySelectorAll('.ei-w').forEach(function (w) { w.hidden = !F.n; });
  };
  fe.forEach(function (f, i) { if (vor) f.value = vor.w[i] || ''; f.onfocus = function () { zuletzt = f; }; });
  form.querySelectorAll('.ei-o').forEach(function (o) { o.onclick = function (e) { var b = e.target.closest('button'); if (b && !F.zu) { o.querySelector('input').value = b.dataset.v; F.wahl(); } }; });
  if (zuletzt && zuletzt.type === 'hidden') zuletzt = fe.filter(function (f) { return f.type !== 'hidden'; })[0];
  if (seg) seg.onclick = function (e) { var b = e.target.closest('button'); if (b && !F.zu) { F.n = +b.dataset.n; F.wahl(); var f = fe.filter(function (f) { return f.offsetParent && !f.value; })[0]; if (f && feinzeiger()) f.focus({ preventScroll: true }); } };
  form.querySelectorAll('.ei-w').forEach(function (w) { w.onclick = function () { zuletzt.setRangeText(w.dataset.c || '√', zuletzt.selectionStart, zuletzt.selectionEnd, 'end'); zuletzt.focus(); }; });
  form.onsubmit = function (e) { e.preventDefault(); if (!F.zu) ab(); };
  F.wahl(); return F;
}
var feinzeiger = function () { return window.matchMedia('(pointer:fine)').matches; };
/* erstes sichtbares Feld, sonst der erste Knopf zur Anzahl der Lösungen */
var vorn = function (F, box, opt) { var f = F.fe.filter(function (f) { return f.offsetParent; })[0] || box.querySelector('form button'); if (f && feinzeiger()) f.focus(opt); };
var unlesbar = function (x, f) { return f && f.unlesbar ? f.unlesbar : f && f.art === 'term' ? 'Das kann ich nicht lesen. Schreibe den Term zum Beispiel so: -2(x-3)^2+1. Statt ^2 kannst du auch den Knopf x² nehmen.' : /^\s*[-−–]?\s*\d+\s+\d+\s*\/\s*\d+\s*$/.test(x) ? 'Schreibe eine gemischte Zahl als Bruch oder als Dezimalzahl, zum Beispiel 3/2 oder 1,5 statt 1 1/2.' : /±|\+\/?-/.test(x) ? 'Schreibe jede Lösung einzeln in ein eigenes Feld, also einmal mit plus und einmal mit minus.' : 'Das kann ich nicht lesen. Schreibe nur die Zahl, zum Beispiel -4 oder 2,5 oder 3/2.'; };
var zeilen = function (KM, t) { return t.split('\n').map(function (z) { return '<p>' + KM(z) + '</p>'; }).join(''); };

var KNOPF = ['Tipp zeigen', 'Genauer erklären', 'Ganzen Lösungsweg zeigen'];
function start(opt) {
  var box = opt.box, nr = 0, gut = 0, a, F, stufe, diag, fertig, status, form;
  var q = function (s) { return box.querySelector(s); };
  function neu() {
    a = opt.neu(); nr++; stufe = 0; fertig = false; status = ''; diag = opt.pruefe(a, null, []);
    box.innerHTML = '<div class="ei-k"><span>Aufgabe ' + nr + '</span><span class="ei-z"></span></div>' +
      '<p class="ei-t">' + a.text + '</p><div class="ei-f">' + a.formel + '</div>' + felder(a, 'Prüfen') + '<div class="ei-r" aria-live="polite"></div><div class="ei-b"></div>';
    form = q('form'); F = verbinde(a, form, null, pruefen); zeig();
    if (nr > 1) vorn(F, box);
  }
  function pruefen() {
    if (F.n === null) { status = 'Wähle zuerst aus, wie viele es gibt.'; zeig(); return; }
    var ein = F.werte(), leer = ein.findIndex(function (x) { return !x.trim(); }), un = ein.findIndex(function (x, i) { return x.trim() && !lesbar(a, i, x); });
    if (leer >= 0 || un >= 0) {
      status = leer >= 0 ? (a.felder ? (ein.length === 1 ? (a.felder[0].art === 'wahl' ? 'Wähle zuerst eine Antwort aus.' : 'Trage zuerst deine Antwort ein.') : 'Es fehlt noch etwas. Fülle alle Felder aus.') : F.n > 1 ? 'Trage in ' + (F.n === 2 ? 'beide' : 'alle') + ' Felder eine Zahl ein. Gibt es weniger Lösungen, wähle es oben aus.' : 'Trage zuerst deine Zahl ein.') : unlesbar(ein[un], a.felder && a.felder[un]);
      F.fe[leer >= 0 ? leer : un].focus(); zeig(); return;
    }
    var d = opt.pruefe(a, F.n, ein);
    if (d.hinweis) status = d.hinweis;
    else if (d.ok) { if (stufe < 3) gut++; fertig = true; diag = d; status = ''; }
    else { if (d.art !== diag.art) stufe = 0; diag = d; status = d.text; }
    zeig();
  }
  function zeig() {
    q('.ei-z').textContent = gut ? 'Richtig gelöst: ' + gut : '';
    var h = '', Z = zeilen.bind(null, opt.KM);
    if (diag.ok) h = '<p class="ei-ok">Richtig!' + (diag.text ? ' ' + opt.KM(diag.text) : '') + '</p>';
    else if (status) h = '<div class="ei-s">' + Z(status) + '</div>';
    if (!diag.ok && stufe > 0) h += '<div class="ei-x"><b>Tipp</b>' + Z(diag.tipp) + '</div>';
    if (!diag.ok && stufe > 1) h += '<div class="ei-x"><b>Genauer</b>' + Z(diag.erkl) + '</div>';
    if (stufe > 2) h += '<div class="out"><h4>Lösungsweg</h4><div class="sol">' + opt.loesung(a) + '</div></div>';
    q('.ei-r').innerHTML = h; F.zu = fertig;
    form.querySelectorAll('input,button').forEach(function (e) { e.disabled = fertig; });
    q('.ei-b').innerHTML = (fertig ? '<button type="button" class="btn" data-b="neu">Nächste Aufgabe</button>' + (stufe < 3 ? '<button type="button" class="btn o" data-b="weg">Lösungsweg ansehen</button>' : '') :
      '<button type="button" class="btn o" data-b="hilfe">' + KNOPF[stufe] + '</button><button type="button" class="btn o" data-b="neu">Andere Aufgabe</button>');
    if (fertig) q('[data-b=neu]').focus({ preventScroll: true });
  }
  box.onclick = function (e) {
    if (e.target.closest('[data-n]') && status) { status = ''; zeig(); return; }      // „Wähle zuerst aus“ ist erledigt
    var b = e.target.closest('[data-b]'); if (!b) return;
    if (b.dataset.b === 'neu') return neu();
    if (b.dataset.b === 'weg') stufe = 3; else { stufe++; if (stufe === 3) { fertig = true; status = ''; } }
    zeig(); if (!fertig) q('[data-b=hilfe]').focus({ preventScroll: true });
  };
  return { neu: neu, null: function () { nr = gut = 0; neu(); } };
}

/* Antwort im Test bewerten: ant = { n, w: [Text, Text] } -> { stand: 'leer' | 'ok' | 'fast' | 'falsch', halb: ein Feld ist noch leer, d: Ergebnis von pruefe, w: Eingaben } */
function werte(pruefe, a, ant) {
  if (a.felder) {
    var W = ant ? ant.w.slice(0, sichtbar(a, ant.n)).map(function (x) { return x || ''; }) : [];
    if (!ant || ((W.length || ant.n === null) && W.every(function (x) { return !x.trim(); }))) return { stand: 'leer', w: W };
    var D = pruefe(a, ant.n, W); return { stand: D.ok ? 'ok' : D.hinweis ? 'fast' : 'falsch', halb: !D.ok && W.some(function (x) { return !x.trim(); }), d: D, w: W };
  }
  var w = ant ? ant.w.slice(0, ant.n).filter(function (x) { return x && x.trim(); }) : [];
  if (!ant || ant.n === null || (ant.n > 0 && !w.length)) return { stand: 'leer', w: w };
  var d = pruefe(a, w.length, w);
  return { stand: d.ok ? 'ok' : d.hinweis ? 'fast' : 'falsch', halb: !d.ok && w.length < ant.n, d: d, w: w };
}
/* Test: alle Aufgaben ohne Hilfe, Auswertung erst am Ende. opt wie bei start, dazu
     aufgaben()             alle Aufgaben des Tests
     titel(), kurz          Überschrift und Text vor dem Start
     laeuft(ja)             Einstellungen sperren, solange der Test läuft
     thema(aufgabe, art)    was bei diesem Fehler zu üben ist (Text) oder null
     blatt(aufgabe)         freiwillig: öffnet das Übungsblatt dazu, dann steht bei jedem Thema ein Knopf. Auch leere Aufgaben zählen dann als „zu üben“
     ergebnis([{ a, stand }])  freiwillig, einmal nach der Abgabe: stand ist ok, fast, falsch oder leer
     danach: [[Knopf, Funktion], …]  Wege nach der Auswertung */
function test(opt) {
  var box = opt.box, L, A, i, F, phase, meldung, sicher, Z = zeilen.bind(null, opt.KM);
  var q = function (s) { return box.querySelector(s); };
  var stand = function (k) { return werte(opt.pruefe, L[k], A[k]); };
  function anfang() { phase = 'start'; opt.laeuft(false); zeig(); }
  function los() { L = opt.aufgaben(); A = []; i = 0; phase = 'lauf'; meldung = ''; sicher = false; opt.laeuft(true); zeig(); hin(); }
  function hin() { box.scrollIntoView({ block: 'nearest' }); vorn(F, box, { preventScroll: true }); }
  function merke() {                                        // false: eine Zahl ist nicht lesbar
    var un = F.werte().findIndex(function (x, k) { return x.trim() && !lesbar(L[i], k, x); });
    A[i] = { n: F.n, w: F.fe.map(function (f) { return f.value; }) };
    if (un >= 0) { meldung = unlesbar(F.werte()[un], L[i].felder && L[i].felder[un]); zeig(); F.fe[un].focus(); return false; }
    meldung = ''; return true;
  }
  function geh(k) { if (!merke()) return; sicher = false; i = k; zeig(); hin(); }
  function weiter() { if (i < L.length - 1) geh(i + 1); else abgeben(); }
  function abgeben() {                                      // geht von jeder Aufgabe aus
    if (!merke()) return;
    var nr = function (ja) { return L.map(function (a, k) { return k + 1; }).filter(function (k) { return ja(stand(k - 1)); }); };
    var o = nr(function (s) { return s.stand === 'leer'; }), h = nr(function (s) { return s.halb; });
    if ((o.length || h.length) && !sicher) {
      sicher = true; meldung = (!o.length ? '' : o.length === 1 ? 'Aufgabe ' + o[0] + ' ist noch leer. ' : 'Diese Aufgaben sind noch leer: ' + o.join(', ') + '. ') +
        (!h.length ? '' : h.length === 1 ? 'Bei Aufgabe ' + h[0] + ' fehlt noch ein Teil der Antwort. ' : 'Bei diesen Aufgaben fehlt noch ein Teil der Antwort: ' + h.join(', ') + '. ') + 'Du kannst sie noch lösen oder den Test so abgeben.';
      zeig(); return;
    }
    phase = 'aus'; opt.laeuft(false); if (opt.ergebnis) opt.ergebnis(L.map(function (a, k) { return { a: a, stand: stand(k).stand }; })); zeig(); box.scrollIntoView({ block: 'start' }); q('h2').focus({ preventScroll: true });
  }
  function aufgabe() {
    var a = L[i], letzte = i === L.length - 1, ab = sicher ? 'Trotzdem abgeben' : 'Test abgeben';
    box.innerHTML = '<nav class="te-n" aria-label="Aufgaben des Tests">' + L.map(function (x, k) {
      var da = k !== i && stand(k).stand !== 'leer';
      return '<button type="button" data-k="' + k + '"' + (da ? ' class="da"' : '') + (k === i ? ' aria-current="step"' : '') + ' aria-label="Aufgabe ' + (k + 1) + (da ? ', beantwortet' : '') + '">' + (k + 1) + '</button>';
    }).join('') + '</nav><div class="ei-k"><span>Aufgabe ' + (i + 1) + ' von ' + L.length + '</span></div><p class="ei-t">' + a.text + '</p><div class="ei-f">' + a.formel + '</div>' +
      felder(a, letzte ? ab : 'Weiter') + '<div class="ei-r" aria-live="polite">' + (meldung ? '<div class="ei-s">' + Z(meldung) + '</div>' : '') + '</div>' +
      '<div class="ei-b">' + (letzte ? '' : '<button type="button" class="btn o" data-b="fertig">' + ab + '</button>') + '<button type="button" class="btn o" data-b="ab">Test abbrechen</button></div>';
    F = verbinde(a, q('form'), A[i], weiter);
  }
  var NAME = { ok: 'Richtig', fast: 'Fast richtig', falsch: 'Noch nicht richtig', leer: 'Keine Antwort' };
  function auswertung() {
    var E = L.map(function (a, k) { return stand(k); }), gut = E.filter(function (e) { return e.stand === 'ok'; }).length, T = [];
    E.forEach(function (e, k) { var t = (e.stand === 'falsch' || opt.blatt && e.stand === 'leer') && opt.thema(L[k], e.d && e.d.art); if (t && !T.some(function (x) { return x.t === t; })) T.push({ t: t, k: k }); });
    box.innerHTML = '<h2 tabindex="-1">' + gut + ' von ' + L.length + ' richtig</h2>' + (gut === L.length ? '<p>Alles richtig, das sitzt.</p>' : '') +
      (T.length ? '<div class="ei-x"><b>Das übst du am besten noch einmal</b><ul' + (opt.blatt ? ' class="te-u"' : '') + '>' + T.map(function (x) { return '<li>' + opt.KM(x.t) + (opt.blatt ? '<button type="button" class="btn o" data-u="' + x.k + '">Übungsblatt öffnen</button>' : '') + '</li>'; }).join('') + '</ul></div>' : '') +
      L.map(function (a, k) {
        var e = E[k];
        return '<section class="te-a ' + e.stand + '"><div class="te-k"><b>Aufgabe ' + (k + 1) + '</b><span>' + NAME[e.stand] + '</span></div><div class="te-f">' + (a.kurz || a.formel) + '</div>' +
          (e.stand === 'leer' ? '' : '<p>Deine Antwort: <b class="te-w" data-w="' + k + '"></b></p>') +
          (e.halb ? '<p>Hier fehlt noch ein Teil der Antwort.</p>' : '') +
          (e.stand === 'fast' ? Z(e.d.hinweis) : e.stand === 'falsch' ? '<div class="ei-x"><b>Schau hier noch einmal hin</b>' + Z(e.d.erkl) + '</div>' : '') +
          '<details><summary>Lösungsweg</summary><div class="out"><div class="sol">' + opt.loesung(a) + '</div></div></details></section>';
      }).join('') +
      '<div class="ei-b"><button type="button" class="btn" data-b="los">Neuer Test</button>' + opt.danach.map(function (d, k) { return '<button type="button" class="btn o" data-d="' + k + '">' + d[0] + '</button>'; }).join('') + '</div>';
    box.querySelectorAll('.te-w').forEach(function (b) { var k = +b.dataset.w; b.textContent = antwortText(L[k], A[k].n, E[k].w); b.innerHTML = b.innerHTML.replace(/S_y/g, 'S<sub>y</sub>'); });   // Eingaben nur als Text einsetzen
  }
  function zeig() {
    if (phase === 'lauf') aufgabe(); else if (phase === 'aus') auswertung();
    else box.innerHTML = '<h2 tabindex="-1">' + opt.titel() + '</h2><p>' + opt.kurz + '</p><div class="ei-b"><button type="button" class="btn" data-b="los">Test starten</button></div>';
  }
  box.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k !== undefined) geh(+b.dataset.k);
    else if (b.dataset.u !== undefined) opt.blatt(L[+b.dataset.u]);
    else if (b.dataset.d !== undefined) opt.danach[+b.dataset.d][1]();
    else if (b.dataset.b === 'los') los();
    else if (b.dataset.b === 'fertig') abgeben();
    else if (b.dataset.b === 'ab') anfang();
  };
  return { null: anfang, laeuft: function () { return phase === 'lauf'; }, fertig: function () { return phase === 'aus'; } };
}

return { lies: lies, liesTerm: liesTerm, liesFunktion: liesFunktion, lesbar: lesbar, antwortText: antwortText, start: start, test: test, werte: werte };
})();
if (typeof module !== 'undefined') module.exports = MTI;
