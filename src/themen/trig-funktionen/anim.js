/* mathe-tonak · Trigonometrische Funktionen: Animationen für die Hilfe (nach Pauls Unterrichtsanimationen Nr. 9 und 10).
   Eigene Datei, wird erst beim Klick auf „Animation ansehen“ geladen. Braucht MTK (koord.js); KM = Text mit $Formeln$ setzen.
   MTA.mount(el, Aufgabe, KM)
     S1, S2  Allgemeine Form: Schieberegler für a, b, c, d. Start immer bei sin(x), damit nichts verraten wird.
             S1: der Graph der Aufgabe liegt blass darunter, man stellt ihn nach. S2: die Funktion entsteht auf Wunsch Schritt für Schritt.
     S3, S4  Gleichung: Punkt auf dem Einheitskreis, daneben entsteht die Sinuskurve. Er hält bei jeder Lösung an.
             Ergebnisse werden nur als x₁, x₂ benannt, nicht ausgerechnet.
   MTA.frei.form, MTA.frei.gleich: dieselben Animationen ohne Aufgabe (Zeile über dem Blatt), mit Rätsel zum Nachstellen.
   MTA.form(t), MTA.gleich(t), MTA.sols(…), MTA.same(…) sind reine Rechnung und laufen auch in Node (Test). */
var MTA = (function () {
'use strict';
const PI = Math.PI, COL = '#c8430a', INK = '#0f2a78', BLUE = '#2d69af', GREY = '#9aa3b2', ZIEL = '#f2ab88';
const near = (a, b) => Math.abs(a - b) < 1e-6;

/* ---------- Zahlen als LaTeX ---------- */
function zahl(v) { const r = +v.toFixed(2); if (!near(v, r) && near(v * 3, Math.round(v * 3))) return `${v < 0 ? '-' : ''}\\frac{${Math.abs(Math.round(v * 3))}}{3}`; return String(Math.abs(r) < 1e-9 ? 0 : r).replace('.', '{,}'); }
function piT(v) {
  if (near(v, 0)) return '0';
  for (let d = 1; d <= 24; d++) { const n = v / PI * d, r = Math.round(n); if (near(n, r)) { const z = (Math.abs(r) === 1 ? '' : Math.abs(r)) + '\\pi'; return (r < 0 ? '-' : '') + (d === 1 ? z : `\\frac{${z}}{${d}}`); } }
  return zahl(v);
}
const plus = (v, f) => near(v, 0) ? '' : (v > 0 ? ' + ' : ' - ') + f(Math.abs(v));
function fTex(q) {
  const z = near(q.c, 0) ? 'x' : 'x' + plus(q.c, piT), b = near(q.b, 1) ? '' : zahl(q.b), kl = s => `\\left(${s}\\right)`;
  const arg = !b ? kl(z) : near(q.c, 0) ? kl(b + 'x') : kl(b + ' \\cdot ' + kl(z));
  return (near(q.a, 1) ? '' : near(q.a, -1) ? '-' : zahl(q.a) + ' \\cdot ') + '\\sin' + arg + plus(q.d, zahl);
}

/* ---------- Allgemeine Form ---------- */
const val = (q, x) => q.a * Math.sin(q.b * (x + q.c)) + q.d;
function same(p, q) { for (let i = 0; i <= 60; i++) { const x = -PI + i * .217; if (Math.abs(val(p, x) - val(q, x)) > 1e-6) return false; } return true; }
const SIN = { a: 1, b: 1, c: 0, d: 0 };
/* Einstellmöglichkeiten der Regler und Achsen; ziel = Funktion der Aufgabe */
function form(t) {
  const g = t.giv, sl = near(g.b, 3) || near(g.b, 1.5) ? 6 : 4, lang = near(g.b, .5), C = [];
  for (let i = -sl; i <= sl; i++) C.push(i * PI / sl);
  return { ziel: { a: g.a, b: g.b, c: g.c, d: g.d }, zeigen: t.typ === 'S1',
    R: { a: [-3, -2.5, -2, -1.5, -1, -.5, .5, 1, 1.5, 2, 2.5, 3], b: [.5, 1, 1.5, 2, 2.5, 3], c: C, d: [-2, -1, 0, 1, 2] },
    x: lang ? { min: -PI, max: 4 * PI, pi: 2, box: 1, every: 2 } : { min: -PI, max: 2 * PI, pi: 2, box: 2, every: 2 }, y: { min: -5, max: 5, box: 1 } };
}

/* ohne Aufgabe: alle Regler frei, dazu Rätsel (zufälliger Graph zum Nachstellen) */
const frei = { form: { typ: 'frei', giv: { a: 1, b: 1, c: 0, d: 0 } }, gleich: { typ: 'S3', giv: { s: .5, b: 1, iv: null } } };
function raetsel(zufall) {
  const p = l => l[Math.floor(zufall() * l.length)]; let z;
  do z = { a: p([1, 1.5, 2, 2, 3, -1, -2]), b: p([1, 1, 2, 2, .5]), c: p([-2, -1, 0, 1, 2]) * PI / 4, d: p([-2, -1, 0, 1, 2]) }; while (Math.abs(z.a) + Math.abs(z.d) > 4 || same(z, SIN));
  return z;
}

/* ---------- Gleichung sin(bx) = s ---------- */
function gleich(t) {
  const g = t.giv, b = g.b || 1, s = t.typ === 'S4' ? (g.c - g.d) / g.a : g.s;
  let lo = s < 0 && s > -1 ? -PI / 2 : 0, hi = lo + 4 * PI;                 // x₁ soll zu sehen sein und als erste Lösung kommen
  if (b !== 1) { lo /= b; hi /= b; }
  if (g.iv) { lo = g.iv[0] * PI; hi = g.iv[1] * PI; }
  return { s, b, lo, hi, per: 2 * PI / b };
}
/* alle Lösungen im Bereich: { x, i: 0 = x₁, 1 = x₂, k: Zahl der Perioden daneben } */
function sols(s, b, lo, hi) {
  if (Math.abs(s) > 1 + 1e-9) return [];
  const one = near(Math.abs(s), 1), z = one ? (s > 0 ? PI / 2 : 3 * PI / 2) : Math.asin(s), out = [];
  (one ? [z] : [z, PI - z]).forEach((u, i) => { for (let k = -6; k <= 6; k++) { const x = (u + 2 * PI * k) / b; if (x >= lo - 1e-9 && x <= hi + 1e-9) out.push({ x, i, k }); } });
  return out.sort((p, q) => p.x - q.x);
}

/* ---------- Oberfläche ---------- */
/* Bild links, Bedienung rechts; schmal untereinander. Gleichung und Erklärung haben feste Höhen, damit sich beim Verstellen nichts verschiebt */
const CSS = `.an{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:10px 24px;align-items:center}
.an .fig{max-width:none!important;margin:0}.an .fig svg{max-height:calc(100dvh - 190px)}.an .side{min-width:0}
.an .ctl{display:grid;grid-template-columns:auto minmax(0,1fr) 3.4em;gap:0 10px;align-items:center;margin:6px 0}
.an .ctl label{display:contents}.an .ctl input{width:100%;height:38px;margin:0;accent-color:${BLUE};cursor:pointer}.an .ctl output{text-align:right}
.an .btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.an .btns .btn{flex:1 1 auto;min-height:42px;padding:6px 12px;font-size:15px}
.an .eq{font-size:1.1em;height:3em;display:flex;align-items:center;margin:0;white-space:nowrap;overflow:hidden}
.an .cap{height:9.2em;margin:4px 0;line-height:1.5;font-size:16px;overflow:hidden auto}.an svg.ek{display:block;width:100%;height:auto;cursor:ew-resize;touch-action:pan-y}
.an .leg{display:flex;flex-wrap:wrap;gap:2px 20px;margin:0 0 6px;font-size:16px}.an .leg [hidden]{display:none!important}.an .leg span{display:inline-flex;align-items:center;gap:8px}.an .leg svg{width:34px;height:14px}
.an .weg{margin:4px 0 6px;padding:8px 12px;border:1px solid var(--line,#d8dde6);border-left:4px solid ${INK};border-radius:8px;font-size:16px}.an .weg>b{display:block;font-size:14px;color:var(--mut,#5b6475);margin-bottom:2px}
.an .cap:has(+.weg){height:6.4em}.an .wz{height:13.5em;overflow:hidden auto}.an .wz p{margin:0;white-space:nowrap}.an .wz .katex{display:inline-block;padding:.3em 0}.an .wz .leer{color:var(--mut,#5b6475);font-size:15px;white-space:normal;line-height:1.5}.an .wz .neu{color:${COL}}
@media(max-width:900px){.an{grid-template-columns:minmax(0,1fr);gap:4px}.an .ctl input{height:33px}.an .cap{height:6.2em;font-size:15px}.an .wz{height:9.5em;font-size:15px}.an .eq{height:2.6em}.an .leg{font-size:14px;gap:2px 14px}}`;
function style() { if (document.getElementById('anCss')) return; const s = document.createElement('style'); s.id = 'anCss'; s.textContent = CSS; document.head.appendChild(s); }
const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const FONT = `font-family='KaTeX_Main,"Times New Roman",serif' stroke="#fff" stroke-linejoin="round" paint-order="stroke"`;
const tief = (n, fs) => `x<tspan dy="${fs * .25}" font-size="${fs * .7}">${n}</tspan>`;

function mountForm(el, t, KM) {
  const F = form(t), q = Object.assign({}, SIN); let last = '', run = 0, gross = null; const ohne = t.typ === 'frei'; if (ohne) F.ziel = null;
  const strich = (c, w, da) => `<svg viewBox="0 0 34 14" aria-hidden="true"><path d="M1 7H33" stroke="${c}" stroke-width="${w}"${da ? ` stroke-dasharray="${da}"` : ''}/></svg>`;
  el.innerHTML = `<div class="fig"><div class="leg"><span class="lz"${F.zeigen ? '' : ' hidden'}>${strich(ZIEL, 9)}<b>${ohne ? 'gesuchter Graph' : 'Graph der Aufgabe'}</b></span><span>${strich(INK, 4)}dein Graph</span><span>${strich(GREY, 3, '6 4')}sin(x) zum Vergleich</span></div><div class="pg"></div></div><div class="side"><div class="eq" aria-live="polite"></div><p class="cap" aria-live="polite"></p><div class="ctl">`
    + 'abcd'.split('').map(k => `<label><span>${KM(`$${k}$`)}</span><input type="range" min="0" max="${F.R[k].length - 1}" step="1" data-k="${k}" aria-label="${k}"><output></output></label>`).join('')
    + `</div><div class="btns">${ohne ? '<button type="button" class="btn" data-b="quiz">Rätsel</button>' : F.zeigen ? '' : '<button type="button" class="btn" data-b="play">Funktion entstehen lassen</button>'}<button type="button" class="btn o" data-b="reset">Zurück zu sin(x)</button></div></div>`;
  const $ = s => el.querySelector(s), cap = s => { $('.cap').innerHTML = KM(s); };
  const pic = () => {
    /* viel Platz: doppelt so viele Kästchen, dann ist die Schrift im Verhältnis kleiner und das Bild übersichtlicher */
    const n = gross ? 2 : 1, ax = Object.assign({}, F.x, { box: F.x.box * n, every: gross && F.x.box > 1 ? 1 : F.x.every }), ay = Object.assign({}, F.y, { box: n });
    const ux = ax.box * 50 / (PI / ax.pi), uy = 50 * n, x0 = -q.c, p = 2 * PI / q.b, X = v => v * ux, Y = v => -v * uy;
    /* rote Markierung als Linie des Koordinatensystems: liegt unter Achsen und Beschriftung (weißer Rand), verdeckt also z. B. π/2 nicht */
    const lines = near(q.d, 0) ? [] : [{ y: q.d, dash: true, col: BLUE }], L = (x1, y1, x2, y2) => lines.push({ x1, y1, x2, y2, col: COL, w: 8 });
    if (last === 'a') { let h = x0 + p / 4; while (h > F.x.max) h -= p; while (h < F.x.min) h += p; L(h, q.d, h, q.d + q.a); }
    if (last === 'b') { const l = x0 + p <= F.x.max + 1e-9 ? x0 : x0 - p >= F.x.min - 1e-9 ? x0 - p : null; if (l !== null) L(l, q.d, l + p, q.d); }
    if (last === 'c' && !near(x0, 0)) L(0, q.d, x0, q.d);
    if (last === 'd' && !near(q.d, 0)) L(0, 0, 0, q.d);
    const m = `<circle cx="${X(x0)}" cy="${Y(q.d)}" r="13" fill="${COL}" stroke="#fff" stroke-width="4"/><text x="${X(x0) + 14}" y="${Y(q.d) + (q.a > 0 ? 40 : -18)}" fill="${COL}" font-size="36" stroke-width="10" ${FONT}>${tief(0, 36)}</text>`;
    const g = [{ f: Math.sin, col: GREY, w: 4, dash: true }, { f: x => val(q, x), col: INK, w: gross ? 8 : 6 }];
    if (F.zeigen) g.unshift({ f: x => val(F.ziel, x), col: ZIEL, w: gross ? 20 : 15 });
    $('.pg').innerHTML = MTK.draw({ x: ax, y: ay, graphs: g, lines }).svg.replace(/<\/svg>$/, m + '</svg>');
  };
  const idx = (k, v) => F.R[k].reduce((b, w, i) => Math.abs(w - v) < Math.abs(F.R[k][b] - v) ? i : b, 0);
  const regler = () => { el.querySelectorAll('input').forEach(i => { const k = i.dataset.k, s = KM(`$${k === 'c' ? piT(q.c) : zahl(q[k])}$`); i.value = idx(k, q[k]); i.nextElementSibling.innerHTML = s; i.setAttribute('aria-valuetext', k === 'c' ? (q.c / PI).toFixed(2).replace('.', ',') + ' π' : String(q[k]).replace('.', ',')); });
    $('.eq').innerHTML = KM(`$f(x) = ${fTex(q)}$`); };
  const satz = k => k === 'a' ? `Amplitude $${zahl(Math.abs(q.a))}$: So weit geht es von der Mittellinie nach oben und unten.${q.a < 0 ? ' Wegen des Minus geht es nach dem Startpunkt zuerst nach unten.' : ''}`
    : k === 'b' ? `Periode $p = \\frac{2\\pi}{b} = ${piT(2 * PI / q.b)}$: Danach wiederholt sich der Graph. Je größer $b$, desto kürzer die Periode.`
    : k === 'c' ? `Startpunkt $x_0 = -c = ${piT(-q.c)}$.${near(q.c, 0) ? ' Der Graph ist nicht verschoben.' : ` Der Graph ist nach ${q.c > 0 ? 'links' : 'rechts'} verschoben, das Vorzeichen dreht sich also um.`}`
    : `Mittellinie $y = d = ${zahl(q.d)}$.${near(q.d, 0) ? ' Der Graph ist nicht verschoben.' : ` Der ganze Graph ist nach ${q.d > 0 ? 'oben' : 'unten'} verschoben.`}`;
  const treffer = () => { if (!F.ziel || !same(q, F.ziel)) return '';
    if (ohne) return 'Getroffen! Dein Graph liegt genau auf dem gesuchten Graphen. Seine Gleichung steht oben.';
    return F.zeigen ? 'Getroffen! Dein Graph liegt genau auf dem Graphen der Aufgabe.' + ('abcd'.split('').every(k => near(q[k], F.ziel[k])) ? '' : ' Auf dem Lösungsblatt steht eine andere Gleichung, die denselben Graphen beschreibt.') : satz(last) + ' Das ist jetzt die Funktion aus der Aufgabe.'; };
  const start = () => { Object.assign(q, SIN); last = ''; regler(); pic();
    cap(ohne ? (F.ziel ? 'Rätsel: Stelle $a$, $b$, $c$ und $d$ so ein, dass dein blauer Graph genau auf dem breiten orangen Graphen liegt.' : 'Du siehst $\\sin(x)$. Verschiebe die Regler und beobachte, was sich ändert. Beim Rätsel stellst du einen Graphen nach.') : F.zeigen ? 'Der breite orange Graph ist der von deinem Arbeitsblatt. Stelle $a$, $b$, $c$ und $d$ so ein, dass dein blauer Graph genau darauf liegt.' : 'Du siehst $\\sin(x)$. Verschiebe die Regler oder lass die Funktion aus der Aufgabe Schritt für Schritt entstehen.'); };
  el.querySelector('.ctl').oninput = e => { const k = e.target.dataset.k; run++; q[k] = F.R[k][+e.target.value]; el.querySelectorAll('input').forEach(i => { const j = i.dataset.k; q[j] = F.R[j][+i.value]; });
    last = k; regler(); pic(); cap(treffer() || satz(k)); };
  /* von sin(x) zur Funktion der Aufgabe: erst a, dann b, c und d */
  function play() {
    const me = ++run, todo = 'abcd'.split('').filter(k => !near(SIN[k], F.ziel[k])); start();
    const next = () => {
      if (me !== run || !el.isConnected) return;
      const k = todo.shift(); if (!k) { cap(treffer()); return; }
      const von = q[k], bis = F.ziel[k], dur = ruhig() ? 0 : 1100; let t0 = 0; last = k;
      const tick = z => {
        if (me !== run || !el.isConnected) return;
        if (!t0) t0 = z; const u = dur ? Math.min(1, (z - t0) / dur) : 1; q[k] = u === 1 ? bis : von + (bis - von) * u * u * (3 - 2 * u); pic();
        if (u < 1) requestAnimationFrame(tick); else { regler(); cap(satz(k)); setTimeout(next, 2600); }
      };
      requestAnimationFrame(tick);
    };
    setTimeout(next, 500);
  }
  /* Rätsel starten, neues Rätsel; „Zurück zu sin(x)“ beendet es */
  const quiz = z => { run++; F.ziel = z; F.zeigen = !!z; $('.lz').hidden = !z; $('[data-b=quiz]').textContent = z ? 'Neues Rätsel' : 'Rätsel'; $('[data-b=reset]').textContent = z ? 'Rätsel beenden' : 'Zurück zu sin(x)'; start(); };
  $('.btns').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (ohne) quiz(b.dataset.b === 'quiz' ? raetsel(Math.random) : null); else if (b.dataset.b === 'play') play(); else { run++; start(); } };
  const breit = () => { const g = $('.fig').clientWidth > 520; if (g !== gross) { gross = g; pic(); } };
  breit(); start(); new ResizeObserver(breit).observe($('.fig'));
}

function mountGleich(el, t, KM) {
  const G = gleich(t), b = G.b, arg = b === 1 ? 'x' : zahl(b) + 'x', lim = Math.abs(G.s) > 1 ? 2 : 1.2;
  const R = 170, W = 920, cx = 198, gx = 405, gw = 470, H = Math.round((lim + .3) * R), vx = x => gx + (x - G.lo) / (G.hi - G.lo) * gw, r1 = v => Math.round(v * 10) / 10;
  let s = G.s, x = G.lo, reached = -Infinity, S = sols(s, b, G.lo, G.hi), run = 0, on = false, m = 1;                // m: Schrift, Linien und Punkte im großen Bild kleiner zeichnen
  el.innerHTML = `<div class="fig"><svg class="ek" viewBox="0 ${-H} ${W} ${2 * H}" role="img" aria-label="Einheitskreis mit laufendem Punkt, rechts daneben die Sinuskurve und die Gerade auf der Höhe c"></svg></div><div class="side"><div class="eq" aria-live="polite"></div>
    <div class="btns"><button type="button" class="btn" data-b="step">Nächster Schritt</button><button type="button" class="btn o" data-b="play">Automatisch</button><button type="button" class="btn o" data-b="reset">Von vorn</button></div><p class="cap" aria-live="polite"></p>
    <div class="weg"><b>Rechenweg</b><div class="wz"></div></div>
    <div class="ctl"><label><span>Punkt</span><input type="range" data-k="x" min="0" max="1000" step="1" value="0" aria-label="Punkt von Hand bewegen"><output></output></label>
    <label><span>${KM('$c$')}</span><input type="range" data-k="s" min="${-lim}" max="${lim}" step="0.05" aria-label="Wert c"><output></output></label></div></div>`;
  const $ = q => el.querySelector(q), cap = h => { $('.cap').innerHTML = KM(h); }, rx = $('input[data-k=x]'), rs = $('input[data-k=s]'), svg = $('svg');
  rs.value = s;
  const T = (X, Y, h, c, a, fs) => `<text x="${r1(X)}" y="${r1(Y)}" fill="${c}" font-size="${r1(fs * m)}" text-anchor="${a || 'middle'}" stroke-width="${r1(10 * m)}" ${FONT}>${h}</text>`;
  const ln = (a, c, d, e, col, w, da) => `<path d="M${r1(a)} ${r1(c)}L${r1(d)} ${r1(e)}" stroke="${col}" stroke-width="${r1(w * m)}"${da ? ` stroke-dasharray="${da.map(v => r1(v * m)).join(' ')}"` : ''} fill="none" stroke-linecap="round"/>`;
  const kurve = (a, e) => { let d = ''; const n = Math.max(1, Math.ceil((vx(e) - vx(a)) / 4)); for (let i = 0; i <= n; i++) { const u = a + (e - a) * i / n; d += (i ? 'L' : 'M') + r1(vx(u)) + ' ' + r1(-R * Math.sin(b * u)); } return d; };
  const piLab = k => k === 0 ? '0' : (k < 0 ? '−' : '') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'π';
  /* was stehen bleibt: Kreis, Achsen, ganze Kurve blass */
  let fest = '', zahlen = '';
  function grundbild() {
    fest = `<circle cx="${cx}" cy="0" r="${R}" fill="#f4f7fc" stroke="${GREY}" stroke-width="${r1(4 * m)}"/>` + ln(cx - R - 18, 0, cx + R + 18, 0, '#555', 2.5) + ln(cx, -R - 22, cx, R + 22, '#555', 2.5)
      + ln(gx - 8, 0, gx + gw + 14, 0, '#555', 3) + `<path d="${kurve(G.lo, G.hi)}" fill="none" stroke="#c9d0dc" stroke-width="${r1(5 * m)}"/>`; zahlen = '';
    if (G.lo <= 1e-9) fest += ln(vx(0), -R * 1.2, vx(0), R * 1.2, '#555', 3);
    for (let k = Math.ceil(G.lo / PI - 1e-9); k <= G.hi / PI + 1e-9; k++) { fest += ln(vx(k * PI), -9, vx(k * PI), 9, '#555', 3); if (k) { fest += ln(vx(k * PI), 0, vx(k * PI), H - 46, '#d5dae3', 2.5); zahlen += T(vx(k * PI), H - 14, piLab(k), '#333', 'middle', 36); } }
    zahlen += T(vx(0) - 12, -R + 12 * m, '1', '#333', 'end', 34) + T(vx(0) - 12, R + 12 * m, '−1', '#333', 'end', 34);
  }

  const farbe = i => i ? BLUE : COL;
  /* Nummer der Lösung: x₁, x₂, dann eine Umdrehung später x₃, x₄ …; früher liegende (k < 0) bekommen keine Nummer */
  const nr = p => !p.k ? p.i + 1 : p.k < 0 ? 0 : near(Math.abs(s), 1) ? p.k + 1 : 2 * p.k + p.i + 1;
  function pic() {
    const z = b * x, px = cx + R * Math.cos(z), py = -R * Math.sin(z), da = S.filter(p => p.x <= reached + 1e-9), seen = [0, 1].map(i => da.find(p => p.i === i));
    let h = fest + ln(8, -R * s, gx + gw + 14, -R * s, '#5b6475', 4, [14, 12]);
    if (x > G.lo) h += `<path d="${kurve(G.lo, x)}" fill="none" stroke="${INK}" stroke-width="${r1(7 * m)}"/>`;
    h += zahlen + T(gx + gw + 22, -R * s + 11 * m, 'c', '#333', 'start', 38);
    seen.forEach((p, i) => { if (p) h += ln(cx, 0, cx + R * Math.cos(b * p.x), -R * s, farbe(i), 5) + `<circle cx="${r1(cx + R * Math.cos(b * p.x))}" cy="${r1(-R * s)}" r="${r1(12 * m)}" fill="${farbe(i)}"/>`; });
    da.forEach(p => { h += ln(vx(p.x), -R * s, vx(p.x), 0, farbe(p.i), 4, [8, 9]) + `<circle cx="${r1(vx(p.x))}" cy="${r1(-R * s)}" r="${r1((p.k ? 11 : 14) * m)}" fill="${farbe(p.i)}" stroke="#fff" stroke-width="${r1(4 * m)}"/>` + (!nr(p) ? '' : T(vx(p.x) + (!p.i === s < 0 ? 16 : -16) * m, -R * s + (s < 0 ? 46 : -20) * m, tief(nr(p), 44 * m), farbe(p.i), !p.i === s < 0 ? 'start' : 'end', 44)); });
    h += ln(cx, 0, px, py, INK, 5) + ln(px, py, vx(x), py, INK, 3, [4, 10]) + `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(15 * m)}" fill="${INK}" stroke="#fff" stroke-width="${r1(4 * m)}"/><circle cx="${r1(vx(x))}" cy="${r1(py)}" r="${r1(13 * m)}" fill="${INK}" stroke="#fff" stroke-width="${r1(4 * m)}"/>`;
    svg.innerHTML = h; rx.value = Math.round((x - G.lo) / (G.hi - G.lo) * 1000); weg();
  }
  /* Rechenweg: jede erreichte Lösung als eigene Zeile, so wie sie aufs Blatt gehört. Zahlen nur ohne Aufgabe
     (oder wenn c verstellt ist), sonst wäre das Ergebnis verraten. */
  let wegKey = '';
  const wert = v => { const p = piT(v); return p.includes('\\pi') || p === '0' ? ' = ' + p : ' \\approx ' + v.toFixed(2).replace('.', '{,}'); };
  function zeile(p) {
    const zeig = b === 1 && (t === frei.gleich || !near(s, G.s)), w = v => zeig ? wert(v) : '';
    if (p.k) return `${nr(p) ? `x_{${nr(p)}}` : 'x'} = x_${p.i + 1} ${p.k > 0 ? '+' : '-'} ${piT(Math.abs(p.k) * G.per)}${w(p.x)}`;
    if (one()) return `${bx(1)} = \\sin^{-1}${brk(zahl(s))}${w(p.x)}`;
    return p.i ? `${bx(2)} = \\pi - ${b === 1 ? 'x_1' : bx(1)}${w(p.x)}` : `${bx(1)} = \\sin^{-1}${brk(zahl(s))}${w(p.x)}`;
  }
  const wegHTML = (da, fertig) => {
    const z = da.map(zeile);
    if (fertig) (one() ? [1] : [1, 2]).forEach(i => z.push(`${i === 1 ? '\\text{Alle Lösungen: }' : '\\text{oder }'}x = x_${i} + k \\cdot ${piT(G.per)}`));
    return z.length ? z.map((l, i) => `<p${i === z.length - 1 || fertig && i >= da.length ? ' class="neu"' : ''}>${KM('$\\displaystyle ' + l + '$')}</p>`).join('') : `<p class="leer">${Math.abs(s) > 1 + 1e-9 ? 'Keine Lösung, also gibt es hier nichts zu rechnen.' : 'Mit jedem Schritt kommt hier eine Zeile dazu, so wie du sie aufschreibst.'}</p>`;
  };
  /* Höhe des Kastens = ganzer Rechenweg, damit nichts gescrollt werden muss und beim Weiterklicken nichts springt */
  let hoch = 0;
  function weg() {
    const wz = $('.wz'), fertig = x >= G.hi - 1e-9 && S.length && !t.giv.iv, da = S.filter(p => p.x <= reached + 1e-9), key = s + '|' + da.length + '|' + fertig + '|' + m;
    if (key === wegKey) return;
    if (wegKey.split('|')[3] !== String(m)) hoch = 0;
    if (wegKey.split('|')[0] !== String(s) || wegKey.split('|')[3] !== String(m)) {
      wz.style.height = 'auto'; wz.innerHTML = wegHTML(S, S.length && !t.giv.iv); hoch = Math.max(hoch, wz.scrollHeight); wz.style.height = hoch + 'px';
    }
    wegKey = key; wz.innerHTML = wegHTML(da, fertig);
  }
  const one = () => near(Math.abs(s), 1), bx = i => `${b === 1 ? '' : zahl(b)}x_${i}`;
  function satz(p) {
    const P = piT(G.per), n = `$x_${p.i + 1}$`, da = S.some(q => q.i === p.i && !q.k);
    if (p.k) { const m = Math.abs(p.k), r = m === 1 ? 'Eine Umdrehung' : `${m} Umdrehungen`;
      return `${r} ${p.k > 0 ? 'später' : 'früher'}: Auch $${nr(p) ? `x_{${nr(p)}} = ` : ''}x_${p.i + 1} ${p.k > 0 ? '+' : '-'} ${m === 1 ? '' : m + ' \\cdot '}${P}$ ist eine Lösung.` + (da ? '' : ` ${n} selbst liegt ${p.k > 0 ? 'links' : 'rechts'} vom Bereich.`); }
    if (one()) return `${s > 0 ? 'Ganz oben' : 'Ganz unten'}: Hier ist $\\sin(${arg}) = ${zahl(s)}$. Das passiert nur einmal je Umdrehung, also gibt es nur $x_1$.`;
    return p.i ? `Auf der anderen Seite ist der Punkt genauso hoch: $${bx(2)} = \\pi - ${b === 1 ? 'x_1' : bx(1)}$.` : `Der Punkt ist auf der Höhe $c$. Das ist die erste Lösung: $${bx(1)} = \\sin^{-1}${brk(zahl(s))}$.`;
  }
  const brk = z => z.includes('frac') ? `\\left(${z}\\right)` : `(${z})`;
  const lage = () => Math.abs(s) > 1 + 1e-9 ? `Die Gerade liegt ${s > 0 ? 'über' : 'unter'} dem Kreis. Der Punkt kommt nie auf diese Höhe, es gibt keine Lösung.` : one() ? 'Die Gerade berührt den Kreis nur einmal: eine Lösung je Umdrehung.' : 'Die Gerade schneidet den Kreis zweimal: zwei Lösungen je Umdrehung.';
  function kopf() { const orig = near(s, G.s);
    $('.eq').innerHTML = KM(`${t.typ === 'S4' && orig ? 'Umgestellt: ' : ''}$\\sin(${arg}) = ${zahl(s)}$`); rs.nextElementSibling.innerHTML = KM(`$${zahl(s)}$`); rs.setAttribute('aria-valuetext', zahl(s).replace('{,}', ',').replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2')); }
  let auto = false;                                                               // läuft automatisch durch (sonst bis zur nächsten Lösung)
  const taste = () => { const fertig = x >= G.hi - 1e-9; $('[data-b=play]').textContent = on && auto ? 'Pause' : 'Automatisch'; $('[data-b=step]').textContent = fertig && !on ? 'Noch einmal' : 'Nächster Schritt'; };
  const stop = () => { run++; on = false; taste(); };
  function reset() { stop(); x = G.lo; reached = -Infinity; taste(); pic(); cap(`Der Punkt läuft auf dem Einheitskreis. Seine Höhe ist $\\sin(${arg})$, rechts entsteht daraus die Kurve. Gesucht sind alle Stellen auf der Höhe $c$.${b === 1 ? '' : ` Bei $${arg}$ läuft er doppelt so schnell.`}`); }
  const ende = () => { stop(); cap(S.length ? 'Das sind alle Lösungen in diesem Bereich.' + (t.giv.iv ? '' : ` Danach geht es immer so weiter, deshalb $+\\, k \\cdot ${piT(G.per)}$.`) : lage()); };
  const weiter = () => S.find(p => p.x > reached + 1e-9);                       // nächste Lösung
  const sprung = () => { const p = weiter(); x = p ? p.x : G.hi; reached = Math.max(reached, x); pic(); if (p) { stop(); cap(satz(p)); } else ende(); };
  /* Nächster Schritt: Punkt läuft bis zur nächsten Lösung und hält an; läuft er noch, springt er gleich dorthin */
  function step() {
    if (on) { stop(); sprung(); return; }
    if (x >= G.hi - 1e-9) { reset(); return; }
    lauf(false);
  }
  function play() {
    if (on && auto) { stop(); return; }
    if (on) stop();
    if (x >= G.hi - 1e-9) reset();
    lauf(true);
  }
  function lauf(a) {
    const me = ++run; on = true; auto = a; let t0 = 0; taste();
    if (ruhig()) { sprung(); return; }
    const tick = z => {
      if (me !== run || !el.isConnected) return;
      const dt = t0 ? Math.min(50, z - t0) / 1000 : 0; t0 = z;
      const p = weiter(), nx = Math.min(G.hi, x + 1.5 * dt / b);
      if (p && nx >= p.x - 1e-9) { x = reached = p.x; pic(); cap(satz(p)); if (!auto) { stop(); return; } setTimeout(() => { t0 = 0; if (me === run) requestAnimationFrame(tick); }, 2600); return; }
      x = nx; reached = Math.max(reached, x); pic();
      if (x >= G.hi - 1e-9) ende(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  /* Punkt von Hand: rastet an den Lösungen ein */
  function hand(v) {
    if (on) stop(); v = Math.min(G.hi, Math.max(G.lo, v));
    const p = S.find(q => Math.abs(q.x - v) < (G.hi - G.lo) * .012); x = p ? p.x : v; reached = Math.max(reached, x); pic(); taste(); if (p) cap(satz(p));
  }
  rx.oninput = () => hand(G.lo + rx.value / 1000 * (G.hi - G.lo));
  rs.oninput = () => { if (on) stop(); s = Math.abs(+rs.value - G.s) < .026 ? G.s : +(+rs.value).toFixed(2); S = sols(s, b, G.lo, G.hi); kopf(); pic(); cap(lage()); };
  const zieh = e => { const r = svg.getBoundingClientRect(), X = (e.clientX - r.left) * W / r.width; if (X > gx - 40) hand(G.lo + (X - gx) / gw * (G.hi - G.lo)); };
  svg.onpointerdown = e => { svg.setPointerCapture(e.pointerId); zieh(e); }; svg.onpointermove = e => { if (e.buttons) zieh(e); };
  $('.btns').onclick = e => { const k = e.target.closest('button'); if (k) ({ step, play, reset })[k.dataset.b](); };
  const breit = () => { const n = Math.min(1, Math.max(.6, 480 / (svg.clientWidth || 480))); if (Math.abs(n - m) > .02 || !fest) { m = n; grundbild(); pic(); } };
  breit(); kopf(); reset(); new ResizeObserver(breit).observe(svg);
}

function mount(el, t, KM) { style(); el.classList.add('an'); (t.typ === 'S1' || t.typ === 'S2' || t.typ === 'frei' ? mountForm : mountGleich)(el, t, KM); }
return { mount, frei, raetsel, form, gleich, sols, same, val, fTex, zahl };
})();
if (typeof module !== 'undefined') module.exports = MTA;
