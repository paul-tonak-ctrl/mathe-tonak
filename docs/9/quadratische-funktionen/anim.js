/* Animationen Quadratische Funktionen: Parabel verändern, Schnittpunkte, Durchfahrt. Aufbau siehe shared/experiment.js.
   Alle Werte gehören zu eigenen Beispielen, nie zur aktuellen Aufgabe. */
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
// Experimente mit einem veränderlichen Wert und einem Griff im Bild. schritte: {p, t, d, r, neu, f, z} wie in experiment.js,
// mehr: worum und andere Felder des Experiments; extras.bis zeichnet die Kurven nur bis zu dieser Stelle.
function lernkurve(MTE){
  const {C,near}=MTE;
  function bild(x,y,kurven,punkt,extras={}){
    const achse=([min,max,step=1,box=2,name])=>({min,max,step,box,...(name?{name}:{})});
    const graphs=kurven.map((f,i)=>({f,col:i?C.gruen:C.blau,dash:!!i,w:6,...(extras.bis===undefined?{}:{from:Math.max(0,x[0]),to:Math.max(.02,extras.bis)})}));
    const [u,v,zieh=x=>x]=punkt;
    const {lines=[],bis,...rest}=extras;
    return {spec:{x:achse(x),y:achse(y),graphs,lines},
      griffe:[{x:u,y:v,zieh:(x,y)=>({p:zieh(x,y)})}],...rest};
  }
  function film(name,list,leg,formel,zeichnen,text,schritte,frage,tipp,mehr){
    return {
      regler:[{id:'p',n:name,list,v:list[0]}],
      leg:leg.map((t,i)=>[i?C.gruen:C.blau,t,i]),
      formel:({p})=>formel(p),bild:({p},o)=>zeichnen(p,o),text:({p})=>text(p),
      folge:schritte.map(({p,...rest})=>({v:{p},...rest})),
      raetsel(zu){
        const ziel=list[1+Math.floor(zu()*(list.length-1))];
        return {v:{p:list[0]},t:frage(ziel),ok:({p})=>near(p,ziel),
          tipp:({p})=>tipp(p,ziel),lob:text(ziel).replace(/\s*(Ziehe|Wann ist)[^.?]*[.?]/g,'')};
      },
      ...mehr
    };
  }
  return {film,bild};
}
if(typeof module!=='undefined')module.exports=lernkurve;
if (typeof module !== 'undefined') { var MTE = require('../../shared/experiment.js'); }
var MTA = (function () {
'use strict';
const { C, near, rund, z, s, pm, gl, sieht } = MTE;
const aus = (zufall, l) => l[Math.floor(zufall() * l.length)];
const vorz = a => near(a, 1) ? '' : near(a, -1) ? '-' : z(a);

/* ---------- 1 Parabel verändern ---------- */
const par = v => x => v.a * (x - v.d) ** 2 + v.e;
const parTex = v => `${vorz(v.a)}${near(v.d, 0) ? 'x^2' : `(x${pm(-v.d)})^2`}${pm(v.e)}`;
const oeff = a => `${a > 0 ? 'nach oben' : 'nach unten'} geöffnet${near(Math.abs(a), 1) ? '' : Math.abs(a) < 1 ? ' und breiter als die Normalparabel' : ' und schmaler als die Normalparabel'}`;
const hoch = a => `$${z(Math.abs(a))}$ ${a > 0 ? 'nach oben' : 'nach unten'}`;
/* Verstecktes Gesicht bei „Selbst probieren“: Die Parabel lächelt, nach unten geöffnet ist sie traurig (Paul, 29.12.2026) */
const gesicht = v => near(Math.abs(v.a), .5) && near(v.d, 0) && near(v.e, -2);
const parabel = {
  worum: 'Die Scheitelpunktform heißt $f(x) = a(x - d)^2 + e$. Hier siehst du, was jede der drei Zahlen mit der Parabel macht. Grau bleibt zum Vergleich die Normalparabel stehen.',
  regler: [{ id: 'a', n: '$a$', list: [-2, -1.5, -1, -.5, .5, 1, 1.5, 2], v: 1 }, { id: 'd', n: '$d$', min: -3, max: 3, step: .5, v: 0 }, { id: 'e', n: '$e$', min: -3, max: 4, step: .5, v: 0 }],
  leg: [[C.blau, 'deine Parabel'], [C.grau, 'Normalparabel $x^2$', 1]],
  formel: v => `$f(x) = ${parTex(v)}$`,
  bild(v, o) {
    const f = par(v), g = [{ f: x => x * x, col: C.grau, dash: true }, { f, col: C.blau, w: 7 }], L = [{ x: v.d, dash: true, col: '#2d69af', w: 3 }], M = [{ x: v.d, y: v.e, t: 'S', pos: v.a > 0 && !near(v.e, 0) ? 'lu' : 'lo', col: C.rot }];
    if (o.ziel) g.unshift({ f: par(o.ziel), col: C.ziel, w: 18 });
    else if (sieht(o, 'd')) {                                                 // von S aus 1 nach rechts, a nach oben
      L.push({ x1: v.d, y1: v.e, x2: v.d + 1, y2: v.e, col: C.rot, w: 6 }, { x1: v.d + 1, y1: v.e, x2: v.d + 1, y2: v.e + v.a, col: C.rot, w: 6 });
      M.push({ x: v.d + 1, y: v.e + v.a / 2, t: s(v.a), pos: 'r', col: C.rot });
    }
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -4, max: 6, box: 2 }, graphs: g, lines: L }, marken: M, griffe: [{ x: v.d, y: v.e, zieh: (x, y) => ({ d: x, e: y }) }],
      vor: (X, Y) => o && o.modus === 'frei' && gesicht(v) ? [-1, 1].map(x => `<circle cx="${X(x)}" cy="${Y(4)}" r="26" fill="${C.blau}"/><circle cx="${X(x) + 8}" cy="${Y(4) - 8}" r="8" fill="#fff"/>`).join('') : '' };
  },
  text: v => (!gesicht(v) ? '' : v.a > 0 ? 'Die Parabel lächelt dich an.\n' : 'Die Parabel ist traurig. Welches $a$ muntert sie auf?\n') + `Scheitelpunkt $S(${z(v.d)}|${z(v.e)})$, ${oeff(v.a)}.\nVon $S$ aus $1$ nach rechts geht es ${hoch(v.a)}, bei $2$ nach rechts ${hoch(4 * v.a)}.\nZiehe am Punkt $S$ oder benutze die Regler.`,
  folge: [
    { v: {}, z: '', neu: 'Normalparabel', t: 'Das ist die Normalparabel $f(x) = x^2$.\nIhr tiefster Punkt heißt Scheitelpunkt. Er liegt bei $S(0|0)$.' },
    { v: {}, t: 'Gehe von $S$ aus $1$ nach rechts. Wie weit geht es nach oben bis zur Parabel?', d: 'Genau $1$ nach oben. Das zeigt der orange Strich.' },
    { v: { e: 2 }, neu: 'Was macht e?', t: 'Wir rechnen zu jedem Wert $2$ dazu. Was passiert mit der Parabel?', d: 'Sie rutscht um $2$ nach oben. Der Scheitelpunkt ist jetzt $S(0|2)$. Die Form bleibt gleich.' },
    { v: {}, gleich: 1, neu: 'Was macht d?', t: 'Wir beginnen wieder mit der Normalparabel. Gleich steht $x - 2$ in der Klammer.\nIn welche Richtung rutscht die Parabel wohl?' },
    { v: { d: 2 }, t: 'Jetzt ist es $f(x) = (x - 2)^2$.', d: 'Sie rutscht um $2$ nach rechts. Denn bei $x = 2$ ist die Klammer $0$, dort liegt der Scheitelpunkt $S(2|0)$.' },
    { v: { d: -2 }, t: 'Und bei $f(x) = (x + 2)^2$?', d: 'Jetzt ist die Klammer bei $x = -2$ gleich $0$. Die Parabel liegt links, ihr Scheitelpunkt ist $S(-2|0)$.' },
    { v: {}, gleich: 1, neu: 'Was macht a?', t: 'Noch einmal die Normalparabel. Gleich nehmen wir jeden Wert mal $0{,}5$.' },
    { v: { a: .5 }, t: 'Gehe von $S$ aus $1$ nach rechts. Wie weit geht es jetzt nach oben?', d: 'Nur noch $0{,}5$. Die Parabel ist breiter geworden.' },
    { v: { a: -1 }, t: 'Was passiert, wenn $a$ negativ ist?', d: 'Die Parabel ist nach unten geöffnet. Der Scheitelpunkt ist jetzt der höchste Punkt.' },
    { v: { a: -.5, d: 1, e: 3 }, neu: 'Alles zusammen', t: 'Lies zuerst den Scheitelpunkt ab: $S(1|3)$.\nBei der Zahl in der Klammer dreht sich das Vorzeichen um.' },
    { v: { a: -.5, d: 1, e: 3 }, t: 'Dann schaust du auf $a = -0{,}5$.\nVon $S$ aus geht es $1$ nach rechts und $0{,}5$ nach unten.' }],
  raetsel(zu) {
    let g; do g = { a: aus(zu, [-2, -1, -1, -.5, .5, 1, 2]), d: aus(zu, [-3, -2, -1, 0, 1, 2, 3]), e: aus(zu, [-2, -1, 0, 1, 2, 3]) }; while (near(g.d, 0) && near(g.e, 0));
    return { t: 'Stelle $a$, $d$ und $e$ so ein, dass deine blaue Parabel genau auf der breiten orangen liegt.', v: {}, ziel: g, auto: true, lob: `Das ist $f(x) = ${parTex(g)}$.`,
      ok: v => near(v.a, g.a) && near(v.d, g.d) && near(v.e, g.e),
      tipp: v => !(near(v.d, g.d) && near(v.e, g.e)) ? 'Noch nicht. Suche zuerst den Scheitelpunkt der orangen Parabel und schiebe $S$ dorthin.' : v.a * g.a < 0 ? 'Der Scheitelpunkt stimmt. Die orange Parabel ist aber in die andere Richtung geöffnet.' : 'Der Scheitelpunkt stimmt. Gehe von dort $1$ nach rechts: Wie weit geht es bis zur orangen Parabel nach oben oder unten? Das ist $a$.' };
  } };

/* ---------- 2 Schnittpunkte ---------- */
const schnitt = v => { const h = v.m / 2, r = h * h + 2 + v.n; return { r, xs: near(r, 0) ? [h] : r < 0 ? [] : [h - Math.sqrt(r), h + Math.sqrt(r)] }; };
const gerade = v => near(v.m, 0) ? z(v.n) : vorz(v.m) + 'x' + pm(v.n);
const nullForm = v => `0 = x^2${near(v.m, 0) ? '' : (v.m > 0 ? ' - ' : ' + ') + (near(Math.abs(v.m), 1) ? '' : z(Math.abs(v.m))) + 'x'}${pm(-2 - v.n)}`;
/* Rechnung zur eingestellten Geraden; x₁ ist wie im Bild die linke Stelle. Gerundet wird nur die Anzeige. */
const rechne = v => {
  const { r, xs } = schnitt(v), h = v.m / 2, q = -2 - v.n, gleich = near(v.m, 0), kl = x => x < 0 ? `(${z(x)})` : z(x), g = x => v.m * x + v.n;
  const L = [['Gleichsetzen', `$f(x) = g(x)$\n$x^2 - 2 = ${gerade(v)}$ | $${gleich ? '+2' : (v.m < 0 ? '+' : '') + gerade({ m: -v.m, n: -v.n })}$`]];
  if (gleich) L.push(['Nach x² umstellen', `$x^2 = ${z(-q)}$` + (xs.length > 1 ? `\n$x_{1;2} = \\pm\\sqrt{${z(-q)}}$` : '')]);
  else L.push(['Alles auf eine Seite', `$${nullForm(v)}$`], ['pq-Formel', `$p = ${z(-v.m)}$ und $q = ${z(q)}$\n$x_{1;2} = -\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}$\n$x_{1;2} = ${z(h)} \\pm \\sqrt{${kl(-h)}^2${pm(-q)}}$\n$= ${z(h)} \\pm \\sqrt{${z(r, 4)}}$`]);
  if (!xs.length) { L.push(['Ergebnis', gleich ? 'Ein Quadrat ist nie negativ. Es gibt keinen Schnittpunkt.' : 'Unter der Wurzel steht eine negative Zahl. Es gibt keinen Schnittpunkt.']); return L; }
  const ein = xs.length < 2, rundet = xs.some(x => !near(x, rund(x)));
  L.push([ein ? 'Schnittstelle' : 'Schnittstellen', xs.map((x, i) => `$x_${i + 1} = ${gleich || ein ? '' : `${z(h)} ${i ? '+' : '-'} \\sqrt{${z(r, 4)}} ${gl(x)} `}${gleich && !near(x, rund(x)) ? `${i ? '' : '-'}\\sqrt{${z(-q)}} \\approx ` : ''}${z(x)}$`).join('\n')]);
  L.push(['In g(x) einsetzen', gleich ? `Überall ist $g(x) = ${z(v.n)}$.` : xs.map((x, i) => near(x, rund(x)) ? `$y_${i + 1} = g(${z(x)}) ${near(Math.abs(v.m), 1) && near(v.n, 0) ? '' : `= ${near(v.m, 1) ? z(x) : near(v.m, -1) ? '-' + kl(x) : `${z(v.m)} \\cdot ${kl(x)}`}${pm(v.n)} `}${gl(g(x))} ${z(g(x))}$` : `$y_${i + 1} = ${gerade(v).replace('x', 'x_' + (i + 1))} ${gl(g(x))} ${z(g(x))}$`).join('\n') + (rundet ? '\nRechne mit dem ungerundeten Wert weiter.' : '')]);
  L.push([ein ? 'Berührpunkt' : 'Schnittpunkte', xs.map((x, i) => `$S_${i + 1}(${z(x)}|${z(g(x))})$`).join(' und ') + (rundet ? ' (gerundet)' : '')]);
  return L;
};
const schnitte = {
  worum: 'Eine Gerade kann eine Parabel in zwei Punkten schneiden, in einem Punkt berühren oder gar nicht treffen. Durch Gleichsetzen findest du es heraus.',
  rechnung: rechne,
  regler: [{ id: 'm', n: 'Steigung $m$', min: -2, max: 2, step: .5, v: 0 }, { id: 'n', n: 'Höhe $n$', min: -4, max: 4, step: .25, v: 2 }],
  leg: [[C.blau, '$f(x) = x^2 - 2$'], [C.gruen, '$g(x) = mx + n$']],
  formel: v => `$f(x) = x^2 - 2 \\qquad g(x) = ${gerade(v)}$`,
  bild(v) {
    const { xs } = schnitt(v), L = [], M = [], g = x => v.m * x + v.n;
    xs.forEach((x, i) => { L.push({ x1: x, y1: 0, x2: x, y2: g(x), dash: true, col: C.rot, w: 4 }); M.push({ x, y: 0, t: i ? 'x₂' : 'x₁', pos: g(x) > 0 ? 'u' : 'o', col: C.rot }); });
    return { spec: { x: { min: -5, max: 5, box: 2 }, y: { min: -5, max: 6, box: 2 }, graphs: [{ f: x => x * x - 2, col: C.blau, w: 7 }, { f: g, col: C.gruen, w: 7 }], lines: L }, marken: M,
      vor: (X, Y) => xs.map(x => g(x) > 6 ? '' : `<circle cx="${X(x)}" cy="${Y(g(x))}" r="13" fill="${C.rot}" stroke="#fff" stroke-width="3"/>`).join(''),
      griffe: [{ x: 0, y: v.n, col: C.gruen, zieh: (x, y) => ({ n: y }) }, { x: 3, y: g(3), col: C.gruen, zieh: (x, y) => ({ m: (y - v.n) / 3 }) }] };
  },
  text(v) { const { r, xs } = schnitt(v);
    return `Gleichsetzen und alles auf eine Seite:\n$${nullForm(v)}$\nUnter der Wurzel der pq-Formel steht $${z(r, 4)}$.\n` + (xs.length > 1 ? `Das ist positiv, also zwei Schnittpunkte: $x_1 ${gl(xs[0])} ${z(xs[0])}$ und $x_2 ${gl(xs[1])} ${z(xs[1])}$.` : xs.length ? `Die Gerade berührt die Parabel nur bei $x_1 = ${z(xs[0])}$.` : 'Das ist negativ, es gibt keinen Schnittpunkt.') + '\nZiehe die grünen Punkte.'; },
  folge: [
    { v: { n: 2 }, neu: 'Waagerechte Gerade', t: 'Die Gerade $g(x) = 2$ schneidet die Parabel zweimal.\nWo liegen die Schnittpunkte?' },
    { v: { n: 2 }, t: 'In den Schnittpunkten sind beide Funktionswerte gleich. Deshalb setzt du gleich.', r: ['$x^2 - 2 = 2$ | $+2$'] },
    { v: { n: 2 }, t: 'Welche Zahlen ergeben quadriert $4$?\nEs gibt zwei Lösungen.', r: ['$x^2 = 4$', '$x_1 = -2$', '$x_2 = 2$'] },
    { v: { n: -1 }, leer: 1, t: 'Die Gerade sinkt, die Schnittpunkte rücken zusammen.\nEs sind immer noch zwei Lösungen.', r: ['$x^2 - 2 = -1$ | $+2$', '$x^2 = 1$', '$x_1 = -1$', '$x_2 = 1$'] },
    { v: { n: -2 }, leer: 1, t: 'Jetzt berührt die Gerade die Parabel im Scheitelpunkt.\nAus zwei Schnittpunkten ist einer geworden.', r: ['$x^2 - 2 = -2$ | $+2$', '$x^2 = 0$', '$x_1 = 0$'] },
    { v: { n: -3 }, leer: 1, t: 'Noch tiefer gibt es keinen gemeinsamen Punkt.\nEin Quadrat ist nie negativ, also gibt es keine Lösung.', r: ['$x^2 - 2 = -3$ | $+2$', '$x^2 = -1$'] },
    { v: { m: 1, n: 0 }, neu: 'Schräge Gerade', t: 'Schräge Geraden gehen genauso.\nSetze gleich und bringe alles auf eine Seite.', r: ['$x^2 - 2 = x$ | $-x$', '$0 = x^2 - x - 2$'] },
    { v: { m: 1, n: 0 }, t: 'Jetzt hilft die pq-Formel mit $p = -1$ und $q = -2$.', r: ['$x_{1;2} = 0{,}5 \\pm \\sqrt{(-0{,}5)^2 + 2}$', '$= 0{,}5 \\pm \\sqrt{2{,}25}$'] },
    { v: { m: 1, n: 0 }, leer: 1, t: 'Unter der Wurzel steht eine positive Zahl. Also gibt es zwei Schnittpunkte.', r: ['$x_{1;2} = 0{,}5 \\pm 1{,}5$', '$x_1 = 0{,}5 - 1{,}5 = -1$', '$x_2 = 0{,}5 + 1{,}5 = 2$'] },
    { v: { m: 2, n: -3 }, neu: 'Gerade berührt', t: 'Diese Gerade ist steiler und berührt die Parabel.\nSetze wieder gleich.', r: ['$x^2 - 2 = 2x - 3$ | $-2x + 3$', '$0 = x^2 - 2x + 1$'] },
    { v: { m: 2, n: -3 }, t: 'Unter der Wurzel steht $0$. Also gibt es nur eine Lösung.', r: ['$x_{1;2} = 1 \\pm \\sqrt{(-1)^2 - 1}$', '$= 1 \\pm \\sqrt{0}$', '$x_1 = 1$'] }],
  raetsel(zu) {
    const art = aus(zu, [0, 1, 2]), lage = v => schnitt(v).r;
    if (art === 0) { const m = aus(zu, [-2, -1, 1, 2]);
      return { t: `Die Gerade hat die Steigung $m = ${z(m)}$. Verschiebe sie so, dass sie die Parabel nur berührt.`, v: { m, n: 2 }, fest: ['m'], lob: `Bei $n = ${z(-2 - m * m / 4)}$ steht unter der Wurzel $0$.`,
        ok: v => near(v.m, m) && near(lage(v), 0), tipp: v => lage(v) > 0 ? 'Es gibt noch zwei Schnittpunkte. Schiebe die Gerade tiefer.' : 'Es gibt keinen gemeinsamen Punkt mehr. Schiebe die Gerade höher.' }; }
    if (art === 1) { let p, q; do { p = aus(zu, [-2, -1, 0, 1, 2]); q = aus(zu, [-2, -1, 0, 1, 2]); } while (p >= q || p === -q || Math.abs(p + q) > 2);
      return { t: `Stelle $m$ und $n$ so ein, dass sich Gerade und Parabel bei $x_1 = ${p}$ und $x_2 = ${q}$ schneiden.`, v: {}, lob: `Die Gerade ist $g(x) = ${gerade({ m: p + q, n: -2 - p * q })}$.`,
        ok: v => near(v.m, p + q) && near(v.n, -2 - p * q), tipp: () => `Noch nicht. Lies an der Parabel die Höhen bei $x = ${p}$ und $x = ${q}$ ab. Durch diese beiden Punkte muss die Gerade gehen.` }; }
    const m = aus(zu, [-2, -1, 0, 1, 2]), n = -2 - m * m / 4;
    return { t: `Die Gerade hat die Steigung $m = ${m}$. Welches ist die größte einstellbare Höhe $n$, bei der es keinen gemeinsamen Punkt gibt?`, v: { m, n: 0 }, fest: ['m'], lob: `Schon bei $n = ${z(n)}$ berührt die Gerade die Parabel.`,
      ok: v => near(v.m, m) && near(v.n, n - .25), tipp: v => lage(v) > -1e-9 ? 'Hier gibt es noch einen gemeinsamen Punkt.' : 'Kein gemeinsamer Punkt, das stimmt. Es geht aber noch etwas höher.' };
  } };

/* ---------- 3 Durchfahrt ---------- */
const bogen = x => 4 - x * x / 4;
const platz = v => { const l = v.u - v.b / 2, r = v.u + v.b / 2; return { l, r, eng: Math.abs(l) > Math.abs(r) + 1e-9 ? l : r, frei: Math.min(bogen(l), bogen(r)) - v.h }; };
const durchfahrt = {
  worum: v => `Ein Fahrzeug soll durch einen Torbogen fahren. Es ist $${z(v.b)}$ m breit und $${z(v.h)}$ m hoch. Der Bogen hat die Form einer Parabel. Passt das Fahrzeug durch?`,
  regler: [{ id: 'u', n: 'Nach rechts', min: -2.5, max: 2.5, step: .25, v: 0, e: 'm' }, { id: 'b', n: 'Breite', min: 1.5, max: 3, step: .5, v: 2, e: 'm' }, { id: 'h', n: 'Höhe', min: 2, max: 4, step: .25, v: 3, e: 'm' }],
  leg: [[C.blau, 'Bogen'], [C.rot, 'Höhe des Bogens über den Ecken', 1]],
  formel: () => '$h(x) = -0{,}25x^2 + 4$ · Maße in m',
  bild(v, o) {
    const p = platz(v), passt = p.frei > -1e-9, quiz = o.modus === 'quiz', col = quiz ? '#4a6285' : passt ? C.gruen : C.warn;
    return { spec: { x: { min: -5, max: 5, box: 3 }, y: { min: 0, max: 5, box: 3 }, graphs: [{ f: bogen, from: -4, to: 4, col: C.blau, w: 8 }],
      lines: [p.l, p.r].map(x => ({ x1: x, x2: x, y1: v.h, y2: bogen(x), col: C.rot, w: 6, dash: true })), points: [p.l, p.r].map(x => ({ x, y: bogen(x), col: C.rot })) },
      marken: quiz ? [] : [{ x: p.eng, y: bogen(p.eng), t: near(p.frei, 0) ? 'passt genau' : (near(p.frei, rund(p.frei)) ? '' : '≈ ') + s(Math.abs(p.frei)) + (passt ? ' m frei' : ' m zu hoch'), pos: p.eng < 0 ? 'lo' : 'ro', col }],
      griffe: [{ x: v.u, y: v.h, col, zieh: (x, y) => ({ u: x, h: y }) }],
      hinter(X, Y) {                                                          // Mauer um den Bogen, Fahrzeug von vorn
        let d = `M${X(-4)} ${Y(0)}H${X(-5)}V${Y(5)}H${X(5)}V${Y(0)}H${X(4)}`; for (let i = 40; i >= -40; i--) d += `L${X(i / 10)} ${Y(bogen(i / 10))}`;
        const x = X(p.l), w = X(v.b), y = Y(v.h), H = -y, k = w / 10, q = (a, b, c, e, f, r) => `<rect x="${rund(a, 1)}" y="${rund(b, 1)}" width="${rund(c, 1)}" height="${rund(e, 1)}" rx="${r || 0}" fill="${f}"/>`;
        return `<path d="${d}Z" fill="#e2ddd5"/>` + q(x + k * .6, -k * 1.4, k * 1.8, k * 1.4, '#222', 6) + q(x + w - k * 2.4, -k * 1.4, k * 1.8, k * 1.4, '#222', 6)
          + q(x, y, w, H - k * .7, col) + q(x + k, y + H * .3, w - 2 * k, H * .28, '#dbe9f6', 10) + q(x + k, -k * 2.4, k * 1.5, k, '#ffe9a8', 8) + q(x + w - k * 2.5, -k * 2.4, k * 1.5, k, '#ffe9a8', 8) + q(x + w / 2 - k * 1.5, -k * 2.1, k * 3, k * .8, '#fff', 4);
      } };
  },
  text(v) { const p = platz(v), x = p.eng, f = Math.abs(p.frei);
    return (near(v.u, 0) ? `Die oberen Ecken liegen bei $x = ${z(p.l)}$ und $x = ${z(p.r)}$.` : `Entscheidend ist die Ecke bei $x = ${z(x)}$, dort ist der Bogen niedriger.`) + `\n$h(${z(x)}) ${gl(bogen(x))} ${z(bogen(x))}$, das Fahrzeug ist $${z(v.h)}$ m hoch.\n` + (near(f, 0) ? 'Es passt genau, ohne Spielraum.' : p.frei > 0 ? `Es passt, ${near(f, rund(f)) ? '' : 'etwa '}$${z(f)}$ m sind frei.` : `Es passt nicht, ${near(f, rund(f)) ? '' : 'etwa '}$${z(f)}$ m fehlen.`) + '\nZiehe das Fahrzeug am Punkt oben.'; },
  folge: [
    { v: {}, neu: 'In der Mitte', t: 'Das Fahrzeug fährt genau in der Mitte. Dort ist der Bogen $4$ m hoch.\nEng wird es aber nicht in der Mitte, sondern an den oberen Ecken.' },
    { v: {}, t: 'Wo liegen die Ecken? Das Fahrzeug ist $2$ m breit, also $1$ m nach links und $1$ m nach rechts.\nDie rechte Ecke liegt bei $x = 1$.' },
    { v: {}, t: 'Wie hoch ist der Bogen über dieser Ecke? Setze $1$ für $x$ ein.', r: ['$h(1) = -0{,}25 \\cdot 1^2 + 4$', '$= 3{,}75$'] },
    { v: {}, t: 'Der Bogen ist dort $3{,}75$ m hoch, das Fahrzeug nur $3$ m. Es passt durch.' },
    { v: { u: 1 }, neu: 'Weiter rechts', t: 'Jetzt fährt es $1$ m weiter rechts. Die rechte Ecke liegt dann bei $x = 2$.', r: ['$h(2) = -0{,}25 \\cdot 2^2 + 4$', '$= 3$'], d: 'Der Bogen ist dort genauso hoch wie das Fahrzeug. Es passt ganz knapp.' },
    { v: { u: 1.5 }, leer: 1, t: 'Noch einen halben Meter weiter. Die Ecke liegt jetzt bei $x = 2{,}5$.', r: ['$h(2{,}5) = -0{,}25 \\cdot 2{,}5^2 + 4$', '$\\approx 2{,}44$'], d: 'Der Bogen ist dort niedriger als $3$ m. Das Fahrzeug passt nicht durch.' },
    { v: { h: 3.5 }, neu: 'Mit Ladung', t: 'Das Fahrzeug fährt wieder in der Mitte, ist aber $3{,}5$ m hoch. Über der Ecke ist der Bogen $3{,}75$ m hoch.\nEs passt noch, $0{,}25$ m bleiben frei.' },
    { v: { h: 3.5, b: 3 }, t: 'Jetzt ist es auch noch breiter, nämlich $3$ m. Die rechte Ecke liegt dann bei $x = 1{,}5$.', r: ['$h(1{,}5) = -0{,}25 \\cdot 1{,}5^2 + 4$', '$\\approx 3{,}44$'], d: 'Das ist niedriger als $3{,}5$ m, es passt nicht. Setze immer die Stelle der Ecke ein, nicht die Mitte.' }],
  raetsel(zu) {
    const b = aus(zu, [1.5, 2, 2.5, 3]);
    if (zu() < .5) { const u = aus(zu, [0, 0, .5, 1]), x = u + b / 2, h = Math.floor(bogen(x) * 4 + 1e-9) / 4;
      return { t: `Das Fahrzeug ist $${z(b)}$ m breit und fährt ${u ? `$${z(u)}$ m rechts von der Mitte` : 'genau in der Mitte'}. Stelle die größte Höhe ein, mit der es noch durchpasst.`, v: { u, b, h: 2 }, fest: ['u', 'b'], lob: `$h(${z(x)}) ${gl(bogen(x))} ${z(bogen(x))}$, also passen $${z(h)}$ m.`,
        ok: v => near(v.h, h), tipp: v => v.h > h ? `Zu hoch. Rechne nach, wie hoch der Bogen bei $x = ${z(x)}$ ist.` : 'Das passt, es geht aber noch höher.' }; }
    const h = aus(zu, [2, 2.5, 3]); let u = 0; while (platz({ u: u + .25, b, h }).frei > -1e-9) u += .25;
    return { t: `Das Fahrzeug ist $${z(b)}$ m breit und $${z(h)}$ m hoch. Stelle ein, wie weit es höchstens nach rechts fahren darf.`, v: { b, h, u: -1 }, fest: ['b', 'h'], lob: `Die rechte Ecke liegt dann bei $x = ${z(u + b / 2)}$.`,
      ok: v => near(v.u, u), tipp: v => v.u > u ? 'Hier stößt die rechte Ecke an den Bogen.' : 'Es geht noch weiter nach rechts.' };
  } };

/* ---------- 4 Quadratische Ergänzung ---------- */
const { film, bild } = (typeof module === 'undefined' ? lernkurve : require('../../shared/lernkurve.js'))(MTE);
const feld = (X, Y, x, y, w, h, col) => '<rect x="' + X(x) + '" y="' + Y(y + h) + '" width="' + (X(x + w) - X(x)) + '" height="' + (Y(y) - Y(y + h)) + '" fill="' + col + '" fill-opacity=".26" stroke="' + col + '" stroke-width="3"/>';
const ergTex = p => p ? `$x^2 + ${z(2 * p)}x = (x${pm(p)})^2${pm(-p * p)}$` : '$x^2$';
const ergaenzen = film('Streifenbreite', [0, 1, 2, 3, 4], ['Quadrat $x^2$', 'zwei gleiche Streifen'], ergTex,
  (p, o) => { const e = sieht(o, 'e'); return bild([-1, 9], [-1, 9], [], [4 + p, 4, x => x - 4], {
    hinter: (X, Y) => feld(X, Y, 0, 0, 4, 4, C.blau) + feld(X, Y, 4, 0, p, 4, C.gruen) + feld(X, Y, 0, 4, 4, p, C.gruen) + (e ? feld(X, Y, 4, 4, p, p, C.rot) : ''),
    marken: [{ x: 2, y: 2, t: 'x²', pos: 'o' }].concat(p > .4 ? [{ x: 4 + p / 2, y: 0, t: s(p), pos: 'u', col: C.gruen }] : [], e && p > .6 ? [{ x: 4 + p / 2, y: 4 + p / 2 - .3, t: s(p * p), col: C.rot, pos: 'o' }] : []) }); },
  p => p ? `Die Hälfte von $${2 * p}$ ist $${p}$. So breit ist jeder grüne Streifen.\nDie orange Ecke kommt dazu und wird wieder abgezogen:\n$${p} \\cdot ${p} = ${p * p}$\nZiehe am Punkt.` : 'Das ist nur das Quadrat $x^2$. Ziehe am Punkt, um zwei Streifen anzulegen.',
  [{ p: 0, z: '', neu: 'Beispiel x² + 4x', t: 'Das blaue Quadrat hat die Seitenlänge $x$. Seine Fläche ist $x^2$.' },
    { p: 2, z: '', f: '$x^2 + 4x$', t: 'Jetzt kommt $4x$ dazu. Wir teilen $4x$ in zwei gleiche Streifen auf.', r: ['$4x = 2x + 2x$'], d: 'Jeder grüne Streifen ist $x$ lang und $2$ breit.' },
    { p: 2, f: '$x^2 + 4x$', leer: 1, t: 'Das sieht schon fast aus wie ein großes Quadrat. Was fehlt noch?', r: ['$2 \\cdot 2 = 4$'], d: 'Oben rechts fehlt eine Ecke. Sie ist $2$ lang und $2$ breit.' },
    { p: 2, f: '$x^2 + 4x$', leer: 1, t: 'Mit der Ecke ist es ein Quadrat mit der Seitenlänge $x + 2$.', r: ['$x^2 + 4x + 4 = (x + 2)^2$ | $-4$'] },
    { p: 2, t: 'Die $4$ gehörte aber gar nicht zu unserem Term. Deshalb ziehen wir sie wieder ab.', r: ['$x^2 + 4x = (x + 2)^2 - 4$'] },
    { p: 3, neu: 'Beispiel x² + 6x', f: '$x^2 + 6x$', t: 'Wie breit ist ein Streifen bei $6x$?', r: ['$6 : 2 = 3$'], d: 'Du nimmst immer die Hälfte der Zahl vor $x$.' },
    { p: 3, leer: 1, t: 'Die Ecke ist dann $3$ lang und $3$ breit. Sie kommt dazu und wird wieder abgezogen.', r: ['$3 \\cdot 3 = 9$', '$x^2 + 6x = (x + 3)^2 - 9$'] }],
  p => `Aus $x^2 + ${2 * p}x$ soll ein Quadrat werden. Wie breit muss jeder Streifen sein?`,
  () => 'Noch nicht. Teile die Zahl vor $x$ durch $2$.',
  { worum: 'Aus einem Term wie $x^2 + 4x$ soll ein Quadrat wie $(x + 2)^2$ werden. Das brauchst du für die Scheitelpunktform. Im Bild siehst du, was dazu noch fehlt.' });

/* ---------- 5 Schrittregel ---------- */
const schritte = film('Zur Seite', [0, 1, 2, 3], ['Normalparabel', 'zur Seite und hoch'],
  () => '$f(x) = x^2$',
  (p, o) => bild([-5, 5, 1, 1], [-1, 10, 1, 1], [x => x * x], [p, p * p], {
    lines: p ? [{ x1: 0, y1: 0, x2: p, y2: 0, col: C.gruen, w: 13 }, { x1: p, y1: 0, x2: p, y2: p * p, col: C.gruen, w: 9 }] : [],
    marken: Number.isInteger(p) && p && !(o && o.modus === 'quiz') ? [{ x: p, y: p * p / 2, t: s(p * p), pos: 'r', col: C.gruen }] : [],
    vor: (X, Y) => [1, 2, 3].filter(i => i < p).map(i => `<circle cx="${X(i)}" cy="${Y(i * i)}" r="9" fill="${C.blau}"/>`).join('') + (sieht(o, 'l') && p ? `<circle cx="${X(-p)}" cy="${Y(p * p)}" r="12" fill="${C.rot}" stroke="#fff" stroke-width="3"/>` : '') }),
  p => p ? `Vom Scheitelpunkt aus $${p}$ zur Seite:\n$${p}^2 = ${p * p}$\nAlso geht es $${p * p}$ nach oben. Links ist die Parabel genauso hoch.` : 'Beginne im Scheitelpunkt. Ziehe den Punkt nach rechts.',
  [{ p: 0, z: '', neu: 'Immer vom Scheitelpunkt aus', t: 'Beginne im Scheitelpunkt $S(0|0)$.' },
    { p: 1, z: '', t: 'Gehe $1$ zur Seite. Wie weit geht es nach oben?', r: ['$1^2 = 1$'], d: 'Es geht $1$ nach oben.' },
    { p: 2, z: '', leer: 1, t: 'Beginne wieder im Scheitelpunkt. Gehe jetzt $2$ zur Seite.', r: ['$2^2 = 4$'], d: 'Es geht $4$ nach oben.' },
    { p: 3, z: '', leer: 1, t: 'Und wenn du $3$ zur Seite gehst?', r: ['$3^2 = 9$'], d: 'Es geht $9$ nach oben.' },
    { p: 3, t: 'Auf der linken Seite geht es genauso. Die Parabel ist symmetrisch.', d: 'Links liegt der Punkt auf derselben Höhe.' }],
  p => `Vom Scheitelpunkt aus ging es $${p * p}$ nach oben. Wie weit ging es zur Seite?`,
  p => p ? `Noch nicht. Bei $${p}$ zur Seite geht es $${p * p}$ nach oben.` : 'Gehe zuerst $1$ zur Seite.',
  { worum: 'So zeichnest du eine Normalparabel ohne Wertetabelle: Du beginnst immer im Scheitelpunkt und gehst zur Seite. Die Zahl zum Quadrat sagt dir, wie weit es nach oben geht.' });

/* ---------- 6 Linearfaktoren ---------- */
const klm = p => near(p, 0) ? 'x' : `(x${pm(-p)})`, mitte = p => (p - 2) / 2;
const faktoren = film('Zweite Nullstelle', [-2, -1, 0, 1, 2, 3], ['Parabel', 'Symmetrieachse'],
  p => `$f(x) = (x + 2) \\cdot ${klm(p)}$`,
  (p, o) => bild([-5, 5], [-8, 4], [x => (x + 2) * (x - p)], [p, 0], { lines: sieht(o, 'a') ? [{ x: mitte(p), col: C.gruen, dash: true }] : [],
    marken: near(p, -2) ? [{ x: -2, y: 0, t: 'x₁ = x₂', pos: 'lo' }] : [].concat(sieht(o, '1') ? [{ x: -2, y: 0, t: 'x₁', pos: 'lo' }] : [], sieht(o, '2') ? [{ x: p, y: 0, t: 'x₂', pos: 'ro', col: C.rot }] : []) }),
  p => `Die erste Klammer ist $0$ bei $x_1 = -2$, ${near(p, 0) ? 'der zweite Faktor' : 'die zweite Klammer'} bei $x_2 = ${p}$.\nDie Symmetrieachse liegt in der Mitte bei $x = ${z(mitte(p))}$.\nZiehe am Punkt.`,
  [{ p: 2, z: '', neu: 'Nullstellen ablesen', t: 'Wo schneidet die Parabel die x-Achse? Dort ist der Funktionswert $0$.', r: ['$0 = (x + 2) \\cdot (x - 2)$'] },
    { p: 2, z: '1', leer: 1, t: 'Ein Produkt ist $0$, wenn eine der Klammern $0$ ist. Wir nehmen zuerst die linke Klammer.', r: ['$0 = x + 2$ | $-2$', '$x = -2$'], d: 'Das ist die erste Nullstelle $x_1$.' },
    { p: 2, z: '12', leer: 1, t: 'Jetzt die rechte Klammer.', r: ['$0 = x - 2$ | $+2$', '$x = 2$'], d: 'Das ist die zweite Nullstelle $x_2$. Das Vorzeichen dreht sich also jedes Mal um.' },
    { p: 2, leer: 1, t: 'Die Symmetrieachse liegt genau in der Mitte zwischen beiden Nullstellen.', r: ['$\\frac{-2 + 2}{2} = 0$'], d: 'Hier ist es die y-Achse. Auf dieser Achse liegt auch der Scheitelpunkt.' },
    { p: 0, neu: 'Andere Nullstelle', t: 'Wir verschieben die zweite Nullstelle zu $0$. Statt der Klammer steht dann nur noch $x$ da.', r: ['$\\frac{-2 + 0}{2} = -1$'], d: 'Die Symmetrieachse liegt jetzt bei $x = -1$.' },
    { p: -2, neu: 'Doppelte Nullstelle', t: 'Was passiert, wenn beide Klammern gleich sind?', d: 'Dann gibt es nur eine Nullstelle. Die Parabel berührt die x-Achse dort nur.' }],
  p => `Verschiebe $x_2$ so, dass die Symmetrieachse bei $x = ${z(mitte(p))}$ liegt.`,
  p => `Noch nicht. Jetzt liegt die Mitte zwischen $-2$ und $${p}$ bei $${z(mitte(p))}$.`,
  { worum: 'Steht eine Funktion als Produkt da, zum Beispiel $f(x) = (x + 2) \\cdot (x - 2)$, kannst du die Nullstellen ablesen. Wie das geht, siehst du hier.' });

/* ---------- 7 Zwei Parabeln ---------- */
const paarTex = p => near(p, 0) ? '-x^2' : '-x^2' + pm(p), wurz = p => Math.sqrt(p / 2);
const paar = film('Höhe von $g$', [-2, 0, 2, 4], ['Blau: $f(x) = x^2$', 'Grün: $g(x)$'],
  p => `Blau: $f(x) = x^2$ \u2003 Grün: $g(x) = ${paarTex(p)}$`,
  (p, o) => bild([-5, 5], [-4, 6], [x => x * x, x => p - x * x], [0, p, (x, y) => y], {
    marken: (sieht(o, 's') ? p > .3 ? [-1, 1] : near(p, 0) ? [0] : [] : []).map((w, i) => ({ x: w * wurz(p), y: p / 2, t: near(p, 0) ? 'S' : 'S' + (i ? '₂' : '₁'), pos: i ? 'ro' : 'lo', col: C.rot })) }),
  p => p < 0 ? `Gleichsetzen und umformen:\n$x^2 = ${z(p / 2)}$\nEin Quadrat ist nie negativ. Es gibt keinen Schnittpunkt.` : near(p, 0) ? 'Gleichsetzen und umformen:\n$x^2 = 0$\nBeide Parabeln berühren sich im Ursprung.' : `Gleichsetzen und umformen:\n$x^2 = ${z(p / 2)}$\n$x_1 = -${near(wurz(p), rund(wurz(p))) ? z(wurz(p)) : `\\sqrt{${z(p / 2)}}`}$\n$x_2 = ${near(wurz(p), rund(wurz(p))) ? z(wurz(p)) : `\\sqrt{${z(p / 2)}}`}$\nBeide Schnittpunkte liegen auf der Höhe $${z(p / 2)}$.`,
  [{ p: 2, z: '', neu: 'Schnittpunkte berechnen', t: 'Blau ist nach oben geöffnet, Grün nach unten.\nWo treffen sich die beiden Parabeln?' },
    { p: 2, z: '', t: 'In einem Schnittpunkt haben beide denselben Wert. Deshalb setzt du gleich.', r: ['$x^2 = -x^2 + 2$ | $+x^2$'] },
    { p: 2, z: '', t: 'Addiere auf beiden Seiten $x^2$.', r: ['$2x^2 = 2$ | ${:}\\,2$'] },
    { p: 2, z: '', t: 'Teile beide Seiten durch $2$.', r: ['$x^2 = 1$'] },
    { p: 2, z: '', t: 'Welche Zahlen ergeben quadriert $1$? Es gibt zwei.', r: ['$x_1 = -1$', '$x_2 = 1$'] },
    { p: 2, leer: 1, t: 'Die Höhe bekommst du, wenn du in $f(x)$ einsetzt.', r: ['$f(-1) = (-1)^2 = 1$', '$f(1) = 1^2 = 1$'], d: 'Die Schnittpunkte sind $S_1(-1|1)$ und $S_2(1|1)$.' },
    { p: 0, neu: 'Nur ein Punkt', t: 'Wir schieben die grüne Parabel nach unten.', r: ['$x^2 = 0$', '$x = 0$'], d: 'Jetzt berühren sich beide nur noch in einem Punkt.' },
    { p: -2, neu: 'Kein Schnittpunkt', t: 'Wir schieben sie noch weiter nach unten.', r: ['$x^2 = -x^2 - 2$ | $+x^2$', '$2x^2 = -2$ | ${:}\\,2$', '$x^2 = -1$'], d: 'Ein Quadrat ist nie negativ. Es gibt keinen Schnittpunkt.' }],
  p => `Beide Schnittpunkte sollen auf der Höhe $${z(p / 2)}$ liegen. Verschiebe die grüne Parabel.`.replace('Beide Schnittpunkte sollen auf der Höhe $0$ liegen', 'Die Parabeln sollen sich nur berühren'),
  p => p < 0 ? 'Jetzt gibt es gar keinen Schnittpunkt. Schiebe Grün nach oben.' : `Noch nicht. Jetzt liegen die gemeinsamen Punkte auf der Höhe $${z(p / 2)}$.`,
  { worum: 'Zwei Parabeln können sich in zwei Punkten schneiden, in einem Punkt berühren oder gar nicht treffen. Wie findest du das heraus?' });

/* ---------- 8 Fläche maximieren ---------- */
const beet = p => p * (20 - 2 * p);
const flaeche = film('Tiefe', [1, 2, 3, 4, 5, 6, 7, 8, 9], ['Fläche des Beets in m²'],
  () => '$A(x) = x \\cdot (20 - 2x)$',
  (p, o) => bild([0, 11, 1, 2, 'Tiefe in m'], [0, 60, 10, 2, 'Fläche in m²'], sieht(o, 'k') ? [beet] : [], [p, beet(p)], { lines: [{ x1: p, x2: p, y1: 0, y2: beet(p), col: C.rot, dash: true, w: 4 }], marken: [{ x: p, y: beet(p), t: s(beet(p)) + ' m²', pos: 'ro', col: C.blau }] }),
  p => `Das Beet ist $${p}$ m tief. Für die Breite bleiben $${20 - 2 * p}$ m Zaun.\n$A(${p}) = ${p} \\cdot ${20 - 2 * p} = ${beet(p)}$\nZiehe am Punkt. Wann ist die Fläche am größten?`,
  [{ p: 1, z: '', neu: 'Das Beet', f: '', t: 'Unter dem Bild siehst du das Beet von oben. Es ist $1$ m tief.\nFür zwei Seiten brauchst du je $1$ m Zaun. Der Rest ist die Breite.', r: ['$20 - 2 \\cdot 1 = 18$'] },
    { p: 1, z: '', f: '', t: 'Die Fläche ist Tiefe mal Breite. Der Punkt im Bild zeigt dir die Fläche.', r: ['$1 \\cdot 18 = 18$'] },
    { p: 3, z: '', f: '', leer: 1, t: 'Wir machen das Beet $3$ m tief. Für die Breite bleibt dann weniger Zaun.', r: ['$20 - 2 \\cdot 3 = 14$', '$3 \\cdot 14 = 42$'], d: 'Die Fläche ist trotzdem größer geworden.' },
    { p: 5, z: '', f: '', leer: 1, t: 'Wir gehen weiter auf $5$ m Tiefe.', r: ['$20 - 2 \\cdot 5 = 10$', '$5 \\cdot 10 = 50$'], d: 'Wieder ist die Fläche größer.' },
    { p: 7, z: '', f: '', leer: 1, t: 'Geht das immer so weiter? Wir probieren $7$ m.', r: ['$20 - 2 \\cdot 7 = 6$', '$7 \\cdot 6 = 42$'], d: 'Nein. Jetzt ist das Beet zu schmal und die Fläche wird kleiner.' },
    { p: 7, z: '', neu: 'Als Funktion', f: '', t: 'Nenne die Tiefe $x$. Dann ist die Breite $20 - 2x$.\nDie Fläche ist Tiefe mal Breite.', r: ['$A(x) = x \\cdot (20 - 2x)$'] },
    { p: 7, t: 'Das ist eine quadratische Funktion. Wie sieht ihr Graph aus?', d: 'Es ist eine nach unten geöffnete Parabel. Der höchste Punkt ist der Scheitelpunkt.' },
    { p: 5, leer: 1, t: 'Wo liegt der Scheitelpunkt? Die Fläche ist $0$ bei $x = 0$ und bei $x = 10$. Er liegt in der Mitte.', r: ['$\\frac{0 + 10}{2} = 5$'], d: 'Bei $5$ m Tiefe und $10$ m Breite ist das Beet am größten: $50$ m².' }],
  p => `Das Beet soll $${20 - 2 * p}$ m breit sein. Wie tief ist es dann?`,
  p => `Noch nicht. Bei $${p}$ m Tiefe bleiben $${20 - 2 * p}$ m für die Breite.`,
  { worum: 'Ein Beet liegt an einer Mauer. Für die drei anderen Seiten hast du zusammen $20$ m Zaun. Wie tief muss das Beet sein, damit es möglichst groß ist?',
    unter({ p }) { const w = (20 - 2 * p) * 14, h = p * 9, x = 160 - w / 2, t = (a, b, c, e) => `<text x="${rund(a, 1)}" y="${rund(b, 1)}" text-anchor="${c}" font-size="13" fill="#222">${e}</text>`;
      return `<svg viewBox="0 0 320 112" style="display:block;margin:6px auto 0;height:112px;max-width:100%" role="img" aria-label="Beet von oben"><rect x="10" y="0" width="300" height="9" fill="#a8866a"/><rect x="${rund(x, 1)}" y="9" width="${rund(w, 1)}" height="${rund(h, 1)}" fill="#cfe6dd" stroke="${C.gruen}" stroke-width="3"/>${t(160, 22 + h, 'middle', 'Breite ' + s(20 - 2 * p) + ' m')}${t(x - 6, 13 + h / 2, 'end', s(p) + ' m')}${t(314, 9, 'end', '')}${t(12, 22, 'start', 'Mauer')}</svg>`; } });

/* ---------- 9 Anzahl der Nullstellen ---------- */
const nullst = v => near(v.e, 0) ? [1] : v.a * v.e > 0 ? [] : [1 - Math.sqrt(Math.abs(v.e)), 1 + Math.sqrt(Math.abs(v.e))];
const ZAHL = ['keine Nullstelle', 'eine Nullstelle', 'zwei Nullstellen'];
const anzahl = {
  worum: 'Eine Nullstelle ist eine Stelle, an der die Parabel die x-Achse trifft. Es gibt zwei, eine oder keine. Du brauchst dafür nur den Scheitelpunkt $S$ und die Öffnung.',
  regler: [{ id: 'e', n: 'Höhe von $S$', min: -4, max: 4, step: 1, v: -4 }],
  wahl: [{ id: 'a', n: 'Öffnung', o: [[1, 'nach oben'], [-1, 'nach unten']], v: 1 }],
  leg: [[C.blau, 'Parabel'], [C.rot, 'Nullstellen']],
  formel: v => `$f(x) = ${parTex({ a: v.a, d: 1, e: v.e })}$`,
  bild(v, o) {
    const xs = sieht(o, 'n') ? nullst(v) : [];
    return { spec: { x: { min: -4, max: 6, box: 2 }, y: { min: -5, max: 5, box: 2 }, graphs: [{ f: par({ a: v.a, d: 1, e: v.e }), col: C.blau, w: 7 }], lines: [] },
      marken: [{ x: 1, y: v.e, t: 'S', pos: v.a > 0 ? 'u' : 'o', col: C.blau }],
      vor: (X, Y) => xs.map(x => `<circle cx="${X(x)}" cy="${Y(0)}" r="14" fill="${C.rot}" stroke="#fff" stroke-width="3"/>`).join(''), griffe: [{ x: 1, y: v.e, col: C.blau, zieh: (x, y) => ({ e: y }) }] };
  },
  text(v) { return `$S$ liegt ${near(v.e, 0) ? 'auf der x-Achse' : v.e > 0 ? 'über der x-Achse' : 'unter der x-Achse'}.\nDie Parabel ist nach ${v.a > 0 ? 'oben' : 'unten'} geöffnet.\nEs gibt ${ZAHL[nullst(v).length]}.\nZiehe am Punkt $S$.`; },
  folge: [
    { v: {}, z: '', neu: 'Nach oben geöffnet', t: '$S$ liegt unter der x-Achse. Die Parabel ist nach oben geöffnet.\nWie oft trifft sie die x-Achse?' },
    { v: {}, t: 'Suche die Punkte, in denen die Parabel die x-Achse schneidet.', d: 'Einer liegt links von $S$, einer rechts. Es gibt zwei Nullstellen.' },
    { v: { e: 0 }, t: 'Jetzt schieben wir die Parabel nach oben, bis $S$ auf der x-Achse liegt.', d: 'Sie berührt die x-Achse nur noch in $S$. Es gibt eine Nullstelle.' },
    { v: { e: 2 }, t: 'Wir schieben sie noch weiter nach oben.', d: '$S$ ist der tiefste Punkt und liegt schon über der x-Achse. Es gibt keine Nullstelle.' },
    { v: { a: -1, e: 2 }, z: '', neu: 'Nach unten geöffnet', t: '$S$ liegt wieder über der x-Achse. Diese Parabel ist aber nach unten geöffnet.\nWie oft trifft sie die x-Achse?' },
    { v: { a: -1, e: 2 }, t: 'Suche wieder die Punkte auf der x-Achse.', d: 'Auch hier liegt einer links und einer rechts von $S$. Es gibt zwei Nullstellen.' },
    { v: { a: -1, e: -2 }, t: 'Jetzt schieben wir $S$ unter die x-Achse.', d: '$S$ ist der höchste Punkt und liegt schon unter der x-Achse. Es gibt keine Nullstelle.' }],
  raetsel(zu) {
    const a = aus(zu, [1, -1]), n = aus(zu, [0, 1, 2]), e = aus(zu, [-3, -2, -1, 0, 1, 2, 3].filter(e => nullst({ a, e }).length !== n));
    return { t: `Die Parabel ist nach ${a > 0 ? 'oben' : 'unten'} geöffnet. Verschiebe $S$ so, dass es ${['keine Nullstelle', 'genau eine Nullstelle', 'zwei Nullstellen'][n]} gibt.`, v: { a, e }, fest: ['a'], lob: `Jetzt gibt es ${ZAHL[n]}.`,
      ok: v => v.a === a && nullst(v).length === n, tipp: v => `Noch nicht. Hier gibt es ${ZAHL[nullst(v).length]}. Schiebe $S$ weiter nach ${(nullst(v).length > n) === (a > 0) ? 'oben' : 'unten'}.` };
  }
};

const liste = [parabel, schnitte, durchfahrt, ergaenzen, schritte, faktoren, paar, flaeche, anzahl];
return { mount: (el, i, KM) => MTE.mount(el, liste[i], KM), liste, par, schnitt, nullst, platz, bogen, beet };
})();
if (typeof module !== 'undefined') module.exports = MTA;
