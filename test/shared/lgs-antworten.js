// Prüft Lineare Gleichungssysteme am Bildschirm: Antworten, Tipps, Testzusammenstellung und den Bereich „Verstehen“.
// Die richtigen Antworten werden hier neu berechnet: aus dem gedruckten System, bei Sachaufgaben aus den Zahlen im Text.
const M = require('../../src/themen/lgs/gen.js'), V = require('../../src/themen/lgs/verstehen.js');
const I = require('../../src/shared/eintippen.js'), Q = require('../../src/themen/lgs/antworten.js');
const katex = require('../../docs/katex/katex.min.js');
module.exports = function () {
  let count = 0, bad = 0;
  const ok = (b, ...m) => { count++; if (!b) { bad++; if (bad < 25) console.log('FEHLER Gleichungssysteme am Bildschirm', ...m); } };
  const gut = new Set, tex = s => String(s).split('\n').forEach(z => {
    if (gut.has(z)) return; gut.add(z); const p = z.split('$'); ok(p.length % 2 === 1, 'ungerade $', z);
    p.forEach((x, i) => { if (i % 2) try { katex.renderToString(x, { throwOnError: true }); } catch (e) { ok(false, e.message, z); } });
    ok(z.trim() && !/undefined|NaN|\[object|beseitig/.test(z), 'Text', z);
  });

  /* Verstehen: jede Zeile der Lösung hat einen Satz, das Ende ist erreichbar */
  const kern = [];
  for (let b = 1; b < 6; b++) for (const id of V.typen(b)) {
    kern.push(id); ok(M.byId[id].block === b, id, 'Bereich');
    for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let s = 0; s < 300; s++) {
      const t = V.eine(id, d, tr, s), L = V.schritte(t);
      ok(t.typ === id && L.length && L[L.length - 1].bis === t.sol.length && L.every((x, i) => x.satz && x.bis > (i ? L[i - 1].bis : 0)), id, d, 'Zeile ohne Satz', t.sol, L);
      L.forEach(x => tex(x.satz));
      if (id === 'B1') ok(L.at(-1).bild === 2 || L.at(-1).bild === undefined, id, 'Bild', L);
    }
  }
  ok(kern.join() === M.KERN.join(), 'Verstehen: alle Kerntypen', kern);
  V.PLAN.forEach(p => { [p.f, p.s, p.k].forEach(tex); ok(M.byId[p.typ].kern, p.typ); });
  /* Überblick: Das kürzeste Verfahren wird hier aus dem gedruckten System neu bestimmt */
  let z = 1; const rnd = () => (z = z * 48271 % 2147483647) / 2147483647, da = new Set();
  const kurz = q => {
    const g = q.split('\n').map(x => /^II? \$(.*)\$$/.exec(x)).filter(Boolean).map(m => m[1]), auf = g.map(e => (/^([xy])=/.exec(e) || [])[1]);
    if (auf[0] && auf[0] === auf[1]) return 0;
    if (auf[0] || auf[1]) return 1;
    const zahl = (e, v) => { const m = new RegExp('([+-]?\\d*)' + v).exec(e.split('=')[0]); return m ? /\d/.test(m[1]) ? +m[1] : m[1] === '-' ? -1 : 1 : 0; };
    const p = ['x', 'y'].map(v => g.map(e => zahl(e, v)));
    return p.some(([a, b]) => a && a === -b) ? 2 : p.some(([a, b]) => a && a === b) ? 3 : 4;
  };
  for (let i = 0; i < 900; i++) {
    const x = V.frage(i % 3, rnd); da.add(x.r); tex(x.q); ok(kurz(x.q) === x.r, 'Überblick: kürzestes Verfahren', x.q, x.r);
    V.PLAN.forEach((p, g) => { const a = V.antwort(x, g); ok(a.ok === (g === x.r), 'Überblick'); tex(a.text); });
  }
  ok(da.size === V.PLAN.length, 'Überblick: ein Verfahren kommt nie vor', [...da]);

  /* Gleichungen lesen */
  const nah = (a, b) => Math.abs(a - b) < 1e-9, prop = (p, q) => nah(p[0] * q[1], p[1] * q[0]) && nah(p[0] * q[2], p[2] * q[0]) && nah(p[1] * q[2], p[2] * q[1]);
  [['2x+3y=12', [2, 3, 12]], ['y = 3x', [3, -1, 0]], ['I: x + y = 8', [1, 1, 8]], ['II 4y=2x+6', [-2, 4, 6]], ['5·x+10·y=70 €', [5, 10, 70]], ['2(x+1)=y', [2, -1, -2]], ['x/2+y=3', [.5, 1, 3]], ['0,5x−y=1', [.5, -1, 1]], ['12=x+y', [1, 1, 12]], ['x=4', [1, 0, 4]], ['3*x-2*y=-1', [3, -2, -1]]]
    .forEach(([t, r]) => { const e = Q.gleichung(t); ok(e && prop(e.r, r), 'Gleichung', t, e); });
  ['', 'x+y', 'x+y=', 'x*y=6', 'x=y=3', '3=3', 'a+b=4', 'x+y=x+y', '2x+=3y', 'x^2=y', '1/x=y', 'alert(1)=x', 'Hühner=x'].forEach(t => ok(Q.gleichung(t) === null, 'dürfte keine Gleichung sein', t));

  /* Lösung neu bestimmen */
  const bruchz = s => s.replace(/\\tfrac\{(\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/\\cdot/g, '*');
  const sys = q => q.split('\n').map(z => /^II? \$(.*)\$$/.exec(z)).filter(Boolean).map(m => (Q.gleichung(bruchz(m[1])) || {}).r);
  const loese = ([p, q]) => { const D = p[0] * q[1] - p[1] * q[0]; return nah(D, 0) ? prop(p, q) ? 'unendlich viele Lösungen' : 'keine Lösung' : [(p[2] * q[1] - p[1] * q[2]) / D, (p[0] * q[2] - p[2] * q[0]) / D]; };
  const zahlen = q => (q.match(/\d+/g) || []).map(Number), anzahl = L => Array.isArray(L) ? 'genau eine Lösung' : L;
  const VIELE = ['keine Lösung', 'genau eine Lösung', 'unendlich viele Lösungen'], jn = b => b ? 'Ja' : 'Nein';
  const erf = (R, p) => { const [a, b] = R.map(r => nah(r[0] * p[0] + r[1] * p[1], r[2])); return a && b ? 'beide' : a ? 'nur I' : b ? 'nur II' : 'keine'; };
  /* Gleichungen einer Sachaufgabe nur aus dem Text */
  const WERT = [[/Dreiräder/, 2, 3], [/Kaninchen/, 2, 4], [/Vierertische/, 2, 4], [/Geldscheine/, 5, 10]];
  const ausText = q => {
    const k = /Kinderkarte kostet (\d+) €, eine Erwachsenenkarte (\d+) €/.exec(q), [, a, b] = k ? [0, +k[1], +k[2]] : WERT.find(w => w[0].test(q)), n = +/(\d+)/.exec(q)[1], R = [[1, 1, n]], s = /(?:Zusammen haben sie|Zusammen sind sie|Zusammen bezahlt sie) (\d+)/.exec(q), m = /(?:haben|sind|kosten) zusammen (\d+) \S+ mehr(?: wert)? als/.exec(q), v = /(doppelt|dreimal) so viele (\S+)/.exec(q);
    if (s) R.push([a, b, +s[1]]);
    const erste = w => /^(Fahrr|H|Zwei|Kinder)/.test(w) || /^Scheine zu 5/.test(w);
    if (m) { const P = /Die ([^.]*?) (?:haben|sind|kosten) zusammen \d+ \S+ mehr/.exec(q)[1]; R.push(erste(P) ? [a, -b, +m[1]] : [-a, b, +m[1]]); }
    if (v) { const z = v[1] === 'doppelt' ? 2 : 3, P = q.slice(q.indexOf(v[0]) + v[1].length + 10); R.push(erste(P) ? [1, -z, 0] : [-z, 1, 0]); }
    return R;
  };
  const E = {
    A1: (t, R) => { const p = [...t.q.matchAll(/\((-?[^|()$]+)\|(-?[^()$]+)\)/g)].map(m => [m[1], m[2]].map(x => I.lies(bruchz(x)).v)), e = p.map(x => erf(R, x)); return p.length > 1 ? e : [e[0], jn(e[0] === 'beide')]; },
    B1: (t, R) => loese(R), C1: (t, R) => loese(R), C2: (t, R) => loese(R), C3: (t, R) => loese(R), C4: (t, R) => loese(R),
    B3: (t, R) => { const L = loese(R), n = anzahl(L); return [/Hat \S+ recht/.test(t.q) ? jn(n === VIELE[0]) : ['sind parallel', 'schneiden sich in einem Punkt', 'liegen aufeinander'][VIELE.indexOf(n)], n]; },
    D1: t => [['Gleichsetzen', 'Einsetzen', 'Addieren', 'Subtrahieren'][kurz(t.q)]],
    D3: (t, R) => { if (!/\$k\$/.test(t.q)) { const n = anzahl(loese(R)); return [['0 = andere Zahl', 'eine Variable', '0 = 0'][VIELE.indexOf(n)], n]; }
      const fall = k => anzahl(loese(t.q.split('\n').slice(1).map(z => Q.gleichung(bruchz(z.split('$')[1]).replace(/([+-]?)k/, (m, v) => v + '(' + k + ')')).r))), ziel = /unendlich viele Lösungen, /.test(t.q) ? VIELE[2] : VIELE[0]; let k = null; for (let i = -400; i <= 400; i++) if (fall(i) === ziel) { ok(k === null, 'k nicht eindeutig', t.q); k = i; } return [k, fall(k + 1)]; },
    E1: t => { const R = ausText(t.q); return /nur eine Gleichung/.test(t.q) ? [/Anzahl der \S+\.$/.test(t.q) ? R[0] : R[1]] : R; },
    E4: t => {
      const q = t.q, z = zahlen(q); if (/Wann kosten/.test(q)) { const m = [...q.matchAll(/(\d+) € \S+ und (\d+) € je/g)].map(m => [+m[1], +m[2]]), x = (m[1][0] - m[0][0]) / (m[0][1] - m[1][1]), N = [...q.matchAll(/(\S+ [AB])(?: nimmt)? \d+ €/g)].map(m => m[1]); return [x, m[0][0] + m[0][1] * x, N[m[0][1] < m[1][1] ? 0 : 1]]; }
      if (/rechteckig/.test(q)) return loese([[2, 2, z[0]], [1, -1, z[1]]]);
      if (/Kerzen/.test(q)) return loese([[1, 1, z[0]], [/dreimal/.test(q) ? 3 : 4, -1, 0]]);
      if (/Summe zweier/.test(q)) return loese([[1, 1, z[0]], [2, -1, z[1]]]);
      return loese(ausText(q)); }
  };
  ok(Object.keys(E).sort().join() === M.KERN.slice().sort().join() && Object.keys(Q.TYP).sort().join() === M.KERN.slice().sort().join(), 'Typ ohne Prüfung');
  const arten = {}, str = v => typeof v === 'number' ? String(v).replace('.', ',') : Array.isArray(v) ? v[0] + 'x+' + v[1] + 'y=' + v[2] : v;
  const lesbar = s => s.replace(/\+-/g, '-');
  for (const id of M.KERN) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let s = 0; s < 300; s++) {
    const t = Q.eine(id, d, tr, s * 7 + d), dd = id === 'D1' ? Math.min(d, 1) : d, A = Q.aufgabe(t), wo = id + dd + ' ' + t.q;
    tex(A.q); if (A.hinweis) tex(A.hinweis); ok(!/Begründe|Lege zuerst fest|undefined/.test(A.q), wo, 'Zusatzfrage steht noch da');
    const soll = E[id](t, sys(t.q)), W = soll.map(v => lesbar(str(v)));
    ok(A.felder.length === soll.length, wo, 'Feldzahl', soll);
    A.felder.forEach((f, i) => { ok(f.name && !/undefined|\$/.test(f.vor + f.name + (f.nach || '')), wo, 'Beschriftung', f); ok(I.lesbar({ felder: A.felder }, i, W[i]), wo, 'nicht lesbar', W[i]); if (f.opt) ok(f.opt.includes(W[i]) && new Set(f.opt).size === f.opt.length, wo, 'Auswahl', f.opt, W[i]); });
    const P = w => {
      const r = Q.pruefe(t, dd, tr, w === null ? null : 0, w || []);
      if (r.art) {
        arten[r.art] = (arten[r.art] || 0) + 1; [r.text, r.tipp, r.erkl, Q.ueben(t, dd, r.art)].forEach(tex);
        /* Hilfe nennt nie die Lösung: kein Paar, keine fertige Variable, keine richtige Auswahl */
        const hilfe = r.tipp + '\n' + r.erkl, zahl = soll.filter(v => typeof v === 'number');
        if (/^[BCE]/.test(id) && zahl.length > 1) {
          ok(!hilfe.includes('(' + zahl[0] + '|' + zahl[1] + ')') || zahl[0] === 8 && zahl[1] === 1, wo, 'Tipp nennt das Paar', hilfe);
          if (r.art === 'start' || r.art === 'sonst') zahl.forEach((v, i) => ok(!hilfe.includes('$' + 'xy'[i] + '=' + v + '$') || t.q.includes('$' + 'xy'[i] + '=' + v + '$'), wo, 'Tipp nennt einen Wert', hilfe));
        }
        if (id === 'E1') for (const m of hilfe.matchAll(/\$([^$]*[xy][^$]*=[^$]*)\$/g)) { const g = Q.gleichung(m[1]); ok(!g || !soll.some(v => prop(v, g.r)), wo, 'Tipp nennt die Gleichung', hilfe); }
      }
      return r;
    };
    ok(P(W).ok, wo, 'richtige Antwort abgelehnt', W, P(W));
    { const r = P(null); ok(!r.ok && r.art === 'start' && r.tipp !== r.erkl, wo, 'Start'); } ok(!P(W.map(() => '')).ok, wo, 'leer');
    if (typeof soll[0] === 'number') { ok(P([W[0] + '+0', ...W.slice(1)]).hinweis, wo, 'nicht ausgerechnet'); ok(P([(id === 'D3' ? 'k = ' : 'x = ') + W[0], ...W.slice(1)]).ok, wo, 'mit Variable'); }
    /* jede einzelne falsche Angabe wird bemerkt */
    A.felder.forEach((f, i) => {
      for (const x of f.opt ? f.opt.filter(o => o !== W[i]) : id === 'E1' ? [soll[i][0] + 'x+' + soll[i][1] + 'y=' + (soll[i][2] + 1), (soll[i][0] + 1) + 'x+' + soll[i][1] + 'y=' + soll[i][2]].map(lesbar) : [str(soll[i] + 1), str(-soll[i] || 5), str(soll[i] * 2 || 7)]) {
        const w = W.slice(); w[i] = x; const r = P(w); ok(!r.ok && !r.hinweis, wo, 'falsche Antwort akzeptiert', w);
        if (W.length > 1 && !(typeof soll[0] === 'number' && w[0] === W[1] && w[1] === W[0]) && !/^doppelt/.test(r.art)) ok(/stimmt schon|kürzeren/.test(r.text), wo, 'Rückmeldung', w, r);
      }
    });
    if (typeof soll[0] === 'number' && typeof soll[1] === 'number' && soll[0] !== soll[1]) ok(P([W[1], W[0], ...W.slice(2)]).art === 'tausch' || soll.length > 2, wo, 'vertauscht');
    if (id === 'E1') {
      const g = v => lesbar(v[0] * 3 + 'x+' + v[1] * 3 + 'y=' + v[2] * 3), um = v => lesbar(v[1] + 'y=' + v[2] + '+' + -v[0] + 'x');
      ok(P(soll.map(g)).ok && P(soll.map(um)).ok, wo, 'vervielfacht, umgestellt');
      if (W.length > 1) { ok(P(W.slice().reverse()).ok, wo, 'Reihenfolge'); ok(P([W[0], g(soll[0])]).art === 'doppelt', wo, 'doppelt'); }
      ok(P(W.map((w, i) => i ? w : 'x=3')).art === 'geloest', wo, 'gelöst');
    }
    /* typische Rechenfehler werden erkannt */
    if (id === 'C1') { const [p, q] = sys(t.q), j = /^\$?\d*y/.test(t.q.split('\n')[1].slice(2)) ? 0 : 1, a = p[j] / p[1 - j] - q[j] / q[1 - j], c = p[2] / p[1 - j] + q[2] / q[1 - j], u = c / a, w = [0, 0]; w[j] = u; w[1 - j] = 99; if (Number.isInteger(u) && !nah(u, soll[j])) ok(P(w.map(str)).art === 'seite', wo, 'Zahl falsch herübergebracht', w, P(w.map(str))); }
    if (id === 'C3' && !d) { const [p, q] = sys(t.q), j = p[0] === -q[0] && p[0] ? 1 : 0, u = (p[2] - q[2]) / (p[j] + q[j]), w = [99, 99]; w[j] = u; if (Number.isInteger(u) && !nah(u, soll[j])) ok(P(w.map(str)).art === 'rechts', wo, 'rechts subtrahiert', w, P(w.map(str))); }
  }
  Object.keys(Q.HILFE).forEach(a => { ok(Q.HILFE[a].length === 3, 'Hilfe unvollständig', a); Q.HILFE[a].forEach(tex); });
  /* gezielte Fehler */
  const such = (id, d, wenn) => { for (let s = 0; s < 3000; s++) { const t = Q.eine(id, d, false, s); if (wenn(t)) return t; } throw Error('keine Aufgabe ' + id); };
  const art = (t, d, w) => Q.pruefe(t, d, false, 0, w).art;
  let t = such('C2', 1, t => /^I \$y=-?\d*x\+/m.test(t.q)); { const [p, q] = sys(t.q), m = -p[0] / p[1], b = p[2] / p[1], u = (q[2] - b) / (q[0] + q[1] * m); ok(art(t, 1, [str(u), '99']) === 'klammer', 'Minusklammer', t.q, u); }
  t = such('E1', 1, t => /Beine/.test(t.q)); { const [r, s] = ausText(t.q); ok(art(t, 1, ['x+y=' + r[2], '4x+2y=' + s[2]]) === 'zuordnung', 'Beine vertauscht'); ok(art(t, 1, ['x+y=' + r[2], 'x+y=' + s[2]]) === 'ohnewert', 'ohne Beine'); }
  t = such('E1', 2, t => /doppelt/.test(t.q)); { const [r, s] = ausText(t.q); ok(art(t, 2, ['x+y=' + r[2], lesbar(s[1] + 'x+' + s[0] + 'y=0')]) === 'umgekehrt', 'doppelt umgekehrt', t.q); }
  t = such('E1', 2, t => /mehr/.test(t.q)); { const [r, s] = ausText(t.q); ok(art(t, 2, ['x+y=' + r[2], lesbar(s[0] + 'x+' + s[1] + 'y=' + -s[2])]) === 'umgekehrt', 'mehr umgekehrt', t.q); }
  t = such('B1', 1, t => t.graph.lines[0].m === 2 && t.v[0] !== 2); ok(art(t, 1, ['0', str(t.graph.lines[0].b)]) === 'geradeII', 'liegt nur auf I'); ok(art(such('E4', 0, () => true), 0, ['2,5', '99']) === 'ganz', 'halbe Anzahl');
  /* Verrechnen: b = Zahlen vor der Variable, die übrig bleibt, c = rechte Seiten, f = Faktoren, z = 1 addieren, -1 subtrahieren */
  const teil = t => { const [p, q] = sys(t.q), z = t.typ === 'C3' ? 1 : -1, j = [0, 1].find(i => p[i] && Math.abs(q[i]) === Math.abs(p[i]) * 2 && p[i] * q[i] * z < 0); return j === undefined ? null : { r: 1 - j, z, b: [p[1 - j], q[1 - j]], c: [p[2], q[2]] }; };
  const stelle = (T, u) => { const w = ['99', '99']; w[T.r] = str(u); return w; };
  for (const id of ['C3', 'C4']) for (const [a, wert] of [['seitemal', T => (T.c[0] + T.z * T.c[1]) / (2 * T.b[0] + T.z * T.b[1])], ['spalte', T => (2 * T.c[0] + T.z * T.c[1]) / (2 * T.b[0] - T.z * T.b[1])], ['teilen', T => 2 * T.c[0] + T.z * T.c[1]], ['vorz', T => -(2 * T.c[0] + T.z * T.c[1]) / (2 * T.b[0] + T.z * T.b[1])]]) {
    let n = 0; for (let k = 0; k < 600; k++) { const t = Q.eine(id, 1, false, k), T = teil(t), u = T && wert(T), v = loese(sys(t.q)); if (!T || !Number.isInteger(u) || v.includes(u) || !u) continue; n++; const x = art(t, 1, stelle(T, u)); ok(x === a || x === 'vorz' || arten[x] && x !== 'sonst', id, a, t.q, u, x); if (x === a) arten[a] = 1; }
    ok(n > 5, 'zu wenige Beispiele', id, a, n);
  }
  for (const a of Object.keys(Q.HILFE).concat('umgekehrt', 'zuordnung', 'ohnewert', 'guenstig', 'recht')) if (!['klammer', 'ganz', 'zuordnung', 'ohnewert', 'umgekehrt'].includes(a)) ok(arten[a], 'Fehlerart nie vorgekommen', a);

  /* Test: richtige Anzahl, gut gemischt, nichts doppelt, wiederholbar */
  for (let d = 0; d < 3; d++) for (const n of [3, 5, 8]) for (let s = 0; s < 80; s++) {
    const L = Q.testAufgaben(0, d, false, n, s), B = L.map(t => M.byId[t.typ].block); ok(L.length === n && B[0] === 3 && new Set(B).size === Math.min(n, 5), 'Bereiche gemischt', B);
    ok(new Set(L.map(t => t.typ + t.q)).size === n, 'doppelte Aufgabe'); ok(JSON.stringify(L) === JSON.stringify(Q.testAufgaben(0, d, false, n, s)), 'wiederholbar');
    for (let b = 1; b < 6; b++) { const l = Q.testAufgaben(b, d, false, n, s), T = Q.typen(b); ok(T.length && l.length === n && new Set(l.map(t => t.typ)).size === Math.min(n, T.length), 'Typen gemischt', b); }
    for (const id of M.KERN) { const l = Q.testAufgaben(id, d, false, n, s); ok(l.every(t => t.typ === id) && new Set(l.map(t => t.q)).size === n, 'ein Typ', id); }
  }
  return { name: 'Gleichungssysteme am Bildschirm', count, bad };
};
