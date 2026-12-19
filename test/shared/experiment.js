// Prüft die Animationen mit dem Baustein shared/experiment.js (Lineare Funktionen, Quadratische Funktionen, Exponentialfunktionen):
// jeder Schritt lässt sich mit den Reglern genau einstellen, die Zahlen in den Texten stimmen, jedes Bild lässt sich
// zeichnen (immer gleich groß), und jedes Rätsel hat eine Lösung, die am Anfang noch nicht eingestellt ist.
const katex = require('../../docs/katex/katex.min.js');
global.MTK = global.MTK || require('../../src/shared/koord.js');
const E = require('../../src/shared/experiment.js'), T = require('../../src/themen/trig-funktionen/gen.js');
const Q = require('../../src/themen/quadratische-funktionen/anim.js'), X = require('../../src/themen/exponential/anim.js');
const G = require('../../src/themen/funktionen/anim.js');

module.exports = function () {
  let count = 0, bad = 0;
  const err = (wo, msg) => { if (++bad < 20) console.log('FALSCH Animation', wo, msg); };
  const near = (a, b) => Math.abs(a - b) < 1e-7, gesehen = new Set();
  /* Rechnungen der Form … = … bzw. ≈ … in einem Text unabhängig nachrechnen, soweit sie nur aus Zahlen bestehen */
  const wert = t => {
    const j = t.replace(/\{,\}/g, '.').replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, '(($1)**.5)')
      .replace(/\\log_\{?(\d+)\}?\(([^()]*)\)/g, '(Math.log($2)/Math.log($1))').replace(/\^\{([^{}]*)\}/g, '**($1)').replace(/\^(\d+)/g, '**$1').replace(/^\s*-\s*([\d.]+)\*\*/, '-1*$1**').trim();
    return /^(?:[\d.()+\-*/\s]|Math\.log)+$/.test(j) ? Function('return ' + j)() : null;
  };
  function text(wo, t) {
    count++;
    if (/undefined|NaN|Infinity|null\b(?!\.)/.test(t.replace(/ null\./g, ''))) err(wo, 'Text: ' + t);
    if (t.split('$').length % 2 !== 1) err(wo, 'offenes $: ' + t);
    for (const [, f] of t.matchAll(/\$([^$]+)\$/g)) {
      if (gesehen.has(f)) continue; gesehen.add(f);
      if (/\+ -|- -/.test(f)) err(wo, 'Vorzeichen: ' + f);
      try { katex.renderToString(f, { throwOnError: true, strict: 'error' }); } catch (e) { err(wo, 'Formel ' + f); }
      if (/^\$\.? (Das )?stimmt nie/.test(t.slice(t.indexOf('$' + f + '$') + f.length + 1))) continue;   // gewollter Widerspruch
      const teile = f.split(/(=|\\approx)/);
      for (let i = 1; i < teile.length; i += 2) { const a = wert(teile[i - 1]), b = wert(teile[i + 1]); if (a === null || b === null) continue; if (Math.abs(a - b) > (teile[i] === '=' ? 1e-7 : .00501)) err(wo, `falsche Rechnung ${f}`); }
    }
  }
  function bild(wo, e, v, o, gross) {
    const b = e.bild(v, o), g = E.zeichne(b).svg; count++;
    if (/NaN|undefined|Infinity/.test(g)) err(wo, 'Bild bei ' + JSON.stringify(v));
    const m = g.match(/viewBox="([^"]+)"/)[1]; if (gross && gross !== m) err(wo, 'Bild ändert die Größe bei ' + JSON.stringify(v));
    for (const h of b.griffe || []) { const n = h.zieh(h.x, h.y); for (const k in n) { const r = e.regler.find(q => q.id === k); if (Math.abs(n[k] - v[k]) > 1e-6 && E.werte(r).some(w => near(w, v[k]))) err(wo, `Griff ${k} springt: ${n[k]} statt ${v[k]}`); } }
    return m;
  }
  const alle = (e, fest, v) => e.regler.filter(r => !fest.includes(r.id)).reduce((L, r) => L.flatMap(x => E.werte(r).map(w => Object.assign({}, x, { [r.id]: w }))), [v]);
  for (const [name, A] of [['Linear', G], ['Quadratisch', Q], ['Exponential', X]]) A.liste.forEach((e, i) => {
    const wo = name + ' ' + (i + 1), zu = T.makeRng(11 + i).f, st = E.start(e); let m = null;
    for (const r of e.regler) if (!E.werte(r).some(w => near(w, r.v))) err(wo, 'Startwert ' + r.id);
    e.folge.forEach((f, j) => { const v = Object.assign({}, st, f.v); text(wo + ' Schritt ' + (j + 1), f.t); m = bild(wo, e, v, { modus: 'zeig' }, m);
      for (const r of e.regler) if (!E.werte(r).some(w => near(w, v[r.id]))) err(wo, `Schritt ${j + 1}: ${r.id} = ${v[r.id]} nicht einstellbar`); });
    for (const v of alle(e, [], st)) for (const k of e.wahl ? [0, 1, 2, 3] : [0]) { const w = Object.assign({}, v); (e.wahl || []).forEach((q, j) => { w[q.id] = k >> j & 1; });
      if (k && zu() < .7) continue; text(wo, e.text(w)); text(wo, e.formel(w, 'frei')); text(wo, e.formel(w, 'quiz')); bild(wo, e, w, { modus: 'frei' }, m); if (e.unter) text(wo, e.unter(w)); if (e.rechnung) e.rechnung(w).forEach(r => text(wo + ' Rechnung', r[1])); }
    for (let n = 0; n < 400; n++) {
      const R = e.raetsel(zu), v0 = Object.assign({}, st, R.v), L = alle(e, R.fest || [], v0); text(wo + ' Rätsel', R.t); text(wo + ' Rätsel', R.lob);
      for (const r of e.regler) if (!E.werte(r).some(w => near(w, v0[r.id]))) err(wo, 'Rätsel beginnt neben dem Regler ' + r.id);
      if (R.ok(v0)) err(wo, 'Rätsel ist schon gelöst: ' + R.t); if (!L.some(R.ok)) err(wo, 'Rätsel ohne Lösung: ' + R.t);
      if (n < 40) L.filter(v => !R.ok(v)).slice(0, 60).forEach(v => text(wo + ' Tipp', R.tipp(v))); bild(wo, e, v0, { modus: 'quiz', ziel: R.ziel }, m);
    }
  });
  /* Rechnung der Modelle */
  for (let i = -8; i <= 8; i++) for (const m of [-2, -.5, 0, 1, 1.5]) { const { xs, r } = Q.schnitt({ m, n: i / 2 }); count++; for (const x of xs) if (!near(x * x - 2, m * x + i / 2)) err('Schnittpunkte', 'Schnittstelle ' + x); if (r < -1e-9 ? xs.length : !xs.length) err('Schnittpunkte', 'Anzahl'); }
  /* Aufklappbare Rechnung: die gedruckten Punkte liegen auf beiden Graphen und sind vollständig */
  for (let m = -2; m <= 2; m += .5) for (let n = -4; n <= 4; n += .25) {
    count++; const L = Q.liste[1].rechnung({ m, n }), D = m * m + 4 * (2 + n), soll = D < -1e-9 ? 0 : D < 1e-9 ? 1 : 2;
    const P = [...L[L.length - 1][1].replace(/\{,\}/g, '.').matchAll(/S_\d\(([-\d.]+)\|([-\d.]+)\)/g)].map(p => [+p[1], +p[2]]);
    if (P.length !== soll) err('Rechnung', `Anzahl bei m = ${m}, n = ${n}`);
    P.forEach(([x, y], i) => { const w = (m + (soll < 2 ? 0 : i ? 1 : -1) * Math.sqrt(Math.max(0, D))) / 2; if (Math.abs(x - w) > .00501 || Math.abs(y - (w * w - 2)) > .00501) err('Rechnung', `Punkt bei m = ${m}, n = ${n}`); });
  }
  /* Lineare Funktionen: gedruckte Gleichung durch A und B, Nullstelle, Schnittpunkt und Brenndauer unabhängig nachrechnen */
  const zeile = (r, n) => (r.find(q => q[0] === n) || [])[1];
  const funk = t => x => Function('return ' + t.replace(/^\$f\(x\) = |\$$/g, '').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/([\d)])x/g, '$1*x').replace(/x/g, `(${x})`))();
  const punkt = t => t.replace(/\{,\}/g, '.').match(/\((-?[\d.]+)\|\{?(-?[\d.]+)/).slice(1).map(Number);
  const [, , ZP, NS, SP, KE] = G.liste;
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) for (let c = -4; c <= 4; c++) for (let d = -4; d <= 4; d++) {
    count++; const g = zeile(ZP.rechnung({ a, b, c, d }), 'Gleichung'); if (a === c) { if (g) err('Zwei Punkte', 'Gleichung trotz gleicher Stelle'); continue; }
    const f = funk(g); if (!near(f(a), b) || !near(f(c), d)) err('Zwei Punkte', `${g} geht nicht durch (${a}|${b}) und (${c}|${d})`);
  }
  for (const m of E.werte(NS.regler[1])) for (let n = -4; n <= 4; n++) { count++; const p = zeile(NS.rechnung({ x: 1, m, n }), 'Als Punkt'); if (!m !== !p || (p && !near(m * punkt(p)[0] + n, 0))) err('Nullstelle', `${p} bei m = ${m}, n = ${n}`); }
  for (const m of E.werte(SP.regler[1])) for (let n = -4; n <= 4; n++) { count++; const p = zeile(SP.rechnung({ x: 0, m, n }), 'Schnittpunkt'), [x, y] = p ? punkt(p) : []; if ((m === 1) !== !p || (p && (!near(y, x + 1) || !near(y, m * x + n)))) err('Schnittpunkt', `${p} bei m = ${m}, n = ${n}`); }
  for (const r of E.werte(KE.regler[2])) for (let h = 6; h <= 12; h++) { count++; if (!near(h - r * G.ende({ h, r }), 0) || G.ende({ h, r }) > 8) err('Kerze', `Brenndauer h = ${h}, r = ${r}`); }
  for (let u = -2; u <= 2; u += .25) { count++; if (!near(Q.platz({ u, b: 2, h: 3 }).frei, 1 - (Math.abs(u) + 1) ** 2 / 4)) err('Durchfahrt', 'Platz bei ' + u); }
  for (const b of [.5, .6, .7, .8, .9]) for (let g = 5; g <= 75; g += 5) for (const unter of [0, 1]) { const k = X.erste({ b, g, unter }), x = X.treff({ b, g }); count++; const soll = unter ? Math.floor(x + 1e-9) + 1 : Math.ceil(x - 1e-9); if (k !== soll) err('Grenze', `b = ${b}, g = ${g}: ${k} statt ${soll}`); }
  return { name: 'Animationen mit Vorführung und Rätsel', count, bad };
};
