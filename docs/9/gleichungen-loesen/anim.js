/* Animation Gleichungen lösen: wann es zwei, eine oder keine Lösung gibt. Aufbau siehe shared/experiment.js.
   Das Koordinatensystem steckt mit in dieser Datei, weil die Seite selbst keins braucht. Wie überall auf der Seite ist x₁ die Lösung mit plus. */
/* mathe-tonak · Koordinatensystem als SVG (Funktionen, trigonometrische Funktionen, Exponentialfunktionen)
   Läuft im Browser und in Node (liefert nur Text, braucht kein KaTeX).
   Maße im SVG in 0,1 mm (ein Kästchen = 5 mm = 50). Das Bild ist immer ganze Kästchen groß und der
   Ursprung liegt auf einer Karolinie; Ränder wachsen von selbst, wenn Beschriftungen Platz brauchen.

   MTK.draw({
     x: { min: 0, max: 2*Math.PI, pi: 2, box: 3 },      // Schritt π/2, ein Schritt = 3 Kästchen, Beschriftung π/2, π, 3π/2 … (π im Zähler)
     y: { min: -1.5, max: 1.5, step: .5, box: 1, every: 2 },   // Schritt 0,5 = 1 Kästchen, nur jede 2. Marke beschriften
     graphs: [{ f: Math.sin, label: 'f', at: [2, 1.1] }],
     points: [{ x: Math.PI/2, y: 1, label: 'H' }],          // mark: 'x' = Kreuz, 'o' = leerer Kreis (Punkt gehört nicht dazu)
     lines:  [{ y: -1, dash: true }],                   // auch { x: … } oder { x1, y1, x2, y2 }
     flaechen: [{ f: Math.sin, g: x => 0, from: 0, to: Math.PI, col: '#1d7a3a' }],   // gefärbte Fläche zwischen f und g (ohne g: bis zur x-Achse)
     lsg: true,                                         // Lösungsfarbe (dunkelblau) für Graphen, Punkte, Linien
     klar: true                                         // ruhiges Bild: feines Karo ohne Rahmen, Zahlen und Punktnamen weichen den Graphen aus (bisher Integralrechnung)
   })  ->  { svg, w, h }   (w, h in mm)

   Achse: min, max, step (Abstand der Marken), box (Kästchen je Schritt), every (jede n-te Marke beschriften),
          pi (Schritt = π/pi, Beschriftung in Vielfachen von π), deg (Beschriftung mit °), labels (false = keine Zahlen),
          name ('x', 'y', 't' …), rand (nur y: Skala am linken Bildrand ohne Achse, wenn das Bild erst rechts von x = 0 beginnt).
   Weitere: skala (false = Achsen ohne Marken und Zahlen, der Schüler beschriftet sie), breite (Kästchen, Karo rechts auffüllen),
            bei klar verteilt sich der Rand auf beide Seiten), pad (Kästchen Rand, Standard 1), hoehe (Kästchen, Karo oben und unten auffüllen), grid (false = ohne eigenes Karo),
            zero (true/false: „0“ am Ursprung; Standard: nur wenn beschriftete Marken auf beiden Achsen mind. 1 cm auseinander),
            texts: [{ x, y, t, anchor, it }] */
var MTK = (function () {
'use strict';
const B = 50, INK = '#111', LSG = '#0f2a78', GRID = '#d9d9d9', FRAME = '#9a9a9a';
const FS = 32, FF = 25;                                   // Schrift der Beschriftung bzw. der Bruchteile (0,1 mm ≈ 9 pt / 7 pt)
const MAIN = 'KaTeX_Main,"Times New Roman",serif', MATH = 'KaTeX_Math,"Times New Roman",serif';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const r1 = v => Math.round(v * 10) / 10;
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dflt = (v, d) => v === undefined || v === null ? d : v;

/* Zahl mit Dezimalkomma, höchstens 4 Nachkommastellen (ohne Vorzeichen, das setzt lab()) */
function num(v) { return String(+Math.abs(v).toFixed(4)).replace('.', ','); }

/* Beschriftung der k-ten Marke: { neg, n, d } – d > 0 heißt Bruch n/d */
function tick(a, k) {
  if (a.pi) {
    const g = gcd(k, a.pi), n = k / g, d = a.pi / g;
    return { neg: n < 0, n: (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'π', d: d === 1 ? 0 : d };   // π/2, 3π/2: π im Zähler
  }
  const v = k * a.step;
  return { neg: v < 0 && Math.abs(v) > 1e-9, n: num(v) + (a.deg ? '°' : ''), d: 0 };
}

/* Breite eines Textes (Schätzung nach den KaTeX-Zeichenbreiten), für Ränder und Bruchstriche */
const CW = { '−': .778, ',': .278, '°': .5, 'π': .57, ' ': .25, '1': .5 };
const tw = (s, fs) => [...String(s)].reduce((w, c) => w + (CW[c] || .5), 0) * fs;

function axis(a, name) {
  a = Object.assign({ min: -1, max: 1, step: 1, box: 1, every: 1, pi: 0, deg: false, labels: true, name: name }, a);
  if (a.pi) a.step = Math.PI / a.pi;
  if (!(a.max > a.min) || !(a.step > 0) || !(a.box > 0)) throw new Error('Achse ' + name + ': min < max, step > 0, box > 0');
  return a;
}

function draw(spec) {
  const ax = axis(spec.x, 'x'), ay = axis(spec.y, 'y'), col = spec.lsg ? LSG : INK;
  const sx = ax.box * B / ax.step, sy = ay.box * B / ay.step;           // SVG-Einheiten je Einheit
  const X = v => r1(v * sx), Y = v => r1(-v * sy);
  const x0 = X(ax.min), x1 = X(ax.max), y0 = Y(ay.max), y1 = Y(ay.min);  // Datenbereich, y0 oben
  const ox = clamp(0, ax.min, ax.max), oy = clamp(0, ay.min, ay.max);   // dort kreuzen sich die Achsen
  const cx = X(ox), cy = Y(oy);
  const bb = [x0, x1, y0, y1];
  const ext = (a, b, c, d) => { bb[0] = Math.min(bb[0], a); bb[1] = Math.max(bb[1], b); bb[2] = Math.min(bb[2], c); bb[3] = Math.max(bb[3], d); };

  /* Text; π immer kursiv wie in LaTeX. Weißer Rand, damit Zahlen auf dem Karo lesbar bleiben */
  function T(x, y, s, anchor, o) {
    o = o || {};
    const fs = o.fs || FS, w = tw(s, fs), l = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
    ext(l, l + w, y - .72 * fs, y + .22 * fs);
    if (spec.klar) s = s.replace(/[₁₂]$/, z => '\u0001' + (z === '₁' ? 1 : 2));
    const body = esc(s).replace(/\u0001(\d)/, `<tspan font-family='${MAIN}' font-style="normal" font-size="${Math.round(fs * .68)}" dy="7">$1</tspan>`).replace(/π/g, `<tspan font-family='${MATH}' font-style="italic">π</tspan>`).replace(/°/g, '<tspan dx="-3">°</tspan>');
    return `<text x="${r1(x)}" y="${r1(y)}"${anchor ? ` text-anchor="${anchor}"` : ''}${fs !== FS ? ` font-size="${fs}"` : ''}${o.it ? ` font-family='${MATH}' font-style="italic"` : ''}${o.col ? ` fill="${o.col}"` : ''}>${body}</text>`;
  }
  const fw = l => Math.max(tw(l.n, FF), tw(l.d, FF)) + 6;                                     // Breite des Bruchs
  const lw = l => l.d ? fw(l) : tw(l.n, FS);                  // Breite ohne Minus
  /* Marken-Beschriftung, ym = senkrechte Mitte; 'middle': Zahl mittig (Minus hängt links davor), 'end': rechtsbündig */
  function lab(l, x, ym, anchor) {
    const bw = lw(l);
    const left = anchor === 'end' ? x - bw : x - bw / 2, c = left + bw / 2;
    let o = l.neg ? T(left - 1, ym + (l.d ? 8 : 11), '−', 'end') : '';
    if (!l.d) return o + T(c, ym + 11, l.n, 'middle');
    const w = fw(l), fc = left + w / 2, ml = l.neg ? 27 : 0;                    // weiße Fläche: Linien (z. B. Polstellen) laufen nicht durch den Bruch
    return `<rect x="${r1(left - ml - 1)}" y="${r1(ym - 23)}" width="${r1(bw + ml + 2)}" height="50" fill="#fff"/>` + o + T(fc, ym - 5, l.n, 'middle', { fs: FF }) + `<path d="M${r1(left + 1)} ${r1(ym)}H${r1(left + w - 1)}" stroke="${INK}" stroke-width="2"/>` + T(fc, ym + 22, l.d, 'middle', { fs: FF });
  }
  const marks = a => { const k = []; for (let i = Math.ceil(a.min / a.step - 1e-9); i <= Math.floor(a.max / a.step + 1e-9); i++) k.push(i); return k; };

  /* klar: Stellen, an denen Graphen und Linien verlaufen, damit Zahlen und Namen ihnen ausweichen */
  const nah = [], belegt = [];
  if (spec.klar) {
    for (const g of spec.graphs || []) for (let x = Math.max(dflt(g.from, ax.min), ax.min), b = Math.min(dflt(g.to, ax.max), ax.max); x <= b; x += 5 / sx) { const y = Y(g.f(x)); if (y >= y0 && y <= y1) nah.push([X(x), y]); }
    for (const p of spec.points || []) nah.push([X(p.x), Y(p.y)]);
    for (const l of spec.lines || []) if (l.x1 !== undefined) for (let i = 0; i <= 60; i++) nah.push([X(l.x1 + (l.x2 - l.x1) * i / 60), Y(l.y1 + (l.y2 - l.y1) * i / 60)]);
  }
  const treffer = (l, r, o, u) => nah.filter(([x, y]) => x > l - 7 && x < r + 7 && y > o - 7 && y < u + 7).length;
  /* erster freier Platz aus [l, r, o, u, …], sonst der erste */
  const platz = P => { const p = P.find(p => !treffer(...p)) || P[0]; belegt.push(p); return P.indexOf(p); };

  /* Achsen mit Pfeil, Marken und Beschriftung */
  let labs = '', axes = '';
  const km = Math.floor(ax.max / ax.step + 1e-9), lm = ax.labels && km % ax.every === 0 && Math.abs(km * ax.step - ax.max) < 1e-9 && Math.abs(ax.max - ox) > 1e-9;
  const xs = cx === x0 ? x0 : x0 - 20, xt = x1 + (lm ? Math.max(40, Math.ceil(lw(tick(ax, km)) / 2) + 30) : 40), ys = cy === y1 ? y1 : y1 + 20, yt = y0 - 40;
  axes += `<path d="M${xs} ${cy}H${xt - 20}${ay.rand ? '' : `M${cx} ${ys}V${yt + 20}`}"/>`;
  axes += `<path d="M${xt} ${cy}l-24 -8v16z${ay.rand ? '' : `M${cx} ${yt}l-8 24h16z`}" fill="${INK}" stroke="none"/>`;
  let tk = '';
  for (const k of marks(ax)) {
    const v = k * ax.step; if (Math.abs(v - ox) < 1e-9) continue;
    const px = X(v); tk += `M${px} ${cy - 10}v20`;
    if (ax.labels && k % ax.every === 0) {
      const l = tick(ax, k), w = lw(l) / 2, m = l.neg ? 27 : 0, q = ym => [px - w - m, px + w, ym - 13, ym + 13];
      labs += lab(l, px, cy + (l.d ? 34 : spec.klar && platz([q(cy + 25), q(cy - 27)]) ? -27 : 25), 'middle');
    }
  }
  for (const k of marks(ay)) {
    const v = k * ay.step; if (Math.abs(v - oy) < 1e-9) continue;
    const py = Y(v); tk += `M${cx - 10} ${py}h20`;
    if (ay.labels && k % ay.every === 0) {
      const l = tick(ay, k), w = lw(l) + (l.neg ? 27 : 0), q = r => [r - w, r, py - 13, py + 13];
      labs += lab(l, spec.klar && platz([q(cx - 13), q(cx + 14 + w)]) ? cx + 14 + w : cx - 13, py, 'end');
    }
  }
  if (tk) axes += `<path d="${tk}"/>`;
  const roomy = ax.box * ax.every >= 2 && ay.box * ay.every >= 2;                    // bei 5 mm je Einheit wird es am Ursprung zu eng
  if (dflt(spec.zero, roomy) && ax.labels && ay.labels && ox === 0 && oy === 0 && !treffer(cx - 26, cx - 6, cy + 14, cy + 38)) labs += T(cx - 8, cy + 36, '0', 'end');
  if (spec.skala === false) { labs = ''; axes = axes.replace(tk ? `<path d="${tk}"/>` : '', ''); }   // Platz der Zahlen bleibt reserviert
  labs += T(xt, cy - 13, ax.name, 'end', { it: true }) + T(cx + 14, yt + 22, ay.name, 'start', { it: true });

  /* Graphen und Linien auf den Datenbereich zugeschnitten; darüber Achsen, Beschriftung (weißer Rand), Punkte */
  if(spec.axes===false){axes='';labs='';}
  let clip = '', top = '';
  for (const A of spec.flaechen || []) {
    const a = Math.max(A.from, ax.min), b = Math.min(A.to, ax.max), n = Math.max(2, Math.ceil((b - a) * sx / 8)), g = A.g || (() => 0), P = f => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return X(x) + ' ' + Y(clamp(f(x), ay.min, ay.max)); });
    clip += `<path d="M${P(A.f).concat(P(g).reverse()).join('L')}Z" fill="${A.col || '#2d69af'}" fill-opacity=".22"/>`;
  }
  for (const g of spec.graphs || []) {
    const a = Math.max(dflt(g.from, ax.min), ax.min), b = Math.min(dflt(g.to, ax.max), ax.max);
    const n = Math.max(2, Math.ceil((b - a) * sx / 5)), far = (y1 - y0) * 3;
    let d = '', prev = null;
    for (let i = 0; i <= n; i++) {
      const xv = a + (b - a) * i / n, yv = g.f(xv), py = -yv * sy;
      if (!isFinite(py)) { prev = null; continue; }
      const jump = prev !== null && Math.abs(py - prev) > y1 - y0;            // Polstelle (z. B. tan): nicht verbinden
      d += (prev === null || jump ? 'M' : 'L') + r1(xv * sx) + ' ' + r1(clamp(py, y0 - far, y1 + far));
      prev = py;
    }
    const c = g.col || col;
    if (d) clip += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${g.w || (spec.klar ? 5 : 4)}"${g.dash ? ' stroke-dasharray="14 9"' : ''}/>`;
    if (g.label) top += T(X(g.at[0]), Y(g.at[1]), g.label, g.anchor || 'start', { it: /^[a-zA-Z]$/.test(g.label), col: c });
  }
  for (const l of spec.lines || []) {
    const p = l.x !== undefined ? [l.x, ay.min, l.x, ay.max] : l.y !== undefined ? [ax.min, l.y, ax.max, l.y] : [l.x1, l.y1, l.x2, l.y2];
    clip += `<path d="M${X(p[0])} ${Y(p[1])}L${X(p[2])} ${Y(p[3])}" stroke="${l.col || col}" stroke-width="${l.w || 3}"${l.dash ? ' stroke-dasharray="12 8"' : ''}/>`;
  }
  const OFF = { r: [14, 11, 'start'], l: [-14, 11, 'end'], o: [0, -14, 'middle'], u: [0, 36, 'middle'],
    ro: [12, -10, 'start'], lo: [-12, -10, 'end'], ru: [12, 32, 'start'], lu: [-12, 32, 'end'] };
  for (let p of spec.points || []) {
    const px = X(p.x), py = Y(p.y), c = p.col || col;
    top += p.mark === 'x' ? `<path d="M${px - 9} ${py - 9}l18 18m0 -18l-18 18" stroke="${c}" stroke-width="4"/>` : p.mark === 'o' ? `<circle cx="${px}" cy="${py}" r="9" fill="#fff" stroke="${c}" stroke-width="4"/>` : `<circle cx="${px}" cy="${py}" r="9" fill="${c}" stroke="#fff" stroke-width="2"/>`;
    if (p.label && spec.klar) {                                  // Name dorthin, wo er nichts verdeckt
      const w = tw(p.label, FS), wert = n => { const o = OFF[n], l = px + o[0] - (o[2] === 'end' ? w : o[2] === 'middle' ? w / 2 : 0), r = l + w, ob = py + o[1] - 23, u = py + o[1] + 2;
        return treffer(l, r, ob, u) + 9 * belegt.filter(b => l < b[1] + 9 && r > b[0] - 9 && ob < b[3] + 4 && u > b[2] - 4).length + (ob < cy + 6 && u > cy - 6 ? 9 : 0) + (l < cx + 6 && r > cx - 6 ? 9 : 0); };
      p = { ...p, pos: ['ro', 'lo', 'ru', 'lu', 'o', 'u', 'r', 'l'].reduce((a, b) => wert(b) < wert(a) ? b : a) };
    }
    if (p.label) { const o = OFF[p.pos || 'ro']; top += T(px + o[0], py + o[1], p.label, o[2], { col: c }); }
  }
  for (const t of spec.texts || []) top += T(X(t.x), Y(t.y), t.t, t.anchor || 'start', { it: t.it, col: t.col || col });

  /* Größe in ganzen Kästchen: Datenbereich + Rand, mindestens so groß, dass alle Beschriftungen hineinpassen */
  const pad = dflt(spec.pad, 1), m = 4;
  const links = Math.min(Math.floor(x0 / B + 1e-9) - pad, Math.floor((bb[0] - m) / B)), rechts = Math.max(Math.ceil(x1 / B - 1e-9) + pad, Math.ceil((bb[1] + m) / B)), breite = dflt(spec.breite, 0);
  const L = links - (spec.klar ? Math.max(0, Math.floor((breite - rechts + links) / 2)) : 0), R = Math.max(rechts, L + breite);
  const oben = Math.min(Math.floor(y0 / B + 1e-9) - pad, Math.floor((bb[2] - m) / B)), unten = Math.max(Math.ceil(y1 / B - 1e-9) + pad, Math.ceil((bb[3] + m) / B));
  const U = oben - Math.max(0, Math.floor((dflt(spec.hoehe, 0) - unten + oben) / 2)), D = Math.max(unten, U + dflt(spec.hoehe, 0));
  const w = (R - L) * B, h = (D - U) * B;

  let grid = '';
  if (spec.grid !== false) {
    let g = ''; for (let i = L; i <= R; i++) g += `M${i * B} ${U * B}V${D * B}`; for (let j = U; j <= D; j++) g += `M${L * B} ${j * B}H${R * B}`;
    grid = `<path d="${g}" stroke="${spec.klar ? '#e3e7ee' : GRID}" stroke-width="2.5"/>` + (spec.klar ? '' : `<rect x="${L * B}" y="${U * B}" width="${w}" height="${h}" fill="none" stroke="${FRAME}" stroke-width="4.2"/>`);
  }
  const cw = x1 - x0 + 8, ch = y1 - y0 + 8;
  const zahlen = `<g font-family='${MAIN}' font-size="${FS}" fill="${INK}" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${labs}</g>`;   // bei klar unter den Graphen, sonst schneidet ihr weißer Rand die Linien durch
  const svg = `<svg class="ks" xmlns="http://www.w3.org/2000/svg" viewBox="${L * B} ${U * B} ${w} ${h}" style="width:${w / 10}mm;height:${h / 10}mm" role="img" aria-label="Koordinatensystem">`
    + grid + (spec.klar ? zahlen : '')
    + `<svg x="${x0 - 4}" y="${y0 - 4}" width="${cw}" height="${ch}" viewBox="${x0 - 4} ${y0 - 4} ${cw} ${ch}" stroke-linecap="round" stroke-linejoin="round">${clip}</svg>`
    + `<g stroke="${INK}" stroke-width="3" fill="none">${axes}</g>`
    + (spec.klar ? '' : zahlen)
    + (top ? `<g font-family='${MAIN}' font-size="${FS}" stroke-linejoin="round" paint-order="stroke">${top.replace(/<text /g, '<text stroke="#fff" stroke-width="6" ')}</g>` : '')
    + '</svg>';
  return { svg, w: w / 10, h: h / 10, L, R, U, D };
}

return { draw, svg: spec => draw(spec).svg, tick, num };
})();
if (typeof module !== 'undefined') module.exports = MTK;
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
if (typeof module !== 'undefined') { var MTE = require('../../shared/experiment.js'); }
var MTA = (function () {
'use strict';
const { C, near, z, pm, sieht } = MTE;
/* 0 = x² − 4x + q: q schiebt die Parabel nach oben, unter der Wurzel steht 4 − q. Mehr nicht (Paul, 20.12.2026: nur zeigen, wann es 2, 1 und 0 Lösungen gibt) */
const loesungen = q => q > 4 ? [] : near(q, 4) ? [2] : [2 + Math.sqrt(4 - q), 2 - Math.sqrt(4 - q)];
const N = ['keine Lösung', 'eine Lösung', 'zwei Lösungen'], gleichung = q => `x^2 - 4x${pm(q)}`;
const wurzel = q => `$2^2${pm(-q)} = ${z(4 - q)}$`;
const pq = {
  worum: 'Eine quadratische Gleichung hat zwei Lösungen, eine Lösung oder keine. An der Parabel siehst du, warum: Die Lösungen liegen dort, wo sie die $x$-Achse trifft.',
  regler: [{ id: 'q', n: '$q$', min: 0, max: 7, step: 1, v: 3 }],
  leg: [[C.blau, 'Parabel'], [C.rot, 'Lösungen']],
  formel: v => `$0 = ${gleichung(v.q)}$`,
  bild(v, o) {
    const xs = sieht(o, 'n') ? loesungen(v.q) : [];
    return { spec: { x: { min: -3, max: 7, box: 2 }, y: { min: -5, max: 6, box: 2 }, graphs: [{ f: x => x * x - 4 * x + v.q, col: C.blau, w: 7 }], lines: [] },
      marken: xs.map((x, i) => ({ x, y: 0, t: xs.length < 2 ? 'x' : i ? 'x₂' : 'x₁', pos: xs.length < 2 ? 'u' : i ? 'lo' : 'ro', col: C.rot })),
      vor: (X, Y) => xs.map(x => `<circle cx="${X(x)}" cy="${Y(0)}" r="14" fill="${C.rot}" stroke="#fff" stroke-width="3"/>`).join(''), griffe: [] };
  },
  text(v) { const n = loesungen(v.q).length;
    return `Die Parabel ${['trifft die $x$-Achse nicht', 'berührt die $x$-Achse an einer Stelle', 'schneidet die $x$-Achse an zwei Stellen'][n]}.\nEs gibt ${N[n]}.\nUnter der Wurzel steht ${['eine negative Zahl', 'genau $0$', 'eine positive Zahl'][n]}:\n${wurzel(v.q)}`; },
  folge: [
    { v: {}, z: '', neu: 'Zwei Lösungen', t: 'Zur Gleichung $0 = x^2 - 4x + 3$ gehört diese Parabel.\nWo trifft sie die $x$-Achse?' },
    { v: {}, z: 'n', t: 'An zwei Stellen. Es gibt also zwei Lösungen.' },
    { v: {}, z: 'n', t: 'In der pq-Formel steht dann unter der Wurzel eine positive Zahl.', r: [wurzel(3)] },
    { v: { q: 4 }, neu: 'Eine Lösung', t: 'Jetzt schieben wir die Parabel nach oben.', d: 'Sie berührt die $x$-Achse nur noch an einer Stelle. Es gibt eine Lösung.' },
    { v: { q: 4 }, t: 'Unter der Wurzel steht jetzt genau $0$.', r: [wurzel(4)] },
    { v: { q: 6 }, neu: 'Keine Lösung', t: 'Wir schieben sie noch weiter nach oben.', d: 'Sie trifft die $x$-Achse nicht mehr. Es gibt keine Lösung.' },
    { v: { q: 6 }, t: 'Unter der Wurzel steht jetzt eine negative Zahl. Daraus kannst du keine Wurzel ziehen.', r: [wurzel(6)] }],
  raetsel(zu) {
    const n = Math.floor(zu() * 3), starts = [0, 1, 2, 3, 4, 5, 6, 7].filter(q => loesungen(q).length !== n), q = starts[Math.floor(zu() * starts.length)];
    return { t: `Verschiebe die Parabel so, dass es ${['keine', 'genau eine', 'zwei'][n]} ${n === 2 ? 'Lösungen' : 'Lösung'} gibt.`, v: { q }, lob: `Jetzt gibt es ${N[n]}.`, ok: v => loesungen(v.q).length === n,
      tipp: v => `Noch nicht. Hier gibt es ${N[loesungen(v.q).length]}. Schiebe die Parabel weiter nach ${loesungen(v.q).length > n ? 'oben' : 'unten'}.` };
  }
};
const liste = [pq];
return { mount: (el, i, KM) => MTE.mount(el, liste[i], KM), liste, loesungen };
})();
if (typeof module !== 'undefined') module.exports = MTA;
