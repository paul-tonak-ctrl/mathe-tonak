// Mein Bereich: Text zerlegen, Aufgabentypen erkennen, Antwort der KI prüfen, Blattnummern öffnen genau die gewählten Typen
const fs = require('fs'), path = require('path');
const X = require('../../src/shared/scannen.js'), D = require('../../src/mein-bereich/verzeichnis.js'), WORTE = require('../../src/mein-bereich/worte.js');
module.exports = () => {
  let count = 0, bad = 0; const ok = (b, s) => { count++; if (!b) { bad++; console.log('FEHLER Mein Bereich:', s); } }, gleich = (a, b, s) => ok(JSON.stringify(a) === JSON.stringify(b), `${s}: ${JSON.stringify(a)}`);
  const V = D.bauen({ beispiele: true }), K = i => X.kennung(V, i), nr = new Map(V.typen.map((_, i) => [K(i), i]));
  ok(nr.size === V.typen.length, 'Kennungen doppelt'); ok(V.typen.length > 280, 'zu wenige Aufgabentypen');
  for (const k in WORTE) ok(nr.has(k), `Stichwörter zu ${k}: diesen Typ gibt es nicht`);

  /* Die Merkliste ist dieselbe wie auf der Themenseite */
  for (const [id, merk] of [[8, 'mathe-tonak-quadratisch9-2-merkliste'], [9, 'mathe-tonak-lgs-3-merkliste'], [6, 'mathe-tonak-exponential10-2-merkliste']]) gleich(V.themen.find(t => t.id === id).merk, merk, 'Merkliste #' + id);
  ok(new Set(V.themen.map(t => t.merk)).size === V.themen.length, 'zwei Themen mit derselben Merkliste');
  const VOR = id => require('../../src/themen.js').alle().find(t => t.id === id).vorlage;
  for (const t of V.themen) ok(require('../../src/seite.js')({ slug: VOR(t.id) || t.slug }).includes("'" + t.merk.replace(VOR(t.id) ? `-${t.id}-merkliste` : /-merkliste$/, '') + "'"), `${t.titel}: ${t.merk} passt nicht zur Themenseite`);

  /* Jede Nummer öffnet den richtigen Typ in der richtigen Stufe */
  const M = V.themen.map(t => require('../../src/themen/' + t.slug + '/gen.js'));
  const code = n => n.split('-')[1], zu = n => V.themen.findIndex(t => t.id === parseInt(n));
  V.typen.forEach((t, i) => t.n.forEach((c, d) => { if (c === null) return; for (const z of [0, .5, .999]) {
    const n = X.nummer(V, [i], d, z), s = M[t.t].decode(code(n)), S = s && M[t.t].makeSheet(s); ok(zu(n) === t.t && s && s.d === d && S, `${K(i)} Stufe ${d}: ${n}`); if (!s) continue;
    if (M[t.t].types) ok(s.choice === M[t.t].types.find(x => x.id === t.id).choice, `${n} öffnet nicht ${t.name}`);
    else if (s.ty !== undefined) { const L = M[t.t].TT && t.id[0] === 'T' ? M[t.t].TT.TYPES : M[t.t].TYPES; ok(L[s.ty - 1].id === t.id, `${n} öffnet nicht ${t.name}`); }
    else ok(M[t.t].VERF[s.v] === t.id, `${n} öffnet nicht ${t.name}`);
  } }));
  V.themen.forEach((th, n) => { if (!th.wahl) return;
    const L = V.typen.map((_, i) => i).filter(i => V.typen[i].t === n && X.sammelbar(V, i) && V.typen[i].k >= 0); ok(L.length === th.kern, th.titel + ': Kernliste');
    // auch mit Zusatztypen: Nummer hin und zurück, genau die gewählten Typen stehen auf dem Blatt
    const Z = V.typen.map((_, i) => i).filter(i => V.typen[i].t === n);
    for (let r = 0; r < 300; r++) { const d = r % 3, da = Z.filter(i => V.typen[i].n[d] !== null), T = da.map((i, j) => [(j * 7919 + r * 104729 + j * j * r) % 1009, i]).sort((a, b) => a[0] - b[0]).slice(0, 2 + r % (th.max - 1)).map(x => x[1]), x = X.nummer(V, T, d, (r % 100) / 100), s = M[n].decode(code(x)), soll = T.map(i => V.typen[i].id).sort().join();
      ok(s && s.d === d && M[n].encode(s) === code(x) && [...s.wahl].sort().join() === soll, `${x} enthält nicht genau ${soll}`); if (!s) continue;
      const S = M[n].makeSheet(s); ok(S.code === code(x) && [...new Set(S.groups.map(g => g.typ))].sort().join() === soll && S.groups.every(g => g.items.length === 2 && g.items.every(t => t.q && t.sol.length)), `Blatt ${x}`); }
    ok(M[n].decode('9999999999999') === null, th.titel + ': ungültige Nummer');
    for (let r = 0; r < 400; r++) { const k = 2 + r % (th.max - 1), T = L.map((i, j) => [(j * 7919 + r * 104729 + j * j * r) % 1009, i]).sort((a, b) => a[0] - b[0]).slice(0, k).map(x => x[1]), x = X.nummer(V, T, r % 3, (r % 100) / 100), s = M[n].decode(code(x));
      ok(s && s.d === r % 3 && JSON.stringify([...s.wahl].sort()) === JSON.stringify(T.map(i => V.typen[i].id).sort()), `${x} enthält nicht genau ${T.map(K)}`); }
  });

  /* Gemeinsame Blätter: jeder Typ genau einmal, höchstens max je Blatt, nie einer allein */
  V.themen.forEach((th, n) => { const A = V.typen.map((_, i) => i).filter(i => V.typen[i].t === n), K = A.filter(i => X.sammelbar(V, i)); if (!th.wahl) { gleich(X.blaetter(V, A), [], th.titel + ': keine gemeinsamen Blätter'); return; }
    for (let m = 0; m <= K.length; m++) { const B = X.blaetter(V, K.slice(0, m).concat(A.filter(i => !K.includes(i)))); gleich(B.flat().sort((a, b) => a - b), m < 2 ? [] : K.slice(0, m).sort((a, b) => a - b), `${th.titel}: ${m} Kerntypen`); ok(B.every(b => b.length > 1 && b.length <= th.max), `${th.titel}: ${m} Kerntypen, Größe der Blätter`); } });

  /* Zerlegen */
  const teile = s => X.teile(s).map(a => [a.nr, a.teile.length]);
  gleich(teile('Mathe 9b   Name: ____\n1. Berechne.\na) x² = 4\nb) x² = 9\n2) Zeichne den Graphen.\nAufgabe 3: Löse die Gleichung.'), [['1', 2], ['2', 1], ['3', 1]], 'nummerierte Aufgaben');
  gleich(teile('Nullstellen berechnen\nScheitelpunkt ablesen\nParabeln zeichnen'), [['', 1], ['', 1], ['', 1]], 'Themenliste'); gleich(teile('pq-Formel, Scheitelpunktform und Schnittpunkte'), [['', 1], ['', 1], ['', 1]], 'Themen mit Komma'); gleich(teile('  \n '), [], 'leer');
  ok(!X.teile('Name: Alex\n1. Löse x² = 4.').some(a => /Alex/.test(a.text)), 'Kopfzeile gehört nicht zur Aufgabe');
  gleich(X.glatt('$x^{2} - \\frac{1}{2}x$').replace(/\s/g, ''), 'x^2-1/2x', 'LaTeX'); gleich(X.glatt('x² − 4·x'), 'x^2 - 4*x', 'Hochzeichen');

  /* Fremd formulierte Aufgaben: so viele müssen mindestens stimmen. Satz 4 wurde nur gemessen (beim ersten Mal 38 von 42), nicht abgestimmt */
  for (const [datei, min] of [['fremde-aufgaben', 60], ['fremde-aufgaben-2', 40], ['fremde-aufgaben-3', 37], ['fremde-aufgaben-4', 38], ['fremde-aufgaben-5', 17], ['fremde-aufgaben-6', 21], ['fremde-aufgaben-7', 15], ['fremde-aufgaben-8', 17], ['fremde-aufgaben-9', 12], ['fremde-aufgaben-10', 14], ['fremde-aufgaben-11', 14], ['fremde-aufgaben-12', 21]]) {
    const F = require('../daten/' + datei + '.js'); let gut = 0, irre = 0;
    for (const [kl, t, soll] of F) { soll.split(' ').filter(Boolean).forEach(k => ok(nr.has(k), `${datei}: ${k} gibt es nicht`)); const l = X.erkenne('1. ' + t, V, kl)[0], u = l && l.typen[0], g = soll ? !!u && soll.split(' ').includes(K(u.typ)) : !u; if (g) gut++; else if (u && u.sicher) irre++; }
    ok(gut >= min, `${datei}: nur ${gut} von ${F.length} erkannt, mindestens ${min}`); ok(irre <= 1, `${datei}: ${irre} falsche Zuordnungen gelten als sicher`);
  }
  /* Mehrere Aufträge in einer Aufgabe. B wurde nur gemessen (beim ersten Mal 23 von 27, nichts Falsches), nicht abgestimmt */
  for (const [satz, min] of [['A', 30], ['B', 23]]) { let da = 0, falsch = 0;
    for (const [kl, t, S] of require('../daten/kombinierte-aufgaben.js')[satz]) { S.join(' ').split(' ').forEach(k => ok(nr.has(k), `Kombiniert: ${k} gibt es nicht`)); const u = X.erkenne('1. ' + t, V, kl)[0].typen.map(x => K(x.typ)); da += S.filter(s => u.some(x => s.split(' ').includes(x))).length; falsch += u.filter(x => !S.some(s => s.split(' ').includes(x))).length; }
    ok(da >= min, `Kombinierte Aufgaben ${satz}: nur ${da} erkannt, mindestens ${min}`); ok(falsch <= 1, `Kombinierte Aufgaben ${satz}: ${falsch} falsche Typen`); }
  /* Eigene Blätter mit anderen Zahlen als im Verzeichnis. Wiederholung (w) gibt es schon in Klasse 8 oder 9, sie wird nie vorgeschlagen */
  let g = 0, n = 0, f = 0; V.typen.forEach((t, i) => t.n.forEach(c => { if (c === null) return; const T = D.texte(M[t.t].makeSheet(M[t.t].decode(String(c + 101 % t.v).padStart(6, '0'))))[0], a = X.erkenne('1. ' + T, V, V.themen[t.t].klasse)[0], u = a && a.typen[0]; if (a) a.typen.forEach(x => [x.typ, ...x.auch].forEach(j => ok(!V.typen[j].w, K(j) + ' ist Wiederholung und wird vorgeschlagen'))); if (t.w) return; n++; if (u && u.typ === i) g++; else if (u && u.sicher) f++; }));
  ok(g / n > .9, `eigene Blätter: nur ${g} von ${n} erkannt`); ok(f / n < .04, `eigene Blätter: ${f} von ${n} falsch und trotzdem sicher`);
  for (const s of ['Untersuche die Funktion.', 'Löse die Gleichung.', 'Bestimme die Lösungsmenge.', 'Vereinfache.']) ok(!X.erkenne('1. ' + s, V, 10)[0].typen.length, `„${s}“ sagt nichts über den Aufgabentyp`);
  ok(X.erkenne('1. Berechne das Volumen des Zylinders.', V, 10)[0].fehlt, 'Volumen gibt es noch nicht'); ok(!X.erkenne('1. Leite ab: f(x) = x²', V, 9)[0].typen.some(u => V.themen[V.typen[u.typ].t].klasse === '11-12'), 'Klasse 9 bekommt nichts aus Klasse 11');

  /* Antwort der KI: nur bekannte Kennungen, nur Text */
  const e7 = nr.get('8-E07');
  gleich(X.ausKI({ aufgaben: [{ nr: 1, text: 'Berechne', typen: [{ typ: '8-E07', sicher: true, stufe: 2, auch: ['8-E03', '99-X', '8-E07'] }, { typ: 'erfunden' }, { typ: '8-E07' }] }] }, V), [{ nr: '1', text: 'Berechne', typen: [{ typ: e7, sicher: true, auch: [nr.get('8-E03')], d: 2 }] }], 'Antwort der KI');
  for (const s of [null, 5, 'x', {}, [], [null], [{}], { aufgaben: 'x' }, [{ typen: [null, 3, {}] }]]) gleich(X.ausKI(s, V), [], 'kaputte Antwort ' + JSON.stringify(s));
  gleich(X.uebersicht([{ nr: '1', typen: [{ typ: 5, an: false }, { typ: 7, an: true }] }, { nr: '2', typen: [{ typ: 5, an: true }] }, { nr: '2', typen: [{ typ: 5, an: false }] }, { nr: '', typen: [{ typ: 9, an: false }] }]), [{ typ: 5, an: true, nr: ['1', '2'] }, { typ: 7, an: true, nr: ['1'] }, { typ: 9, an: false, nr: [] }], 'Übersicht: jeder Typ einmal');
  V.typen.forEach((t, i) => ok(t.w || V.beispiele[i].length > 10, K(i) + ': Beispielaufgabe für die Übersicht fehlt'));
  const P = X.auftrag(V, 9); ok(P.includes('8-E07') && !P.includes('6-F08') && Buffer.byteLength(X.auftrag(V, '11-12')) < 200000, 'Auftrag an die KI');

  /* Die Website schickt nichts weg, die private Fassung ist nicht im Git */
  const S = ['klassenarbeit/scan.js', 'mein-bereich/gemeinsam.js', 'mein-bereich/liste.js', 'mein-bereich/seite.js', 'shared/suche.js', 'shared/zuletzt.js', 'shared/themenseite.js'].map(f => fs.readFileSync(path.join(__dirname, '../../src', f), 'utf8')).join('\n'); ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(S), 'Mein Bereich darf nichts verschicken');
  { const alle = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? alle(path.join(d, e.name)) : [path.join(d, e.name)]), wer = alle(path.join(__dirname, '../../src')).filter(f => /\.(js|html)$/.test(f) && !/[\\/]vorschau[\\/]/.test(f) && /supabase\.co|\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(fs.readFileSync(f, 'utf8'))).map(f => path.basename(f)).sort(); gleich(wer.filter(f => !['feedback.js', 'konto.js', 'lokal.js', 'sheet.js'].includes(f)), [], 'Nur shared/konto.js und shared/feedback.js dürfen etwas verschicken');   // lokal.js kommt nie auf die Website, sheet.js holt nur eigene Schriften
    ok(!/sb_secret_|sk-or-/.test(alle(path.join(__dirname, '../../src')).filter(f => /\.(js|html)$/.test(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n')), 'geheimer Key in src/'); }
  return { name: 'Mein Bereich', count, bad };
};
