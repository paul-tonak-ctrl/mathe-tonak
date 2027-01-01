/* mathe-tonak · Hilfe direkt am Blatt: „?“ neben den Aufgaben, Hilfefenster mit vier bis fünf Wegen, anklickbare Bilder.
   Aussehen in shared/hilfe.css. Braucht auf der Seite #pgwrap, #pages (Aufgaben tragen data-l="2a"), #hilfe, #hT, #hX, #chips, #card.

   MTH.init({
     fit, KM,                                // Blatt einpassen; Text mit $Formeln$ setzen
     items(): [{ l, … }],                    // Aufgaben des Blatts, l = Kennung wie in data-l
     view(x): {                              // was die Hilfe zu einer Aufgabe zeigt; fehlt ein Teil, fehlt auch sein Knopf
       head, typ,                            // Aufgabe (HTML), Zeile darunter
       expl: { e, s: […], a }, eh, note,     // Erklären lassen: Text, Überschrift, Zusatz (HTML)
       tip, n, step(k, done), shown(k, done, el),      // Lösung in Schritten: k von n Schritten zeigen; danach aufrufen
       fresh(), ex(e), exShown(e, el),       // Zweites Beispiel: neue Aufgabe, HTML, danach aufrufen
       whole(),                              // Ganzes Arbeitsblatt
       anim(el), animT },                    // Animation ansehen: im großen Fenster in el aufbauen (darf nachladen, gibt dann ein Promise zurück), Überschrift
     sheetClick(ereignis, x)                 // true = Klick auf dem Blatt ist schon verarbeitet
   });  MTH.reset() nach jedem neuen Blatt.
   MTH.film({ title, head, anim(el) })       Animation im großen Fenster auch ohne Aufgabe öffnen

   Anklickbares Bild: f = { x, y,            // Achsen wie in MTK.draw
     xs, ys, say(i), names: […], noX,        // Punkte, Satz dazu, Knöpfe; noX = keine Zahl an der x-Achse (π-Achse)
     lines: [{ m, n, name }] }               // Geraden mit verschiebbarem Steigungsdreieck */
var MTH = (function () {
'use strict';
const $ = id => document.getElementById(id), root = document.documentElement;
const COL = '#c8430a';                                      // nur am Bildschirm, nie im PDF
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.1 9.4a2.9 2.9 0 1 1 4.5 2.4c-1 .7-1.6 1.2-1.6 2.4"/><circle cx="12" cy="17.2" r=".5"/></svg>';
let o = null, cur = null, layer = null, list = [], v = null, step = 0, ex = null;

const tasks = () => [...$('pages').querySelectorAll('[data-l]')];
const taskEl = l => tasks().find(e => e.dataset.l === l);
const scale = () => { const p = $('pages').querySelector('.pg'); return p ? p.getBoundingClientRect().width / p.offsetWidth : 1; };

/* Das Fragezeichen gehört zur Aufgabe, die Augen zu den einzelnen Rechenfeldern. */
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
/* Kurze Aufgaben a) bis d): erster Klick = nur die erste Zeile, zweiter = ganze Lösung, dritter = ausblenden.
   Bei einer einzigen Zeile und bei „Fehler finden“ (.ff) kommt sofort alles. */
let eyes;
/* Stift mit Linie: nur bei Aufgaben mit Skizze (view(x).skizze), zwischen Fragezeichen und Auge */
const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15 14.5 4.5 18 8 7.5 18.5H4zM12 7l3.5 3.5M11.5 20.5q2.5-3 4.5-.8t4.5-.7"/></svg>';
let pens;
function addPens() {
  pens.replaceChildren();
  list.forEach(x => {
    const w = o.view(x); if (!w.skizze) return;
    const b = document.createElement('button'), label = 'Skizze zu Aufgabe ' + x.l;
    b.type = 'button'; b.dataset.l = x.l; b.innerHTML = PEN; b.title = label + ' ansehen'; b.setAttribute('aria-label', label + ' ansehen');
    b.onclick = () => film({ title: label, head: w.head, skizze: w.skizze });
    pens.append(b);
  });
  hintPen.hidden = !pens.children.length;
}
let hintPen, hintStufen;
function addEyes() {
  eyes.replaceChildren();
  tasks().forEach(e => {
    const group = e.classList.contains('g4');
    const parts = group ? [...e.children] : [e];
    parts.forEach((part, i) => {
      const letter = group ? 'abcd'[i] : '';
      const name = 'Aufgabe ' + e.dataset.l + letter, ls = part.querySelector('.ls');
      const stufen = group && !e.classList.contains('ff') && ls && ls.children.length > 1;
      let stufe = 0;                                        // 0 zu, 1 erster Schritt, 2 alles
      const klick = () => stufe === 2 ? 'Lösung zu ' + name + ' ausblenden' : stufe === 1 ? 'Ganze Lösung zu ' + name + ' anzeigen' : (stufen ? 'Ersten Schritt zu ' : 'Lösung zu ') + name + ' anzeigen';
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = EYE + letter;
      const zeigen = () => {
        part.classList.toggle('einzeln', stufe > 0);
        part.classList.toggle('anfang', stufe === 1);
        b.setAttribute('aria-pressed', stufe === 1 ? 'mixed' : String(stufe === 2));
        b.setAttribute('aria-label', b.title = klick());
      };
      zeigen();
      b.onclick = () => {
        const pages = $('pages');
        // Alle Felder synchron wie auf dem Lösungsblatt messen, bevor der Browser zeichnet.
        pages.classList.add('show-lsg');
        try { MTS.fillSol('pages'); } finally { pages.classList.remove('show-lsg'); }
        stufe = stufe === 2 ? 0 : stufen ? stufe + 1 : 2;
        zeigen();
      };
      if (stufen) b.dataset.stufen = '';
      eyes.append(b);
    });
  });
  hintStufen.hidden = !eyes.querySelector('[data-stufen]');
  hintStufen.textContent = (tasks().every(e => e.classList.contains('g4')) ? ' Dabei zeigt' : ' Im Grundlagen-Training zeigt') + ' der erste Klick nur den ersten Schritt, der zweite die ganze Lösung.';
}

/* ---------- „?“ neben jeder Aufgabe ---------- */
/* Eigene Ebene über den Blättern. a) links neben der Aufgabe, b) in der Lücke zwischen den Spalten;
   auf dem Handy ist die Lücke zu eng, dann rechts. Tabellenzeilen bekommen dort ein kleineres Zeichen. */
function place() {
  if (!layer || !layer.children.length) return;
  const z = layer.getBoundingClientRect(), sc = scale(), small = sc < .9, els = tasks();
  let index = 0;
  [...layer.children].forEach((b, i) => {
    const e = els[i]; if (!e) return;
    const r = e.getBoundingClientRect(), tr = e.tagName === 'TR', first = e.querySelector('.tq,.st'), s = tr && sc < .7 ? 15 : 24;
    const right = small && e.classList.contains('tk') && e.previousElementSibling;
    const mid = tr ? r.height / 2 : first.matches('.tx,.st') ? 13 * sc : first.getBoundingClientRect().height / 2;   // Mitte der ersten Zeile
    b.classList.toggle('sm', s < 24);
    b.style.left = (right ? r.right - z.left + 5 : r.left - z.left - s - (small ? 5 : 7)) + 'px';
    b.style.top = (r.top - z.top + mid - s / 2) + 'px';
    const group = e.classList.contains('g4');
    const parts = group ? [...e.children] : [e];
    const rects = parts.map(p => p.getBoundingClientRect());
    const rows = new Map();
    const pen = [...pens.children].find(p => p.dataset.l === e.dataset.l);
    if (pen) { pen.style.left = b.style.left; pen.style.top = (parseFloat(b.style.top) + s + 3) + 'px'; }
    rects.forEach(p => {
      const eye = eyes.children[index++];
      eye.classList.toggle('sm', s < 24);
      eye.classList.toggle('letter', group);
      eye.style.left = b.style.left;
      eye.style.top = (parseFloat(b.style.top) + (s + 3) * (pen ? 2 : 1)) + 'px';
      // Bei engen Tabellenzeilen liegen die beiden Knöpfe an gegenüberliegenden Rändern.
      if (tr) {
        eye.style.left = (r.right - z.left + 5) + 'px';
        eye.style.top = b.style.top;
      } else if (group) {
        // Zwei oder vier Spalten, ggf. auf zwei Zeilen verteilt.
        const end = p.left + p.width / 2 > r.left + r.width / 2;
        const key = p.top + ':' + end, n = rows.get(key) || 0;
        rows.set(key, n + 1);
        eye.style.left = (end ? r.right - z.left + 2 : r.left - z.left - 32) + 'px';
        const top = end || p.top !== r.top ? p.top - z.top : parseFloat(b.style.top) + 27;
        eye.style.top = (top + n * 26) + 'px';
      }
    });
  });
}

/* ---------- Hilfefenster ---------- */
function select(l) {
  cur = l; v = l === null ? null : o.view(list.find(x => x.l === l)); step = 0; ex = null;
  tasks().forEach(e => e.classList.toggle('on', e.dataset.l === l));
  [...layer.children, ...$('chips').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  if (v) card(null); else $('card').innerHTML = '';
}
/* Aufgabe öffnen; ein zweiter Klick auf dieselbe Aufgabe schließt die Hilfe wieder */
function open(l) {
  const e = taskEl(l); if (!e) return;
  if (cur === l) { close(true); return; }
  const before = e.getBoundingClientRect().top;
  if (cur === null) $('hilfe').parentNode.style.setProperty('--hh', $('hilfe').offsetHeight + 'px');
  root.classList.add('hopen'); select(l);
  o.fit(); place();
  /* Das Blatt bleibt stehen. Nur wenn die Aufgabe nicht zu sehen ist oder unter dem Fenster liegt (schmal), rückt sie nach oben */
  const h = $('hilfe'), low = getComputedStyle(h).position === 'fixed', r = e.getBoundingClientRect();
  const bottom = low ? .32 * innerHeight : innerHeight;       // das Fenster wächst mit dem Inhalt bis 68vh (hilfe.css)
  const ok = (low ? before >= 0 : before + r.height >= 60) && before + Math.min(r.height, low ? 120 : 24) <= bottom;
  scrollBy({ top: r.top - (ok ? before : low ? 24 : 60), behavior: 'instant' });
  h.scrollTop = 0; $('hT').focus({ preventScroll: true });
}
function close(back) {
  const l = cur, e = l !== null && taskEl(l), before = e && e.getBoundingClientRect().top;
  root.classList.remove('hopen'); select(null);
  if (!back) return;
  o.fit(); place();
  if (e) scrollBy({ top: e.getBoundingClientRect().top - before, behavior: 'instant' });
  const b = [...layer.children].find(x => x.dataset.l === l); if (b) b.focus({ preventScroll: true });
}
/* nach jedem neuen Blatt */
function reset() {
  close(false); const all = o.items(); list = tasks().map(e => all.find(x => x.l === e.dataset.l)).filter(Boolean);   // Reihenfolge wie auf dem Blatt
  layer.innerHTML = tasks().map(e => `<button type="button" data-l="${e.dataset.l}" aria-pressed="false" aria-label="Hilfe zu Aufgabe ${e.dataset.l}">${ICON}</button>`).join('');
  $('chips').innerHTML = list.map(x => `<button type="button" data-l="${x.l}" aria-pressed="false">${x.l}</button>`).join('');
  addEyes(); addPens();
  place();
}

/* ---------- Karte: vier Wege zur Hilfe ---------- */
function card(mode) {
  const btn = (m, n) => `<button type="button" class="btn o" data-m="${m}" aria-pressed="${m === mode}">${n}</button>`, E = v.expl, done = step > v.n;
  let h = `<div class="card"><div><b>Aufgabe ${cur}:</b> ${v.head}</div><span class="typ">${v.typ}</span><div class="pick">`
    + (v.skizze ? btn('bild', 'Skizze ansehen') : '') + (E ? btn('e', 'Erklären lassen') : '') + (v.n ? btn('s', 'Lösung in Schritten') : '') + (v.fresh ? btn('b', 'Zweites Beispiel') : '') + (v.whole ? btn('w', 'Ganzes Arbeitsblatt') : '') + (v.anim ? btn('a', 'Animation ansehen') : '') + '</div>';
  const KB = s => s.split('\n').map(z => o.KM(z)).join('<br>');           // \n im Erklärtext = neue Zeile (z. B. Formeln untereinander)
  if (mode === 'bild') h += `<div class="out">${v.skizze()}<div class="row"><button type="button" class="btn o" data-m="gross">Skizze vergrößern</button></div></div>`;
  if (mode === 'e') h += `<div class="out"><h4>${v.eh || 'Worum geht es?'}</h4><p>${KB(E.e)}</p><h4>So gehst du vor</h4><ol>${E.s.map(s => '<li>' + KB(s) + '</li>').join('')}</ol>${E.a ? `<h4>Achtung</h4><p>${KB(E.a)}</p>` : ''}${v.note || ''}</div>`;
  if (mode === 's') h += `<div class="out"><div class="tip"><b>So fängst du an:</b> ${o.KM(v.tip || E.s[0])}</div>${v.step(step - 1, done)}</div>`
    + (done ? '' : '<div class="pick"><button type="button" class="btn" data-m="next">Nächster Schritt</button><button type="button" class="btn o" data-m="all">Ganze Lösung zeigen</button></div>');
  if (mode === 'b') h += `<div class="out"><h4>Neues Beispiel</h4>${v.ex(ex)}<div class="row"><button type="button" class="btn o" data-m="b">Noch ein Beispiel</button></div></div>`;
  const c = $('card'); c.innerHTML = h + '</div>';
  // breite Rechnungen etwas kleiner setzen statt seitlich scrollen
  c.querySelectorAll('.sol').forEach(e => { if (e.scrollWidth > e.clientWidth) e.style.fontSize = Math.max(.7, .98 * e.clientWidth / e.scrollWidth) + 'em'; });
  c.querySelectorAll('.out p .katex,.out li .katex').forEach(e => { const w = e.closest('p,li').clientWidth; if (e.offsetWidth > w) e.style.fontSize = Math.max(11, .98 * parseFloat(getComputedStyle(e).fontSize) * w / e.offsetWidth) + 'px'; });
  if (mode === 's' && v.shown) v.shown(step - 1, done, c);
  if (mode === 'b' && v.exShown) v.exShown(ex, c);
}
/* Animation in einem eigenen großen Fenster über der Seite (Esc, Schließen oder Klick daneben beendet sie); das Blatt bleibt, wie es ist */
let dlg = null;
function film(f) {
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.className = 'film out'; dlg.setAttribute('aria-labelledby', 'fiT'); document.body.appendChild(dlg);
    dlg.onclose = () => { dlg.innerHTML = ''; };                                       // beendet auch laufende Bewegungen
    dlg.onclick = e => { if (e.target === dlg || e.target.closest('.fx')) dlg.close(); };
  }
  dlg.innerHTML = `<div class="fi"><div class="fh"><div><h4 id="fiT">${f.title || 'Animation'}</h4>${f.head ? `<div class="fa">${f.head}</div>` : ''}</div><button type="button" class="btn o fx">Schließen</button></div><div class="anim"><p>Wird geladen …</p></div></div>`;
  dlg.showModal();
  const e = dlg.querySelector('.anim');
  if (f.skizze) { e.innerHTML = `<div class="gross">${f.skizze()}</div>`; return; }
  Promise.resolve().then(() => f.anim(e)).catch(() => { e.innerHTML = '<p>Die Animation konnte nicht geladen werden. Prüfe deine Internetverbindung und versuche es noch einmal.</p>'; });
}
function choose(m) {
  if (m === 'gross') { film({ title: 'Skizze zu Aufgabe ' + cur, skizze: v.skizze }); return; }
  if (m === 'a') { film({ title: v.animT, head: `<b>Aufgabe ${cur}:</b> ${v.head}`, anim: v.anim }); return; }
  if (m === 'w') { v.whole(); scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (m === 'b') ex = v.fresh();
  if (m === 's') step = 1;
  if (m === 'next') step++;
  if (m === 'all') step = v.n + 1;
  const on = m === 'next' || m === 'all', c = $('card');
  card(on ? 's' : m);
  // nach dem Neuzeichnen: Tastatur bleibt am selben Knopf, der neue Schritt ist zu sehen
  (c.querySelector(`button[data-m="${m}"]`) || c.querySelector('button[data-m="s"]')).focus({ preventScroll: true });
  if (on) { const e = c.firstElementChild.lastElementChild; reveal(step > v.n ? e.lastElementChild : e); }
}
/* nur im Hilfefenster rollen, das Blatt bleibt stehen */
function reveal(e) {
  const h = $('hilfe'), a = h.getBoundingClientRect(), r = e.getBoundingClientRect(), d = r.bottom + 12 - Math.min(a.bottom, innerHeight);
  if (d > 0) h.scrollTop += Math.min(d, Math.max(0, r.top - a.top - 60));
}

function init(opt) {
  o = opt;
  layer = document.createElement('div'); layer.className = 'qs'; $('pgwrap').appendChild(layer);
  eyes = document.createElement('div'); eyes.className = 'qs eyes'; $('pgwrap').appendChild(eyes);
  pens = document.createElement('div'); pens.className = 'qs pens'; $('pgwrap').appendChild(pens);
  hintPen = document.createElement('span'); hintPen.innerHTML = ' ' + PEN + ' Der Stift zeigt dir eine Skizze zur Aufgabe.'; hintPen.hidden = true;
  document.querySelector('.hint').append(hintPen);
  document.querySelector('.hint').insertAdjacentHTML('beforeend', ' ' + EYE + ' Mit dem Auge zeigst oder verbirgst du eine einzelne Lösung.');
  hintStufen = document.createElement('span'); hintStufen.hidden = true;
  document.querySelector('.hint').append(hintStufen);
  const go = e => { const b = e.target.closest('button'); if (b) open(b.dataset.l); };
  layer.onclick = go; $('chips').onclick = go;
  $('pages').addEventListener('click', e => {
    const t = e.target.closest('[data-l]'); if (!t || String(getSelection())) return;
    if (!o.sheetClick || !o.sheetClick(e, list.find(x => x.l === t.dataset.l))) open(t.dataset.l);
  });
  $('card').onclick = e => { const b = e.target.closest('button[data-m]'); if (b) choose(b.dataset.m); };
  $('hX').onclick = () => close(true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur !== null && !(dlg && dlg.open)) close(true); });
  const ob = new ResizeObserver(() => requestAnimationFrame(() => requestAnimationFrame(place))); ob.observe($('pgwrap')); ob.observe($('pages'));
  if (document.fonts) document.fonts.addEventListener('loadingdone', place);
}

/* Grundlagen-Training: eine Hilfe für alle Teilaufgaben a) bis d), Rechnung Zeile für Zeile */
function grund(g, K, expl) {
  const lines = g.items.flatMap((x, i) => x.s.map(s => ({ i, s })));
  return { head: o.KM(g.title), typ: 'Grundlagen-Training', expl, n: lines.length,
    step: k => { let h = '', last = -1; lines.slice(0, k).forEach(l => { if (l.i !== last) h += `<div class="gq">${'abcd'[l.i]})&nbsp;${K(g.items[l.i].q)}</div>`; last = l.i; h += '<div>' + K(l.s) + '</div>'; }); return k ? `<div class="sol">${h}</div>` : ''; } };
}

/* ---------- Anklickbare Bilder ---------- */
/* Maße wie in koord.js: 1 Kästchen = 50 */
const un = a => (a.box || 1) * 50 / (a.pi ? Math.PI / a.pi : a.step || 1);
const num = x => (x < 0 ? '−' : '') + String(+Math.abs(x).toFixed(2)).replace('.', ',');
const inY = (f, y) => y >= f.y.min - 1e-9 && y <= f.y.max + 1e-9;
const inside = (f, i) => inY(f, f.ys[i]) && f.xs[i] >= f.x.min - 1e-9 && f.xs[i] <= f.x.max + 1e-9;
function unmark(el) { el.querySelectorAll('.mk').forEach(e => e.remove()); el.querySelectorAll('td.hi').forEach(e => e.classList.remove('hi')); el.querySelectorAll('.marks button').forEach(b => b.setAttribute('aria-pressed', 'false')); }
const dash = (c, d) => `<path class="${c}" d="${d}" stroke="${COL}" stroke-width="7" stroke-dasharray="17 11" fill="none"/>`;
const txt = (c, x, y, t, a) => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}" fill="${COL}" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke" font-weight="700" font-size="34" font-family='KaTeX_Main,"Times New Roman",serif'>${t}</text>`;
const dot = (c, x, y) => `<circle class="${c}" cx="${x}" cy="${y}" r="15" fill="${COL}" stroke="#fff" stroke-width="4"/>`;
function put(el, html) {
  const svg = [...el.querySelectorAll('svg.ks')].find(s => s.getClientRects().length); if (!svg) return;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'mk'); g.innerHTML = html; svg.appendChild(g);
  // Beschriftung, die links oder rechts über das Bild hinausragt, kommt auf die andere Seite bzw. rückt hinein
  const v = svg.viewBox.baseVal;
  g.querySelectorAll('text').forEach(t => {
    const b = t.getBBox(), x = +t.getAttribute('x');
    if (b.x < v.x + 3 && t.getAttribute('class') === 's3') { t.setAttribute('text-anchor', 'start'); t.setAttribute('x', 13); t.setAttribute('y', +t.getAttribute('y') - 24); }
    else if (b.x < v.x + 3) t.setAttribute('x', x + v.x + 3 - b.x);
    else if (b.x + b.width > v.x + v.width - 3) t.setAttribute('x', x - (b.x + b.width - v.x - v.width + 3));
  });
}
const press = (el, k, i) => { const b = el.querySelector(`.marks button[data-${k}="${i}"]`); if (b) b.setAttribute('aria-pressed', 'true'); };

/* Punkt: gestrichelt von der x-Achse senkrecht zum Punkt und waagerecht zur y-Achse, dazu die Spalte der Wertetabelle */
function mark(el, f, i) {
  unmark(el); press(el, 'p', i);
  el.querySelectorAll('table.wt tr').forEach(r => r.cells[i + 1].classList.add('hi'));
  if (!inside(f, i)) return;
  // y-Wert links der Achse, bei Punkten knapp links davon rechts, sonst verdeckt ihn der Punkt
  const X = f.xs[i] * un(f.x), Y = -f.ys[i] * un(f.y), n = num(f.xs[i]).replace('−', '');
  put(el, (X && Y ? dash('s1', `M${X} 0V${Y}`) + dash('s3', `M${X} ${Y}H0`) : '')
    + (X && !f.noX ? txt('s1', X + 8.5 * n.replace(',', '').length + (n.includes(',') ? 5 : 0), 37, num(f.xs[i]), 'end') : '') + (Y ? txt('s3', X < 0 && X > -120 ? 15 : -13, Y + 11, num(f.ys[i]), X < 0 && X > -120 ? 'start' : 'end') : '') + dot('s2', X, Y));
}
/* Steigung als Bruch [Zähler, Nenner]; null, wenn der Nenner zu groß ist */
function frac(m) { for (let d = 1; d <= 12; d++) if (Math.abs(m * d - Math.round(m * d)) < 1e-7) return [Math.round(m * d), d]; return null; }
/* alle Plätze für das Steigungsdreieck: [x0, Δx, Δy, y0], möglichst an Gitterpunkten und groß genug zum Erkennen */
function places(f, l) {
  const q = frac(l.m), sx = f.x.step || 1, sy = f.y.step || 1; if (!q || !q[0]) return [];
  const k = Math.max(1, Math.ceil(.8 * sx / q[1]), Math.ceil(.8 * sy / Math.abs(q[0]))), dx = q[1] * k, dy = q[0] * k, all = [];
  for (let x = Math.ceil(f.x.min); x + dx <= f.x.max + 1e-9; x++) { const y = l.m * x + l.n; if (inY(f, y) && inY(f, y + dy)) all.push([x, dx, dy, y]); }
  const grid = all.filter(p => Math.abs(p[3] - Math.round(p[3])) < 1e-7);
  return grid.length ? grid : all;
}
/* Steigungsdreieck an der Geraden j: at = angeklickte x-Stelle; ohne at wandert es bei jedem Klick einen Platz weiter */
function tri(el, f, j, at) {
  const l = f.lines[j], P = places(f, l); if (!P.length) return '';
  const was = el.dataset.tri === undefined || +el.dataset.line !== j ? -1 : +el.dataset.tri;
  const near = x => P.reduce((b, p, i) => Math.abs(p[0] + p[1] / 2 - x) < Math.abs(P[b][0] + P[b][1] / 2 - x) ? i : b, 0);
  const i = at !== undefined ? near(at) : was < 0 ? near(P[0][1] / 2) : (was + 1) % P.length;
  el.dataset.tri = i; el.dataset.line = j;
  unmark(el); press(el, 's', j);
  const [x, dx, dy, y] = P[i], X = x * un(f.x), X2 = (x + dx) * un(f.x), Y = -y * un(f.y), Y2 = -(y + dy) * un(f.y), up = dy > 0;
  put(el, `<path class="s2" d="M${X} ${Y}H${X2}V${Y2}z" fill="${COL}" fill-opacity=".13"/>`
    + `<path class="s1" d="M${X} ${Y}H${X2}" stroke="${COL}" stroke-width="7" fill="none"/><path class="s3" d="M${X2} ${Y}V${Y2}" stroke="${COL}" stroke-width="7" fill="none"/>`
    + txt('s1', (X + X2) / 2, Y + (up ? 38 : -13), num(dx), 'middle') + txt('s3', X2 + 13, (Y + Y2) / 2 + 11, num(dy), 'start') + dot('s1', X, Y) + dot('s3', X2, Y2));
  const q = frac(l.m), z = q[1] === 1 ? String(q[0]) : `${q[0] < 0 ? '-' : ''}\\frac{${Math.abs(q[0])}}{${q[1]}}`, roh = `\\frac{${dy}}{${dx}}`;
  return o.KM(`${l.name ? `$${l.name}$: ` : ''}${num(dx)} nach rechts, ${num(Math.abs(dy))} nach ${up ? 'oben' : 'unten'}, also $m = \\frac{\\Delta y}{\\Delta x} = ${roh}${roh === z ? '' : ' = ' + z}$.${P.length > 1 ? ' Egal, wo du das Steigungsdreieck anlegst: Die Steigung bleibt gleich.' : ''}`);
}
/* Was liegt unter dem Klick? { p: Nr. } Spalte oder Punkt, { s: Gerade, x } oder null. near: Umkreis eines Punkts (50 = 5 mm) */
function hit(e, f, near) {
  const td = e.target.closest('table.wt td'); if (td) return td.cellIndex ? { p: td.cellIndex - 1 } : null;
  const svg = e.target.closest('svg.ks'); if (!svg) return null;
  const r = svg.getBoundingClientRect(), b = svg.viewBox.baseVal, k = b.width / r.width, ux = un(f.x), uy = un(f.y);
  const X = b.x + (e.clientX - r.left) * k, Y = b.y + (e.clientY - r.top) * k;
  let best = null, d = near;
  f.xs.forEach((a, i) => { if (!inside(f, i)) return; const q = Math.hypot(a * ux - X, -f.ys[i] * uy - Y); if (q < d) { d = q; best = { p: i }; } });
  if (best) return best;
  d = 45;
  (f.lines || []).forEach((l, j) => { const q = Math.abs(-(l.m * X / ux + l.n) * uy - Y) / Math.hypot(1, l.m * uy / ux); if (q < d && places(f, l).length) { d = q; best = { s: j, x: X / ux }; } });
  return best;
}
/* Treffer zeigen; gibt den Satz dazu zurück */
function show(el, f, w) { if (w.p !== undefined) { mark(el, f, w.p); return o.KM(f.say(w.p)); } return tri(el, f, w.s, w.x); }

/* Bild in der Hilfe: svg (HTML davor, z. B. Wertetabelle, in pre), Knöpfe, Satz */
function figHTML(svg, f, pre) {
  const b = !f ? '' : (f.names || []).map((n, i) => n ? `<button type="button" data-p="${i}" aria-pressed="false">${o.KM(n)}</button>` : '').join('')
    + (f.lines || []).map((l, j) => places(f, l).length ? `<button type="button" data-s="${j}" aria-pressed="false">Steigungsdreieck${f.lines.length > 1 ? ' ' + o.KM(`$${l.name}$`) : ''}</button>` : '').join('');
  return `<div class="fig"><div class="pg">${pre || ''}${svg}</div>${b ? `<div class="marks">${b}</div>` : ''}${f ? '<p class="cap" aria-live="polite"></p>' : ''}</div>`;
}
/* Bild verknüpfen (Maus, Finger, Tastatur); start = was zuerst gezeigt wird, sonst steht hint da */
function bind(el, f, start, hint) {
  const cap = el.querySelector('.cap'), go = w => { if (w) cap.innerHTML = show(el, f, w); };
  el.classList.add('act');
  el.querySelectorAll('table.wt tr:first-child td').forEach((td, i) => { if (i) { td.tabIndex = 0; td.setAttribute('role', 'button'); td.setAttribute('aria-label', 'x = ' + num(f.xs[i - 1]) + ' im Bild zeigen'); } });
  el.onclick = e => { const b = e.target.closest('.marks button'); go(b ? (b.dataset.p !== undefined ? { p: +b.dataset.p } : { s: +b.dataset.s }) : hit(e, f, 80)); };
  el.onkeydown = e => { const td = e.target.closest('td'); if (td && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go({ p: td.cellIndex - 1 }); } };
  if (start) go(start); else cap.textContent = hint || '';
}

return { init, film, reset, place, open, close, scale, grund, mark, unmark, hit, show, inside, places, figHTML, bind, num };
})();
