// Prüft die Skizzen zu Sachaufgaben: Vor der Rechnung stehen nur Zahlen aus dem Aufgabentext im Bild, danach die Ergebnisse.
const MTZ = require('../../src/shared/skizze.js');
module.exports = function () {
  global.MTZ = MTZ;
  const Q = require('../../src/themen/quadratische-funktionen/gen.js'), L = require('../../src/themen/funktionen/gen.js'), S = require('../../src/themen/trig-funktionen/gen.js');
  const zuQ = require('../../src/themen/quadratische-funktionen/skizzen.js'), zuL = require('../../src/themen/funktionen/skizzen.js'), zuS = require('../../src/themen/trig-funktionen/skizzen.js');
  let count = 0, bad = 0; const da = {};
  const zahlen = s => (s.replace(/\{,\}/g, ',').match(/\d+(,\d+)?/g) || []);
  const labels = s => [...s.matchAll(/<text[^>]*>([^<]*)</g)].map(m => m[1]);
  const check = (name, t, zu, erg) => {
    const a = zu(t, false), b = zu(t, true); count++; da[name] = (da[name] || 0) + 1;
    const err = m => { if (++bad < 12) console.log('FALSCH Skizze', name, m, t.q); };
    if (/NaN|undefined|Infinity/.test(a.svg + a.text + b.svg + b.text)) err('kaputt');
    const offen = labels(a.svg), fertig = labels(b.svg), q = new Set(zahlen(t.q).concat('0', '1', name === 'L11.2' ? '100' : '0'));
    if (!offen.some(s => s.includes('?'))) err('nichts gesucht');
    if (fertig.some(s => s.includes('?'))) err('am Ende noch offen');
    offen.flatMap(zahlen).forEach(n => { if (!q.has(n)) err('verrät ' + n); });
    erg.forEach(w => { const s = +Math.abs(w).toFixed(4); if (!fertig.flatMap(zahlen).some(n => +n.replace(',', '.') === s)) err('Ergebnis fehlt: ' + s); });
  };
  for (const l of [0, 1, 2]) for (let i = 0; i < 400; i++) {
    for (const id of ['H02', 'H03', 'H04', 'H05', 'H06', 'H11', 'H12', 'H14']) { const t = Q.oneTask(id, l, false, i), v = t.ans;
      check(id, t, zuQ, id === 'H03' ? [v.d, v.e, t.giv.w + v.d] : id === 'H05' ? [v.height] : id === 'H06' ? [v] : id === 'H14' ? [t.giv.err, +t.sol[0].split('=')[1].replace('{,}', '.').replace(/[^\d.]/g, '')] : v); }
    const t = L.oneTask('Q10', l, i % 2 === 1, i); if (zuL(t)) check('Q10.' + t.giv.v, t, zuL, t.giv.v === 3 ? [t.ans.x, t.ans.y] : [t.ans.y]);
    const w = L.oneTask('L11', l, true, i); check('L11.' + w.giv.v, w, zuL, [w.ans.a === undefined ? w.ans.m : w.ans.a]);
    const r = S.oneTask('S5', l, i); if (zuS(r)) check('S5.' + r.ctx, r, zuS, [(r.giv.max + r.giv.min) / 2, (r.giv.max - r.giv.min) / 2]);
  }
  if (Object.keys(da).length !== 15) { bad++; console.log('FALSCH Skizzen fehlen: ' + Object.keys(da)); }
  return { name: 'Skizzen zu Sachaufgaben', count, bad };
};
