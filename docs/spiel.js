/* Verstecktes Spiel „Punkt P“ (Paul, 29.12.2026). Eigene Datei docs/spiel.js, lädt erst, wenn jemand auf dem Blatt mit den Ziffern 314159 dreimal π antippt (themenseite.js).
   P läuft die x-Achse entlang und springt über Zahlen. Gemessen wird in Kästchen, die Punktzahl ist der x-Wert. Gespeichert wird nichts.
   MTSP.neu, springe, schritt rechnen ohne Bild (geprüft von test/shared/spiel.js), MTSP.mount(el) zeichnet und nimmt Eingaben an. */
var MTSP = (function () {
'use strict';
const DAUER = .72, HOCH = 2.7, R = .34, GROSS = 1.15;           // Sprung in s und Kästchen, Radius von P, Höhe der Hindernisse
const START = 6, SCHNELLER = .03, MAX = 12;                     // Kästchen je Sekunde
const ZEICHEN = [['1', .7], ['4', .8], ['7', .8], ['√2', 1.4], ['π', .9], ['√5', 1.4], ['13', 1.4]];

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
    const [t, w] = ZEICHEN[Math.floor(zufall() * ZEICHEN.length)];
    s.H.push({ x: letztes + tempo(letztes) * (DAUER + .5 + 1.1 * zufall()), t, w });
  }
  if (s.H.some(h => Math.abs(h.x - s.x) < h.w / 2 + R * .7 && y(s) < GROSS)) s.ende = true;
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
    g.fillStyle = '#c8430a'; g.font = `bold ${u * 1.65}px KaTeX_Main,"Times New Roman",serif`;
    for (const h of s.H) if (X(h.x) < B + 2 * u) g.fillText(h.t, X(h.x), null0 - 2, h.w * u);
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
return { neu, springe, schritt, y, mount, DAUER };
})();
if (typeof module !== 'undefined') module.exports = MTSP;
