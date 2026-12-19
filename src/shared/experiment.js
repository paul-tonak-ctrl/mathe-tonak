/* mathe-tonak · Baustein für Animationen im großen Fenster (MTE), bisher Lineare Funktionen, Quadratische Funktionen und Exponentialfunktionen.
   build.js setzt ihn in die anim.js des Themas ein, er lädt deshalb erst beim Klick. Braucht MTK (koord.js).
   MTE.mount(el, E, KM) baut ein Experiment auf, immer mit denselben drei Teilen:
     Vorführung        E.folge: Schritte { v: Werte, t: Text }; die Werte laufen weich zum nächsten Schritt, einer nach dem anderen.
                       Freiwillig: r: [neue Zeilen der Rechnung] (ältere bleiben stehen, neue sind orange), leer: Rechnung neu beginnen,
                       neu: Name eines neuen Beispiels (beginnt auch die Rechnung neu), f: andere Formelzeile, z: was im Bild zu sehen ist.
                       Je Klick nur eine Änderung und höchstens zwei kurze Sätze (Paul, 19.12.2026). Regler sind hier ausgeblendet.
                       Erst lesen, dann schauen: „Weiter“ ändert nur den Text. Bewegt sich etwas, startet es nach einer Lesepause
                       von selbst (Länge je nach Text, siehe pause) oder früher mit „Sofort zeigen“; danach erscheinen die Rechnung r und der Text d (was man jetzt sieht). t kündigt also an, d erklärt das Ergebnis.
                       Ein neues Beispiel (neu) mit mehreren Änderungen oder gleich: 1 steht sofort da.
     Selbst probieren  Regler und Griffe im Bild, dazu E.text(v)
     Rätsel            E.raetsel(zufall) -> { t, v: Startwerte, fest: [gesperrte Regler], ziel, auto, lob, ok(v), tipp(v) }
   Ein Experiment:
     worum: Text oder v -> Text, steht in allen drei Teilen oben: Situation in Alltagssprache, was die Farben bedeuten, was gesucht ist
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

/* Ist der Teil k des Bildes in diesem Schritt schon zu sehen? (Feld z) */
const sieht = (o, k) => !o || !o.schritt || o.schritt.z === undefined || o.schritt.z.includes(k);

const CSS = `.ex{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:10px 26px;align-items:start;font-size:16px;line-height:1.45}
.ex .st svg.ks{display:block;width:100%!important;height:auto!important;max-height:calc(100dvh - 215px);margin:auto}.ex.mit .st svg.ks{max-height:calc(100dvh - 335px)}
.ex .wo{grid-column:1/-1;background:#fdf4ee;border-left:4px solid ${C.rot};border-radius:0 8px 8px 0;padding:7px 12px}.ex .wo b{color:${C.rot}}
.ex .st{border-radius:6px}.ex.an .st{outline:3px solid ${C.rot};outline-offset:2px}.ex .bt .zei{background:linear-gradient(${C.rot},${C.rot}) 0 100%/100% 5px no-repeat #fff;border-color:${C.rot};color:${C.rot};animation:exwarte var(--w) linear}@keyframes exwarte{from{background-size:0 5px}}
.ex .leg{display:flex;flex-wrap:wrap;gap:2px 20px;margin:0 0 6px}.ex .leg>span{display:inline-flex;align-items:center;gap:8px}.ex .leg>span>svg{width:34px;height:14px}
.ex .gr{cursor:grab;touch-action:none}.ex .gr:hover .hof{opacity:.35}.ex .st.zug,.ex .st.zug *{cursor:grabbing!important}
.ex .tabs{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid #2d69af;border-radius:9px;overflow:hidden;margin-bottom:10px}
.ex .tabs button{min-height:42px;border:0;border-left:1px solid #2d69af;background:#fff;color:#2d69af;font:inherit;font-size:15px;font-weight:600;cursor:pointer;padding:4px}.ex .tabs button:first-child{border-left:0}.ex .tabs button[aria-pressed=true]{background:#2d69af;color:#fff}
.ex button:focus-visible{outline:3px solid #c8430a;outline-offset:-3px}
.ex .fo{height:2.5em;display:flex;align-items:center;font-size:1.12em;white-space:nowrap;overflow:hidden}.ex .fo>div{flex:none}
.ex .tx{height:13.4em;overflow:hidden auto;border-left:4px solid #2d69af;background:#f1f6fc;border-radius:0 8px 8px 0;padding:8px 12px;box-sizing:border-box}.ex .tx p{margin:0 0 .5em}.ex .or{color:${C.rot}}.ex.vor .rg,.ex.vor .wa{display:none}.ex.vor .tx{height:20em}.ex .tx .ja{color:${C.gruen};font-weight:600}.ex .tx .nein{color:${C.warn}}
.ex .nr{color:#5b6475;font-size:14px;font-weight:600}
.ex .bt{display:flex;gap:8px;margin:10px 0;min-height:42px}.ex .bt .btn{flex:1 1 0;min-height:42px;padding:6px 10px;font-size:15px}.ex .bt .btn:disabled{opacity:.4}
.ex .rg{display:grid;grid-template-columns:auto minmax(0,1fr) 4.2em;gap:0 12px;align-items:center}.ex .rg label{display:contents}.ex .rg input{width:100%;height:36px;margin:0;accent-color:#2d69af;cursor:pointer}.ex .rg output{text-align:right;font-variant-numeric:tabular-nums}.ex .rg .zu{opacity:.4}
.ex .wa{display:flex;align-items:center;gap:8px;margin-top:8px}.ex .wa>span{flex:1 1 0}.ex .wa button{min-height:36px;padding:4px 12px;font:inherit;font-size:15px;border:1px solid #2d69af;border-radius:8px;background:#fff;color:#2d69af;cursor:pointer}.ex .wa button[aria-pressed=true]{background:#2d69af;color:#fff}.ex .wa button:disabled{opacity:.45;cursor:default}
.ex table{border-collapse:collapse;width:100%;margin-top:8px;font-variant-numeric:tabular-nums;font-size:15px;table-layout:fixed}.ex th:first-child{width:20%;text-align:left}.ex td,.ex th{padding:2px 4px;text-align:center;border:1px solid #c6d3e4}.ex td small{display:block;color:#5b6475;font-size:12px;line-height:1.2}.ex .akt{background:#dcecff;font-weight:700}
.ex.re .st svg.ks{max-height:calc(100dvh - 265px)}.ex details{grid-column:1/-1;border:1px solid #c6d3e4;border-radius:8px}.ex summary{cursor:pointer;padding:9px 14px;font-weight:600;color:#2d69af}.ex summary:focus-visible{outline:3px solid #c8430a;outline-offset:-3px}
.ex .ze{display:grid;grid-template-columns:auto minmax(0,1fr);gap:7px 20px;padding:4px 14px 14px;align-items:baseline}.ex .ze>b{font-size:15px;color:#5b6475}.ex .ze p{margin:0 0 5px}.ex .ze p:last-child{margin:0}
@media(max-width:900px){.ex .wo{font-size:14px;line-height:1.35;padding:5px 10px}.ex.re .st svg.ks{max-height:33dvh}.ex .ze{grid-template-columns:minmax(0,1fr);gap:2px}.ex .ze>div{margin-bottom:8px}.ex{grid-template-columns:minmax(0,1fr);gap:6px;font-size:15px}.ex .st svg.ks{max-height:34dvh}.ex.mit .st svg.ks{max-height:27dvh}.ex .leg{font-size:13px;gap:0 14px;margin-bottom:2px}.ex .tx{height:13em;padding:6px 10px}.ex.vor .tx{height:16.9em}.ex .fo{height:1.9em}.ex .tabs{margin-bottom:4px}.ex .bt{margin:0;padding:6px 0;position:sticky;bottom:0;background:#fff;z-index:2}.ex .rg input{height:32px}.ex table{font-size:12px;margin-top:3px}.ex td small{font-size:10px}.ex .wa{margin-top:4px}}`;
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

/* Ändert Schritt n etwas im Bild, das erst nach dem Lesen gezeigt wird? */
function bewegt(E, n) {
  const f = E.folge[n], g = E.folge[n - 1]; if (!g || f.gleich) return false;
  const a = Object.assign(start(E), g.v), b = Object.assign(start(E), f.v), k = E.regler.filter(r => !near(a[r.id], b[r.id])).length;
  return f.neu ? k === 1 : k > 0 || f.z !== g.z || (E.wahl || []).some(w => a[w.id] !== b[w.id]);
}

/* Lesepause in ms: rund 18 Zeichen je Sekunde, mindestens 2,5 s, höchstens 8 s */
const pause = t => Math.max(2500, Math.min(8000, 1000 + 55 * t.replace(/\\[a-z]+|[${}\\]/g, '').length));

function mount(el, E, KM) {
  if (!document.getElementById('exCss')) { const c = document.createElement('style'); c.id = 'exCss'; c.textContent = CSS; document.head.appendChild(c); }
  clearTimeout(el.warte);
  let v = start(E), modus = 'zeig', nr = 0, R = null, lauf = 0, offen = false, fertig = null, bild, mass, urteil = '';
  const W = E.wahl || [];
  el.classList.add('ex'); if (E.unter) el.classList.add('mit'); if (E.rechnung) el.classList.add('re');
  el.innerHTML = `<div class="wo"></div><div><div class="leg">${E.leg.map(l => `<span>${strich(l[0], l[2])}<i style="font-style:normal">${KM(l[1])}</i></span>`).join('')}<span class="lz" style="visibility:hidden">${strich(C.ziel)}<b>gesuchter Graph</b></span></div><div class="st"></div><div class="un"></div></div>
  <div><div class="tabs">${[['zeig', 'Vorführung'], ['frei', 'Selbst probieren'], ['quiz', 'Rätsel']].map(t => `<button type="button" data-m="${t[0]}">${t[1]}</button>`).join('')}</div>
  <div class="fo"></div><div class="tx" aria-live="polite"></div><div class="bt"></div>
  <div class="rg">${E.regler.map(r => `<label data-r="${r.id}"><span>${KM(r.n)}</span><input type="range" min="0" max="${werte(r).length - 1}" step="1" aria-label="${r.n.replace(/\$/g, '')}"><output></output></label>`).join('')}</div>
  ${W.map(w => `<div class="wa" data-w="${w.id}"><span>${w.n}</span>${w.o.map((o, i) => `<button type="button" data-o="${i}">${o[1]}</button>`).join('')}</div>`).join('')}</div>${E.rechnung ? '<details><summary>Rechnung ansehen</summary><div class="ze"></div></details>' : ''}`;
  const $ = q => el.querySelector(q), ist = r => !!R && modus === 'quiz' && (R.fest || []).includes(r);
  const taste = (b, t, o) => `<button type="button" class="btn${o ? ' o' : ''}" data-b="${b}">${t}</button>`;

  function malen() {
    bild = E.bild(v, { modus, ziel: modus === 'quiz' && R ? R.ziel : null, schritt: modus === 'zeig' ? E.folge[offen ? nr - 1 : nr] : null }); mass = zeichne(bild, modus === 'zeig'); $('.st').innerHTML = mass.svg;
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
    return `<div class="nr">Schritt ${nr + 1} von ${E.folge.length}${E.folge[a].neu ? ' · ' + E.folge[a].neu : ''}</div>` + abs(f.t) + satz(alt.concat(offen || fertig ? [] : f.r || []), KM, alt.length) + (f.d && !offen && !fertig ? `<div class="da">${abs(f.d)}</div>` : '');
  }
  function sagen() {
    if (E.rechnung) { $('details').hidden = modus === 'quiz'; $('.ze').innerHTML = E.rechnung(v).map(r => `<b>${r[0]}</b><div>${abs(r[1])}</div>`).join(''); }
    const f = modus === 'zeig' ? E.folge[offen ? nr - 1 : nr].f : undefined;
    $('.fo').innerHTML = `<div>${KM(f === undefined ? E.formel(v, modus) : f)}</div>`;
    const fo = $('.fo'), fi = fo.firstChild; fo.style.fontSize = ''; if (fo.scrollWidth > fo.clientWidth) fo.style.fontSize = Math.floor(112 * fo.clientWidth / fi.offsetWidth - 1) / 100 + 'em';   // lange Gleichungen kleiner
    $('.wo').innerHTML = '<b>Darum geht es:</b> ' + KM(typeof E.worum === 'function' ? E.worum(v) : E.worum);
    $('.tx').innerHTML = modus === 'zeig' ? vorfuehrung() : modus === 'quiz' ? abs(R.t) + urteil : abs(E.text(v));
  }
  function tasten() {
    el.classList.toggle('vor', modus === 'zeig');
    el.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modus));
    $('.lz').style.visibility = modus === 'quiz' && R.ziel ? 'visible' : 'hidden';
    const fokus = $('.bt').contains(document.activeElement);
    $('.bt').innerHTML = modus === 'zeig' ? taste('back', 'Zurück', 1) + (offen ? taste('zeigen', 'Sofort zeigen') : nr === E.folge.length - 1 && !fertig ? taste('frei', 'Selbst probieren') : taste('next', 'Weiter')) : modus === 'quiz' ? taste('check', 'Prüfen') + taste('neu', 'Neues Rätsel', 1) : taste('reset', 'Zurücksetzen', 1);
    if (modus === 'zeig') { $('[data-b=back]').disabled = nr === 0; if (offen) { const b = $('[data-b=zeigen]'); b.classList.add('zei'); b.style.setProperty('--w', pause(E.folge[nr].t) + 'ms'); } }
    if (fokus) $('.bt button:last-child').focus();
  }
  /* weich zu neuen Werten, ein Regler nach dem anderen; Schalter springen sofort um */
  function fahre(ziel, ende) {
    const me = ++lauf, von = v, bis = Object.assign({}, v, ziel), W = E.regler.filter(r => !near(von[r.id], bis[r.id])), n = W.length; let t0 = 0;
    if (ruhig() || !n) { v = bis; malen(); if (ende) ende(); return; }
    const tick = t => {
      if (me !== lauf || !el.isConnected) return;
      if (!t0) t0 = t; const u = Math.min(n, (t - t0) / (n > 1 ? 900 : 1600)); v = Object.assign({}, bis);
      if (u < n) W.forEach((r, i) => { const w = Math.max(0, Math.min(1, u - i)); v[r.id] = von[r.id] + (bis[r.id] - von[r.id]) * w * w * (3 - 2 * w); });
      malen(); if (u < n) requestAnimationFrame(tick); else if (ende) ende();
    };
    requestAnimationFrame(tick);
  }
  /* Text und Gleichung gehören schon zum Ziel, während sich das Bild noch bewegt */
  function zu(ziel) { const alt = v; v = ziel; sagen(); tasten(); v = alt; fahre(ziel); }
  const stand = n => Object.assign(start(E), E.folge[n].v);
  /* Vorführung: Text zuerst; was sich im Bild ändert, kommt nach der Lesepause mit zeigen() */
  function schritt(n, zurueck) {
    lauf++; fertig = null; el.classList.remove('an'); nr = n; offen = !zurueck && bewegt(E, n); v = stand(offen ? n - 1 : n);
    malen(); sagen(); tasten(); $('.tx').scrollTop = 0;
    clearTimeout(el.warte); if (offen) { const me = lauf; el.warte = setTimeout(() => { if (me === lauf && offen && el.isConnected) zeigen(); }, pause(E.folge[n].t)); }
  }
  function zeigen() {
    clearTimeout(el.warte); offen = false; el.classList.add('an');
    fertig = () => { lauf++; fertig = null; el.classList.remove('an'); v = stand(nr); malen(); sagen(); tasten(); $('.tx').scrollTop = 999; };
    if (!ruhig()) tasten(); fahre(stand(nr), fertig);
  }
  function wechsel(m) {
    modus = m; urteil = ''; lauf++; offen = false; fertig = null; el.classList.remove('an');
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
  const richtig = () => `<p class="ja">Richtig!</p>${R.lob ? abs(R.lob) : ''}`, unten = () => { $('.tx').scrollTop = 999; };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) { if (b.dataset.m !== modus) wechsel(b.dataset.m); }
    else if (b.dataset.o) setzen({ [b.parentNode.dataset.w]: W.find(q => q.id === b.parentNode.dataset.w).o[+b.dataset.o][0] });
    else if (b.dataset.b === 'zeigen') zeigen();
    else if (b.dataset.b === 'next') { if (fertig) fertig(); else schritt(nr + 1); }            // während der Bewegung: gleich ans Ende
    else if (b.dataset.b === 'back') schritt(nr - 1, true);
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
return { mount, zeichne, zeilen, bewegt, sieht, werte, rast, start, C, near, rund, z, s, pm, gl };
})();
if (typeof module !== 'undefined') module.exports = MTE;
