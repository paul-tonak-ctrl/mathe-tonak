// Prüft den Baustein für Dreiecksskizzen: Winkel stimmen, Texte liegen frei, stehen an der richtigen Stelle und im Bild.
const MTDR = require('../../src/shared/dreieck.js');
const minus = (a, b) => [a[0] - b[0], a[1] - b[1]], mal = (a, b) => a[0] * b[0] + a[1] * b[1], len = a => Math.hypot(...a);
const grad = (S, A, B) => Math.acos(mal(minus(A, S), minus(B, S)) / len(minus(A, S)) / len(minus(B, S))) * 180 / Math.PI;
/* Fehler eines Bildes. Auch für die Skizzen der Themen, siehe test/themen/trigonometrie.js */
function fehler(bilder, B, H) {
  const out = [], L = MTDR.layout(bilder, B, H), alle = L.teile.flatMap(t => t.texte), box = MTDR.ecken, { stossen } = MTDR;
  [].concat(bilder).forEach((d, i) => {
    const t = L.teile[i], P = t.P;
    d.w.forEach((w, j) => { const [a, b] = [0, 1, 2].filter(x => x !== j); if (Math.abs(grad(P[j], P[a], P[b]) - w) > .01) out.push('Winkel ' + j); });
    if (d.recht !== undefined && Math.abs(d.w[d.recht] - 90) > 1e-9) out.push('kein rechter Winkel');
    for (const l of t.linien) for (const k of alle) if (stossen(box(k), [l.A, l.B], -1)) out.push('Linie durch Text ' + k.s);
    for (const l of t.pfeile) for (const k of alle) if (stossen(box(k), [l.A, l.B], -1)) out.push('Maßpfeil durch Text ' + k.s);
    for (const k of t.texte) {
      const s = /^seite(\d)$/.exec(k.rolle), e = /^ecke(\d)$/.exec(k.rolle), w = /^winkel(\d)$/.exec(k.rolle), o = [k.x, k.y], nah = (soll, mehr) => { const x = P.map(p => len(minus(p, o))); return x[soll] <= mehr * Math.min(...x); };
      if (s) {                                              // näher an der eigenen Seite als an den anderen
        const ab = [0, 1, 2].map(j => { const [a, b] = [0, 1, 2].filter(x => x !== j), v = minus(P[b], P[a]), q = Math.max(0, Math.min(1, mal(minus(o, P[a]), v) / mal(v, v))); return len(minus(o, [P[a][0] + q * v[0], P[a][1] + q * v[1]])); });
        if (ab.indexOf(Math.min(...ab)) !== +s[1]) out.push('Text an der falschen Seite ' + k.s);
      }
      if (/^winkel|^aussen/.test(k.rolle)) {                  // steht der Text im falschen Winkel (Nebenwinkel)?
        const j = w ? +w[1] : d.aussen.bei, innen = P.every((p, x) => { const q = P[(x + 1) % 3], y = P[(x + 2) % 3], z = (a) => (q[0] - p[0]) * (a[1] - p[1]) - (q[1] - p[1]) * (a[0] - p[0]); return z(o) * z(y) > 0; });
        if (w ? !innen && d.w[j] > 92 : innen) out.push('Text im falschen Winkel ' + k.s);
      }
      if (e && !nah(+e[1], 1) || w && !nah(+w[1], 1)) out.push('Text an der falschen Ecke ' + k.s);
    }
    if (d.hoehe) { const [a, b] = [0, 1, 2].filter(x => x !== d.hoehe.von); if (Math.abs(mal(minus(t.F, P[d.hoehe.von]), minus(P[b], P[a]))) > .01) out.push('Höhe nicht senkrecht'); }
  });
  alle.forEach((k, i) => {
    for (const q of alle.slice(i + 1)) if (stossen(box(k), box(q))) out.push('Texte übereinander ' + k.s + ' / ' + q.s);
    if (box(k).some(([x, y]) => x < 0 || y < 0 || x > L.B || y > L.H)) out.push('Text außerhalb ' + k.s);
  });
  const hoch = Math.max(...L.teile.flatMap(t => t.P.map(p => p[1]))) - Math.min(...L.teile.flatMap(t => t.P.map(p => p[1])));
  if (hoch < 34) out.push('zu klein ' + hoch.toFixed(0));
  return out;
}
module.exports = function () {
  let count = 0, bad = 0;
  const pruefe = (name, d) => { count++; let f; try { f = fehler(d); if (/NaN|undefined/.test(MTDR.svg(d) + MTDR.svg(d, { blatt: 1, fertig: 1 }))) f.push('kaputt'); } catch (e) { f = [e.message]; } if (f.length && ++bad < 12) console.log('FALSCH Dreieck', name, f.join(', '), JSON.stringify(d)); };
  const s = { 0: { t: 'a = 12,5 cm', art: 'geg' }, 1: { t: 'b = ?', art: 'ges' }, 2: { t: 'c = 9 cm', art: 'geg' } }, ecken = ['A', 'B', 'C'];
  for (let dreh = 0; dreh < 360; dreh += 15) for (const spiegel of [false, true]) {
    for (const g of [22, 33, 42, 55, 68]) pruefe('rechtwinklig', { ecken, w: [g, 90, 90 - g], recht: 1, dreh, spiegel, seiten: s, winkel: { 0: { t: 'α = ' + g + '°', art: 'geg' } } });
    for (const w of [[60, 50, 70], [35, 110, 35], [105, 30, 45], [80, 65, 35]]) pruefe('allgemein', { ecken, w, dreh, spiegel, seiten: s, winkel: { 0: { t: w[0] > 90 ? 'α' : 'α = 60°', art: 'geg' }, 2: { t: 'γ', art: 'ges' } } });
  }
  for (const w of [[40, 60], [33, 33], [55, 42]]) pruefe('Höhe', { ecken, w: [...w, 180 - w[0] - w[1]], seiten: { 2: { t: '? cm', art: 'ges', mass: 1 } }, winkel: { 0: { t: 'α = 40°', art: 'geg' }, 1: { t: 'β = 60°', art: 'geg' } }, hoehe: { von: 2, fuss: 'D', t: 'h', art: 'geg', teile: [{ t: 'x' }, { t: 'y' }] } });
  for (const w of [[118, 26], [130, 20], [105, 33]]) pruefe('Höhe außen', { ecken, w: [...w, 180 - w[0] - w[1]], seiten: { 2: { t: '?', art: 'ges', mass: 1 } }, winkel: { 0: { t: '118°', art: 'geg' }, 1: { t: '30°', art: 'geg' } }, hoehe: { von: 2, fuss: 'D', t: '8 cm', art: 'geg' } });
  for (const bei of [0, 2]) for (const g of [33, 42, 55]) pruefe('Außenwinkel', { ecken: ['A', 'C', 'B'], w: [g, 90, 90 - g], recht: 1, seiten: { 0: s[0], 2: s[2] }, aussen: { bei, von: 1, t: '145°', art: 'geg' } });
  // Verzerrte Form: nie genau, höchstens 10° daneben, Reihenfolge und spitz oder stumpf bleiben
  for (let w = 12; w < 79; w++) { count++; const f = MTDR.form(w), e = Math.abs(f - w); if (e < 1 && w !== 22 && w !== 68 || e > 10 || (f - 45) * (w - 45) < 0) { bad++; console.log('FALSCH Dreieck form', w, f); } }
  for (let a = 20; a < 140; a += 3) for (let b = 20; a + b < 160; b += 3) { const t = [a, b, 180 - a - b]; if (t.some(w => Math.abs(w - 90) < 3)) continue; count++; const v = MTDR.grob(t); if (Math.abs(v[0] + v[1] + v[2] - 180) > 1e-9 || t.some((w, i) => Math.abs(v[i] - w) > 6 || (v[i] - 90) * (w - 90) < 0)) { bad++; console.log('FALSCH Dreieck grob', t, v); } }
  // Maßstab: Zwei Dreiecke nebeneinander behalten ihr Größenverhältnis
  const T = MTDR.layout([1, 1.6].map(laenge => ({ w: [35, 90, 55], recht: 1, laenge, ecken: ['', '', ''], seiten: { 0: { t: '4 cm' }, 1: { t: '7 cm' } } }))).teile, gr = t => len(minus(t.P[0], t.P[1]));
  count++; if (Math.abs(gr(T[1]) / gr(T[0]) - 1.6) > 1e-6) { bad++; console.log('FALSCH Dreieck Maßstab'); }
  return { name: 'Dreiecksskizzen', count, bad };
};
module.exports.fehler = fehler;
