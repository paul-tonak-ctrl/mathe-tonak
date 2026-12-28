/* Verzeichnis aller Aufgabentypen für „Mein Bereich“ und die Erkennung (shared/scannen.js). Nur beim Bauen und im Test, nie im Browser.
   Die Vergleichswerte entstehen aus den Aufgaben, die die Generatoren selbst erzeugen, und aus den Stichwörtern in worte.js.
   Ein neues Thema erscheint von allein, wenn es wie die neueren Themen types mit id, name und choice hat. */
const MTX = require('../shared/scannen.js'), WORTE = require('./worte.js'), THEMEN = require('../themen.js');
const fs = require('fs'), path = require('path');

/* Ältere Themen ohne types: Typen und Einstellungen von Hand. Lineare und quadratische Funktionen (#3) wiederholen Klasse 8 und 9:
   Was es dort schon gibt, hat w: 1. Es steht in der eigenen Liste und in der Suche, die Erkennung schlägt es nicht vor, sonst gäbe es zu jeder Aufgabe zwei gleiche Vorschläge. */
const ALT = {
  gleichungen: M => M.VERF.slice(1).map((v, i) => ({ id: v, name: M.NAMES[v], s: { v: i + 1, tr: false, c: 0, fmt: 0, w: v === 'I' ? 2 : 0 } })),
  'gleichungen-loesen': M => ALT.gleichungen(M).map(x => ({ ...x, w: 1 })),        // dieselben Aufgaben wie in Klasse 10, Nullstellen von Parabeln gibt es in #8
  terme: M => M.TT.TYPES.map((t, i) => ({ id: t.id, name: t.name, s: { b: 0, c: 0, fmt: 0, tp: 0, ty: i + 1 } })),
  'trig-funktionen': M => M.TYPES.map((t, i) => ({ id: t.id, name: t.name, s: { sp: 0, c: 0, ty: i + 1 } })),
  funktionen: M => M.TYPES.map((t, i) => ({ id: t.id, name: t.name, w: !['L9p', 'L9n', 'L10', 'L11'].includes(t.id), gibt: d => M.gibt(t.id, d), s: { art: t.id[0] === 'Q' ? 2 : 1, sp: i < M.ALT ? 0 : 3, tr: false, c: t.id === 'L17' || t.id === 'L23' ? 2 : 0, ty: i + 1 } }))
};
/* Auftrag und Aufgabe eines Blatts als Text */
function texte(sheet) {
  if (sheet.groups) return sheet.groups.flatMap(g => g.items.map(x => [g.txt || (g.title && !x.typ ? g.title : ''), x.q || '', x.tab ? 'Wertetabelle' : ''].join('\n').trim()));
  return sheet.tasks.flatMap(t => t.items ? t.items.map(x => t.title + '\n$' + x.q + '$') : [(t.kind === 'f' ? 'Berechne die Nullstellen der Funktion.' : 'Löse die Gleichung.') + '\n$' + t.tex + '$']);
}
const RUNDEN = 6;       // Blätter je Typ und Stufe als Vergleich
function bauen({ beispiele } = {}) {
  const V = { themen: [], typen: [] }, P = [], B = [];
  for (const t of THEMEN.alle().filter(t => t.fertig)) {
    const M = require('../themen/' + t.slug + '/gen.js'), dir = path.join(__dirname, '..', 'themen', t.vorlage || t.slug), app = fs.readFileSync(path.join(dir, 'app.html'), 'utf8');
    const L = M.types ? M.types.filter(x => !x.aus).map(x => ({ id: x.id, name: x.name, z: M.KERN || M.types.some(y => y.kern) ? !x.kern : false, x: !!x.nurExperte, s: { choice: x.choice, tr: false, c: 0 } })) : ALT[t.slug] && ALT[t.slug](M);
    if (!L) throw Error(t.titel + ': Aufgabentypen für „Mein Bereich“ fehlen (ALT in verzeichnis.js)');
    // Name der gespeicherten Einstellungen, daran hängt die Merkliste der Themenseite
    const merk = (/MERK='([^']+)'/.exec(app) || /MERK=[^;]*:'([^']+)'/.exec(app) || /localStorage\.getItem\('([^']+)'\)/.exec(app))[1] + (t.vorlage ? '-' + t.id : '') + '-merkliste';
    const th = { id: t.id, klasse: t.klasse, slug: t.slug, titel: t.titel, ver: t.version, merk, ...(t.bereich === 'Grundlagen' ? { ab: 8 } : {}) };        // Grundlagen: Wiederholung ab Klasse 8
    if (M.MAXWAHL) {
      const code = +M.encode({ choice: 0, wahl: M.REIHENFOLGE.slice(0, 1), d: 0, tr: false, c: 0, seed: 0 }), zwei = +M.encode({ choice: 0, wahl: M.REIHENFOLGE.slice(1, 2), d: 0, tr: false, c: 0, seed: 0 });
      const v = zwei - code, W = v / 24;                                  // Abstand zweier Auswahlen = 24 Einstellungen mal Varianten
      Object.assign(th, { max: M.MAXWAHL, kern: M.REIHENFOLGE.length, wahl: { art: code ? 'bits' : 'nummer', v: W } });
    }
    V.themen.push(th);
    for (const x of L) {
      const n = [0, 1, 2].map(d => { if (x.x && d < 2 || x.gibt && !x.gibt(d)) return null; try { return +M.encode({ ...x.s, d, seed: 0 }); } catch (e) { return null; } });
      V.typen.push({ t: V.themen.length - 1, id: x.id, name: x.name, n, v: M.NVAR && x.s.ty > M.ALT ? M.NVAR : M.VAR, ...(x.z ? { z: 1 } : {}), ...(x.w ? { w: 1 } : {}), k: M.REIHENFOLGE ? M.REIHENFOLGE.indexOf(x.id) : -1, ...(M.MAXWAHL ? { a: M.types.findIndex(y => y.id === x.id) } : {}) });
      if (x.w) { P.push(null); B.push(''); continue; }
      const p = {}; let N = 0, bsp = '';
      n.forEach((c, d) => { if (c === null) return; for (let r = 0; r < RUNDEN; r++) {
        const T = texte(M.makeSheet(M.decode(String(c + r * 7).padStart(6, '0')))); if (d === Math.max(1, n.findIndex(c => c !== null)) && !r) bsp = MTX.glatt(T[0]).replace(/\s+/g, ' ').slice(0, 110);
        T.slice(0, 4).forEach(s => { N++; MTX.merkmale(s).forEach(m => { p[m] = (p[m] || 0) + 1; }); });
      } });
      for (const m in p) p[m] /= N;
      // Name und Stichwörter zählen wie eine eigene, gleich wichtige Quelle
      const h = {}, W = [x.name].concat((WORTE[t.id + '-' + x.id] || '').split('|').filter(Boolean)); W.forEach(s => MTX.merkmale(s).forEach(m => { h[m] = (h[m] || 0) + 1; }));
      for (const m in h) p[m] = Math.max(p[m] || 0, Math.min(1, .35 + h[m] / W.length));
      P.push(p); B.push(bsp);
    }
  }
  /* Gewicht: wie oft das Merkmal beim Typ vorkommt, mal wie selten es insgesamt ist */
  const df = {}; P.forEach(p => { for (const m in p || {}) df[m] = (df[m] || 0) + Math.min(1, p[m] * 1.5); });
  const idf = m => Math.log(P.filter(Boolean).length / df[m]), W = new Map();
  P.forEach((p, i) => { const l = Object.keys(p || {}).filter(m => p[m] >= .12).map(m => [m, Math.round(10 * Math.sqrt(p[m]) * idf(m) ** 1.2)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 30); V.typen[i].g = l.flatMap(([m, g]) => { if (!W.has(m)) W.set(m, W.size); return [W.get(m), g]; }); });
  V.w = [...W.keys()]; V.h = V.w.map(m => Math.round(10 * idf(m) ** 1.2));
  if (beispiele) V.beispiele = B;
  return V;
}
module.exports = { bauen, texte, RUNDEN };
