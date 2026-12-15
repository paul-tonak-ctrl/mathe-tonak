// Prüft die Bilder der Hilfe (src/themen/<slug>/bild.js): Jeder anklickbare Punkt muss mathematisch stimmen
// (auf der Geraden bzw. der Sinuskurve liegen), im Bild liegen, und jeder Satz muss sich mit KaTeX setzen lassen.
const MTK = require('../../src/shared/koord.js'), katex = require('../../docs/katex/katex.min.js');

module.exports = function () {
  let count = 0, bad = 0;
  const near = (a, b) => Math.abs(a - b) < 1e-6 * (1 + Math.abs(b));
  const err = (t, msg) => { if (++bad < 15) console.log('FALSCH Bild', t.typ, 'Stufe', t.d, msg, t.q); };
  const text = (t, s) => { if (/undefined|NaN|Infinity/.test(s)) err(t, 'Text: ' + s); s.split(/\$([^$]+)\$/).forEach((p, i) => { if (i % 2) try { katex.renderToString(p, { throwOnError: true }); } catch (e) { err(t, 'Formel: ' + p); } }); };
  const check = (t, f, spec) => {
    count++;
    if (f.xs.length !== f.ys.length) err(t, 'xs und ys verschieden lang');
    f.xs.forEach((x, i) => { if (x < f.x.min - 1e-9 || x > f.x.max + 1e-9 || f.ys[i] < f.y.min - 1e-9 || f.ys[i] > f.y.max + 1e-9) err(t, `Punkt (${x}|${f.ys[i]}) außerhalb des Bildes`); text(t, f.say(i)); });
    if (spec) { const b = MTK.draw(spec); if (/NaN|undefined/.test(b.svg)) err(t, 'SVG'); if (b.w > 170 || b.h > 170) err(t, `zu groß: ${b.w} x ${b.h} mm`); }
  };

  const L = require('../../src/themen/funktionen/gen.js'), LB = require('../../src/themen/funktionen/bild.js');
  /* Parabeln: jeder Punkt liegt auf dem Graphen (Schnittpunkte auf beiden), S, N und P stimmen, die Parabel ist im Bild gut zu sehen */
  const parabel = (t, b) => {
    const G = b.spec.graphs.map(g => g.f), auf = t.typ === 'Q9' ? G : [G[G.length - 1]], i = b.f.names.findIndex(n => /Scheitelpunkt|Höchster|Größte/.test(n));
    b.f.xs.forEach((x, k) => { if (!auf.every(f => Math.abs(f(x) - b.f.ys[k]) < 1e-7 * (1 + Math.abs(b.f.ys[k])))) err(t, `Punkt ${k} nicht auf dem Graphen`); if (/Nullstelle|Landung/.test(b.f.names[k]) && b.f.ys[k] !== 0) err(t, 'Nullstelle'); });
    if (i >= 0) { const f = auf[0], x = b.f.xs[i]; if (!near(f(x + 1), f(x - 1))) err(t, 'S ist nicht der Scheitelpunkt'); }
    if (t.typ === 'Q7' && b.f.names.filter(n => /Nullstelle/.test(n)).length !== t.ans.xs.length) err(t, 'Nullstellen fehlen');
    if (t.typ === 'Q9' && b.f.xs.length !== t.ans.S.length) err(t, 'Schnittpunkte fehlen');
    b.spec.graphs.forEach(g => { let n = 0; for (let k = 0; k <= 200; k++) { const y = g.f(b.f.x.min + k / 200 * (b.f.x.max - b.f.x.min)); if (y >= b.f.y.min && y <= b.f.y.max) n++; } if (n < 14) err(t, 'Graph kaum zu sehen: ' + n); });
  };
  const bilder = {}, neuB = {}, neuC = {};
  for (const ty of L.TYPES) for (const d of [0, 1, 2]) for (let s = 0; s < 150; s++) {
    const nur = (L.VARS[ty.id] || []).find(v => v.nurScan), t = nur && s % 4 > 1 ? L.oneTask(ty.id, d, s % 2 === 1, s, nur.v, undefined) : L.oneTask(ty.id, d, s % 2 === 1, s), b = LB.bild(t); if (!b) continue;
    check(t, b.f, b.spec);
    if (t.typ[0] === 'Q') { parabel(t, b); continue; }
    if (/^L2[23]$/.test(t.typ)) {                                                   // Tabelle und zwei Angebote: Geraden richtig, S auf beiden
      neuC[t.typ + t.v] = 1; const g = t.giv, a = t.ans, G = b.spec.graphs.map(q => q.f), W = t.typ === 'L22' ? [[a.m, a.n]] : t.v === 'kleiner' ? [[g.mf, g.nf], [g.mg, g.ng]] : [[g.mA, g.nA], [g.mB, g.nB]];
      if (G.length !== W.length || W.some((w, j) => !near(G[j](0), w[1]) || !near(G[j](4) - G[j](0), 4 * w[0]) || !near(b.f.lines[j].m, w[0]) || !near(b.f.lines[j].n, w[1]))) err(t, 'falsche Gerade');
      b.f.xs.forEach((x, i) => { if (G.some(f => !near(f(x), b.f.ys[i]))) err(t, 'Punkt ' + i + ' falsch'); });
      if (t.v === 'angebot' && (t.k < 2 || b.spec.x.min !== 0 || b.spec.y.min !== 0)) err(t, 'Bild verrät die Lösung oder zeigt negative Preise');
      continue;
    }
    if (/^L(18|19|2[01])$/.test(t.typ)) {                                           // L18–L21: jeder Punkt liegt auf einer der Geraden, S auf beiden
      neuB[t.typ + t.v] = 1; const G = b.f.lines;
      if (b.spec.graphs.length !== G.length || G.some((l, j) => [0, 2].some(x => !near(b.spec.graphs[j].f(x), l.m * x + l.n)))) err(t, 'gezeichnete Geraden und Steigungsdreiecke passen nicht zusammen');
      b.f.xs.forEach((x, i) => { const z = G.filter(l => near(l.m * x + l.n, b.f.ys[i])).length; if (!z || /Schnittpunkt \$S/.test(b.f.names[i]) && G.length > 1 && z < 2) err(t, 'Punkt ' + i + ' falsch'); });
      continue;
    }
    const on = (l, i) => near(l.m * b.f.xs[i] + l.n, b.f.ys[i]);
    if (/^L1[3-7]$/.test(t.typ)) {                                                  // L13–L15: Gerade, gegebene Punkte und Lösung stimmen
      bilder[t.typ + t.v] = 1; const g = t.giv, a = t.ans;
      if (b.f.lines.length > 1 || b.spec.graphs && b.spec.graphs.length > 1) err(t, 'mehr als eine Gerade');
      const G = b.spec.graphs && b.spec.graphs[0], S = G ? null : b.spec.lines.find(l => l.x !== undefined); if (!G && !S) { err(t, 'Gerade fehlt'); continue; }
      const auf = (x, y) => G ? near(G.f(x), y) : near(x, S.x);
      b.f.xs.forEach((x, i) => { if (!auf(x, b.f.ys[i])) err(t, 'Punkt ' + i + ' nicht auf der Geraden'); });
      [g.A, g.B, g.P].forEach(P => { if (P && !auf(P[0], P[1])) err(t, 'gegebener Punkt nicht auf der Geraden'); });
      if (G && a.m !== undefined && (!near(G.f(1) - G.f(0), a.m) || a.n !== undefined && !near(G.f(0), a.n))) err(t, 'falsche Gerade');
      b.f.lines.forEach(l => { if (!G || !near(G.f(2), l.m * 2 + l.n)) err(t, 'Dreieck an falscher Geraden'); if (!l.m) err(t, 'Steigungsdreieck an waagerechter Geraden'); });
      continue;
    }
    b.f.xs.forEach((_, i) => {
      if (t.typ === 'L7' && !t.ans.on && i === 0) { if (on(b.f.lines[0], 0)) err(t, 'P dürfte nicht auf der Geraden liegen'); return; }
      const l = t.typ === 'L8' ? b.f.lines : [b.f.lines[b.f.lines.length - 1]];      // Schnittpunkt auf beiden, sonst auf der gesuchten Geraden
      if (!l.every(g => on(g, i))) err(t, `Punkt ${i} nicht auf der Geraden`);
    });
    b.f.lines.forEach(l => { const e = [(b.f.y.min - l.n) / l.m, (b.f.y.max - l.n) / l.m].sort((p, q) => p - q), w = Math.min(e[1], b.f.x.max) - Math.max(e[0], b.f.x.min); if (!(w > .05 * (b.f.x.max - b.f.x.min))) err(t, 'Gerade kaum zu sehen'); });
    if (t.typ === 'L6' && b.f.ys[0] !== 0) err(t, 'Nullstelle');
  }

  if (Object.keys(neuB).length !== 10) { bad++; console.log('Bilder zu L18–L21 fehlen:', Object.keys(neuB).join(' ')); }
  if (Object.keys(neuC).length !== 3) { bad++; console.log('Bilder zu L22 und L23 fehlen:', Object.keys(neuC).join(' ')); }
  if (Object.keys(bilder).length !== 7) { bad++; console.log('Bilder zu L13–L15 fehlen:', Object.keys(bilder).join(' ')); }

  /* L15 in kleinen Schritten: je Schritt höchstens eine neue Sache im Bild, am Ende das ganze Bild der Lösung, jeder Satz und jede Formel setzbar */
  for (const { v } of L.VARS.L15) for (const d of [0, 1, 2]) for (let s = 0; s < 400; s++) {
    const t = L.oneTask('L15', d, false, s, v, s % 2), S = LB.schritte(t), l = t.ks.l; count++;
    if (!S || S.length < 5) { err(t, 'zu wenige Schritte'); continue; }
    const zahl = z => z ? [z.points, z.lines, z.graphs].map(x => x.length) : [0, 0, 0]; let vor = [0, 0, 0];
    S.forEach((x, i) => {
      text(t, x.s); if (x.f) text(t, '$' + x.f + '$');
      const z = zahl(x.spec), neu = z.map((n, j) => n - vor[j]);
      if (neu.some(n => n < 0) || neu[0] + neu[1] > 1 && !neu[2]) err(t, 'Schritt ' + (i + 1) + ' zeigt zu viel auf einmal');
      vor = z; if (x.spec) { const b = MTK.draw(x.spec); if (/NaN|undefined/.test(b.svg)) err(t, 'SVG im Schritt'); }
    });
    const E = S[S.length - 1].spec, key = z => JSON.stringify(z.points.map(p => [p.x, p.y, p.label || '']).sort());
    if (key(E) !== key(l) || E.lines.length !== l.lines.length || E.graphs.length !== l.graphs.length) err(t, 'letzter Schritt ist nicht das Lösungsbild');
    /* Formeln unabhängig nachrechnen: Startpunkt, n und der zweite Punkt liegen auf der Geraden */
    const num = z => +z.replace(/[{}]/g, '').replace(',', '.');
    S.forEach(x => { const q = x.f && /^[ABSP]?\((-?[\d{},]+)\|(\{?-?[\d{},]+)\)$/.exec(x.f); if (q) { const X = num(q[1].replace('{,}', ',')), Y = num(q[2].replace('{,}', ',')); if (t.ans.x !== undefined ? X !== t.ans.x : Math.abs(t.ans.m * X + t.ans.n - Y) > .006) err(t, 'Punkt ' + x.f + ' liegt nicht auf der Geraden'); } });
  }

  /* L18–L21 mit Bild in kleinen Schritten: genug Schritte, jeder Satz setzbar, am Ende alle Punkte der Lösung im Bild */
  for (const id of ['L18', 'L19', 'L20', 'L21']) for (const { v, kind } of L.VARS[id]) for (const d of [0, 1, 2]) for (let s = 0; s < 250; s++) {
    const t = L.oneTask(id, d, false, s, v, s % 2), S = LB.schritte(t); count++;
    if (kind !== 'read') { if (S) err(t, 'Schritte ohne Bild'); continue; }
    if (!S || S.length < 4) { err(t, 'zu wenige Schritte'); continue; }
    let vor = 0; S.forEach(x => { text(t, x.s); if (x.f) text(t, '$' + x.f + '$'); const n = x.spec ? x.spec.points.length + x.spec.lines.length : 0; if (n < vor) err(t, 'Bild schrumpft'); vor = n; if (x.spec && /NaN|undefined/.test(MTK.draw(x.spec).svg)) err(t, 'SVG im Schritt'); });
    const E = S[S.length - 1].spec; if (!E || E.points.length !== t.ks.l.points.length || E.lines.length !== t.ks.l.lines.length) err(t, 'letzter Schritt ist nicht das Lösungsbild');
    const alles = S.map(x => x.s + ' ' + (x.f || '')).join(' ');                   // die Antworten des Lösungsblatts kommen vor
    if (v === 'zuordnen') t.ans.zu.split(' ').forEach((n, i) => { if (!alles.includes(n === '-' ? '$' + 'fghk'[i] + '$ bleibt übrig.' : 'gehört $' + 'fghk'[i] + '$ zu Gerade ' + n + '.')) err(t, 'Zuordnung in den Schritten falsch'); });
    if (v === 'passt' && !alles.includes('Es passt ' + t.ans.w + '.')) err(t, 'Term in den Schritten falsch');
    if (v === 'zeichen') t.sol.forEach(r => { if (!alles.includes(r.parts.find(p => p[0] === 'm')[1])) err(t, 'Vergleich fehlt in den Schritten'); });
  }

  const T = require('../../src/themen/trig-funktionen/gen.js'), TB = require('../../src/themen/trig-funktionen/bild.js');
  for (const id of ['S2', 'S3', 'S4']) for (const d of [0, 1, 2]) for (let s = 0; s < 200; s++) {
    const t = T.oneTask(id, d, s), g = t.giv;
    if (id === 'S2') { const f = TB.punkte(t); check(t, f); f.xs.forEach((x, i) => { if (!near(g.a * Math.sin(g.b * (x + g.c)) + g.d, f.ys[i])) err(t, 'Punkt nicht auf der Kurve'); }); continue; }
    const b = TB.bild(t); check(t, b.f, b.spec);
    if (!t.ans.none && !b.f.xs.length) err(t, 'keine Lösung im Bild');
    b.f.xs.forEach(x => { if (!near((id === 'S4' ? g.a : 1) * Math.sin((g.b || 1) * x) + (id === 'S4' ? g.d : 0), id === 'S4' ? g.c : g.s)) err(t, `x = ${x} ist keine Lösung`); });
  }
  return { name: 'Bilder der Hilfe', count, bad };
};
