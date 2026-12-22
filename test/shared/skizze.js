// Prüft die Skizzen zu Sachaufgaben: Vor der Rechnung stehen nur Zahlen aus dem Aufgabentext im Bild, danach die Ergebnisse.
const MTZ = require('../../src/shared/skizze.js');
module.exports = function () {
  global.MTZ = MTZ;
  const Q = require('../../src/themen/quadratische-funktionen/gen.js'), L = require('../../src/themen/funktionen/gen.js'), S = require('../../src/themen/trig-funktionen/gen.js'), E = require('../../src/themen/exponential/gen.js'), G = require('../../src/themen/lgs/gen.js');
  const zuQ = require('../../src/themen/quadratische-funktionen/skizzen.js'), zuL = require('../../src/themen/funktionen/skizzen.js'), zuS = require('../../src/themen/trig-funktionen/skizzen.js'), zuE = require('../../src/themen/exponential/skizzen.js'), zuG = require('../../src/themen/lgs/skizzen.js');
  let count = 0, bad = 0; const da = {};
  const zahlen = s => (s.replace(/\{,\}/g, ',').match(/\d+(,\d+)?/g) || []);
  const labels = s => [...s.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m => m[1].replace(/<[^>]*>/g, ''));
  const check = (name, t, zu, erg) => {
    const a = zu(t, false), b = zu(t, true); count++; da[name] = (da[name] || 0) + 1;
    const err = m => { if (++bad < 12) console.log('FALSCH Skizze', name, m, t.q); };
    if (/NaN|undefined|Infinity/.test(a.svg + a.text + b.svg + b.text)) err('kaputt');
    const offen = labels(a.svg), fertig = labels(b.svg), q = new Set(zahlen(t.q).concat('0', '1', name === 'L11.2' ? '100' : '0', ...(/^G0[4568]$/.test(name) ? ['50', '100', '200'] : [])));   // 100 % = Anfang, 50 % = halb, 200 % = doppelt
    if (!offen.some(s => s.includes('?'))) err('nichts gesucht');
    if (fertig.some(s => s.includes('?'))) err('am Ende noch offen');
    offen.flatMap(zahlen).forEach(n => { if (!q.has(n)) err('verrät ' + n); });
    erg.forEach(w => { const s = +Math.abs(w).toFixed(4); if (!fertig.flatMap(zahlen).some(n => +n.replace(',', '.') === s)) err('Ergebnis fehlt: ' + s); });
  };
  for (const l of [0, 1, 2]) for (let i = 0; i < 400; i++) {
    { const t = Q.oneTask('A01', l, false, i); check('A01', t, zuQ, l === 1 ? [t.ans[1]].filter(x => x > 1) : [].concat(t.ans).filter((_, j) => j < 2)); }
    for (const id of ['H02', 'H03', 'H05', 'H06', 'H11', 'H12', 'H14']) { const t = Q.oneTask(id, l, false, i), v = [].concat(t.ans);
      check(id, t, zuQ, id === 'H03' ? [t.ans.d, t.ans.e, t.giv.w + t.ans.d] : id === 'H05' ? [t.ans.height] : id === 'H06' ? v : id === 'H02' && l === 2 ? v.slice(1) : id === 'H14' ? (t.giv.stellen || [t.giv]).flatMap(p => [p.err, p.modell]) : v); }
    const t = L.oneTask('Q10', l, i % 2 === 1, i); if (zuL(t)) check('Q10.' + t.giv.v, t, zuL, t.giv.v === 1 ? [+t.ans.x.toFixed(2)] : t.giv.v === 2 ? [t.ans.y] : [t.ans.x, t.ans.y]);
    for (const id of ['H08', 'H09', 'H10']) { const f = Q.oneTask(id, l, false, i), a = f.ans; if (id === 'H10' && !l) { if (zuQ(f, false) || f.graph.mode !== 'zeit') { bad++; console.log('FALSCH H10 Basis: Graph statt Skizze'); } continue; } check(id, f, zuQ, id === 'H10' ? f.giv.zeiten.concat(a) : id === 'H09' ? [a.t] : l ? [a.d, a.e, a.gain] : [a.d, a.e]); }
    for (const id of ['G02', 'G03', 'G04', 'G05', 'G06', 'G08']) { const e = E.oneTask(id, l, i % 2 === 1, i); check(id, e, zuE, [+(id === 'G03' ? e.ans[3] : e.ans).toFixed(id === 'G02' || id === 'G03' ? 4 : 2)]); }
    const w = L.oneTask('L11', l, true, i); check('L11.' + w.giv.v, w, zuL, [w.ans.a === undefined ? w.ans.m : w.ans.a]);
    const g = G.oneTask('E4', l, i % 2 === 1, i); if (zuG(g)) check('E4', g, zuG, g.v);
    const r = S.oneTask('S5', l, i); if (zuS(r)) check('S5.' + r.ctx, r, zuS, [(r.giv.max + r.giv.min) / 2, (r.giv.max - r.giv.min) / 2]);
  }
  if (Object.keys(da).length !== 27) { bad++; console.log('FALSCH Skizzen fehlen: ' + Object.keys(da)); }
  return { name: 'Skizzen zu Sachaufgaben', count, bad };
};
