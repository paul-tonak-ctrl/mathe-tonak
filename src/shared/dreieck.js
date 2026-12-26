/* mathe-tonak · Baustein Dreiecksskizzen (MTDR), passend zu shared/skizze.js. Regeln: AGENTS.md, „Skizzen zu Sachaufgaben“.
   Für beliebige Dreiecke, nicht nur rechtwinklige. Ein Bild beschreibt ein Dreieck mit den Ecken 0, 1, 2 (Seite 0–1 liegt vor dem Drehen waagerecht, Ecke 2 darüber):
     { ecken: ['A','B','C'],            Namen, '' = ohne
       w: [60, 50, 70],                 gezeichnete Winkel in Grad (vor der Lösung leicht verzerrt, siehe form und grob)
       recht: 1,                        Ecke mit rechtem Winkel (freiwillig, bekommt den Viertelkreis mit Punkt)
       seiten: { 0: {t, art, …} },      Schlüssel = gegenüberliegende Ecke; mass: Maßpfeil neben der Seite, laengs: Text an der Seite entlang
       winkel: { 0: {t, art} },
       aussen: { bei: 0, von: 1, t, art },   Außenwinkel: Die Seite von–bei wird über bei hinaus verlängert
       hoehe: { von: 2, fuss: 'D', t, art, teile: [{t, art}, {t, art}] },   Lot auf die gegenüberliegende Seite oder ihre Verlängerung
       laenge: 1, dreh: 0, spiegel: false }  laenge der Seite 0–1 (nur bei mehreren Dreiecken wichtig)
       offen: { lang: .5, lot: 1 }      Ecke 1 ist noch unbekannt: Von Ecke 2 aus steht nur ein gestricheltes Stück der Länge lang × Seite 0–2 da, mit lot senkrecht zur Seite 0–1.
                                        So verrät das Bild nicht, wie viele Dreiecke es gibt.
       zweite: 'B₂'                     zweite mögliche Lage der Ecke 1 auf derselben Geraden, gleich weit von Ecke 2 entfernt
   art: 'geg' = gegeben (grün), 'ges' = gesucht (orange), 'dick' = hervorgehoben, sonst neutral.
   layout rechnet alles aus und sucht freie Plätze für die Texte, svg zeichnet. blatt: true = schwarz auf dem Arbeitsblatt, Ergebnisse dunkelblau.
   form(w) und grob([a, b, c]) verzerren die wahren Winkel leicht: Die Skizze passt zu den Angaben (höchstens 10° daneben), taugt aber nicht zum Nachmessen (Paul, 26.12.2026). Geprüft von test/shared/dreieck.js. */
var MTDR = (function () {
'use strict';
const C = { gruen: '#14685b', rot: '#b03c08', grau: '#4a5768', schwarz: '#14171f', blau: '#2d69af', loesung: '#0f2a78' };
const RAD = Math.PI / 180, G = 17, r = v => +v.toFixed(1);
const plus = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1]], minus = (a, b) => [a[0] - b[0], a[1] - b[1]], len = a => Math.hypot(a[0], a[1]);
const eins = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; }, mal = (a, b) => a[0] * b[0] + a[1] * b[1], mitte = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/* Spitzer Winkel im rechtwinkligen Dreieck: 4° daneben, die kürzere Kathete bleibt die kürzere */
const form = w => Math.max(22, Math.min(68, w + (w < 45 === Math.abs(w - 45) < 10 ? -4 : 4)));
/* Beliebiges Dreieck: 3° oder 6° daneben. Reihenfolge der Winkel, gleich große Winkel und spitz oder stumpf bleiben erhalten */
const grob = t => {
  for (const k of [0, 1, 2]) for (const s of [3, -3]) {
    const v = t.map((w, i) => w + (i === k ? -2 * s : s));
    if (v.every((x, i) => x >= 21 && (t[i] === 90 || (t[i] - 90) * (x - 90) > 0) && t.every((w, j) => Math.sign(w - t[i]) === Math.sign(v[j] - x)))) return v;
  }
  return t.slice();
};
/* Textkasten: b und h ganz, dreh in Grad. weit = halbe Ausdehnung in Richtung n */
const kasten = (s, g = G) => ({ s, g, b: s.length * g * .56 + 2, h: g * .8, dreh: 0 });
const weit = (k, n) => { const w = k.dreh * RAD, u = [Math.cos(w), Math.sin(w)]; return Math.abs(mal(n, u)) * k.b / 2 + Math.abs(-n[0] * u[1] + n[1] * u[0]) * k.h / 2; };

const ecken = k => { const w = k.dreh * RAD, u = [Math.cos(w), Math.sin(w)], v = [-u[1], u[0]]; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => plus(plus([k.x, k.y], u, a * k.b / 2), v, b * k.h / 2)); };
/* Berühren sich zwei Vielecke oder Strecken (Trennachsen)? luft: so weit müssen sie mindestens auseinander sein */
function stossen(p, q, luft = 0) {
  for (const f of [p, q]) for (let i = 0; i < f.length; i++) {
    const e = minus(f[(i + 1) % f.length], f[i]); if (len(e) < 1e-6) continue;
    const u = eins(e), n = [-u[1], u[0]], a = p.map(x => mal(x, n)), b = q.map(x => mal(x, n));
    if (Math.min(...a) > Math.max(...b) + luft || Math.min(...b) > Math.max(...a) + luft) return false;
  }
  return true;
}
function einzeln(d, s) {                                    // ein Dreieck, s = Bildpunkte je Längeneinheit, y nach unten
  const [a, b, c] = d.w.map(x => x * RAD), l = Math.sin(b) / Math.sin(c), L = d.laenge || 1;
  const dreh = (d.dreh || 0) * RAD, um = ([x, y]) => { const X = x * Math.cos(dreh) - y * Math.sin(dreh), Y = x * Math.sin(dreh) + y * Math.cos(dreh); return [(d.spiegel ? -X : X) * s * L, -Y * s * L]; };
  const P = [[0, 0], [1, 0], [l * Math.cos(a), l * Math.sin(a)]].map(um), M = [0, 1].map(i => (P[0][i] + P[1][i] + P[2][i]) / 3);
  const linien = [], boegen = [], punkte = [], texte = [], pfeile = [];
  const warten = [], text = (k, plaetze, art, rolle, rang) => warten.push({ k: Object.assign(k, { art, rolle }), plaetze, rang });   // Texte kommen zuletzt auf den ersten freien Platz
  const winkel = (S, A, B, t, art, rolle, recht, nur) => {       // Bogen bei S von A nach B, Text auf der Winkelhalbierenden
    const u = eins(minus(A, S)), v = eins(minus(B, S)), m = eins(plus(u, v)), halb = Math.acos(Math.max(-1, Math.min(1, mal(u, v)))) / 2;
    if (recht) { const g = Math.min(20, .35 * Math.min(len(minus(A, S)), len(minus(B, S)))); boegen.push({ S, u, v, r: g, art }); punkte.push(plus(S, m, g * .55)); return; }
    let R = halb < .35 ? 34 : halb > .8 ? 19 : 25;
    if (t) {
      const k = kasten(t), innen = t.length < 3, n = x => { const q = [-x[1], x[0]]; return mal(q, m) < 0 ? [x[1], -x[0]] : q; }, kurz = Math.min(len(minus(A, S)), len(minus(B, S)));
      const frei = Math.max(...[u, v].map(x => (4 + weit(k, n(x))) / Math.sin(Math.min(halb, Math.PI / 2)))), e = innen ? frei : Math.max(frei, R + 4 + weit(k, m));
      if (innen) R = Math.max(R, Math.min(e, kurz / 2) + weit(k, m) + 4);
      const neben = nur; nur = nur || halb > .8;                                // stumpf oder neben einem Außenwinkel: Der Text muss im Winkel stehen, außen gehört er zum Nebenwinkel
      const drin = kk => { const v = minus(B, A), z = p => v[0] * (p[1] - A[1]) - v[1] * (p[0] - A[0]); return rolle === 'aussen' || kk.every(p => z(p) * z(S) > 0); };
      const da = innen && (nur || e < .7 * kurz) ? [plus(S, m, e)] : [], bogen = [0, .25, .5, .75, 1].map(y => plus(S, eins(plus(u, minus(v, u), y)), R));
      const tief = [];
      if (!innen && halb < 1.5) {                            // möglichst nah an der Ecke: berührt beide Schenkel fast, aber nicht den Bogen
        const [nu, nv] = [u, v].map(n), du = 5 + weit(k, nu), dv = 5 + weit(k, nv), det = nu[0] * nv[1] - nu[1] * nv[0], q = [(du * nv[1] - dv * nu[1]) / det, (nu[0] * dv - nv[0] * du) / det];
        for (let y = 0; y < 60; y += 3) { const z = plus(q, m, y), kk = ecken({ ...k, x: S[0] + z[0], y: S[1] + z[1] }); if (drin(kk) && !bogen.some((p, i) => i && stossen(kk, [bogen[i - 1], p], 2))) (nur || rolle === 'aussen' || len(z) < .6 * kurz ? da : tief).push(plus(S, z)); }
      } else if (!innen) da.push(plus(S, m, e));
      if (!nur || neben) for (const g of [.5, 1, 1.5]) for (const x of neben ? [neben === 1 ? u : v] : Math.abs(n(u)[0]) > Math.abs(n(v)[0]) ? [u, v] : [v, u]) { const q = [-n(x)[0], -n(x)[1]]; da.push(plus(plus(S, x, Math.min(R, kurz / 2) * g), q, 6 + weit(k, q))); }   // zu eng: außen neben der Ecke
      da.push(...tief); if (!da.length) da.push(plus(S, m, e));
      const nah = p => len(minus(p, S)) < Math.min(len(minus(p, A)), len(minus(p, B)));      // Plätze zuerst, die näher an der eigenen Ecke liegen als an einer anderen: Sonst liest man β bei A
      if (rolle !== 'aussen') da.sort((p, q) => nah(q) - nah(p));
      text(k, da, art, rolle, 1);
    }
    boegen.push({ S, u, v, r: R, art });
  };
  const neben = (A, B, n, t, art, rolle, ab, o = {}) => {   // Text neben der Strecke AB in Richtung n
    const k = kasten(t, o.laengs ? 15 : G), v = minus(B, A);
    if (o.laengs) { k.dreh = Math.atan2(v[1], v[0]) / RAD; if (k.dreh > 90.01) k.dreh -= 180; if (k.dreh < -89.99) k.dreh += 180; }
    const da = []; for (const y of [0, 14, 28, 42]) for (const x of [0, .1, -.1, .2, -.2, .3, -.3, .4, -.4]) da.push(plus(plus(mitte(A, B), v, x), n, ab + y + weit(k, n)));
    if (o.auch) warten[warten.length - 1].plaetze.push(...da); else text(k, da, art, rolle, 2);
  };
  const aussen = (A, B, X) => { const v = eins(minus(B, A)), n = [-v[1], v[0]]; return mal(n, minus(X, A)) > 0 ? [-n[0], -n[1]] : n; };
  const h = d.hoehe; let F = null, ohne = -1;
  if (h) {
    const S = P[h.von], [i, j] = [0, 1, 2].filter(x => x !== h.von), A = P[i], B = P[j], v = eins(minus(B, A)), q = mal(minus(S, A), v), ganz = len(minus(B, A));
    F = plus(A, v, q); const drin = q > 1 && q < ganz - 1, nah = q < ganz / 2 ? A : B, n = aussen(A, B, S);
    if (!drin) { linien.push({ A: nah, B: F, dash: 1 }); ohne = q < ganz / 2 ? i : j; }
    linien.push({ A: S, B: F, art: h.art || 'hoehe', hoehe: 1, dash: h.art ? 0 : 1 });
    winkel(F, S, drin ? (q < ganz / 2 ? B : A) : nah, '', '', '', true);
    if (h.fuss) text(kasten(h.fuss), [plus(F, n, 5 + weit(kasten(h.fuss), n))], '', 'fuss', 0);
    if (h.t) { const seite = drin ? (q < ganz / 2 ? v : [-v[0], -v[1]]) : (q < 0 ? [-v[0], -v[1]] : v); neben(S, F, seite, h.t, h.art, 'hoehe', 7); if (drin) neben(S, F, [-seite[0], -seite[1]], h.t, h.art, 'hoehe', 7, { auch: 1 }); }
    (h.teile || []).forEach((x, y) => x && x.t && neben(y ? B : A, F, n, x.t, x.art, 'teil' + y, 7));
  }
  [0, 1, 2].forEach(i => {
    const x = (d.seiten || {})[i] || {}, [j, k] = [0, 1, 2].filter(y => y !== i), offen = i === 0 && d.offen, B = P[k];
    let A = P[j];
    if (offen) { const v = eins(minus(P[1], P[0])), lot = minus(plus(P[0], v, mal(minus(B, P[0]), v)), B); A = plus(B, eins(offen.lot ? lot : minus(P[1], B)), offen.lang * len(minus(P[2], P[0]))); }
    const n = aussen(A, B, P[i]);
    linien.push({ A, B, art: x.mass ? '' : x.art, seite: i, ...(offen ? { dash: 1 } : {}) });
    if (!x.t) return;
    if (x.mass) { const o = h && h.von === i ? (h.teile || []).some(y => y && y.t) ? 54 : 34 : 18; pfeile.push({ A: plus(A, n, o), B: plus(B, n, o), art: x.art, seite: i }); neben(A, B, n, x.t, x.art, 'seite' + i, o + 7); }
    else neben(A, B, n, x.t, x.art, 'seite' + i, 7, x);
  });
  const e = d.aussen;
  if (e) { const S = P[e.bei], E = plus(S, eins(minus(S, P[e.von])), 48), B = P[3 - e.bei - e.von]; linien.push({ A: S, B: E, dash: 1 }); winkel(S, E, B, e.t, e.art, 'aussen'); }
  [0, 1, 2].forEach(i => {
    const x = (d.winkel || {})[i], [j, k] = [0, 1, 2].filter(y => y !== i);
    if (d.recht === i) winkel(P[i], P[j], P[k], '', '', '', true); else if (x) winkel(P[i], P[j], P[k], x.t, x.art, 'winkel' + i, false, e && e.bei === i ? (j === e.von ? 1 : 2) : 0);
    if (!(d.ecken || [])[i]) return;
    let n = eins(plus(eins(minus(P[i], P[j])), eins(minus(P[i], P[k]))));
    if (e && e.bei === i) n = aussen(P[e.von], P[i], P[3 - i - e.von]);      // Platz neben der Verlängerung
    if (i === ohne) n = eins(plus(aussen(P[i], P[3 - i - h.von], P[h.von]), eins(minus(P[3 - i - h.von], P[i])), .35));      // die Verlängerung zum Lotfuß freihalten
    const t = kasten(d.ecken[i]); text(t, [plus(P[i], n, 5 + weit(t, n))], '', 'ecke' + i, 0);
  });
  if (d.zweite) { const v = eins(minus(P[1], P[0])), q = plus(P[1], v, -2 * mal(minus(P[1], P[2]), v)), n = aussen(P[0], P[1], P[2]), k = kasten(d.zweite); linien.push({ A: P[2], B: q }); text(k, [plus(q, n, 5 + weit(k, n))], '', 'zweite', 0); }
  const strecken = [...linien, ...pfeile].map(l => [l.A, l.B]);
  const rund = boegen.flatMap(b => { const p = [0, .25, .5, .75, 1].map(y => plus(b.S, eins(plus(b.u, minus(b.v, b.u), y)), b.r)); return p.slice(1).map((q, i) => [p[i], q]); });
  warten.sort((a, b) => a.rang - b.rang).forEach(({ k, plaetze, rang }) => {
    const gut = x => { const e = ecken(Object.assign(k, { x: x[0], y: x[1] })); return !strecken.some(l => stossen(e, l, 1)) && !(rang > 1 && rund.some(l => stossen(e, l, 1))) && !texte.some(q => stossen(e, ecken(q), 2)); };
    const x = plaetze.find(gut) || plaetze[0]; texte.push(Object.assign(k, { x: x[0], y: x[1] }));
  });
  return { P, M, F, linien, boegen, punkte, texte, pfeile, offen: d.offen };
}
function rahmen(t) {
  const p = [...t.P, ...t.linien.flatMap(l => [l.A, l.B]), ...t.pfeile.flatMap(l => [l.A, l.B]), ...t.texte.flatMap(ecken)];
  return [0, 1].map(i => [Math.min(...p.map(q => q[i])), Math.max(...p.map(q => q[i]))]);
}
function schiebe(t, x, y) {
  const neu = p => [p[0] + x, p[1] + y];
  t.P = t.P.map(neu); t.M = neu(t.M); if (t.F) t.F = neu(t.F); t.punkte = t.punkte.map(neu);
  [...t.linien, ...t.pfeile].forEach(l => { l.A = neu(l.A); l.B = neu(l.B); }); t.boegen.forEach(b => { b.S = neu(b.S); }); t.texte.forEach(k => { k.x += x; k.y += y; });
  return t;
}
/* So groß wie möglich in B × H. Mehrere Dreiecke stehen nebeneinander auf einer Höhe und haben denselben Maßstab */
function layout(bilder, B = 320, H = 170) {
  const L = [].concat(bilder), rand = 4, luft = 20;
  const roh = L.map(d => { const t = einzeln({ w: d.w, laenge: d.laenge, dreh: d.dreh, spiegel: d.spiegel }, 1), [x, y] = rahmen(t); return [x[1] - x[0], y[1] - y[0]]; });
  for (let s = Math.min(B / roh.reduce((x, y) => x + y[0], 0), H / Math.max(...roh.map(x => x[1]))); s > 6; s *= .96) {
    const T = L.map(d => einzeln(d, s)), R = T.map(rahmen), b = R.reduce((x, [q]) => x + q[1] - q[0], 0) + luft * (L.length - 1), h = Math.max(...R.map(([, q]) => q[1] - q[0]));
    if (b > B - 2 * rand || h > H - 2 * rand) continue;
    let x = (B - b) / 2; const unten = (H + h) / 2;
    T.forEach((t, i) => { const [q, y] = R[i]; schiebe(t, x - q[0], unten - y[1]); x += q[1] - q[0] + luft; });
    return { B, H, teile: T };
  }
  throw Error('Skizze passt nicht');
}
const mask = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/* o: { breite, hoehe, blatt, fertig, sagen: Beschreibung für Screenreader } */
function svg(bilder, o = {}) {
  const L = layout(bilder, o.breite, o.hoehe), bl = o.blatt;
  const farbe = art => bl ? (art === 'ges' && o.fertig ? C.loesung : art === 'dick' ? C.blau : C.schwarz) : art === 'geg' ? C.gruen : art === 'ges' ? C.rot : art === 'dick' ? C.blau : art === 'hoehe' ? C.grau : C.schwarz;
  const dicke = art => art === 'dick' ? 5 : !bl && (art === 'geg' || art === 'ges') ? 3.5 : 2;
  const strich = (A, E, c, w, dash) => `<path d="M${r(A[0])} ${r(A[1])}L${r(E[0])} ${r(E[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
  const spitze = (S, v, c) => { const n = [-v[1], v[0]], a = plus(plus(S, v, 8), n, 4), b = plus(plus(S, v, 8), n, -4); return `<path d="M${r(a[0])} ${r(a[1])}L${r(S[0])} ${r(S[1])}L${r(b[0])} ${r(b[1])}" stroke="${c}" stroke-width="1.8" fill="none"/>`; };
  let h = '';
  for (const t of L.teile) {
    if (!t.offen) h += `<path d="M${t.P.map(p => r(p[0]) + ' ' + r(p[1])).join('L')}Z" fill="${bl ? 'none' : '#f3f7fb'}"/>`;
    for (const b of t.boegen) {
      const A = plus(b.S, b.u, b.r), E = plus(b.S, b.v, b.r), w = b.u[0] * b.v[1] - b.u[1] * b.v[0] > 0 ? 1 : 0;
      h += `<path d="M${r(A[0])} ${r(A[1])}A${r(b.r)} ${r(b.r)} 0 0 ${w} ${r(E[0])} ${r(E[1])}" stroke="${b.art ? farbe(b.art) : bl ? C.schwarz : C.grau}" stroke-width="${b.art ? 2.2 : 1.6}" fill="none"/>`;
    }
    for (const p of t.punkte) h += `<circle cx="${r(p[0])}" cy="${r(p[1])}" r="2" fill="${bl ? C.schwarz : C.grau}"/>`;
    for (const l of t.linien.slice().sort((a, b) => !!a.art - !!b.art)) h += strich(l.A, l.B, l.dash && !l.art ? (bl ? C.schwarz : C.grau) : farbe(l.art), l.dash ? 1.6 : dicke(l.art), l.dash);
    for (const l of t.pfeile) { const v = eins(minus(l.B, l.A)), c = farbe(l.art); h += strich(l.A, l.B, c, 1.8) + spitze(l.A, v, c) + spitze(l.B, [-v[0], -v[1]], c); }
    for (const k of t.texte) h += `<text x="${r(k.x)}" y="${r(k.y + k.g * .33)}" text-anchor="middle" font-size="${k.g}" fill="${farbe(k.art)}"${k.art && !bl ? ' font-weight="700"' : ''}${k.dreh ? ` transform="rotate(${r(k.dreh)} ${r(k.x)} ${r(k.y)})"` : ''}>${mask(k.s)}</text>`;
  }
  const stil = bl ? `width:${L.B / 4}mm;height:${L.H / 4}mm` : 'display:block;width:100%;background:#fff';
  return `<svg class="${bl ? 'ks' : 'dr'}" viewBox="0 0 ${L.B} ${L.H}" style="${stil}" role="img" aria-label="${mask(o.sagen || 'Dreieck').replace(/"/g, '&quot;')}">${h}</svg>`;
}
/* Erklärung unter der Skizze, wie MTZ.text */
function text(gegeben, gesucht, dann, hinweis) {
  const p = (c, w, s) => `<p style="margin:6px 0"><b style="color:${c}">${w}</b> ${s}</p>`;
  return (gegeben ? p(C.gruen, 'Gegeben (grün):', gegeben) : '') + p(C.rot, 'Gesucht (orange):', gesucht) + (dann ? p('inherit', 'Überlege dann:', dann) : '') + `<p style="margin:6px 0;font-size:14px">${hinweis || 'Die Skizze ist nicht maßstabsgetreu.'}</p>`;
}
return { C, form, grob, layout, svg, text, ecken, stossen };
})();
if (typeof module !== 'undefined') module.exports = MTDR;
