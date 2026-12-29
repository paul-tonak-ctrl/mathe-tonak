/* Verstecktes Spiel „Punkt P“ (Paul, 29.12.2026). Eigene Datei docs/spiel.js, lädt erst, wenn jemand auf dem Blatt mit den Ziffern 314159 dreimal π antippt (themenseite.js).
   P läuft die x-Achse entlang und springt über Zahlen. Gemessen wird in Kästchen, die Punktzahl ist der x-Wert. Gespeichert wird nichts.
   MTSP.neu, springe, schritt rechnen ohne Bild (geprüft von test/shared/spiel.js), MTSP.mount(el) zeichnet und nimmt Eingaben an. */
var MTSP = (function () {
'use strict';
const DAUER = .72, HOCH = 2.7, R = .34;                         // Sprung in s und Kästchen, Radius von P
const START = 6.5, SCHNELLER = .045, MAX = 13;                   // Kästchen je Sekunde
const EINZELN = ['1', '4', '7', 'π', '13', '√2', '√5'], RECHNUNG = ['2·3', '8:4', '2·π', '3·√2', '1+2', '7−4', '√9+1', '12:4', '5+13', '1+2+3', '2·3−4'];
const AB = 20;                                                  // ab diesem x-Wert kommen Rechnungen
/* Breite je Zeichen in Schriftgrößen. Gezeichnet wird genau in diese Plätze, deshalb stimmen Bild und Zusammenstoß überein */
const platz = z => '+−'.includes(z) ? .9 : '·:'.includes(z) ? .36 : z === '√' ? .55 : .58;
function hindernis(t) {
  const gr = RECHNUNG.includes(t) ? 1.3 : 1.65;
  return { t, gr, w: gr * [...t].reduce((a, z) => a + platz(z), 0), h: gr * (t.includes('√') ? .82 : .7) };
}
/* So breit darf ein Hindernis der Höhe h sein, damit der Absprung auf 0,08 s früher oder später noch reicht */
const passt = (o, v) => o.w <= v * (DAUER * Math.sqrt(1 - o.h / HOCH) - .16) - 1.4 * R;

const tempo = x => Math.min(MAX, START + SCHNELLER * x);
/* Sprung als Parabel in Scheitelpunktform: Scheitelpunkt (d|HOCH), Nullstellen bei Absprung und Landung */
const hoehe = (p, x) => HOCH * (1 - ((x - p.d) / p.w) ** 2);
const y = s => s.sprung ? Math.max(0, hoehe(s.sprung, s.x)) : 0;

function neu() { return { x: 0, v: START, sprung: null, bahn: null, H: [], ende: false }; }
function springe(s) {
  if (s.sprung || s.ende) return;
  s.v = tempo(s.x); const w = s.v * DAUER / 2;                  // im Sprung bleibt das Tempo gleich, sonst wäre die Bahn keine Parabel
  s.sprung = s.bahn = { d: s.x + w, w };
}
function schritt(s, dt, zufall) {
  if (s.ende) return;
  if (!s.sprung) s.v = tempo(s.x);
  s.x += s.v * dt;
  if (s.sprung && s.x >= s.sprung.d + s.sprung.w) s.sprung = null;
  while (s.H.length && s.H[0].x < s.x - 12) s.H.shift();
  const letztes = s.H.length ? s.H[s.H.length - 1].x : s.x + 6;
  if (letztes < s.x + 40) {                                     // Abstand: ein ganzer Sprung und danach Zeit zum Reagieren
    const x = letztes + tempo(letztes) * (DAUER + .35 + .9 * zufall());
    const wahl = (x > AB && zufall() < .6 ? RECHNUNG : EINZELN).map(hindernis).filter(o => passt(o, tempo(x)));
    s.H.push({ x, ...wahl[Math.floor(zufall() * wahl.length)] });
  }
  if (s.H.some(h => Math.abs(h.x - s.x) < h.w / 2 + R * .7 && y(s) < h.h)) s.ende = true;
}

let rekord = 0;                                                 // nur bis die Seite geschlossen wird
function mount(el) {
  el.innerHTML = `<canvas tabindex="0" role="img" aria-label="Spiel: Punkt P springt auf der x-Achse über Zahlen" style="display:block;width:100%;height:min(300px,60dvh);touch-action:none;cursor:pointer;border-radius:6px"></canvas>
  <p role="status" style="min-height:3em;margin:10px 0"></p><button type="button" class="btn">Zurück zum Üben</button>`;
  const c = el.querySelector('canvas'), g = c.getContext('2d'), text = el.querySelector('p');
  let s = neu(), laeuft = false, alt = 0, vorbei = 0;
  text.textContent = 'Tippe ins Bild oder drücke die Leertaste. P läuft los, und mit jedem Tippen springt er.';
  el.querySelector('button').onclick = () => el.closest('dialog').close();

  function malen() {
    const B = c.clientWidth, T = c.clientHeight, k = devicePixelRatio || 1;
    if (c.width !== Math.round(B * k) || c.height !== Math.round(T * k)) { c.width = Math.round(B * k); c.height = Math.round(T * k); }
    const u = Math.max(22, Math.min(34, B / 24)), links = s.x - 3, X = x => (x - links) * u, null0 = T - 1.6 * u, Y = h => null0 - h * u;
    g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, B, T);
    g.strokeStyle = '#d3e0ee'; g.lineWidth = 1; g.beginPath();
    for (let x = Math.ceil(links); X(x) < B; x++) { g.moveTo(X(x), 0); g.lineTo(X(x), T); }
    for (let h = null0 % u; h < T; h += u) { g.moveTo(0, h); g.lineTo(B, h); }
    g.stroke();
    g.strokeStyle = g.fillStyle = '#14171f'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, null0); g.lineTo(B, null0);
    g.font = `${u * .6}px KaTeX_Main,"Times New Roman",serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    for (let x = Math.max(0, Math.ceil(links / 5) * 5); X(x) < B; x += 5) { g.moveTo(X(x), null0 - 5); g.lineTo(X(x), null0 + 5); g.fillText(x, X(x), null0 + u * .9); }
    g.stroke();
    if (s.bahn) {
      const { d, w } = s.bahn; g.strokeStyle = '#2d69af'; g.setLineDash([6, 5]); g.beginPath();
      for (let i = 0; i <= 30; i++) { const x = d - w + w * i / 15; g.lineTo(X(x), Y(hoehe(s.bahn, x))); }
      g.stroke(); g.setLineDash([]);
    }
    g.fillStyle = g.strokeStyle = '#c8430a'; g.lineJoin = 'round';
    for (const h of s.H) if (X(h.x - h.w / 2) < B) {
      const e = h.gr * u, unten = null0 - 2; let x = X(h.x - h.w / 2);
      g.font = `bold ${e}px KaTeX_Main,"Times New Roman",serif`;
      [...h.t].forEach((z, i) => {
        const b = platz(z) * e;
        if (z === '√') {                                        // Haken und Strich über der Zahl dahinter, das Schriftzeichen allein hat keinen Strich
          const ende = x + b + platz(h.t[i + 1]) * e; g.lineWidth = e * .06; g.beginPath();
          g.moveTo(x + e * .04, unten - e * .32); g.lineTo(x + e * .14, unten - e * .38); g.lineTo(x + e * .3, unten - e * .03); g.lineTo(x + e * .5, unten - e * .79); g.lineTo(ende, unten - e * .79); g.stroke();
        } else g.fillText(z, x + b / 2, unten);
        x += b;
      });
    }
    g.fillStyle = '#0f2a78'; g.beginPath(); g.arc(X(s.x), Y(y(s) + R), R * u, 0, 7); g.fill();
    g.font = `italic ${u * .8}px KaTeX_Main,"Times New Roman",serif`; g.fillText('P', X(s.x) - u * .7, Y(y(s) + 1));
    g.textAlign = 'right'; g.fillText('x = ' + Math.floor(s.x), B - 12, u);
  }
  function bild(t) {
    if (!c.isConnected) return;                                 // Fenster geschlossen
    if (laeuft) {
      let dt = alt ? Math.min(.05, (t - alt) / 1000) : 0; alt = t;
      for (; dt > 0; dt -= 1 / 120) schritt(s, Math.min(dt, 1 / 120), Math.random);
      if (s.ende) { laeuft = false; vorbei = t; const x = Math.floor(s.x); rekord = Math.max(rekord, x);
        text.textContent = `Du bist bis x = ${x} gekommen. Dein Rekord ist x = ${rekord}. Tippe für eine neue Runde.`; }
    }
    malen(); requestAnimationFrame(bild);
  }
  function los() {
    if (laeuft) return springe(s);
    if (s.ende && performance.now() - vorbei < 500) return;     // wer gerade noch springen wollte, startet nicht aus Versehen neu
    s = neu(); alt = 0; laeuft = true; text.textContent = 'Tippen oder Leertaste: springen';
  }
  c.onpointerdown = e => { e.preventDefault(); c.focus(); los(); };
  c.onkeydown = e => { if (e.key !== ' ' && e.key !== 'ArrowUp' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) los(); };
  c.focus(); requestAnimationFrame(bild);
}
return { neu, springe, schritt, y, mount, DAUER, RECHNUNG };
})();
if (typeof module !== 'undefined') module.exports = MTSP;
