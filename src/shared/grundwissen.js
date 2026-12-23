/* mathe-tonak · Grundfertigkeiten zum Nachschlagen: unterstrichene Wörter in Aufgabe, Kasten und Hilfe öffnen ein kleines
   Fenster mit Erklärung, Beispiel und Übung (Paul, 22.12.2026). Aussehen in shared/grundwissen.css, braucht MTT und MTC.
   Welche Wörter bei welchem Aufgabentyp unterstrichen sind, legt das Thema fest (grundwissen.js des Themas):
     { D38: { wort: /…/, karte: d => 'klammern' } }
   Nur am Bildschirm: Die Wörter stehen als <span> auf dem Blatt, unterstrichen wird nur über #pages, .help und das Fenster.
   Terme in der Schreibweise von shared/terme.js, damit test/shared/grundwissen.js jede Zeile nachrechnen kann. */
var MTW = (function () {
'use strict';
var TT = typeof MTT !== 'undefined' ? MTT : require('./terme.js');
var pm = function (a) { return (a < 0 ? ' - ' : ' + ') + Math.abs(a); };
var glied = function (a) { return (a < 0 ? ' - ' : ' + ') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + 'x'; };
var nz = function (R, m) { return R.sign() * R.int(1, m); };

function zweiKlammern(p, q, r) {
  var P = p === 1 ? '' : p, s = p * r + q;
  return { auftrag: 'Multipliziere aus und fasse zusammen.', qs: '(' + P + 'x' + pm(q) + ')(x' + pm(r) + ')',
    ss: [P + 'x^{2}' + glied(p * r) + glied(q) + pm(q * r), P + 'x^{2}' + (s ? glied(s) : '') + pm(q * r)] };
}
/* titel, kurz (Sätze), bsp: [{ auftrag, qs, ss, satz (je Zeile einer) }], ueben(R, k), typ = Aufgabentyp im Thema Terme, gesetze = alle Potenzgesetze zeigen */
var KARTEN = {
  klammer: { titel: 'Ausmultiplizieren', typ: 'T3', kurz: ['Ausmultiplizieren heißt: Du löst die Klammer auf. Multipliziere dazu den Faktor vor der Klammer mit jedem Summanden in der Klammer.'],
    bsp: [{ auftrag: 'Multipliziere aus.', qs: '7x(x - 2)', ss: ['7x * x - 7x * 2', '7x^{2} - 14x'], satz: ['Multipliziere $7x$ mit $x$ und mit $2$. Das Minus bleibt stehen.', 'Rechne beide Produkte aus.'] }],
    ueben: function (R) { var a = R.int(2, 9), b = nz(R, 9); return { auftrag: 'Multipliziere aus.', qs: a + 'x(x' + pm(b) + ')', ss: [a + 'x * x' + (b < 0 ? ' - ' : ' + ') + a + 'x * ' + Math.abs(b), a + 'x^{2}' + glied(a * b)] }; } },
  klammern: { titel: 'Ausmultiplizieren', typ: 'T4', kurz: ['Ausmultiplizieren heißt: Du löst die Klammern auf. Multipliziere dazu jeden Summanden der ersten Klammer mit jedem Summanden der zweiten.', 'Das Vorzeichen gehört immer dazu.'],
    bsp: [{ auftrag: 'Multipliziere aus und fasse zusammen.', qs: '(x + 10)(x - 2)', ss: ['x * x - x * 2 + 10 * x - 10 * 2', 'x^{2} - 2x + 10x - 20', 'x^{2} + 8x - 20'],
      satz: ['Erst $x$ mit beiden Summanden der zweiten Klammer, dann $10$ mit beiden.', 'Rechne die vier Produkte aus.', 'Fasse $-2x$ und $10x$ zusammen.'] }],
    ueben: function (R) { return zweiKlammern(1, nz(R, 9), nz(R, 9)); } },
  klammern2: { titel: 'Ausmultiplizieren', typ: 'T4', kurz: ['Ausmultiplizieren heißt: Du löst die Klammern auf. Multipliziere dazu jeden Summanden der ersten Klammer mit jedem Summanden der zweiten.', 'Das Vorzeichen gehört immer dazu.'],
    bsp: [{ auftrag: 'Multipliziere aus und fasse zusammen.', qs: '(6x + 1)(x - 2)', ss: ['6x * x - 6x * 2 + 1 * x - 1 * 2', '6x^{2} - 12x + x - 2', '6x^{2} - 11x - 2'],
      satz: ['Erst $6x$ mit beiden Summanden der zweiten Klammer, dann $1$ mit beiden.', 'Rechne die vier Produkte aus.', 'Fasse $-12x$ und $x$ zusammen.'] }],
    ueben: function (R) { return zweiKlammern(R.int(2, 5), nz(R, 9), nz(R, 9)); } },
  bruch: { titel: 'Potenzgesetze: Bruch als Potenz', typ: 'T10', gesetze: true, kurz: ['Ein Bruch mit einer Potenz im Nenner lässt sich ohne Bruch schreiben: $\\frac{1}{x^n}=x^{-n}$. Der Exponent wird dabei negativ.'],
    bsp: [{ auftrag: 'Schreibe als Potenz.', qs: 'frac(3, x^{5})', ss: ['3 * frac(1, x^{5})', '3x^{-5}'], satz: ['Ziehe die $3$ als Faktor vor den Bruch.', 'Schreibe den Bruch als Potenz. Die $3$ bleibt stehen.'] }],
    ueben: function (R, k) {
      var a = R.int(2, 9), n = R.int(2, 7), b = 'frac(' + a + ', x^{' + n + '})', p = a + 'x^{-' + n + '}';
      return k % 2 ? { auftrag: 'Schreibe als Bruch.', qs: p, ss: [b] } : { auftrag: 'Schreibe als Potenz.', qs: b, ss: [p] };
    } },
  teilen: { titel: 'Potenzgesetze: Potenzen teilen', typ: 'T10', gesetze: true, kurz: ['Beim Teilen ziehst du die Exponenten voneinander ab: $\\frac{x^m}{x^n}=x^{m-n}$.', 'Steht im Zähler nur eine Zahl, wird der Exponent negativ: $\\frac{1}{x^n}=x^{-n}$.'],
    bsp: [{ auftrag: 'Schreibe ohne Bruch.', qs: 'frac(x^{9} + 6, x^{4})', ss: ['frac(x^{9}, x^{4}) + frac(6, x^{4})', 'x^{9 - 4} + 6x^{-4}', 'x^{5} + 6x^{-4}'],
      satz: ['Teile jeden Summanden im Zähler durch den Nenner.', 'Ziehe die Exponenten ab. Schreibe den zweiten Bruch als Potenz.', 'Rechne den Exponenten aus.'] }],
    ueben: function (R) {
      var n = R.int(2, 5), m = n + R.int(2, 4), a = R.int(2, 9), N = 'x^{' + n + '}';
      return { auftrag: 'Schreibe ohne Bruch.', qs: 'frac(x^{' + m + '} + ' + a + ', ' + N + ')', ss: ['frac(x^{' + m + '}, ' + N + ') + frac(' + a + ', ' + N + ')', 'x^{' + (m - n) + '} + ' + a + 'x^{-' + n + '}'] };
    } },
  wurzel: { titel: 'Potenzgesetze: Wurzel als Potenz', typ: 'T12', gesetze: true, kurz: ['Eine Wurzel ist eine Potenz mit einem Bruch im Exponenten: $\\sqrt{x}=x^{\\frac{1}{2}}$ und $\\sqrt[3]{x}=x^{\\frac{1}{3}}$.', 'Ein negativer Exponent bringt die Wurzel in den Nenner.'],
    bsp: [{ auftrag: 'Schreibe als Potenz.', qs: '5 * root(3, x)', ss: ['5x^{frac(1,3)}'], satz: ['Bei der dritten Wurzel steht die $3$ im Nenner des Exponenten.'] },
      { auftrag: 'Schreibe mit Wurzel.', qs: 'x^{-frac(1,3)}', ss: ['frac(1, x^{frac(1,3)})', 'frac(1, root(3, x))'], satz: ['Das Minus im Exponenten bringt die Potenz in den Nenner.', 'Der Exponent $\\frac{1}{3}$ ist die dritte Wurzel.'] }],
    ueben: function (R, k) {
      var a = R.int(2, 9), n = R.int(4, 7), p = 'x^{frac(1,' + n + ')}', w = 'root(' + n + ', x)';
      return k % 2 ? { auftrag: 'Schreibe mit Wurzel.', qs: a + 'x^{-frac(1,' + n + ')}', ss: ['frac(' + a + ', ' + p + ')', 'frac(' + a + ', ' + w + ')'] } : { auftrag: 'Schreibe als Potenz.', qs: a + ' * ' + w, ss: [a + p] };
    } }
};
var GESETZE = [['Mal', 'x^m\\cdot x^n=x^{m+n}'], ['Geteilt', '\\frac{x^m}{x^n}=x^{m-n}'], ['Potenz einer Potenz', '(x^m)^n=x^{m\\cdot n}'], ['Negativer Exponent', 'x^{-n}=\\frac{1}{x^n}'], ['Wurzel', '\\sqrt[n]{x}=x^{\\frac{1}{n}}'], ['Exponent Null', 'x^0=1']];

/* Übung Nr. k; nie derselbe Term wie in der Aufgabe, von der man kommt */
var glatt = function (s) { return s.replace(/\\cdot|\\left|\\right|[\s{}]/g, ''); };
function uebung(name, seed, k, aufgabe) {
  var R = TT.makeRng(seed), a = glatt(aufgabe || ''), u;
  do u = KARTEN[name].ueben(R, k); while (a.indexOf(glatt(TT.tex(u.qs))) >= 0);
  return u;
}
/* Blattnummer im Thema Terme: nur dieser Aufgabentyp, Basis, vier Aufgaben a) bis d) (Kodierung in themen/terme/gen.js, der Test vergleicht) */
function blattNr(name, seed) { return String((433 + TT.TIDX[KARTEN[name].typ] * 24) * 1225 + seed % 1225).padStart(6, '0'); }

/* Erstes passendes Wort im fertigen HTML unterstreichen */
function link(html, v, typ) {
  return v && v[typ] ? html.replace(v[typ].wort, function (w) { return '<span class="gw" data-gw="' + typ + '" role="button" tabindex="0" aria-haspopup="dialog">' + w + '</span>'; }) : html;
}

/* o: { v: Verweise des Themas, stufe(), KM, K, BASE, aufgabe(el): Text der Aufgabe } */
function init(o) {
  var dlg = document.createElement('dialog'), name, k, seed = function () { return Math.floor(Math.random() * 1e6); };
  dlg.className = 'film out gwf'; dlg.setAttribute('aria-labelledby', 'gwT'); document.body.appendChild(dlg);
  var zeilen = function (b) { return '<div class="sol">' + b.ss.map(function (z, i) { return '<div>' + o.K('=' + TT.tex(z)) + (b.satz ? '<small>' + o.KM(b.satz[i]) + '</small>' : '') + '</div>'; }).join('') + '</div>'; };
  var term = function (b) { return '<p>' + b.auftrag + '</p><div class="gt">' + o.K(TT.tex(b.qs)) + '</div>'; };
  var text = '';
  function neu() {
    var u = uebung(name, seed(), k++, text), e = dlg.querySelector('.gu');
    e.innerHTML = term(u) + '<div class="row"><button type="button" class="btn" data-g="l">Lösung zeigen</button> <button type="button" class="btn o" data-g="n">Neue Aufgabe</button></div><div class="gl" hidden>' + zeilen(u) + '</div>';
  }
  function open(el) {
    name = o.v[el.dataset.gw].karte(o.stufe()); k = 0; text = o.aufgabe(el.dataset.gw);
    var c = KARTEN[name], t = MTC.thema(2);
    dlg.innerHTML = '<div class="fi"><div class="fh"><h4 id="gwT">' + c.titel + '</h4><button type="button" class="btn o fx">Zurück zur Aufgabe</button></div>'
      + c.kurz.map(function (s) { return '<p>' + o.KM(s) + '</p>'; }).join('')
      + (c.gesetze ? '<details><summary>Alle Potenzgesetze</summary><dl>' + GESETZE.map(function (g) { return '<div><dt>' + g[0] + '</dt><dd>' + o.K(g[1]) + '</dd></div>'; }).join('') + '</dl></details>' : '')
      + '<h4>' + (c.bsp.length > 1 ? 'Beispiele' : 'Beispiel') + '</h4>' + c.bsp.map(function (b) { return term(b) + zeilen(b); }).join('')
      + '<h4>Selbst üben</h4><div class="gu"></div>'
      + '<p class="gb"><a target="_blank" rel="noopener" href="' + MTC.themaUrl(o.BASE, t, MTC.fmtNr(2, blattNr(name, seed()), t.version)) + '">Ganzes Übungsblatt dazu öffnen</a> (neuer Tab)</p></div>';
    neu(); dlg.showModal(); dlg.scrollTop = 0;
  }
  dlg.onclick = function (e) {
    var b = e.target.closest('button');
    if (e.target === dlg || b && b.classList.contains('fx')) return dlg.close();
    if (!b) return;
    if (b.dataset.g === 'n') { neu(); dlg.querySelector('[data-g=n]').focus(); }
    if (b.dataset.g === 'l') { var l = dlg.querySelector('.gl'); l.hidden = !l.hidden; b.textContent = l.hidden ? 'Lösung zeigen' : 'Lösung verbergen'; if (!l.hidden) l.scrollIntoView({ block: 'nearest' }); }
  };
  dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') e.stopPropagation(); });      // Esc schließt nur dieses Fenster, nicht auch die Hilfe
  // vor dem Klick auf die Aufgabe abfangen, sonst ginge zugleich die Hilfe auf
  document.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('.gw'); if (g) { e.stopPropagation(); e.preventDefault(); open(g); } }, true);
  document.addEventListener('keydown', function (e) { var g = e.target.closest && e.target.closest('.gw'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(g); } });
}
return { KARTEN: KARTEN, uebung: uebung, blattNr: blattNr, link: link, init: init };
})();
if (typeof module !== 'undefined') module.exports = MTW;
