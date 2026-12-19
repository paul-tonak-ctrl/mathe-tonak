/* Animationen Exponentialfunktionen: Plus oder mal, Grenze erreichen, Kurve verändern, Logarithmus als Umkehrung.
   Aufbau siehe shared/experiment.js. Alle Werte gehören zu eigenen Beispielen, nie zur aktuellen Aufgabe. */
/* mathe-tonak · Baustein für Animationen im großen Fenster (MTE), bisher Lineare Funktionen, Quadratische Funktionen und Exponentialfunktionen.
   build.js setzt ihn in die anim.js des Themas ein, er lädt deshalb erst beim Klick. Braucht MTK (koord.js).
   MTE.mount(el, E, KM) baut ein Experiment auf, immer mit denselben drei Teilen:
     Vorführung        E.folge: Schritte { v: Werte, t: Text }; die Werte laufen weich zum nächsten Schritt, einer nach dem anderen.
                       Freiwillig: r: [neue Zeilen der Rechnung] (ältere bleiben stehen, neue sind orange), leer: Rechnung neu beginnen,
                       neu: Name eines neuen Beispiels (beginnt auch die Rechnung neu), f: andere Formelzeile, z: was im Bild zu sehen ist.
                       Je Klick nur eine Änderung und höchstens zwei kurze Sätze (Paul, 19.12.2026). Regler sind hier ausgeblendet.
     Selbst probieren  Regler und Griffe im Bild, dazu E.text(v)
     Rätsel            E.raetsel(zufall) -> { t, v: Startwerte, fest: [gesperrte Regler], ziel, auto, lob, ok(v), tipp(v) }
   Ein Experiment:
     regler: [{ id, n: Name, min, max, step | list, v: Start, e: Einheit }],  wahl: [{ id, n, o: [[Wert, Text], …], v }]
     bild(v, { modus, ziel, schritt }) -> { spec für MTK, hinter(X, Y), vor(X, Y), marken: [{ x, y, t, col, pos }], griffe: [{ x, y, col, zieh(x, y) -> Werte }] }
     formel(v, modus), text(v), leg: [[Farbe, Text, gestrichelt]], unter(v): HTML unter dem Bild (freiwillig)
     rechnung(v) -> [[Überschrift, Text], …]: Rechnung zum Auf- und Zuklappen unter dem Bild, im Rätsel ausgeblendet (freiwillig)
   Rechnung in Texten: jede Umformung in eine eigene Zeile, '$2x + 1 = 3$ | $-1$' (rechts die Umformung). Aufeinander folgende Formelzeilen
   stehen am = ausgerichtet untereinander, Rechenketten a = b = c werden von selbst in Zeilen zerlegt.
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
.ex .tx{height:13em;overflow:hidden auto;border-left:4px solid #2d69af;background:#f1f6fc;border-radius:0 8px 8px 0;padding:8px 12px;box-sizing:border-box}.ex .tx p{margin:0 0 .5em}.ex .or{color:${C.rot}}.ex.vor .rg,.ex.vor .wa{display:none}.ex.vor .tx{height:20em}.ex .tx .ja{color:${C.gruen};font-weight:600}.ex .tx .nein{color:${C.warn}}
.ex .nr{color:#5b6475;font-size:14px;font-weight:600}
.ex .bt{display:flex;gap:8px;margin:10px 0;min-height:42px}.ex .bt .btn{flex:1 1 0;min-height:42px;padding:6px 10px;font-size:15px}.ex .bt .btn:disabled{opacity:.4}
.ex .rg{display:grid;grid-template-columns:auto minmax(0,1fr) 4.2em;gap:0 12px;align-items:center}.ex .rg label{display:contents}.ex .rg input{width:100%;height:36px;margin:0;accent-color:#2d69af;cursor:pointer}.ex .rg output{text-align:right;font-variant-numeric:tabular-nums}.ex .rg .zu{opacity:.4}
.ex .wa{display:flex;align-items:center;gap:8px;margin-top:8px}.ex .wa>span{flex:1 1 0}.ex .wa button{min-height:36px;padding:4px 12px;font:inherit;font-size:15px;border:1px solid #2d69af;border-radius:8px;background:#fff;color:#2d69af;cursor:pointer}.ex .wa button[aria-pressed=true]{background:#2d69af;color:#fff}.ex .wa button:disabled{opacity:.45;cursor:default}
.ex table{border-collapse:collapse;width:100%;margin-top:8px;font-variant-numeric:tabular-nums;font-size:15px;table-layout:fixed}.ex th:first-child{width:20%;text-align:left}.ex td,.ex th{padding:2px 4px;text-align:center;border:1px solid #c6d3e4}.ex td small{display:block;color:#5b6475;font-size:12px;line-height:1.2}.ex .akt{background:#dcecff;font-weight:700}
.ex.re .st svg.ks{max-height:calc(100dvh - 200px)}.ex details{grid-column:1/-1;border:1px solid #c6d3e4;border-radius:8px}.ex summary{cursor:pointer;padding:9px 14px;font-weight:600;color:#2d69af}.ex summary:focus-visible{outline:3px solid #c8430a;outline-offset:-3px}
.ex .ze{display:grid;grid-template-columns:auto minmax(0,1fr);gap:7px 20px;padding:4px 14px 14px;align-items:baseline}.ex .ze>b{font-size:15px;color:#5b6475}.ex .ze p{margin:0 0 5px}.ex .ze p:last-child{margin:0}
@media(max-width:900px){.ex.re .st svg.ks{max-height:38dvh}.ex .ze{grid-template-columns:minmax(0,1fr);gap:2px}.ex .ze>div{margin-bottom:8px}.ex{grid-template-columns:minmax(0,1fr);gap:6px;font-size:15px}.ex .st svg.ks{max-height:40dvh}.ex.mit .st svg.ks{max-height:29dvh}.ex .leg{font-size:13px;gap:0 14px;margin-bottom:2px}.ex .tx{height:11.2em;padding:6px 10px}.ex.vor .tx{height:17em}.ex .fo{height:2.1em}.ex .tabs{margin-bottom:4px}.ex .bt{margin:6px 0}.ex .rg input{height:32px}.ex table{font-size:12px;margin-top:3px}.ex td small{font-size:10px}.ex .wa{margin-top:4px}}`;
const strich = (c, da) => `<svg viewBox="0 0 34 14" aria-hidden="true"><path d="M1 7H33" stroke="${c}" stroke-width="${c === C.ziel ? 10 : 4}"${da ? ' stroke-dasharray="7 5"' : ''}/></svg>`;
const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const POS = { ro: [24, -18, 'start'], lo: [-24, -18, 'end'], ru: [24, 42, 'start'], lu: [-24, 42, 'end'], o: [0, -30, 'middle'], u: [0, 54, 'middle'], r: [26, 12, 'start'], l: [-26, 12, 'end'] };

/* Formelzeile in Zeilen [links, Zeichen, rechts, Umformung] zerlegen, getrennt an jedem = oder ≈ außerhalb von Klammern; sonst null */
function zeilen(t) {
  const m = t.match(/^\$([^$]+)\$(?: \| \$([^$]+)\$)?$/); if (!m) return null;
  const teil = [], zei = []; let tief = 0, a = 0, f = m[1];
  for (let i = 0; i < f.length; i++) {
    if (f[i] === '{') tief++; else if (f[i] === '}') tief--;
    const r = tief ? '' : f[i] === '=' ? '=' : f.startsWith('\\approx', i) ? '\\approx' : '';
    if (r) { teil.push(f.slice(a, i).trim()); zei.push(r); i += r.length - 1; a = i + 1; }
  }
  if (!zei.length) return null; teil.push(f.slice(a).trim());
  return zei.map((r, i) => [i ? '' : teil[0], r, teil[i + 1], i === zei.length - 1 ? m[2] || '' : '']);
}
/* Text aus Zeilen: Sätze als Absätze, Formelzeilen als ausgerichteter Block; ab der Zeile neu in Orange */
function satz(L, KM, neu) {
  let h = '', B = [];
  const ende = () => { if (!B.length) return;
    const f = (c, n) => c && n ? `\\textcolor{${C.rot}}{${c}}` : c;
    h += `<p class="re">${KM('$\\begin{aligned}' + B.map(([l, r, w, o, n]) => `${f(l, n)} &${f(`{}${r} ${w}`, n)}${o ? ` &&${f(`\\mid ${o}`, n)}` : ''}`).join(' \\\\[2pt] ') + '\\end{aligned}$')}</p>`; B = []; };
  L.forEach((t, i) => { const z = zeilen(t), n = i >= neu; if (z) z.forEach(q => B.push(q.concat(n))); else { ende(); h += `<p${n ? ' class="or"' : ''}>${KM(t)}</p>`; } });
  ende(); return h;
}

/* Bild als SVG-Text; was außerhalb des Koordinatensystems liegt, fällt weg, damit die Größe immer gleich bleibt */
function zeichne(b, still) {
  const p = b.spec, ux = p.x.box * 50 / (p.x.step || 1), uy = p.y.box * 50 / (p.y.step || 1), X = x => rund(x * ux, 1), Y = y => rund(-y * uy, 1);
  const drin = q => q.x >= p.x.min - 1e-6 && q.x <= p.x.max + 1e-6 && q.y >= p.y.min - 1e-6 && q.y <= p.y.max + 1e-6;
  let g = MTK.draw(Object.assign({}, p, { points: (p.points || []).filter(drin) })).svg;
  if (b.hinter) g = g.replace('<svg x=', () => b.hinter(X, Y) + '<svg x=');
  let vor = b.vor ? b.vor(X, Y) : '';
  (b.griffe || []).forEach((h, i) => { if (drin(h)) vor += `<g class="gr" data-g="${i}"><circle cx="${X(h.x)}" cy="${Y(h.y)}" r="52" fill="transparent"/>${still ? '' : `<circle class="hof" cx="${X(h.x)}" cy="${Y(h.y)}" r="30" fill="${h.col || C.rot}" opacity=".2"/>`}<circle cx="${X(h.x)}" cy="${Y(h.y)}" r="14" fill="${h.col || C.rot}" stroke="#fff" stroke-width="4"/></g>`; });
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
    bild = E.bild(v, { modus, ziel: modus === 'quiz' && R ? R.ziel : null, schritt: modus === 'zeig' ? E.folge[nr] : null }); mass = zeichne(bild, modus === 'zeig'); $('.st').innerHTML = mass.svg;
    if (E.unter) $('.un').innerHTML = E.unter(v);
    for (const r of E.regler) {
      const l = $(`[data-r="${r.id}"]`), i = l.querySelector('input'), t = s(v[r.id]) + (r.e ? ' ' + r.e : '');
      i.value = stelle(r, v[r.id]); i.disabled = ist(r.id); l.querySelector('output').textContent = t; i.setAttribute('aria-valuetext', t);
      for (const c of l.children) c.classList.toggle('zu', ist(r.id));
    }
    for (const w of W) $(`[data-w="${w.id}"]`).querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-pressed', w.o[i][0] === v[w.id]); b.disabled = ist(w.id); });
  }
  const abs = t => satz(t.split('\n'), KM);
  /* Vorführung: Name des Beispiels und die Rechnung bis hierhin */
  function vorfuehrung() {
    let a = nr, b = nr; while (a > 0 && !E.folge[a].neu) a--; while (b > a && !E.folge[b].leer) b--;
    const alt = E.folge.slice(b, nr).flatMap(q => q.r || []), f = E.folge[nr];
    return `<div class="nr">Schritt ${nr + 1} von ${E.folge.length}${E.folge[a].neu ? ' · ' + E.folge[a].neu : ''}</div>` + abs(f.t) + satz(alt.concat(f.r || []), KM, alt.length);
  }
  function sagen() {
    if (E.rechnung) { $('details').hidden = modus === 'quiz'; $('.ze').innerHTML = E.rechnung(v).map(r => `<b>${r[0]}</b><div>${abs(r[1])}</div>`).join(''); }
    $('.fo').innerHTML = `<div>${KM(modus === 'zeig' && E.folge[nr].f || E.formel(v, modus))}</div>`;
    $('.tx').innerHTML = modus === 'zeig' ? vorfuehrung() : modus === 'quiz' ? abs(R.t) + urteil : abs(E.text(v));
  }
  function tasten() {
    el.classList.toggle('vor', modus === 'zeig');
    el.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modus));
    $('.lz').style.visibility = modus === 'quiz' && R.ziel ? 'visible' : 'hidden';
    $('.bt').innerHTML = modus === 'zeig' ? taste('back', 'Zurück', 1) + (nr === E.folge.length - 1 ? taste('frei', 'Selbst probieren') : taste('next', 'Weiter')) : modus === 'quiz' ? taste('check', 'Prüfen') + taste('neu', 'Neues Rätsel', 1) : taste('reset', 'Zurücksetzen', 1);
    if (modus === 'zeig') $('[data-b=back]').disabled = nr === 0;
  }
  /* weich zu neuen Werten, ein Regler nach dem anderen; Schalter springen sofort um, ebenso ein neues Beispiel mit mehreren Änderungen */
  function fahre(ziel, sprung) {
    const me = ++lauf, von = v, bis = Object.assign({}, v, ziel), W = E.regler.filter(r => !near(von[r.id], bis[r.id])), n = W.length; let t0 = 0;
    if (ruhig() || !n || (sprung && n > 1)) { v = bis; malen(); return; }
    const tick = t => {
      if (me !== lauf || !el.isConnected) return;
      if (!t0) t0 = t; const u = Math.min(n, (t - t0) / (n > 1 ? 900 : 1300)); v = Object.assign({}, bis);
      if (u < n) W.forEach((r, i) => { const w = Math.max(0, Math.min(1, u - i)); v[r.id] = von[r.id] + (bis[r.id] - von[r.id]) * w * w * (3 - 2 * w); });
      malen(); if (u < n) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  /* Text und Gleichung gehören schon zum Ziel, während sich das Bild noch bewegt */
  function zu(ziel, sprung) { const alt = v; v = ziel; sagen(); tasten(); v = alt; fahre(ziel, sprung); }
  function schritt(n) { const sprung = !!E.folge[Math.max(n, nr)].neu; nr = n; zu(Object.assign(start(E), E.folge[n].v), sprung); $('.tx').scrollTop = 0; }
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
return { mount, zeichne, zeilen, werte, rast, start, C, near, rund, z, s, pm, gl };
})();
if (typeof module !== 'undefined') module.exports = MTE;
// Experimente mit einem veränderlichen Wert und einem Griff im Bild.
function lernkurve(MTE){
  const {C,near}=MTE;
  function bild(x,y,kurven,punkt,extras={}){
    const achse=([min,max,step=1,box=2])=>({min,max,step,box});
    const graphs=kurven.map((f,i)=>({f,col:i?C.gruen:C.blau,dash:!!i,w:6}));
    const [u,v,zieh=x=>x]=punkt;
    const {lines=[],...rest}=extras;
    return {spec:{x:achse(x),y:achse(y),graphs,lines},
      griffe:[{x:u,y:v,zieh:(x,y)=>({p:zieh(x,y)})}],...rest};
  }
  function film(name,list,leg,formel,zeichnen,text,schritte,frage,tipp){
    return {
      regler:[{id:'p',n:name,list,v:list[0]}],
      leg:leg.map((t,i)=>[i?C.gruen:C.blau,t,i]),
      formel:({p})=>formel(p),bild:({p})=>zeichnen(p),text:({p})=>text(p),
      folge:schritte.map(([p,t])=>({v:{p},t})),
      raetsel(zu){
        const ziel=list[1+Math.floor(zu()*(list.length-1))];
        return {v:{p:list[0]},t:frage(ziel),ok:({p})=>near(p,ziel),
          tipp:({p})=>tipp(p,ziel),lob:'Richtig! '+text(ziel)};
      }
    };
  }
  return {film,bild};
}
if(typeof module!=='undefined')module.exports=lernkurve;
if (typeof module !== 'undefined') { var MTE = require('../../shared/experiment.js'); }
var MTA = (function () {
'use strict';
const { C, near, rund, z, s, pm, gl } = MTE;
const aus = (zufall, l) => l[Math.floor(zufall() * l.length)];

/* ---------- 1 Plus oder mal? ---------- */
const mal = (v, x) => 10 * Math.pow(v.b, x), plus = (v, x) => 10 + v.p * x;
/* erste Woche, in der Blau mehr hat (höchstens 6), sonst 0 */
const vorn = v => { for (let x = 1; x <= 6; x++) if (mal(v, x) > plus(v, x) + 1e-9) return x; return 0; };
const geld = { grund: 10,
  regler: [{ id: 'w', n: 'Woche', min: 0, max: 6, step: 1, v: 0 }, { id: 'b', n: 'Blau: mal', min: 1.1, max: 1.8, step: .1, v: 1.5 }, { id: 'p', n: 'Orange: plus', min: 5, max: 15, step: 5, v: 10, e: '€' }],
  leg: [[C.blau, 'immer mal'], [C.rot, 'immer plus']],
  formel: v => `$f(x) = 10 \\cdot ${z(v.b)}^x \\qquad g(x) = 10 + ${z(v.p)}x$`,
  bild(v) {
    const L = [], P = [], k = Math.ceil(v.w - 1e-9);
    [[x => mal(v, x), C.blau, -.05], [x => plus(v, x), C.rot, .05]].forEach(([f, col, r]) => {
      for (let j = 0; j <= k; j++) {
        const t = j < k ? 1 : v.w - (k - 1);                                   // Anteil des letzten Schritts, erst nach rechts, dann nach oben
        if (j) { const u = Math.min(1, 2 * t), o = Math.max(0, 2 * t - 1), a = f(j - 1), e = f(j);
          L.push({ x1: j - 1, y1: a, x2: j - 1 + u, y2: a, col, w: 3, dash: true }); if (o) L.push({ x1: j + r, y1: a, x2: j + r, y2: a + (e - a) * o, col, w: 13 }); }
        if (!j || t > .999) P.push({ x: j, y: f(j), col });
      }
    });
    return { spec: { x: { min: 0, max: 6.5, box: 3 }, y: { min: 0, max: 120, step: 20, box: 2 }, lines: L, points: P } };
  },
  unter(v) {
    const w = Math.floor(v.w + 1e-9), W = [0, 1, 2, 3, 4, 5, 6], kl = x => x === w ? ' class="akt"' : '';
    const zeile = (n, f) => `<tr><th scope="row">${n}</th>${W.map(x => `<td${kl(x)}>${x <= w ? s(f(x)) + `<small>${x ? '+' + s(f(x) - f(x - 1)) : 'Start'}</small>` : '&nbsp;<small>&nbsp;</small>'}</td>`).join('')}</tr>`;
    return `<table><tr><th scope="row">Woche</th>${W.map(x => `<th${kl(x)}>${x}</th>`).join('')}</tr>${zeile('Blau (€)', x => mal(v, x))}${zeile('Orange (€)', x => plus(v, x))}</table>`;
  },
  text(v) { const a = mal(v, v.w), b = plus(v, v.w), k = vorn(v);
    return `Woche $${v.w}$: Blau hat $${z(a)}$ €, Orange $${z(b)}$ €.${near(a, b) ? ' Beide haben gleich viel.' : a > b ? ' Blau liegt vorn.' : ' Orange liegt vorn.'}\n` + (v.w ? `In dieser Woche kamen bei Blau $${z(a - mal(v, v.w - 1))}$ € dazu, bei Orange $${z(v.p)}$ €.\n` : '') + (k ? `Blau liegt ab Woche $${k}$ vorn.` : 'In diesen sechs Wochen holt Blau Orange nicht ein. Später passiert es trotzdem.'); },
  folge: [
    { v: {}, t: 'Zwei Vorschläge für dein Taschengeld, beide starten mit $10$ €.\nOrange: jede Woche $10$ € mehr. Blau: jede Woche $50\\,\\%$ mehr, also mal $1{,}5$.\nWas würdest du nehmen?' },
    { v: { w: 1 }, t: 'Nach einer Woche:\n$f(1) = 10 \\cdot 1{,}5 = 15$\n$g(1) = 10 + 10 = 20$\nOrange liegt vorn. Der dicke Strich zeigt, wie viel in dieser Woche dazukommt.' },
    { v: { w: 2 }, t: 'Nach zwei Wochen:\n$f(2) = 15 \\cdot 1{,}5 = 22{,}5$\n$g(2) = 20 + 10 = 30$\nDie $50\\,\\%$ gehören jetzt zu $15$ €, nicht mehr zu $10$ €. Deshalb kommen bei Blau diesmal $7{,}50$ € dazu statt $5$ €.' },
    { v: { w: 3 }, t: 'Bei Blau kommen jetzt $11{,}25$ € dazu. Das ist zum ersten Mal mehr als bei Orange.\nVorn liegt Orange trotzdem noch.' },
    { v: { w: 4 }, t: 'In Woche $4$ überholt Blau: etwa $50{,}63$ € gegen $50$ €.' },
    { v: { w: 6 }, t: 'Nach $6$ Wochen hat Blau etwa $113{,}91$ €, Orange $70$ €.\nImmer plus ergibt gleich hohe Stufen. Immer mal ergibt Stufen, die selbst wachsen. Das ist exponentielles Wachstum.' },
    { v: { w: 6, b: 1.2 }, t: 'Mit nur $20\\,\\%$ pro Woche liegt Blau nach $6$ Wochen noch weit hinten. Auch hier werden die Stufen immer höher.\nAuf lange Sicht überholt Blau trotzdem, es dauert nur länger.' }],
  raetsel(zu) {
    const p = aus(zu, [5, 10, 15]); let k; do k = vorn({ b: aus(zu, [1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8]), p }); while (k < 2);
    return { t: `Orange bekommt jede Woche $${p}$ € dazu. Stelle den Faktor von Blau so ein, dass Blau in Woche $${k}$ zum ersten Mal mehr hat.`, v: { p, b: 1.1, w: k }, fest: ['p'], lob: 'In der Tabelle siehst du beide Wochen nebeneinander.',
      ok: v => vorn(v) === k, tipp: v => { const n = vorn(v); return n && n < k ? `Blau liegt schon in Woche $${n}$ vorn. Nimm einen kleineren Faktor.` : `In Woche $${k}$ liegt Blau noch nicht vorn. Nimm einen größeren Faktor.`; } };
  } };

/* ---------- 2 Grenze erreichen ---------- */
const rest = (v, x) => 80 * Math.pow(v.b, x), zaehlt = (v, y) => v.unter ? y < v.g - 1e-9 : y <= v.g + 1e-9;
const erste = v => { let x = 0; while (!zaehlt(v, rest(v, x))) x++; return x; };
const treff = v => Math.log(v.g / 80) / Math.log(v.b);
const grenze = {
  regler: [{ id: 't', n: 'Stunde', min: 0, max: 8, step: 1, v: 0 }, { id: 'g', n: 'Grenze', min: 5, max: 75, step: 5, v: 20, e: 'mg' }, { id: 'b', n: 'Faktor', min: .5, max: .9, step: .1, v: .5 }],
  wahl: [{ id: 'unter', n: 'Gesucht', o: [[0, 'höchstens'], [1, 'unter']], v: 0 }, { id: 'kurve', n: 'Anzeige', o: [[0, 'volle Stunden'], [1, 'Kurve']], v: 0 }],
  leg: [[C.blau, 'Menge im Blut'], [C.rot, 'Grenze', 1]],
  formel: v => `$f(x) = 80 \\cdot ${z(v.b)}^x$ · in mg, $x$ in Stunden`,
  bild(v, o) {
    const quiz = o.modus === 'quiz', P = [], y = rest(v, v.t);
    for (let x = 0; x <= 8; x++) P.push({ x, y: rest(v, x), col: !quiz && zaehlt(v, rest(v, x)) ? C.gruen : C.blau });
    const tx = treff(v), M = [{ x: 8, y: v.g, t: 'Grenze', pos: 'lo', col: C.rot }, { x: v.t, y, t: quiz ? '' : s(y), pos: 'ro', col: C.blau }];
    return { spec: { x: { min: 0, max: 8.5, box: 2 }, y: { min: 0, max: 90, step: 10, box: 1 }, points: P, graphs: v.kurve ? [{ f: x => rest(v, x), to: 8, col: C.blau, w: 6 }] : [],
      lines: [{ y: v.g, dash: true, col: C.rot, w: 6 }, { x1: v.t, x2: v.t, y1: 0, y2: y, col: '#2d69af', w: 5 }].concat(v.kurve && !quiz && tx <= 8 ? [{ x1: tx, x2: tx, y1: 0, y2: v.g, col: C.rot, dash: true, w: 4 }] : []) }, marken: M,
      hinter: (X, Y) => `<rect x="0" y="${Y(v.g)}" width="${X(8.5)}" height="${-Y(v.g)}" fill="#e4f2ec"/>`,
      griffe: [{ x: v.t, y, col: '#2d69af', zieh: x => ({ t: x }) }, { x: 8.5, y: v.g, zieh: (x, h) => ({ g: h }) }] };
  },
  text(v) { const y = rest(v, v.t), k = erste(v), x = treff(v);
    return `Nach $${v.t}$ Stunden: $f(${v.t}) ${gl(y)} ${z(y)}$ mg. Das ist ${zaehlt(v, y) ? '' : 'noch nicht '}${v.unter ? 'unter' : 'höchstens'} $${v.g}$ mg.\n` + (v.kurve ? `Die Kurve erreicht $${v.g}$ mg bei $x ${gl(x)} ${z(x)}$.\n` : '') + (k <= 8 ? `Erste volle Stunde: $${k}$.` : 'In den ersten $8$ Stunden wird die Grenze nicht erreicht.'); },
  folge: [
    { v: {}, t: 'Ein Medikament wird im Körper abgebaut. Am Anfang sind es $80$ mg, jede Stunde halbiert sich die Menge.\nAb welcher vollen Stunde sind es höchstens $20$ mg? Der grüne Bereich zeigt, was zählt.' },
    { v: { t: 1 }, t: 'Nach $1$ Stunde:\n$f(1) = 80 \\cdot 0{,}5 = 40$\nDas ist noch zu viel.' },
    { v: { t: 2 }, t: 'Nach $2$ Stunden:\n$f(2) = 80 \\cdot 0{,}5^2 = 20$\nDas sind genau $20$ mg. „Höchstens $20$“ schließt die $20$ mit ein.\nDie Antwort ist: ab Stunde $2$.' },
    { v: { t: 3, unter: 1 }, t: 'Bei „unter $20$“ zählt die $20$ nicht mit. Dann reicht Stunde $2$ nicht.\nErst nach $3$ Stunden sind es mit $10$ mg weniger als $20$ mg.\nAchte deshalb genau auf das Wort in der Aufgabe.' },
    { v: { t: 2, g: 30, kurve: 1 }, t: 'Das Medikament wird durchgehend abgebaut, auch zwischen den vollen Stunden. Die Kurve erreicht $30$ mg bei $x \\approx 1{,}42$.\nFür volle Stunden rundest du auf: Nach $1$ Stunde ist es noch zu viel, nach $2$ Stunden passt es.' },
    { v: { t: 5, g: 30, b: .8, kurve: 1 }, t: 'Baut der Körper pro Stunde nur $20\\,\\%$ ab, ist der Faktor $0{,}8$. Die Kurve fällt langsamer.\nNach $4$ Stunden sind es noch etwa $32{,}77$ mg, nach $5$ Stunden etwa $26{,}21$ mg. Also ab Stunde $5$.' }],
  raetsel(zu) {
    let v, k; do { v = { b: aus(zu, [.5, .5, .6, .7, .8]), g: aus(zu, [5, 10, 15, 20, 25, 30, 40, 50]), unter: aus(zu, [0, 1]) }; k = erste(v); } while (k < 1 || k > 8);
    return { t: `Ab welcher vollen Stunde sind es ${v.unter ? 'weniger als' : 'höchstens'} $${v.g}$ mg? Stelle die Stunde ein.`, v: Object.assign({ t: 0, kurve: 0 }, v), fest: ['g', 'b', 'unter'], lob: `$80 \\cdot ${z(v.b)}^{${k}} ${gl(rest(v, k))} ${z(rest(v, k))}$`,
      ok: w => near(w.t, k), tipp: w => w.t > k ? 'Das stimmt schon, es gibt aber eine frühere Stunde.' : near(rest(v, w.t), v.g) ? 'Genau die Grenze. Bei „weniger als“ zählt sie nicht mit.' : `Nach $${w.t}$ ${w.t === 1 ? 'Stunde' : 'Stunden'} ist es noch zu viel.` };
  } };

/* ---------- 3 Kurve verändern ---------- */
const exp = v => x => v.a * Math.pow(v.b, x) + v.c;
const expTex = v => (near(v.a, 1) ? '' : near(v.a, -1) ? '-' : z(v.a) + ' \\cdot ') + z(v.b) + '^x' + pm(v.c);
const kurve = {
  regler: [{ id: 'a', n: '$a$', list: [-3, -2, -1, 1, 2, 3, 4], v: 1 }, { id: 'b', n: '$b$', list: [.25, .5, .75, 1.25, 1.5, 2, 3], v: 2 }, { id: 'c', n: '$c$', min: -3, max: 3, step: 1, v: 0 }],
  leg: [[C.blau, 'deine Kurve'], [C.grau, '$2^x$', 1], [C.gruen, 'Asymptote', 1]],
  formel: v => `$f(x) = ${expTex(v)}$`,
  bild(v, o) {
    const f = exp(v), g = [{ f: x => 2 ** x, col: C.grau, dash: true }, { f, col: C.blau, w: 7 }], L = [{ y: v.c, dash: true, col: C.gruen, w: 5 }], M = [];
    if (o.ziel) g.unshift({ f: exp(o.ziel), col: C.ziel, w: 18 });
    else { for (const x of [0, 1]) L.push({ x1: x, x2: x, y1: v.c, y2: f(x), col: C.rot, w: 8 });      // Abstände zur Asymptote: a und a · b
      M.push({ x: 0, y: v.c + v.a / 2, t: s(Math.abs(v.a)), pos: 'l', col: C.rot }, { x: 1, y: v.c + v.a * v.b / 2, t: s(Math.abs(v.a * v.b)), pos: 'r', col: C.rot }); }
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -5, max: 7, box: 2 }, graphs: g, lines: L }, marken: M,
      griffe: [{ x: 0, y: f(0), zieh: (x, y) => ({ a: near(y, v.c) ? v.a : y - v.c }) }, { x: 1, y: f(1), zieh: (x, y) => ({ b: (y - v.c) / v.a }) }, { x: -4, y: v.c, col: C.gruen, zieh: (x, y) => ({ c: y }) }] };
  },
  text: v => `Der Startwert ist $f(0) = ${z(v.a + v.c)}$. Die Asymptote ist $y = ${z(v.c)}$. Der Abstand zur Asymptote wird bei jedem Schritt nach rechts mit $${z(v.b)}$ malgenommen. Die Kurve ${(v.b - 1) * v.a > 0 ? 'steigt' : 'fällt'}.\nZiehe an den Punkten oder an der Asymptote.`,
  folge: [
    { v: {}, t: 'Das ist $f(x) = 2^x$. Bei $x = 0$ ist $2^0 = 1$, das ist der Startwert.\nBei jedem Schritt nach rechts verdoppelt sich die Höhe. Nach links kommt die Kurve der x-Achse immer näher, erreicht sie aber nie.' },
    { v: { a: 3 }, t: 'Der Faktor $a = 3$ ist der Startwert:\n$f(0) = 3 \\cdot 2^0 = 3$\nEinen Schritt weiter ist es das Doppelte, also $6$.' },
    { v: { a: 3, b: .5 }, t: 'Bei $b = 0{,}5$ halbiert sich die Höhe mit jedem Schritt: $3$, dann $1{,}5$.\nEin Faktor zwischen $0$ und $1$ lässt die Kurve fallen.' },
    { v: { a: 3, b: .5, c: -2 }, t: 'Mit $c = -2$ rutscht alles um $2$ nach unten. Die Kurve nähert sich jetzt der Geraden $y = -2$. Das ist die Asymptote.\nAuch der Startwert ist kleiner:\n$f(0) = 3 - 2 = 1$' },
    { v: { a: 3, b: .5, c: 1 }, t: 'Mit $c = 1$ liegt die Asymptote bei $y = 1$. Halbiert wird immer nur der Abstand zur Asymptote: erst $3$, dann $1{,}5$.\nDie Höhen selbst sind $4$ und $2{,}5$.' },
    { v: { a: -2, b: .5, c: 3 }, t: 'Bei negativem $a$ liegt die Kurve unter der Asymptote. Der Abstand wird auch hier halbiert: $2$, dann $1$.\nDeshalb steigt die Kurve, obwohl $b$ kleiner als $1$ ist.' }],
  raetsel(zu) {
    let g; do g = { a: aus(zu, [-2, -1, 1, 1, 2, 3]), b: aus(zu, [.5, .5, 1.5, 2, 2, 3]), c: aus(zu, [-3, -2, -1, 0, 1, 2]) }; while (exp(g)(0) > 5 || near(g.c, 0) && near(g.a, 1) && near(g.b, 2));
    return { t: 'Stelle $a$, $b$ und $c$ so ein, dass deine blaue Kurve genau auf der breiten orangen liegt.', v: {}, ziel: g, auto: true, lob: `Das ist $f(x) = ${expTex(g)}$.`,
      ok: v => near(v.a, g.a) && near(v.b, g.b) && near(v.c, g.c),
      tipp: v => !near(v.c, g.c) ? 'Noch nicht. Welcher waagerechten Geraden nähert sich die orange Kurve? Stelle zuerst $c$ ein.' : !near(v.a, g.a) ? 'Die Asymptote stimmt. Vergleiche jetzt die Punkte auf der y-Achse und stelle $a$ ein.' : 'Asymptote und Startwert stimmen. Vergleiche jetzt die Höhen bei $x = 1$ und stelle $b$ ein.' };
  } };

/* ---------- 4 Logarithmus als Umkehrung ---------- */
/* b hoch x genau: ganze Zahl, abbrechende Dezimalzahl oder Bruch */
const potenz = (b, x) => x >= 0 ? z(Math.pow(b, x)) : b === 2 ? z(Math.pow(b, x), 3) : `\\frac{1}{${Math.pow(b, -x)}}`;
const logTex = (b, x) => `\\log_{${b}}${potenz(b, x).includes('frac') ? `\\left(${potenz(b, x)}\\right)` : `(${potenz(b, x)})`}`;
const umkehr = {
  regler: [{ id: 'x', n: 'Hochzahl $x$', min: -3, max: 3, step: 1, v: 1 }, { id: 'b', n: 'Basis', min: 2, max: 3, step: 1, v: 2 }, { id: 'k', n: 'Umklappen', min: 0, max: 1, step: .1, v: 1 }],
  leg: [[C.blau, 'hoch nehmen'], [C.rot, 'Logarithmus'], [C.grau, '$y = x$', 1]],
  formel: v => `$f(x) = ${z(v.b)}^x \\qquad g(x) = \\log_{${z(v.b)}}(x)$`,
  bild(v, o) {
    const f = x => Math.pow(v.b, x), y = f(v.x), q = o.modus === 'quiz', hin = (x, h) => [x + (h - x) * v.k, h + (x - h) * v.k];
    const [u, w] = hin(v.x, y), M = [{ x: v.x, y, t: 'P', pos: 'lo', col: C.blau }, { x: u, y: w, t: v.k > .99 ? 'Q' : '', pos: 'ru', col: C.rot }];
    return { spec: { x: { min: -4, max: 9, box: 2 }, y: { min: -4, max: 9, box: 2 }, graphs: [{ f: x => x, col: C.grau, dash: true }, { f, col: C.blau, w: 7 }],
      lines: [{ x1: v.x, x2: v.x, y1: 0, y2: y, col: C.blau, dash: true }, { x1: 0, x2: v.x, y1: y, y2: y, col: C.blau, dash: true }, { x1: v.x, y1: y, x2: u, y2: w, col: C.grau, w: 4 }].concat(v.k > .99 ? [{ x1: y, x2: y, y1: 0, y2: v.x, col: C.rot, dash: true }, { x1: 0, x2: y, y1: v.x, y2: v.x, col: C.rot, dash: true }] : []) },
      marken: M, griffe: [{ x: v.x, y, col: C.blau, zieh: (x, h) => ({ x: h > 1.5 ? Math.log(h) / Math.log(v.b) : x }) }],
      vor(X, Y) {                                                             // die ganze Kurve klappt Punkt für Punkt um die Gerade y = x
        let d = '', an = false; for (let t = -4; t <= 3.3; t += .04) { const [a, c] = hin(t, f(t)), in_ = a >= -4 && a <= 9 && c >= -4 && c <= 9; if (in_) d += (an ? 'L' : 'M') + X(a) + ' ' + Y(c); an = in_; }
        const da = Math.max(u, w) <= 9 && Math.min(u, w) >= -4;
        return `<path d="${d}" fill="none" stroke="${C.rot}" stroke-width="7" stroke-linecap="round"/>` + (da ? `<circle cx="${X(u)}" cy="${Y(w)}" r="14" fill="${C.rot}" stroke="#fff" stroke-width="4"/>` : '');
      } };
  },
  text(v) { const w = potenz(v.b, v.x);
    return `$${v.b}^{${v.x}} = ${w}$\nUmgekehrt: $${v.b}$ hoch wie viel ergibt $${w}$?\n$${logTex(v.b, v.x)} = ${v.x}$\nDie Punkte sind $P(${v.x}|${w})$ und $Q(${w}|${v.x})$.` + (Math.pow(v.b, v.x) > 9 ? '\nDer Punkt liegt oben außerhalb des Bildes.' : ' Ziehe an $P$.'); },
  folge: [
    { v: { x: 2, k: 0 }, t: 'Blau ist $f(x) = 2^x$. Du gibst die Hochzahl vor und bekommst das Ergebnis:\n$2^2 = 4$\nDas ist der Punkt $P(2|4)$.' },
    { v: { x: 2, k: 1 }, t: 'Jetzt andersherum: $2$ hoch wie viel ergibt $4$? Dabei tauschen $x$ und $y$ die Plätze, aus $P(2|4)$ wird $Q(4|2)$.\nIm Bild klappt die Kurve um die Gerade $y = x$.' },
    { v: { x: 3, k: 1 }, t: 'Die orange Kurve ist der Logarithmus. $\\log_2(8)$ fragt: $2$ hoch wie viel ergibt $8$?\n$2^3 = 8$\n$\\log_2(8) = 3$' },
    { v: { x: 0, k: 1 }, t: 'Was passiert bei der Hochzahl $0$?\n$2^0 = 1$\n$\\log_2(1) = 0$\nDas klappt bei jeder Basis. Deshalb geht jede Logarithmuskurve durch $(1|0)$.' },
    { v: { x: -1, k: 1 }, t: 'Was passiert bei einer negativen Hochzahl?\n$2^{-1} = 0{,}5$\n$\\log_2(0{,}5) = -1$\nBei Zahlen zwischen $0$ und $1$ ist der Logarithmus negativ.' },
    { v: { x: -3, k: 1 }, t: '$2^x$ wird nie $0$ und nie negativ. Deshalb gibt es den Logarithmus nur für Zahlen größer als $0$.\nDie blaue Kurve nähert sich der x-Achse, die orange der y-Achse.' }],
  raetsel(zu) {
    const [b, x] = aus(zu, [[2, -2], [2, -1], [2, 0], [2, 1], [2, 2], [2, 3], [3, -1], [3, 0], [3, 1], [3, 2]]);
    return { t: `Wie groß ist $${logTex(b, x)}$? Stelle die passende Hochzahl $x$ ein.`, v: { b, x: x === 1 ? 2 : 1, k: 1 }, fest: ['b', 'k'], lob: `$${b}^{${x}} = ${potenz(b, x)}$`,
      ok: v => near(v.x, x), tipp: v => `$${b}^{${v.x}} = ${potenz(b, v.x)}$. Das ist zu ${v.x > x ? 'groß' : 'klein'}.` };
  } };


const {film,bild}=(typeof module==='undefined'?lernkurve:require('../../shared/lernkurve.js'))(MTE);
const zeit=film('Periodendauer',[1,2,3,4,5,6],['Verdopplung','Halbierung'],
  p=>'$8\\cdot 2^{x/'+z(p)+'},\\quad 8\\cdot 0{,}5^{x/'+z(p)+'}$',
  p=>bild([-1,9],[-2,20,2],[x=>8*2**(x/p),x=>8*.5**(x/p)],[p,16],{lines:[{x:p,dash:true},{y:4,dash:true},{y:16,dash:true}],marken:[{x:p,y:4,t:'4',pos:'ro',col:C.gruen}]}),
  p=>'Nach '+s(p)+' h sind aus 8 einmal 16 und einmal 4 geworden. Nach '+s(2*p)+' h sind es 32 und 2. Der Exponent zählt die vergangenen Perioden.',
  [[1,'Beide Modelle starten bei 8. In einer Stunde verdoppelt oder halbiert sich der Bestand.'],[2,'Verdopple die Periodendauer. Für dieselbe Änderung brauchen jetzt beide Modelle doppelt so lange.'],[4,'Nach zwei Stunden ist erst eine halbe Periode vergangen. Lies die Werte ab.']],
  p=>'Der grüne Bestand soll nach '+2*p+' Stunden von 8 auf 2 sinken. Stelle die Dauer einer Periode ein.',
  ()=> 'Wie viele Halbierungen führen von 8 zu 2?');

const prognose=film('Tage',[0,1,2,3,4,5,6],['Verdopplung','täglich drei mehr'],
  p=>'$f(x)=2^x,\\quad g(x)=1+3x$',
  p=>bild([-1,7,1,3],[-5,70,5,1],[x=>2**x,x=>1+3*x],[p,2**p],{
    lines:[{x1:p,x2:p,y1:1+3*p,y2:2**p,col:C.rot,w:5}],marken:[{x:p,y:1+3*p,t:'g',col:C.gruen,pos:'lo'}]}),
  p=>'Am Tag '+s(p)+' liegt die Verdopplung bei '+s(2**p)+', das lineare Modell bei '+s(1+3*p)+'. '+(p===0?'Beide starten gleich.':p<4?'Noch liegt das lineare Modell vorn.':'Jetzt wächst der Vorsprung der Verdopplung.'),
  [[0,'Beide starten bei eins.'],[1,'Drei dazu ergibt vier. Verdoppeln ergibt erst zwei.'],[3,'Nach drei Tagen liegen die Werte dicht beisammen.'],[4,'Am vierten Tag überholt die Verdopplung das lineare Modell.'],[6,'Die absolute Differenz wächst jetzt schnell.']],
  p=>'An welchem ganzen Tag beträgt der Unterschied $f(x)-g(x)$ genau '+s(2**p-1-3*p)+'?'+(p===1||p===3?' Suche die '+(p===1?'erste':'letzte')+' passende Stelle.':''),
  ()=> 'Ziehe den grünen Wert vom blauen ab und prüfe auch die Nachbartage.');

const modelle=film('Startwert von g',[1,2,4,8,16],['f vervierfacht sich','g verdoppelt sich'],
  p=>'$f(x)=4^x,\\quad g(x)='+z(p)+'\\cdot 2^x$',
  p=>{
    const x=Math.log2(p);
    return bild([-1,5,1,4],[-32,288,32,2],[x=>4**x,x=>p*2**x],[0,p,(x,y)=>y],{
      lines:[{x,dash:true}],marken:[{x,y:p*p,t:'S',pos:'ro',col:C.rot}]});
  },
  p=>'Teile beide Terme durch $2^x$. Übrig bleibt $2^x='+z(p)+'$. Die Modelle treffen sich bei '+s(Math.log2(p))+' und haben dort den Wert '+s(p*p)+'.',
  [[1,'Beide starten bei eins. Danach wächst f schneller.'],[4,'Mit vierfachem Startwert hat g zwei Schritte Vorsprung. Der Quotient der Wachstumsfaktoren ist zwei.'],[8,'Verdopple den Startwert von g. Der Treffpunkt wandert einen Schritt nach rechts.'],[16,'Nach vier Schritten stimmen beide Bestände bei 256 überein.']],
  p=>'Beide Bestände sollen sich nach '+Math.log2(p)+' Schritten treffen. Verändere den Startwert von g.',
  ()=> 'Der Vorsprung muss sich in jedem Schritt halbieren.');

const spiegel=film('Stelle auf f',[-2,-1,0,1,2],['Exponentialfunktion','Umkehrfunktion'],
  p=>'$f(x)=2^x,\\quad f^{-1}(x)=\\log_2(x)$',
  p=>bild([-3,6],[-3,6],[x=>2**x,x=>Math.log2(x)],[p,2**p],{
    lines:[{x1:-3,y1:-3,x2:6,y2:6,dash:true,col:C.grau},{x1:p,y1:2**p,x2:2**p,y2:p,col:C.rot,w:4}],
    marken:[{x:p,y:2**p,t:'P',pos:'lo'},{x:2**p,y:p,t:'Q',pos:'ru',col:C.gruen}]}),
  p=>'P('+s(p)+'|'+s(2**p)+') wird zu Q('+s(2**p)+'|'+s(p)+'). Die Punkte liegen spiegelbildlich zur grauen Geraden. Das Argument des Logarithmus bleibt positiv.',
  [[-2,'Ein negativer Exponent liefert einen positiven Bruch. Vertausche die Koordinaten.'],[0,'Aus P(0|1) wird Q(1|0). Der Logarithmus hat seine Nullstelle bei eins.'],[1,'Die Potenz liefert zwei. Die Umkehrfunktion macht aus zwei wieder eins.'],[2,'Die rote Verbindung steht senkrecht auf der Spiegelachse.']],
  p=>'Verschiebe P so, dass Q die erste Koordinate '+s(2**p)+' hat.',
  ()=> 'Die erste Koordinate von Q ist die Höhe von P.');

const zinsen=film('Jahre',[0,1,2,3,4,5,6,7,8],['mit Zinseszins','nur Startkapital verzinst'],
  p=>'$K(x)=100\\cdot 1{,}1^x$',
  p=>bild([-1,9],[-20,240,20,1],[x=>100*1.1**x,x=>100+10*x],[p,100*1.1**p],{
    lines:[{x1:p,x2:p,y1:100+10*p,y2:100*1.1**p,col:C.rot,w:6},{y:100,dash:true}]}),
  p=>'Nach '+s(p)+' Jahren sind es '+s(100*1.1**p)+' €. Davon sind '+s(100*1.1**p-100)+' € Ertrag. Auf bereits gutgeschriebene Zinsen entfallen '+s(100*1.1**p-100-10*p)+' €.',
  [[0,'Zu Beginn liegen 100 € auf dem Konto. Der jährliche Zinssatz beträgt hier zur Veranschaulichung 10 %.'],[1,'Im ersten Jahr kommen bei beiden Modellen 10 € dazu.'],[2,'Jetzt werden auch die ersten 10 € Zinsen verzinst. Das bringt einen weiteren Euro.'],[8,'Der rote Abstand zeigt den zusätzlichen Ertrag durch Zinseszins.']],
  p=>'Nach wie vielen vollen Jahren beträgt der gesamte Zinsertrag gerundet '+s(100*1.1**p-100)+' €?',
  ()=> 'Zum Ertrag gehören die ursprünglichen 100 € nicht.');

const liste = [geld, grenze, kurve, umkehr, zeit, prognose, modelle, spiegel, zinsen];
return { mount: (el, i, KM) => MTE.mount(el, liste[i], KM), liste, mal, plus, vorn, rest, erste, treff, exp };
})();
if (typeof module !== 'undefined') module.exports = MTA;
