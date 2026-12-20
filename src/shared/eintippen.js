/* mathe-tonak · Baustein „Antwort eintippen“ (MTI): „Üben am Bildschirm“, eine Aufgabe nach der anderen.
   lies(text)  liest eine Schülereingabe: 3 · -2,5 · 3/2 · 2+√3 · 2-wurzel(3) · x=4
               -> { v: Zahlenwert, einfach: fertige Zahl oder Bruch, wurzel: enthält √, stellen: Nachkommastellen } oder null
   start(opt)  Oberfläche mit Hilfe in vier Stufen: stimmt noch nicht -> Tipp -> Fehlerstelle -> ganzer Lösungsweg.
   Das Thema liefert in opt:
     box      Element, in das die Aufgabe kommt
     KM       Text mit $Formel$ -> HTML
     neu()    neue Aufgabe { text, formel (HTML), wort: 'Lösung'|'Nullstelle', hinweis, wurzel: Knopf √ zeigen }
     pruefe(aufgabe, anzahl, [Eingabe, …])   anzahl null = noch nichts eingegeben
              -> { ok, art, text, tipp, erkl }  oder  { hinweis: Text } (Zahl stimmt, nur die Form noch nicht; kostet nichts)
     loesung(aufgabe)  Lösungsweg als HTML
   Es wird nichts gespeichert und nichts verschickt. */
var MTI = (function () {
'use strict';

function lies(text) {
  var s = String(text === undefined || text === null ? '' : text).toLowerCase().replace(/[−–]/g, '-').trim();
  if (/\d\s+\d/.test(s)) return null;                      // „1 1/2“ nicht als 11/2 lesen
  s = s.replace(/\s+/g, '').replace(/^x[₁₂12]?=/, '').replace(/wurzel|sqrt/g, '√').replace(/[·×]/g, '*').replace(/:/g, '/').replace(/,/g, '.');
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

var KNOPF = ['Tipp zeigen', 'Genauer erklären', 'Ganzen Lösungsweg zeigen'];
function start(opt) {
  var box = opt.box, nr = 0, gut = 0, a, anz, stufe, diag, fertig, status, form;
  var q = function (s) { return box.querySelector(s); };
  var zeilen = function (t) { return t.split('\n').map(function (z) { return '<p>' + opt.KM(z) + '</p>'; }).join(''); };
  function neu() {
    a = opt.neu(); nr++; anz = 2; stufe = 0; fertig = false; status = ''; diag = opt.pruefe(a, null, []);
    var W = a.wort, idx = ['₁', '₂'];
    box.innerHTML = '<div class="ei-k"><span>Aufgabe ' + nr + '</span><span class="ei-z"></span></div>' +
      '<p class="ei-t">' + a.text + '</p><div class="ei-f">' + a.formel + '</div>' +
      '<form autocomplete="off" novalidate><div class="seg" role="group" aria-label="Wie viele ' + (W === 'Lösung' ? 'Lösungen' : 'Nullstellen') + ' gibt es?">' +
      [2, 1, 0].map(function (n) { return '<button type="button" data-n="' + n + '">' + ['Keine ' + W, 'Eine ' + W, W === 'Lösung' ? 'Zwei Lösungen' : 'Zwei Nullstellen'][n] + '</button>'; }).join('') + '</div>' +
      '<div class="ei-e">' + idx.map(function (x, i) { return '<label><i>x</i><sub>' + (i + 1) + '</sub> = <input type="text" inputmode="text" autocapitalize="off" spellcheck="false" maxlength="24" aria-label="x ' + (i + 1) + '"></label>'; }).join('') +
      (a.wurzel ? '<button type="button" class="btn o ei-w" aria-label="Wurzelzeichen einfügen">√</button>' : '') + '<button class="btn ei-p" type="submit">Prüfen</button></div></form>' +
      '<p class="ei-h">' + a.hinweis + '</p><div class="ei-r" aria-live="polite"></div><div class="ei-b"></div>';
    form = q('form');
    var fe = form.querySelectorAll('input'), zuletzt = fe[0];
    fe.forEach(function (f) { f.onfocus = function () { zuletzt = f; }; });
    form.querySelector('.seg').onclick = function (e) { var b = e.target.closest('button'); if (b && !fertig) { anz = +b.dataset.n; wahl(); } };
    if (a.wurzel) q('.ei-w').onclick = function () { zuletzt.setRangeText('√', zuletzt.selectionStart, zuletzt.selectionEnd, 'end'); zuletzt.focus(); };
    form.onsubmit = function (e) { e.preventDefault(); if (!fertig) pruefen(fe); };
    wahl(); zeig();
    if (nr > 1 && window.matchMedia('(pointer:fine)').matches) fe[0].focus();
  }
  function wahl() {
    form.querySelectorAll('.seg button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.n === anz); });
    form.querySelectorAll('label').forEach(function (l, i) { l.hidden = i >= anz; });
    form.querySelector('label sub').hidden = anz === 1;
  }
  function pruefen(fe) {
    var ein = [].slice.call(fe, 0, anz).map(function (f) { return f.value; });
    var leer = ein.findIndex(function (x) { return !x.trim(); }), un = ein.findIndex(function (x) { return x.trim() && !lies(x); });
    if (leer >= 0 || un >= 0) {
      status = leer >= 0 ? (anz === 2 ? 'Trage in beide Felder eine Zahl ein. Gibt es weniger Lösungen, wähle es oben aus.' : 'Trage zuerst deine Zahl ein.') : 'Das kann ich nicht lesen. Schreibe nur die Zahl, zum Beispiel -4 oder 2,5 oder 3/2.';
      fe[leer >= 0 ? leer : un].focus(); zeig(); return;
    }
    var d = opt.pruefe(a, anz, ein);
    if (d.hinweis) status = d.hinweis;
    else if (d.ok) { if (stufe < 3) gut++; fertig = true; diag = d; status = ''; }
    else { if (d.art !== diag.art) stufe = 0; diag = d; status = d.text; }
    zeig();
  }
  function zeig() {
    q('.ei-z').textContent = gut ? 'Richtig gelöst: ' + gut : '';
    var h = '';
    if (diag.ok) h = '<p class="ei-ok">Richtig!' + (diag.text ? ' ' + opt.KM(diag.text) : '') + '</p>';
    else if (status) h = '<div class="ei-s">' + zeilen(status) + '</div>';
    if (!diag.ok && stufe > 0) h += '<div class="ei-x"><b>Tipp</b>' + zeilen(diag.tipp) + '</div>';
    if (!diag.ok && stufe > 1) h += '<div class="ei-x"><b>Genauer</b>' + zeilen(diag.erkl) + '</div>';
    if (stufe > 2) h += '<div class="out"><h4>Lösungsweg</h4><div class="sol">' + opt.loesung(a) + '</div></div>';
    q('.ei-r').innerHTML = h;
    form.querySelectorAll('input,button').forEach(function (e) { e.disabled = fertig; });
    q('.ei-b').innerHTML = (fertig ? '<button type="button" class="btn" data-b="neu">Nächste Aufgabe</button>' + (stufe < 3 ? '<button type="button" class="btn o" data-b="weg">Lösungsweg ansehen</button>' : '') :
      '<button type="button" class="btn o" data-b="hilfe">' + KNOPF[stufe] + '</button><button type="button" class="btn o ei-n" data-b="neu">Andere Aufgabe</button>');
    if (fertig) q('[data-b=neu]').focus({ preventScroll: true });
  }
  box.onclick = function (e) {
    var b = e.target.closest('[data-b]'); if (!b) return;
    if (b.dataset.b === 'neu') return neu();
    if (b.dataset.b === 'weg') stufe = 3; else { stufe++; if (stufe === 3) { fertig = true; status = ''; } }
    zeig();
  };
  return { neu: neu, null: function () { nr = gut = 0; neu(); } };
}

return { lies: lies, start: start };
})();
if (typeof module !== 'undefined') module.exports = MTI;
