/* Animationen Lineare Funktionen (Klasse 8 und 10): m und n verändern, Gerade zeichnen, Steigung aus zwei Punkten,
   Funktionswert und Nullstelle, Schnittpunkt, Kerze. Aufbau siehe shared/experiment.js.
   Alle Werte gehören zu eigenen Beispielen, nie zur aktuellen Aufgabe. */
/* mathe-tonak · Baustein für Animationen im großen Fenster (MTE), bisher Lineare Funktionen, Quadratische Funktionen und Exponentialfunktionen.
   build.js setzt ihn in die anim.js des Themas ein, er lädt deshalb erst beim Klick. Braucht MTK (koord.js).
   MTE.mount(el, E, KM) baut ein Experiment auf, immer mit denselben drei Teilen:
     Vorführung        E.folge: Schritte { v: Werte, t: Text }; die Werte laufen weich zum nächsten Schritt
     Selbst probieren  Regler und Griffe im Bild, dazu E.text(v)
     Rätsel            E.raetsel(zufall) -> { t, v: Startwerte, fest: [gesperrte Regler], ziel, auto, lob, ok(v), tipp(v) }
   Ein Experiment:
     regler: [{ id, n: Name, min, max, step | list, v: Start, e: Einheit }],  wahl: [{ id, n, o: [[Wert, Text], …], v }]
     bild(v, { modus, ziel }) -> { spec für MTK, hinter(X, Y), vor(X, Y), marken: [{ x, y, t, col, pos }], griffe: [{ x, y, col, zieh(x, y) -> Werte }] }
     formel(v, modus), text(v), leg: [[Farbe, Text, gestrichelt]], unter(v): HTML unter dem Bild (freiwillig)
     rechnung(v) -> [[Überschrift, Text], …]: Rechnung zum Auf- und Zuklappen unter dem Bild, im Rätsel ausgeblendet (freiwillig)
   Texte mit $Formeln$. Bild, Text und Tasten haben feste Plätze, damit beim Verstellen nichts wackelt. */
var MTE = (function () {
'use strict';
const C = { blau: '#0f2a78', rot: '#c8430a', grau: '#8d97a8', ziel: '#f2ab88', gruen: '#126958', warn: '#ab2b22' };
const near = (a, b) => Math.abs(a - b) < 1e-7;
/* Zahlen: rund auf n Stellen, z für LaTeX, s für normalen Text */
const rund = (v, n) => { const r = +(+v).toFixed(n === undefined ? 2 : n); return r === 0 ? 0 : r; };
const z = (v, n) => String(rund(v, n)).replace('.', '{,}');
const s = (v, n) => String(rund(v, n)).replace('.', ',').replace('-', '−');
const pm = (v, n) => near(v, 0) ? '' : (v > 0 ? ' + ' : ' - ') + z(Math.abs(v), n);
const gl = v => near(v, rund(v)) ? '=' : '\\approx';
const werte = r => r.list || Array.from({ length: Math.round((r.max - r.min) / r.step) + 1 }, (_, i) => rund(r.min + i * r.step, 6));
const stelle = (r, v) => { const L = werte(r); let b = 0; L.forEach((w, i) => { if (Math.abs(w - v) < Math.abs(L[b] - v)) b = i; }); return b; };
const rast = (r, v) => werte(r)[stelle(r, v)];
const start = E => Object.fromEntries(E.regler.concat(E.wahl || []).map(r => [r.id, r.v]));

const CSS = `.ex{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:10px 26px;align-items:start;font-size:16px;line-height:1.45}
.ex .st svg.ks{display:block;width:100%!important;height:auto!important;max-height:calc(100dvh - 150px);margin:auto}.ex.mit .st svg.ks{max-height:calc(100dvh - 270px)}
.ex .leg{display:flex;flex-wrap:wrap;gap:2px 20px;margin:0 0 6px}.ex .leg>span{display:inline-flex;align-items:center;gap:8px}.ex .leg>span>svg{width:34px;height:14px}
.ex .gr{cursor:grab;touch-action:none}.ex .gr:hover .hof{opacity:.35}.ex .st.zug,.ex .st.zug *{cursor:grabbing!important}
.ex .tabs{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid #2d69af;border-radius:9px;overflow:hidden;margin-bottom:10px}
.ex .tabs button{min-height:42px;border:0;border-left:1px solid #2d69af;background:#fff;color:#2d69af;font:inherit;font-size:15px;font-weight:600;cursor:pointer;padding:4px}.ex .tabs button:first-child{border-left:0}.ex .tabs button[aria-pressed=true]{background:#2d69af;color:#fff}
.ex button:focus-visible{outline:3px solid #c8430a;outline-offset:-3px}
.ex .fo{height:2.5em;display:flex;align-items:center;font-size:1.12em;white-space:nowrap;overflow:hidden}
.ex .tx{height:13em;overflow:hidden auto;border-left:4px solid #2d69af;background:#f1f6fc;border-radius:0 8px 8px 0;padding:8px 12px;box-sizing:border-box}.ex .tx p{margin:0 0 .5em}.ex .tx .ja{color:${C.gruen};font-weight:600}.ex .tx .nein{color:${C.warn}}
.ex .nr{color:#5b6475;font-size:14px;font-weight:600}
.ex .bt{display:flex;gap:8px;margin:10px 0;min-height:42px}.ex .bt .btn{flex:1 1 0;min-height:42px;padding:6px 10px;font-size:15px}.ex .bt .btn:disabled{opacity:.4}
.ex .rg{display:grid;grid-template-columns:auto minmax(0,1fr) 4.2em;gap:0 12px;align-items:center}.ex .rg label{display:contents}.ex .rg input{width:100%;height:36px;margin:0;accent-color:#2d69af;cursor:pointer}.ex .rg output{text-align:right;font-variant-numeric:tabular-nums}.ex .rg .zu{opacity:.4}
.ex .wa{display:flex;align-items:center;gap:8px;margin-top:8px}.ex .wa>span{flex:1 1 0}.ex .wa button{min-height:36px;padding:4px 12px;font:inherit;font-size:15px;border:1px solid #2d69af;border-radius:8px;background:#fff;color:#2d69af;cursor:pointer}.ex .wa button[aria-pressed=true]{background:#2d69af;color:#fff}.ex .wa button:disabled{opacity:.45;cursor:default}
.ex table{border-collapse:collapse;width:100%;margin-top:8px;font-variant-numeric:tabular-nums;font-size:15px;table-layout:fixed}.ex th:first-child{width:20%;text-align:left}.ex td,.ex th{padding:2px 4px;text-align:center;border:1px solid #c6d3e4}.ex td small{display:block;color:#5b6475;font-size:12px;line-height:1.2}.ex .akt{background:#dcecff;font-weight:700}
.ex.re .st svg.ks{max-height:calc(100dvh - 200px)}.ex details{grid-column:1/-1;border:1px solid #c6d3e4;border-radius:8px}.ex summary{cursor:pointer;padding:9px 14px;font-weight:600;color:#2d69af}.ex summary:focus-visible{outline:3px solid #c8430a;outline-offset:-3px}
.ex .ze{display:grid;grid-template-columns:auto minmax(0,1fr);gap:7px 20px;padding:4px 14px 14px;align-items:baseline}.ex .ze>b{font-size:15px;color:#5b6475}.ex .ze p{margin:0 0 5px}.ex .ze p:last-child{margin:0}
@media(max-width:900px){.ex.re .st svg.ks{max-height:38dvh}.ex .ze{grid-template-columns:minmax(0,1fr);gap:2px}.ex .ze>div{margin-bottom:8px}.ex{grid-template-columns:minmax(0,1fr);gap:6px;font-size:15px}.ex .st svg.ks{max-height:40dvh}.ex.mit .st svg.ks{max-height:29dvh}.ex .leg{font-size:13px;gap:0 14px;margin-bottom:2px}.ex .tx{height:11.2em;padding:6px 10px}.ex .fo{height:2.1em}.ex .tabs{margin-bottom:4px}.ex .bt{margin:6px 0}.ex .rg input{height:32px}.ex table{font-size:12px;margin-top:3px}.ex td small{font-size:10px}.ex .wa{margin-top:4px}}`;
const strich = (c, da) => `<svg viewBox="0 0 34 14" aria-hidden="true"><path d="M1 7H33" stroke="${c}" stroke-width="${c === C.ziel ? 10 : 4}"${da ? ' stroke-dasharray="7 5"' : ''}/></svg>`;
const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const POS = { ro: [24, -18, 'start'], lo: [-24, -18, 'end'], ru: [24, 42, 'start'], lu: [-24, 42, 'end'], o: [0, -30, 'middle'], u: [0, 54, 'middle'], r: [26, 12, 'start'], l: [-26, 12, 'end'] };

/* Bild als SVG-Text; was außerhalb des Koordinatensystems liegt, fällt weg, damit die Größe immer gleich bleibt */
function zeichne(b) {
  const p = b.spec, ux = p.x.box * 50 / (p.x.step || 1), uy = p.y.box * 50 / (p.y.step || 1), X = x => rund(x * ux, 1), Y = y => rund(-y * uy, 1);
  const drin = q => q.x >= p.x.min - 1e-6 && q.x <= p.x.max + 1e-6 && q.y >= p.y.min - 1e-6 && q.y <= p.y.max + 1e-6;
  let g = MTK.draw(Object.assign({}, p, { points: (p.points || []).filter(drin) })).svg;
  if (b.hinter) g = g.replace('<svg x=', () => b.hinter(X, Y) + '<svg x=');
  let vor = b.vor ? b.vor(X, Y) : '';
  (b.griffe || []).forEach((h, i) => { if (drin(h)) vor += `<g class="gr" data-g="${i}"><circle cx="${X(h.x)}" cy="${Y(h.y)}" r="52" fill="transparent"/><circle class="hof" cx="${X(h.x)}" cy="${Y(h.y)}" r="30" fill="${h.col || C.rot}" opacity=".2"/><circle cx="${X(h.x)}" cy="${Y(h.y)}" r="14" fill="${h.col || C.rot}" stroke="#fff" stroke-width="4"/></g>`; });
  for (const m of b.marken || []) if (drin(m)) { const o = POS[m.pos || 'ro']; vor += `<text x="${X(m.x) + o[0]}" y="${Y(m.y) + o[1]}" text-anchor="${o[2]}" fill="${m.col || C.blau}" font-size="36" font-family='KaTeX_Main,"Times New Roman",serif' stroke="#fff" stroke-width="9" stroke-linejoin="round" paint-order="stroke" pointer-events="none">${m.t}</text>`; }
  return { svg: g.replace(/<\/svg>$/, () => vor + '</svg>'), ux, uy };
}

function mount(el, E, KM) {
  if (!document.getElementById('exCss')) { const c = document.createElement('style'); c.id = 'exCss'; c.textContent = CSS; document.head.appendChild(c); }
  let v = start(E), modus = 'zeig', nr = 0, R = null, lauf = 0, bild, mass, urteil = '';
  const W = E.wahl || [];
  el.classList.add('ex'); if (E.unter) el.classList.add('mit'); if (E.rechnung) el.classList.add('re');
  el.innerHTML = `<div><div class="leg">${E.leg.map(l => `<span>${strich(l[0], l[2])}<i style="font-style:normal">${KM(l[1])}</i></span>`).join('')}<span class="lz" style="visibility:hidden">${strich(C.ziel)}<b>gesuchter Graph</b></span></div><div class="st"></div><div class="un"></div></div>
  <div><div class="tabs">${[['zeig', 'Vorführung'], ['frei', 'Selbst probieren'], ['quiz', 'Rätsel']].map(t => `<button type="button" data-m="${t[0]}">${t[1]}</button>`).join('')}</div>
  <div class="fo"></div><div class="tx" aria-live="polite"></div><div class="bt"></div>
  <div class="rg">${E.regler.map(r => `<label data-r="${r.id}"><span>${KM(r.n)}</span><input type="range" min="0" max="${werte(r).length - 1}" step="1" aria-label="${r.n.replace(/\$/g, '')}"><output></output></label>`).join('')}</div>
  ${W.map(w => `<div class="wa" data-w="${w.id}"><span>${w.n}</span>${w.o.map((o, i) => `<button type="button" data-o="${i}">${o[1]}</button>`).join('')}</div>`).join('')}</div>${E.rechnung ? '<details><summary>Rechnung ansehen</summary><div class="ze"></div></details>' : ''}`;
  const $ = q => el.querySelector(q), ist = r => !!R && modus === 'quiz' && (R.fest || []).includes(r);
  const taste = (b, t, o) => `<button type="button" class="btn${o ? ' o' : ''}" data-b="${b}">${t}</button>`;

  function malen() {
    bild = E.bild(v, { modus, ziel: modus === 'quiz' && R ? R.ziel : null }); mass = zeichne(bild); $('.st').innerHTML = mass.svg;
    if (E.unter) $('.un').innerHTML = E.unter(v);
    for (const r of E.regler) {
      const l = $(`[data-r="${r.id}"]`), i = l.querySelector('input'), t = s(v[r.id]) + (r.e ? ' ' + r.e : '');
      i.value = stelle(r, v[r.id]); i.disabled = ist(r.id); l.querySelector('output').textContent = t; i.setAttribute('aria-valuetext', t);
      for (const c of l.children) c.classList.toggle('zu', ist(r.id));
    }
    for (const w of W) $(`[data-w="${w.id}"]`).querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-pressed', w.o[i][0] === v[w.id]); b.disabled = ist(w.id); });
  }
  const abs = t => t.split('\n').map(a => `<p>${KM(a)}</p>`).join('');
  function sagen() {
    if (E.rechnung) { $('details').hidden = modus === 'quiz'; $('.ze').innerHTML = E.rechnung(v).map(r => `<b>${r[0]}</b><div>${abs(r[1])}</div>`).join(''); }
    $('.fo').innerHTML = `<div>${KM(E.formel(v, modus))}</div>`;
    $('.tx').innerHTML = modus === 'zeig' ? `<div class="nr">Schritt ${nr + 1} von ${E.folge.length}</div>` + abs(E.folge[nr].t) : modus === 'quiz' ? abs(R.t) + urteil : abs(E.text(v));
  }
  function tasten() {
    el.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modus));
    $('.lz').style.visibility = modus === 'quiz' && R.ziel ? 'visible' : 'hidden';
    $('.bt').innerHTML = modus === 'zeig' ? taste('back', 'Zurück', 1) + (nr === E.folge.length - 1 ? taste('frei', 'Selbst probieren') : taste('next', 'Weiter')) : modus === 'quiz' ? taste('check', 'Prüfen') + taste('neu', 'Neues Rätsel', 1) : taste('reset', 'Zurücksetzen', 1);
    if (modus === 'zeig') $('[data-b=back]').disabled = nr === 0;
  }
  /* weich zu neuen Werten; Schalter springen sofort um */
  function fahre(ziel) {
    const me = ++lauf, von = v, bis = Object.assign({}, v, ziel); let t0 = 0;
    if (ruhig() || E.regler.every(r => near(von[r.id], bis[r.id]))) { v = bis; malen(); return; }
    const tick = t => {
      if (me !== lauf || !el.isConnected) return;
      if (!t0) t0 = t; const u = Math.min(1, (t - t0) / 1300), k = u * u * (3 - 2 * u); v = Object.assign({}, bis);
      if (u < 1) for (const r of E.regler) v[r.id] = von[r.id] + (bis[r.id] - von[r.id]) * k;
      malen(); if (u < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  /* Text und Gleichung gehören schon zum Ziel, während sich das Bild noch bewegt */
  function zu(ziel) { const alt = v; v = ziel; sagen(); tasten(); v = alt; fahre(ziel); }
  function schritt(n) { nr = n; zu(Object.assign(start(E), E.folge[n].v)); }
  function wechsel(m) {
    modus = m; urteil = ''; lauf++;
    if (m === 'zeig') { schritt(0); return; }
    if (m === 'quiz') { let n, i = 0; do n = E.raetsel(Math.random); while (R && n.t === R.t && JSON.stringify(n.ziel) === JSON.stringify(R.ziel) && ++i < 20); R = n; v = Object.assign(start(E), R.v); }
    else { v = Object.assign({}, v); for (const r of E.regler) v[r.id] = rast(r, v[r.id]); }          // mitten in der Bewegung übernommen
    malen(); sagen(); tasten();
  }
  function setzen(neu) {
    if (modus === 'zeig') wechsel('frei');
    lauf++; v = Object.assign({}, v); for (const r of E.regler) v[r.id] = rast(r, v[r.id]);
    for (const k in neu) if (!ist(k)) { const r = E.regler.find(q => q.id === k); v[k] = r ? rast(r, neu[k]) : neu[k]; }
    urteil = modus === 'quiz' && R.auto && R.ok(v) ? richtig() : ''; malen(); sagen(); if (urteil) unten();
  }
  const richtig = () => `<p class="ja">Richtig! ${R.lob ? KM(R.lob) : ''}</p>`, unten = () => { $('.tx').scrollTop = 999; };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) { if (b.dataset.m !== modus) wechsel(b.dataset.m); }
    else if (b.dataset.o) setzen({ [b.parentNode.dataset.w]: W.find(q => q.id === b.parentNode.dataset.w).o[+b.dataset.o][0] });
    else if (b.dataset.b === 'next') schritt(nr + 1);
    else if (b.dataset.b === 'back') schritt(nr - 1);
    else if (b.dataset.b === 'frei') wechsel('frei');
    else if (b.dataset.b === 'neu') wechsel('quiz');
    else if (b.dataset.b === 'reset') zu(start(E));
    else if (b.dataset.b === 'check') { urteil = R.ok(v) ? richtig() : `<p class="nein">${KM(R.tipp(v))}</p>`; sagen(); unten(); }
  };
  $('.rg').oninput = e => { const r = E.regler.find(q => q.id === e.target.closest('label').dataset.r); setzen({ [r.id]: werte(r)[+e.target.value] }); };
  if (E.rechnung) $('details').ontoggle = e => { if (e.target.open) e.target.scrollIntoView({ block: 'nearest', behavior: ruhig() ? 'auto' : 'smooth' }); };
  /* Griffe im Bild ziehen; gefangen wird am Rahmen, weil das Bild beim Ziehen neu gezeichnet wird */
  const st = $('.st'); let zug = null;
  st.onpointerdown = e => { const g = e.target.closest('.gr'); if (!g) return; zug = +g.dataset.g; st.setPointerCapture(e.pointerId); st.classList.add('zug'); e.preventDefault(); };
  st.onpointermove = e => {
    const h = zug === null ? null : bild.griffe[zug]; if (!h) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('svg.ks').getScreenCTM().inverse()); setzen(h.zieh(p.x / mass.ux, -p.y / mass.uy));
  };
  st.onpointerup = st.onpointercancel = () => { zug = null; st.classList.remove('zug'); };
  schritt(0);
}
return { mount, zeichne, werte, rast, start, C, near, rund, z, s, pm, gl };
})();
if (typeof module !== 'undefined') module.exports = MTE;
if (typeof module !== 'undefined') { var MTE = require('../../shared/experiment.js'); }
var MTA = (function () {
'use strict';
const { C, near, rund, z, s, pm, gl } = MTE;
const aus = (zufall, l) => l[Math.floor(zufall() * l.length)];
const vorz = a => near(a, 1) ? '' : near(a, -1) ? '-' : z(a);
const lin = (m, n) => near(m, 0) ? z(n) : vorz(m) + 'x' + pm(n);
const kl = x => x < -1e-9 ? `(${z(x)})` : z(x);                                // negative Zahl in Klammern
const P = (x, y) => `(${z(x)}|${y < -1e-9 ? `{${z(y)}}` : z(y)})`;
/* Brüche: gekürzt, ganze Zahlen ohne Bruchstrich, Minus vor dem Bruch */
const ggt = (a, b) => b ? ggt(b, a % b) : Math.abs(a);
const kurz = (p, q) => { const g = (ggt(p, q) || 1) * (q < 0 ? -1 : 1); return [p / g || 0, q / g]; };
const br = (p, q) => { const [a, b] = kurz(p, q); return b === 1 ? String(a) : `${a < 0 ? '-' : ''}\\frac{${Math.abs(a)}}{${b}}`; };
const brPm = (p, q) => p === 0 ? '' : (p * q > 0 ? ' + ' : ' - ') + br(Math.abs(p), Math.abs(q));
const linBr = (p, q, n, nq) => { const m = br(p, q); return p === 0 ? br(n, nq || 1) : (m === '1' ? '' : m === '-1' ? '-' : m) + 'x' + brPm(n, nq || 1); };
const weit = y => `$${z(Math.abs(y))}$ ${y < 0 ? 'nach unten' : 'nach oben'}`;

/* ---------- 1 m und n verändern ---------- */
const gerade = {
  regler: [{ id: 'm', n: 'Steigung $m$', min: -3, max: 3, step: .5, v: 1 }, { id: 'n', n: 'y-Achsenabschnitt $n$', min: -4, max: 4, step: .5, v: 0 }],
  leg: [[C.blau, 'deine Gerade'], [C.rot, 'Steigungsdreieck']],
  formel: v => `$f(x) = ${lin(v.m, v.n)}$`,
  bild(v, o) {
    const g = [{ f: x => v.m * x + v.n, col: C.blau, w: 7 }]; if (o.ziel) g.unshift({ f: x => o.ziel.m * x + o.ziel.n, col: C.ziel, w: 18 });
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -5, max: 5, box: 2 }, graphs: g,
      lines: [{ x1: 0, y1: v.n, x2: 1, y2: v.n, col: C.rot, w: 6 }, { x1: 1, y1: v.n, x2: 1, y2: v.n + v.m, col: C.rot, w: 6 }] },
      marken: o.ziel ? [] : [{ x: .5, y: v.n, t: '1', pos: v.m < 0 ? 'o' : 'u', col: C.rot }, { x: 1, y: v.n + v.m / 2, t: s(v.m), pos: 'r', col: C.rot }],
      griffe: [{ x: 0, y: v.n, col: C.blau, zieh: (x, y) => ({ n: y }) }, { x: 1, y: v.n + v.m, zieh: (x, y) => ({ m: y - v.n }) }] };
  },
  text: v => (near(v.m, 0) ? 'Die Gerade ist waagerecht, denn $m = 0$.' : `Die Gerade ${v.m > 0 ? 'steigt' : 'fällt'}: $1$ nach rechts, ${weit(v.m)}.`) + `\nSie schneidet die y-Achse in $${P(0, v.n)}$.` + (near(v.n, 0) && !near(v.m, 0) ? ' Sie ist eine Ursprungsgerade.' : '')
    + '\nZiehe am blauen Punkt, um die Gerade zu verschieben. Ziehe am roten Punkt, um sie zu drehen.',
  folge: [
    { v: {}, t: 'Das ist die Gerade $f(x) = x$. Sie geht durch den Ursprung.\nDas rote Steigungsdreieck zeigt: $1$ nach rechts, $1$ nach oben. Die Steigung ist also $m = 1$.' },
    { v: { m: 2 }, t: 'Jetzt ist $m = 2$: $1$ nach rechts, $2$ nach oben. Die Gerade wird steiler.\nDer Punkt auf der y-Achse bleibt liegen. Die Gerade dreht sich um ihn.' },
    { v: { m: .5 }, t: 'Bei $m = 0{,}5$ geht es auf $1$ nach rechts nur $0{,}5$ nach oben. Die Gerade wird flacher.' },
    { v: { m: -1 }, t: 'Ist $m$ negativ, fällt die Gerade. Bei $m = -1$ geht es $1$ nach rechts und $1$ nach unten.' },
    { v: { m: -1, n: 2 }, t: 'Jetzt kommt überall $2$ dazu: Die Gerade rutscht um $2$ nach oben und schneidet die y-Achse in $(0|2)$.\nDie Steigung ist gleich geblieben, nur $n$ hat sich geändert.' },
    { v: { m: 0, n: 2 }, t: 'Bei $m = 0$ geht es weder nach oben noch nach unten. Die Gerade ist waagerecht: $f(x) = 2$.' },
    { v: { m: 1.5, n: -3 }, t: 'Alles zusammen: $n = -3$ liest du an der y-Achse ab.\nVon dort geht es $1$ nach rechts und $1{,}5$ nach oben, also $m = 1{,}5$. Die Gleichung ist $f(x) = 1{,}5x - 3$.' }],
  raetsel(zu) {
    const g = { m: aus(zu, [-3, -2, -1.5, -1, -.5, .5, 1, 1.5, 2, 3]), n: aus(zu, [-3, -2, -1, 1, 2, 3]) };
    return { t: 'Stelle $m$ und $n$ so ein, dass deine blaue Gerade genau auf der breiten orangen liegt.', v: {}, ziel: g, auto: true, lob: `Das ist $f(x) = ${lin(g.m, g.n)}$.`,
      ok: v => near(v.m, g.m) && near(v.n, g.n),
      tipp: v => !near(v.n, g.n) ? 'Noch nicht. Wo schneidet die orange Gerade die y-Achse? Schiebe den blauen Punkt dorthin.' : near(v.m, 0) || v.m * g.m < 0 ? `$n$ stimmt. Die orange Gerade ${g.m > 0 ? 'steigt' : 'fällt'} aber. Welches Vorzeichen hat dann $m$?` : `$n$ stimmt. Die orange Gerade ist ${Math.abs(g.m) > Math.abs(v.m) ? 'steiler' : 'flacher'}. Gehe vom blauen Punkt $1$ nach rechts: Wie weit ist es bis zur orangen Geraden nach oben oder unten?` };
  } };

/* ---------- 2 Gerade zeichnen ---------- */
const teil = (k, i) => Math.max(0, Math.min(1, k - i));                        // wie weit Schritt i + 1 schon gezeichnet ist
const zeichnen = {
  regler: [{ id: 'k', n: 'Schritt', min: 0, max: 4, step: 1, v: 4 }, { id: 'n', n: '$n$', min: -4, max: 4, step: 1, v: 1 }, { id: 'q', n: 'nach rechts', min: 1, max: 4, step: 1, v: 3 }, { id: 'p', n: 'nach oben', min: -4, max: 4, step: 1, v: 2 }],
  leg: [[C.blau, 'Gerade'], [C.rot, 'Steigungsdreieck'], [C.grau, 'rückwärts', 1]],
  formel: (v, modus) => modus === 'quiz' ? '$f(x) = mx + n$' : `$f(x) = ${linBr(v.p, v.q, v.n)}$`,
  bild(v, o) {
    const r = teil(v.k, 0), h = teil(v.k, 1), b = teil(v.k, 2), g = teil(v.k, 3), quiz = o.modus === 'quiz';
    const L = [], Q = [{ x: 0, y: v.n, col: C.blau }], M = [], G = [{ x: 0, y: v.n, col: C.blau, zieh: (x, y) => ({ n: y }) }];
    if (g) L.push({ x1: -12 * g * v.q, y1: v.n - 12 * g * v.p, x2: 12 * g * v.q, y2: v.n + 12 * g * v.p, col: C.blau, w: 7 });
    if (b) {
      const w = Math.min(1, 2 * b), t = Math.max(0, 2 * b - 1);
      L.push({ x1: 0, y1: v.n, x2: -v.q * w, y2: v.n, col: C.grau, w: 5, dash: true });
      if (t) L.push({ x1: -v.q, y1: v.n, x2: -v.q, y2: v.n - v.p * t, col: C.grau, w: 5, dash: true });
      if (b > .999) Q.push({ x: -v.q, y: v.n - v.p, col: C.grau });
    }
    if (r) { L.push({ x1: 0, y1: v.n, x2: v.q * r, y2: v.n, col: C.rot, w: 6 }); if (!quiz) M.push({ x: v.q / 2, y: v.n, t: s(v.q), pos: v.p < 0 ? 'o' : 'u', col: C.rot }); }
    if (h) { L.push({ x1: v.q, y1: v.n, x2: v.q, y2: v.n + v.p * h, col: C.rot, w: 6 }); if (!quiz) M.push({ x: v.q, y: v.n + v.p / 2, t: s(v.p), pos: 'r', col: C.rot }); }
    if (h > .999) G.push({ x: v.q, y: v.n + v.p, zieh: (x, y) => ({ q: x, p: y - v.n }) });
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -5, max: 5, box: 2 }, lines: L, points: Q }, marken: M, griffe: G };
  },
  text(v) { const m = br(v.p, v.q), roh = `\\frac{${v.p}}{${v.q}}`;
    return `Start auf der y-Achse in $${P(0, v.n)}$, dann $${v.q}$ nach rechts und ${v.p ? weit(v.p) : 'weder nach oben noch nach unten'}.\nDie Steigung ist $m = ${roh}${m === roh ? '' : ' = ' + m}$.` + (v.p ? '' : ' Die Gerade ist waagerecht.') + `\nZiehe am blauen und am roten Punkt. Mit „Schritt“ baust du die Zeichnung auf${v.p < 0 ? '' : ', eine negative Zahl bei „nach oben“ heißt nach unten'}.`; },
  folge: [
    { v: { k: 0 }, t: 'Wir zeichnen $f(x) = \\frac{2}{3}x + 1$ ohne Wertetabelle.\nDer Startpunkt liegt auf der y-Achse. Wegen $n = 1$ ist das $(0|1)$.' },
    { v: { k: 1 }, t: 'Jetzt die Steigung $m = \\frac{2}{3}$. Der Nenner $3$ sagt, wie weit du nach rechts gehst.' },
    { v: { k: 2 }, t: 'Der Zähler $2$ sagt, wie weit du nach oben gehst. So kommst du zum zweiten Punkt $(3|3)$.' },
    { v: { k: 3 }, t: 'Vom Startpunkt geht es auch rückwärts: $3$ nach links und $2$ nach unten. Das ergibt $(-3|{-1})$.\nMit drei Punkten merkst du, wenn du dich verzählt hast.' },
    { v: { k: 4 }, t: 'Lege das Lineal an und zeichne die Gerade durch alle Punkte. Zeichne sie bis zum Rand des Koordinatensystems.' },
    { v: { p: -2 }, t: 'Bei $m = -\\frac{2}{3}$ gehst du $3$ nach rechts und $2$ nach unten. Die Gerade fällt.' },
    { v: { p: 2, q: 1 }, t: 'Auch eine ganze Zahl ist ein Bruch: $2 = \\frac{2}{1}$.\nBei $m = 2$ gehst du also $1$ nach rechts und $2$ nach oben.' },
    { v: { p: 1, q: 2 }, t: 'Eine Dezimalzahl schreibst du zuerst als Bruch: $0{,}5 = \\frac{1}{2}$.\nBei $m = 0{,}5$ gehst du $2$ nach rechts und $1$ nach oben.' }],
  raetsel(zu) {
    const [p, q] = aus(zu, [[1, 2], [-1, 2], [3, 2], [-3, 2], [2, 3], [-2, 3], [1, 3], [-1, 3], [4, 3], [-4, 3], [1, 4], [3, 4], [-3, 4], [2, 1], [-2, 1], [3, 1], [-3, 1], [-1, 1]]), n = aus(zu, [-3, -2, -1, 0, 2, 3]);
    const dez = q === 2 && zu() < .5, f = dez ? lin(p / q, n) : linBr(p, q, n), m = q === 1 ? `\\frac{${p}}{1}` : br(p, q);
    return { t: `Zeichne $f(x) = ${f}$. Schiebe dafür den blauen Punkt auf der y-Achse an die richtige Stelle und stelle das Steigungsdreieck ein.`, v: { k: 4, n: 1, p: 1, q: 1 }, fest: ['k'], lob: `Start in $${P(0, n)}$, dann $${q}$ nach rechts und ${weit(p)}.`,
      ok: v => v.n === n && v.p * q === p * v.q,
      tipp: v => v.n !== n ? (n ? 'Noch nicht. Beginne mit der Zahl ohne $x$: Dort schneidet die Gerade die y-Achse.' : 'Noch nicht. Es gibt keine Zahl ohne $x$, also ist $n = 0$. Wo beginnt die Gerade dann?') : v.p * p <= 0 ? `Der Startpunkt stimmt. ${p > 0 ? 'Die Steigung ist positiv, die Gerade muss steigen.' : 'Die Steigung ist negativ, die Gerade muss fallen.'}` : v.p * p === v.q * q ? 'Du hast Zähler und Nenner vertauscht. Der Nenner gehört zu „nach rechts“, der Zähler zu „nach oben“.' : `Der Startpunkt stimmt. Als Bruch ist die Steigung $m = ${m}$. Was gehört zu „nach rechts“, was zu „nach oben“?` };
  } };

/* ---------- 3 Steigung aus zwei Punkten ---------- */
const minus = (a, b) => `${a} - ${b < 0 ? `(${b})` : b}`;
const deltas = v => ({ dx: v.c - v.a, dy: v.d - v.b });
const steigung = v => { const { dx, dy } = deltas(v), roh = `\\frac{${dy}}{${dx}}`, m = br(dy, dx); return roh === m ? m : `${roh} = ${m}`; };
/* Steigung und Gleichung zu den eingestellten Punkten A(a|b) und B(c|d) */
const geradeAB = v => {
  const { dx, dy } = deltas(v);
  if (!dx) return [['Steigung', dy ? `$x_2 - x_1 = ${minus(v.c, v.a)} = 0$\nDurch $0$ kann man nicht teilen. Die Gerade ist senkrecht und hat keine Steigung.` : 'Beide Punkte sind gleich. Damit ist keine Gerade festgelegt.']];
  const m = br(dy, dx), pr = dy * v.a, N = v.b * dx - pr;                       // m · a = pr/dx, n = N/dx
  return [['Steigung', `$m = \\frac{y_2 - y_1}{x_2 - x_1}$\n$m = \\frac{${minus(v.d, v.b)}}{${minus(v.c, v.a)}} = ${steigung(v)}$`],
    ['A einsetzen', `$y = mx + n$\n$${v.b} = ${m} \\cdot ${kl(v.a)} + n$\n$${v.b} = ${br(pr, dx)} + n$`],
    ['Nach n auflösen', pr ? `$n = ${v.b}${brPm(-pr, dx)} = ${br(N, dx)}$` : `$n = ${v.b}$`],
    ['Gleichung', `$f(x) = ${linBr(dy, dx, N, dx)}$`],
    ['Probe mit B', `$f(${v.c}) = ${m} \\cdot ${kl(v.c)}${brPm(N, dx)} = ${v.d}$`]];
};
const punkte = {
  rechnung: geradeAB,
  regler: [{ id: 'a', n: '$x_1$', v: 1 }, { id: 'b', n: '$y_1$', v: -1 }, { id: 'c', n: '$x_2$', v: 3 }, { id: 'd', n: '$y_2$', v: 3 }].map(r => Object.assign({ min: -4, max: 4, step: 1 }, r)),
  leg: [[C.blau, 'Gerade durch $A$ und $B$'], [C.rot, 'Steigungsdreieck']],
  formel: (v, modus) => `$A${P(v.a, v.b)} \\quad B${P(v.c, v.d)}${modus === 'quiz' || !deltas(v).dx ? '' : ` \\quad m = ${br(deltas(v).dy, deltas(v).dx)}`}$`,
  bild(v) {
    const { dx, dy } = deltas(v), l = Math.hypot(dx, dy), L = [], M = [], k = 20 / l, re = dx >= 0, ob = dy >= 0;
    if (l > 1e-6) L.push({ x1: v.a - dx * k, y1: v.b - dy * k, x2: v.a + dx * k, y2: v.b + dy * k, col: C.blau, w: 7 });   // auch senkrecht
    L.push({ x1: v.a, y1: v.b, x2: v.c, y2: v.b, col: C.rot, w: 6 }, { x1: v.c, y1: v.b, x2: v.c, y2: v.d, col: C.rot, w: 6 });
    if (Math.abs(dx) > .7) M.push({ x: v.a + dx / 2, y: v.b, t: 'Δx = ' + s(dx), pos: ob ? 'u' : 'o', col: C.rot });
    if (Math.abs(dy) > .7) M.push({ x: v.c, y: v.b + dy / 2, t: 'Δy = ' + s(dy), pos: re ? 'r' : 'l', col: C.rot });
    M.push({ x: v.a, y: v.b, t: 'A', pos: re ? 'l' : 'r' }, { x: v.c, y: v.d, t: 'B', pos: ob ? (re ? 'lo' : 'ro') : re ? 'lu' : 'ru' });
    return { spec: { x: { min: -6, max: 6, box: 2 }, y: { min: -5, max: 5, box: 2 }, lines: L }, marken: M,
      griffe: [{ x: v.a, y: v.b, col: C.blau, zieh: (x, y) => ({ a: x, b: y }) }, { x: v.c, y: v.d, col: C.blau, zieh: (x, y) => ({ c: x, d: y }) }] };
  },
  text(v) { const { dx, dy } = deltas(v);
    return (dx ? `$\\Delta x = ${minus(v.c, v.a)} = ${dx}$\n$\\Delta y = ${minus(v.d, v.b)} = ${dy}$\n$m = \\frac{\\Delta y}{\\Delta x} = ${steigung(v)}$` : dy ? '$\\Delta x = 0$. Durch $0$ kann man nicht teilen: Die Gerade ist senkrecht und hat keine Steigung.' : 'Beide Punkte liegen aufeinander. Damit ist keine Gerade festgelegt.') + '\nZiehe an den Punkten $A$ und $B$.'; },
  folge: [
    { v: {}, t: 'Wie steil ist die Gerade durch $A(1|{-1})$ und $B(3|3)$?\nDas Steigungsdreieck zeigt den Weg von $A$ nach $B$: zuerst waagerecht $\\Delta x$, dann senkrecht $\\Delta y$.' },
    { v: {}, t: 'Rechne immer $B$ minus $A$:\n$\\Delta x = 3 - 1 = 2$\n$\\Delta y = 3 - (-1) = 4$\nDie Steigung ist $m = \\frac{\\Delta y}{\\Delta x} = \\frac{4}{2} = 2$.' },
    { v: { c: 2, d: 1 }, t: 'Rückt $B$ auf der Geraden näher an $A$, wird das Dreieck kleiner.\nDie Steigung bleibt gleich: $m = \\frac{2}{1} = 2$. Du darfst also zwei beliebige Punkte der Geraden nehmen.' },
    { v: { a: 3, b: 3, c: 1, d: -1 }, t: 'Vertauschst du $A$ und $B$, werden beide Strecken negativ: $\\Delta x = 1 - 3 = -2$ und $\\Delta y = -1 - 3 = -4$.\n$m = \\frac{-4}{-2} = 2$, wieder dasselbe. Wichtig ist nur, oben und unten dieselbe Reihenfolge zu nehmen.' },
    { v: { d: -3 }, t: 'Liegt $B$ rechts von $A$ und tiefer, ist $\\Delta y$ negativ: $\\Delta y = -3 - (-1) = -2$.\n$m = \\frac{-2}{2} = -1$. Die Gerade fällt.' },
    { v: { d: -1 }, t: 'Auf gleicher Höhe ist $\\Delta y = 0$. Dann ist $m = \\frac{0}{2} = 0$ und die Gerade waagerecht.' },
    { v: { c: 1 }, t: 'Liegt $B$ genau über $A$, ist $\\Delta x = 0$. Durch $0$ kann man nicht teilen.\nEine senkrechte Gerade hat keine Steigung. Sie gehört auch zu keiner Funktion.' }],
  raetsel(zu) {
    const I = [-4, -3, -2, -1, 0, 1, 2, 3, 4]; let a, b, p, q, c, d;
    do {
      [p, q] = aus(zu, [[1, 2], [-1, 2], [3, 2], [-3, 2], [2, 3], [-2, 3], [3, 4], [-3, 4], [2, 1], [-2, 1], [3, 1], [-3, 1], [1, 1], [-1, 1]]);
      a = aus(zu, I); b = aus(zu, I); const k = aus(zu, [-2, -1, 1, 2]); c = a + k * q; d = b + k * p;
    } while (!I.includes(c) || !I.includes(d));
    const m = br(p, q), passt = v => v.c !== a && (v.d - b) * q === p * (v.c - a);
    if (zu() < .5) return { t: `Die Gerade geht durch $A${P(a, b)}$. Verschiebe $B$ so, dass sie die Steigung $m = ${m}$ hat.`, v: { a, b, c: a, d: b }, fest: ['a', 'b'], lob: 'Jeder andere Punkt dieser Geraden wäre auch richtig.',
      ok: passt, tipp: v => { const x = v.c - a, y = v.d - b; return !x ? '$B$ muss links oder rechts von $A$ liegen, sonst gibt es keine Steigung.' : y * x * p <= 0 ? `Noch nicht. Bei $m = ${m}$ muss die Gerade ${p > 0 ? 'steigen' : 'fallen'}.` : y * p === x * q ? 'Du hast $\\Delta x$ und $\\Delta y$ vertauscht. $\\Delta y$ steht oben im Bruch.' : `Jetzt ist $\\frac{\\Delta y}{\\Delta x} = ${br(y, x)}$. Gehe von $A$ aus $${q}$ nach rechts und ${weit(p)}, oder beides in die Gegenrichtung.`; } };
    return { t: `Eine Gerade mit der Steigung $m = ${m}$ geht durch $A${P(a, b)}$. Auf welcher Höhe liegt $B$ bei $x_2 = ${c}$?`, v: { a, b, c, d: b }, fest: ['a', 'b', 'c'], lob: `$\\Delta x = ${c - a}$, also $\\Delta y = ${m} \\cdot ${kl(c - a)} = ${d - b}$.`,
      ok: passt, tipp: () => `Noch nicht. Von $A$ nach $B$ ist $\\Delta x = ${minus(c, a)} = ${c - a}$. Rechne damit $\\Delta y = m \\cdot \\Delta x$ aus.` };
  } };

/* ---------- 4 Funktionswert und Nullstelle ---------- */
const wertAn = v => v.m * v.x + v.n, null0 = v => -v.n / v.m;
/* Funktionswert mit eingesetzter Zahl, z. B. f(2) = 0,5 · 2 + 1 = 2 */
const ein = (name, m, n, x) => { const y = m * x + n, knapp = near(m, 0) || (near(m, 1) && near(n, 0)); return `${name}(${z(x)}) ${knapp ? '' : `= ${near(m, 1) ? z(x) : near(m, -1) ? '-' + kl(x) : `${z(m)} \\cdot ${kl(x)}`}${pm(n)} `}${gl(y)} ${z(y)}`; };
const nullstelle = {
  rechnung(v) {
    const L = [['Funktionswert', `$${ein('f', v.m, v.n, v.x)}$`]];
    if (near(v.m, 0)) { L.push(['Nullstelle', near(v.n, 0) ? 'Die Gerade liegt auf der x-Achse. Jede Stelle ist eine Nullstelle.' : `$0 = ${z(v.n)}$ stimmt nie. Es gibt keine Nullstelle.`]); return L; }
    const x = z(null0(v)), Z = [`$0 = ${lin(v.m, v.n)}$`], urs = near(v.n, 0);
    if (!urs && !near(v.m, 1)) Z.push(`$${z(-v.n)} = ${lin(v.m, 0)}$`);
    if (!urs || !near(v.m, 1)) Z.push(urs || near(Math.abs(v.m), 1) ? `$x = ${x}$` : `$x = \\frac{${z(-v.n)}}{${z(v.m)}} = ${x}$`);
    L.push(['Nullstelle', Z.join('\n')], ['Als Punkt', `$N(${x}|0)$`]);
    return L;
  },
  regler: [{ id: 'x', n: 'Stelle $x$', min: -5, max: 5, step: .5, v: 2 }, { id: 'm', n: 'Steigung $m$', list: [-2, -1, -.5, 0, .5, 1, 2], v: .5 }, { id: 'n', n: 'y-Achsenabschnitt $n$', min: -4, max: 4, step: 1, v: 1 }],
  leg: [[C.blau, 'Gerade'], [C.rot, 'von der Stelle zum Funktionswert', 1]],
  formel: v => `$f(x) = ${lin(v.m, v.n)}$`,
  bild(v, o) {
    const y = wertAn(v), quiz = o.modus === 'quiz', nul = near(y, 0), col = nul && !quiz ? C.gruen : C.rot, M = [];
    if (!quiz && nul) M.push({ x: v.x, y: 0, t: 'Nullstelle ' + s(v.x), pos: v.x > 2 ? 'lo' : v.x < -2 ? 'ro' : v.m > 0 ? 'lo' : 'ro', col });
    else if (!quiz) M.push({ x: v.x, y: y > 0 ? -.35 : 0, t: 'x = ' + s(v.x), pos: y > 0 ? 'u' : 'o', col }, { x: v.x >= 0 ? -.4 : 0, y, t: 'f(x) = ' + s(y), pos: v.x >= 0 ? 'l' : 'r', col });
    return { spec: { x: { min: -6, max: 6, box: 2 }, y: { min: -5, max: 5, box: 2 }, graphs: [{ f: x => v.m * x + v.n, col: C.blau, w: 7 }],
      lines: [{ x1: v.x, y1: 0, x2: v.x, y2: y, col, w: 5, dash: true }, { x1: v.x, y1: y, x2: 0, y2: y, col, w: 5, dash: true }] }, marken: M,
      griffe: [{ x: v.x, y, col, zieh: x => ({ x }) }] };
  },
  text(v) { const y = wertAn(v);
    return `$${ein('f', v.m, v.n, v.x)}$\n` + (near(y, 0) ? `Der Funktionswert ist $0$: $x = ${z(v.x)}$ ist ${near(v.m, 0) ? 'wie jede andere Stelle ' : ''}eine Nullstelle.` : `Der Punkt $${P(v.x, y)}$ liegt auf der Geraden${Math.abs(y) > 5 ? ', aber außerhalb des Bildes' : ''}.\n` + (near(v.m, 0) ? 'Alle Punkte liegen gleich hoch. Es gibt keine Nullstelle.' : `Die Nullstelle liegt bei $x = ${z(null0(v))}$.`)) + '\nZiehe den Punkt an der Geraden entlang.'; },
  folge: [
    { v: {}, t: '$f(2)$ ist der Funktionswert an der Stelle $x = 2$.\nGehe von $x = 2$ senkrecht bis zur Geraden, dann waagerecht zur y-Achse. Dort liest du $2$ ab.\nGerechnet: $f(2) = 0{,}5 \\cdot 2 + 1 = 2$' },
    { v: { x: 4 }, t: 'Andersherum: Für welches $x$ ist $f(x) = 3$?\nGehe bei $y = 3$ waagerecht zur Geraden und dann senkrecht zur x-Achse: $x = 4$.\nGerechnet: $3 = 0{,}5x + 1$, also $2 = 0{,}5x$ und $x = 4$.' },
    { v: { x: 0 }, t: 'Bei $x = 0$ bist du auf der y-Achse. $f(0) = 0{,}5 \\cdot 0 + 1 = 1$, das ist genau $n$.' },
    { v: { x: -2 }, t: 'Bei $x = -2$ ist der Funktionswert $0$. Die Gerade schneidet dort die x-Achse. Diese Stelle heißt Nullstelle.\nGerechnet: $0 = 0{,}5x + 1$, also $-1 = 0{,}5x$ und $x = -2$.' },
    { v: { x: -4 }, t: 'Links von der Nullstelle liegt die Gerade hier unter der x-Achse. Die Funktionswerte sind negativ: $f(-4) = 0{,}5 \\cdot (-4) + 1 = -1$.' },
    { v: { x: 3, m: -1, n: 3 }, t: 'Eine andere Gerade: $f(x) = -x + 3$.\n$0 = -x + 3$, also $x = 3$. Die Nullstelle als Punkt ist $N(3|0)$.' },
    { v: { x: 3, m: 0, n: 2 }, t: 'Die waagerechte Gerade $f(x) = 2$ erreicht die x-Achse nie. Sie hat keine Nullstelle.' }],
  raetsel(zu) {
    const art = aus(zu, [0, 1, 2]), I = [-4, -3, -2, -1, 1, 2, 3, 4]; let m, n, x, y;
    do {
      m = aus(zu, [-2, -1, -.5, .5, 1, 2]); n = aus(zu, I); x = aus(zu, I);
      if (art === 0) x = -n / m; if (art === 2) n = -m * x; y = m * x + n;
    } while (Math.abs(x) > 5 || Math.abs(n) > 4 || Math.abs(y) > 4 || !Number.isInteger(n) || !Number.isInteger(y) || (art === 1 && y === 0));
    if (art === 2) return { t: `Die Gerade hat die Steigung $m = ${z(m)}$. Stelle $n$ so ein, dass ihre Nullstelle bei $x = ${x}$ liegt.`, v: { m, n: 0, x }, fest: ['m', 'x'], lob: `Das ist $f(x) = ${lin(m, n)}$.`,
      ok: v => near(v.n, n), tipp: v => `Bei $x = ${x}$ liegt die Gerade noch ${wertAn(v) > 0 ? 'über' : 'unter'} der x-Achse.` };
    return { t: art ? `Für welches $x$ ist $f(x) = ${z(y)}$? Schiebe den Punkt an die richtige Stelle.` : 'Schiebe den Punkt zur Nullstelle von $f$.', v: { m, n, x: 0 }, fest: ['m', 'n'], lob: `$${ein('f', m, n, x)}$`,
      ok: v => near(v.x, x), tipp: v => art ? `Noch nicht. Suche $${z(y)}$ auf der y-Achse und gehe von dort waagerecht zur Geraden.` : near(v.x, 0) ? 'Hier schneidet die Gerade die y-Achse. Gesucht ist der Schnittpunkt mit der x-Achse.' : 'Noch nicht. An der Nullstelle schneidet die Gerade die x-Achse, dort ist $f(x) = 0$.' };
  } };

/* ---------- 5 Schnittpunkt zweier Geraden: f(x) = x + 1 bleibt, g lässt sich verstellen ---------- */
const fw = x => x + 1, gw = (v, x) => v.m * x + v.n, sx = v => near(v.m, 1) ? null : (v.n - 1) / (1 - v.m);
const lage = v => near(v.n, 1) ? 'Beide Gleichungen sind gleich. Es ist dieselbe Gerade.' : 'Gleiche Steigung, aber verschiedenes $n$: Die Geraden sind parallel. Es gibt keinen Schnittpunkt.';
const schnitt = {
  rechnung(v) {
    const x = sx(v), k = 1 - v.m, L = [['Gleichsetzen', `$f(x) = g(x)$\n$x + 1 = ${lin(v.m, v.n)}$`]];
    if (x === null) { L.push(['Ergebnis', near(v.n, 1) ? 'Die Gleichung stimmt für jedes $x$. Es ist dieselbe Gerade.' : `Auf beiden Seiten $x$ abziehen: $1 = ${z(v.n)}$. Das stimmt nie, es gibt keinen Schnittpunkt.`]); return L; }
    L.push(['Nach x auflösen', near(k, 1) ? `$x = ${z(x)}$` : `$${vorz(k)}x = ${z(v.n - 1)}$\n$x = ${near(x, 0) || near(k, -1) ? '' : `\\frac{${z(v.n - 1)}}{${z(k)}} = `}${z(x)}$`]);
    L.push(['In f(x) einsetzen', `$${ein('f', 1, 1, x)}$`], ['Probe mit g(x)', `$${ein('g', v.m, v.n, x)}$`], ['Schnittpunkt', `$S${P(x, fw(x))}$`]);
    return L;
  },
  regler: [{ id: 'x', n: 'Stelle $x$', min: -5, max: 5, step: .25, v: 1 }, { id: 'm', n: 'Steigung von $g$', list: [-3, -1, 0, .5, 1, 1.5, 2, 3], v: -1 }, { id: 'n', n: '$n$ von $g$', min: -4, max: 4, step: 1, v: 3 }],
  leg: [[C.blau, '$f(x) = x + 1$'], [C.gruen, '$g(x) = mx + n$'], [C.rot, 'Unterschied an der Stelle $x$']],
  formel: v => `$f(x) = x + 1 \\qquad g(x) = ${lin(v.m, v.n)}$`,
  bild(v, o) {
    const a = fw(v.x), b = gw(v, v.x), t = near(a, b), M = [{ x: v.x, y: a + b > 0 ? -.35 : 0, t: 'x', pos: a + b > 0 ? 'u' : 'o', col: C.rot }];
    const pt = (X, Y, y, c, r) => Math.abs(y) > 5 ? '' : `<circle cx="${X(v.x)}" cy="${Y(y)}" r="${r}" fill="${c}" stroke="#fff" stroke-width="3" pointer-events="none"/>`;
    if (t && !near(v.m, 1) && o.modus !== 'quiz') M.push({ x: v.x, y: a, t: `S(${s(v.x)}|${s(a)})`, pos: v.x > 2.5 ? 'l' : 'r', col: C.rot });
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -5, max: 5, box: 2 }, graphs: [{ f: fw, col: C.blau, w: 7 }, { f: x => gw(v, x), col: C.gruen, w: 7, dash: near(v.m, 1) && near(v.n, 1) }],
      lines: [{ x1: v.x, y1: 0, x2: v.x, y2: Math.abs(a) < Math.abs(b) ? a : b, col: C.rot, w: 3, dash: true }, { x1: v.x, y1: a, x2: v.x, y2: b, col: C.rot, w: 10 }] }, marken: M,
      vor: (X, Y) => t ? pt(X, Y, a, C.rot, 15) : pt(X, Y, a, C.blau, 12) + pt(X, Y, b, C.gruen, 12),
      griffe: [{ x: 0, y: v.n, col: C.gruen, zieh: (x, y) => ({ n: y }) }, { x: 2, y: gw(v, 2), col: C.gruen, zieh: (x, y) => ({ m: (y - v.n) / 2 }) }, { x: v.x, y: 0, zieh: x => ({ x }) }] };
  },
  text(v) { const a = fw(v.x), b = gw(v, v.x), x = sx(v);
    return `An der Stelle $x = ${z(v.x)}$: $f(x) ${gl(a)} ${z(a)}$ und $g(x) ${gl(b)} ${z(b)}$, also $f(x) ${near(a, b) ? '=' : a < b ? '<' : '>'} g(x)$.\n` + (x === null ? lage(v) : near(x, v.x) ? `Beide Werte sind gleich: Das ist der Schnittpunkt $S${P(x, a)}$.` : `Gleich groß sind sie bei $x = ${z(x)}$.`) + '\nZiehe am roten Punkt, um die Stelle zu ändern, oder an den grünen Punkten.'; },
  folge: [
    { v: { x: -2 }, t: 'Zwei Geraden: $f(x) = x + 1$ und $g(x) = -x + 3$.\nAn der Stelle $x = -2$ ist $f(x) = -1$ und $g(x) = 5$. Der dicke rote Strich zeigt den Unterschied.' },
    { v: { x: 0 }, t: 'Weiter rechts wird der Unterschied kleiner: Bei $x = 0$ ist $f(x) = 1$ und $g(x) = 3$.' },
    { v: { x: 1 }, t: 'Bei $x = 1$ haben beide den Wert $2$. Das ist der Schnittpunkt $S(1|2)$.\nDeshalb setzt du beim Rechnen gleich: $x + 1 = -x + 3$, also $2x = 2$ und $x = 1$.' },
    { v: { x: 3 }, t: 'Rechts vom Schnittpunkt liegt $f$ oben: $f(3) = 4$ und $g(3) = 0$.\nAlso gilt $f(x) < g(x)$ links von $x = 1$ und $f(x) > g(x)$ rechts davon. So vergleichst du auch zwei Angebote.' },
    { v: { m: 2, n: -1, x: 2 }, t: 'Eine andere Gerade: $g(x) = 2x - 1$.\n$x + 1 = 2x - 1$, also $-x = -2$ und $x = 2$. Einsetzen: $f(2) = 2 + 1 = 3$. Der Schnittpunkt ist $S(2|3)$.' },
    { v: { m: 1, n: 3, x: 1 }, t: 'Haben beide dieselbe Steigung, bleibt der Unterschied überall gleich. Die Geraden sind parallel.\n$x + 1 = x + 3$ hat keine Lösung, es gibt keinen Schnittpunkt.' },
    { v: { m: 1, n: 1, x: 1 }, t: 'Stimmen $m$ und $n$ überein, liegen beide Geraden aufeinander. Es ist dieselbe Gerade.' }],
  raetsel(zu) {
    const art = aus(zu, [0, 1, 2]);
    if (art === 0) { const n = aus(zu, [-4, -3, -2, -1, 0, 2, 3, 4]);
      return { t: `Stelle $g$ so ein, dass $g$ parallel zu $f$ ist und die y-Achse in $${P(0, n)}$ schneidet.`, v: { m: -1, n: 1, x: 0 }, lob: `Das ist $g(x) = ${lin(1, n)}$.`,
        ok: v => near(v.m, 1) && near(v.n, n), tipp: v => near(v.m, 1) ? 'Die Steigung stimmt. Verschiebe $g$ noch, bis der Schnittpunkt mit der y-Achse passt.' : 'Noch nicht. Parallele Geraden haben dieselbe Steigung. Welche Steigung hat $f(x) = x + 1$?' }; }
    let m, n, x; do { m = aus(zu, [-3, -1, 0, .5, 2, 3]); x = aus(zu, [-4, -3, -2, -1, 1, 2, 3, 4].concat(art === 1 ? [] : [-1.5, -.5, .5, 1.5])); n = 1 + x * (1 - m); } while (Math.abs(n) > 4 || !Number.isInteger(n));
    if (art === 1) return { t: `$g$ hat die Steigung $${z(m)}$. Verschiebe $g$ so, dass sich beide Geraden bei $x = ${x}$ schneiden.`, v: { m, x, n: 1 }, fest: ['m', 'x'], lob: `$f(${x}) = ${z(fw(x))}$ und $g(${x}) = ${z(fw(x))}$`,
      ok: v => near(v.n, n), tipp: v => `Bei $x = ${x}$ liegt $g$ noch ${gw(v, x) > fw(x) ? 'über' : 'unter'} $f$.` };
    return { t: 'An welcher Stelle haben $f$ und $g$ denselben Wert? Setze die Gleichungen gleich und stelle $x$ ein.', v: { m, n, x: 0 }, fest: ['m', 'n'], lob: `Der Schnittpunkt ist $S${P(x, fw(x))}$.`,
      ok: v => near(v.x, x), tipp: v => `Bei $x = ${z(v.x)}$ ist $f(x) ${gl(fw(v.x))} ${z(fw(v.x))}$, aber $g(x) ${gl(gw(v, v.x))} ${z(gw(v, v.x))}$. Löse $x + 1 = ${lin(m, n)}$ nach $x$ auf.` };
  } };

/* ---------- 6 Kerze ---------- */
const hoehe = (v, t) => Math.max(0, v.h - v.r * t), ende = v => v.h / v.r;
const kerze = {
  rechnung(v) { const e = ende(v), y = hoehe(v, v.t);
    return [['Gleichung aufstellen', `Anfangshöhe: $n = ${z(v.h)}$\nJede Stunde weniger: $m = ${z(-v.r)}$\n$f(x) = ${lin(-v.r, v.h)}$`],
      [`Höhe nach ${s(v.t)} h`, v.t > e + 1e-9 ? 'Die Kerze ist schon abgebrannt. Die Gleichung gilt hier nicht mehr.' : `$f(${z(v.t)}) = ${z(-v.r)} \\cdot ${z(v.t)} + ${z(v.h)} ${gl(y)} ${z(y)}$`],
      ['Abgebrannt', `$0 = ${lin(-v.r, v.h)}$\n$${z(v.r)}x = ${z(v.h)}$\n$x = \\frac{${z(v.h)}}{${z(v.r)}} ${gl(e)} ${z(e)}$`]]; },
  regler: [{ id: 't', n: 'Zeit $x$', min: 0, max: 8, step: .5, v: 0, e: 'h' }, { id: 'h', n: 'Anfangshöhe', min: 6, max: 12, step: 1, v: 12, e: 'cm' }, { id: 'r', n: 'weniger pro Stunde', list: [1.5, 2, 2.5, 3], v: 1.5, e: 'cm' }],
  leg: [[C.blau, 'Höhe der Kerze'], [C.rot, 'Änderung in einer Stunde']],
  formel: v => `$f(x) = ${lin(-v.r, v.h)}$ · in cm, $x$ in h`,
  bild(v, o) {
    const e = ende(v), y = hoehe(v, v.t), M = [{ x: 1, y: v.h - v.r / 2, t: s(-v.r) + ' cm', pos: 'r', col: C.rot }];
    if (o.modus !== 'quiz' && v.t > 1.9) M.push({ x: v.t, y: y + 1.1, t: (near(y, rund(y)) ? '' : '≈ ') + s(y) + ' cm', pos: 'r' });
    return { spec: { x: { min: 0, max: 9, box: 2 }, y: { min: 0, max: 13, box: 1, every: 2 }, graphs: [{ f: x => v.h - v.r * x, from: 0, to: e, col: C.blau, w: 7 }],
      lines: [{ x1: 0, y1: v.h, x2: 1, y2: v.h, col: C.rot, w: 6 }, { x1: 1, y1: v.h, x2: 1, y2: v.h - v.r, col: C.rot, w: 6 }] }, marken: M,
      hinter(X, Y) {                                                          // die Kerze jetzt und blass zu jeder vollen Stunde davor; ihre Spitzen liegen auf der Geraden
        const k = (x, h, blass) => h <= 0 ? '' : `<rect x="${rund(X(x) - 20, 1)}" y="${Y(h)}" width="40" height="${-Y(h)}" rx="5" fill="${blass ? '#f6ead2' : '#e9c98a'}"/>`;
        let g = ''; for (let i = 0; i < v.t - .3; i++) g += k(i, hoehe(v, i), 1);
        const a = X(v.t), b = Y(y);
        return g + (y > 0 ? k(v.t, y) + `<path d="M${a} ${b}v-14" stroke="#444" stroke-width="5"/><path d="M${a} ${rund(b - 78, 1)}c26 30 26 66 0 66s-26 -36 0 -66z" fill="#f5a623"/><path d="M${a} ${rund(b - 48, 1)}c12 16 12 34 0 34s-12 -18 0 -34z" fill="#ffe48a"/>` : `<ellipse cx="${a}" cy="-5" rx="34" ry="8" fill="#e9c98a"/>`);
      },
      griffe: [{ x: 0, y: v.h, col: C.blau, zieh: (x, h) => ({ h }) }, { x: v.t, y: 0, col: '#2d69af', zieh: x => ({ t: x }) }] };
  },
  text(v) { const e = ende(v), y = hoehe(v, v.t);
    return (v.t > e + 1e-9 ? `Nach $${z(v.t)}$ Stunden ist die Kerze schon abgebrannt. Die Gleichung gilt nur, solange sie brennt.` : `Nach $${z(v.t)}$ Stunden: $f(${z(v.t)}) = ${z(-v.r)} \\cdot ${z(v.t)} + ${z(v.h)} ${gl(y)} ${z(y)}$, also ${near(y, rund(y)) ? '' : 'etwa '}$${z(y)}$ cm.`) + `\nAbgebrannt ist sie nach ${near(e, rund(e)) ? '' : 'etwa '}$${z(e)}$ Stunden.\nZiehe die Kerze unten nach rechts oder ändere am Punkt auf der y-Achse die Anfangshöhe.`; },
  folge: [
    { v: {}, t: 'Eine Kerze ist am Anfang $12$ cm hoch. In jeder Stunde brennt sie um $1{,}5$ cm ab.\nDer Anfang gehört zu $x = 0$. Deshalb ist $n = 12$.' },
    { v: { t: 1 }, t: 'Nach einer Stunde sind es noch $12 - 1{,}5 = 10{,}5$ cm.\nDie Änderung pro Stunde ist die Steigung. Weil die Kerze kürzer wird, ist sie negativ: $m = -1{,}5$.' },
    { v: { t: 4 }, t: 'In jeder Stunde brennt gleich viel ab. Deshalb liegen die Spitzen aller Kerzen auf einer Geraden.\nNach $4$ Stunden: $f(4) = -1{,}5 \\cdot 4 + 12 = 6$, also $6$ cm.' },
    { v: { t: 8 }, t: 'Wann ist sie abgebrannt? Dann ist die Höhe $0$. Gesucht ist also die Nullstelle:\n$0 = -1{,}5x + 12$, also $1{,}5x = 12$ und $x = 8$. Nach $8$ Stunden ist die Kerze abgebrannt.' },
    { v: { t: 4, r: 3 }, t: 'Eine dünnere Kerze verliert $3$ cm pro Stunde. Die Gerade fällt steiler: $f(x) = -3x + 12$.\nSie ist schon nach $4$ Stunden abgebrannt.' },
    { v: { t: 6, h: 9 }, t: 'Eine kürzere Kerze startet bei $9$ cm und verliert wieder $1{,}5$ cm pro Stunde. Die Gerade liegt tiefer, ist aber gleich steil wie am Anfang.\nSie brennt $6$ Stunden: $-1{,}5 \\cdot 6 + 9 = 0$.' }],
  raetsel(zu) {
    const art = aus(zu, [0, 1, 2]); let h, r, t;
    if (art === 0) { [h, r] = aus(zu, [[6, 1.5], [6, 2], [6, 3], [8, 2], [9, 1.5], [9, 3], [10, 2], [10, 2.5], [12, 2], [12, 3]]);
      return { t: `Eine Kerze ist am Anfang $${h}$ cm hoch und nach $${h / r}$ Stunden abgebrannt. Stelle die Anfangshöhe ein und wie viel sie pro Stunde verliert.`, v: { h: h === 12 ? 11 : 12, r: r === 1.5 ? 2 : 1.5, t: 0 }, fest: ['t'], lob: `$${h} : ${h / r} = ${z(r)}$, also $f(x) = ${lin(-r, h)}$.`,
        ok: v => v.h === h && near(v.r, r), tipp: v => v.h !== h ? 'Noch nicht. Stelle zuerst die Anfangshöhe ein.' : `Die Anfangshöhe stimmt. $${h}$ cm müssen sich auf $${h / r}$ Stunden verteilen.` }; }
    do { h = aus(zu, [7, 8, 9, 10, 11, 12]); r = aus(zu, [1.5, 2, 2.5, 3]); t = aus(zu, [2, 3, 4, 6]); } while (h - r * t < 1 || (art === 2 && (t === 3 || (h === 12 && r === 1.5))));
    const y = z(h - r * t), u = t / 2;
    if (art === 1) return { t: `Die Kerze ist am Anfang $${h}$ cm hoch und verliert pro Stunde $${z(r)}$ cm. Nach wie vielen Stunden ist sie noch $${y}$ cm hoch?`, v: { h, r, t: 0 }, fest: ['h', 'r'], lob: `$f(${t}) = ${z(-r)} \\cdot ${t} + ${h} = ${y}$`,
      ok: v => near(v.t, t), tipp: v => `Da ist die Kerze ${v.t < t ? 'noch höher' : 'schon kürzer'} als $${y}$ cm.` };
    return { t: `Nach $${u}$ ${u === 1 ? 'Stunde' : 'Stunden'} ist eine Kerze noch $${z(h - r * u)}$ cm hoch, nach $${t}$ Stunden noch $${y}$ cm. Stelle die passende Kerze ein.`, v: { t: 0 }, lob: `Das ist $f(x) = ${lin(-r, h)}$.`,
      ok: v => v.h === h && near(v.r, r), tipp: v => near(v.r, r) ? 'Die Änderung pro Stunde stimmt. Wie hoch war die Kerze am Anfang, bei $x = 0$?' : `Noch nicht. Wie viele Zentimeter verliert die Kerze zwischen $${u}$ und $${t}$ Stunden? Teile durch die Anzahl der Stunden dazwischen.` };
  } };

const liste = [gerade, zeichnen, punkte, nullstelle, schnitt, kerze];
return { mount: (el, i, KM) => MTE.mount(el, liste[i], KM), liste, ende };
})();
if (typeof module !== 'undefined') module.exports = MTA;
