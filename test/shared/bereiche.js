// Reiter Klassenarbeit und Mein Bereich, Themensuche, zuletzt geöffnete Blätter, Animationsseite, Für Eltern
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '../../src'), lies = p => fs.readFileSync(path.join(src, p), 'utf8');
const X = require('../../src/shared/scannen.js'), S = require('../../src/shared/suche.js'), L = require('../../src/shared/zuletzt.js'), A = require('../../src/animationen/liste.js'), T = require('../../src/themen.js').alle();
module.exports = () => {
  let count = 0, bad = 0; const ok = (b, s) => { count++; if (!b) { bad++; console.log('FEHLER Bereiche:', s); } };
  const V = require('../../src/mein-bereich/verzeichnis.js').bauen({}), K = i => X.kennung(V, i), nr = new Map(V.typen.map((_, i) => [K(i), i]));

  /* Suche: Alltagswörter führen zu Typen, die es gibt. Links die Eingabe, rechts muss unter den ersten drei stehen (T: Thema) */
  S.ALLTAG.forEach(a => a.k.forEach(k => ok(nr.has(k), `Suche: ${k} gibt es nicht`)));
  for (const [q, soll] of [['Nullstellen', '7-LF29 8-E01 8-E02 6-F09 8-E09 8-F10'], ['nulstelen', '7-LF29 8-E04 6-F09'], ['pq-Formel', '8-E07 1-P'], ['Mitternachtsformel', '8-E07'], ['Handytarif', '7-LF74'], ['Zinsen', '6-B11'], ['Kettenregel', '10-D51'], ['Sinussatz', '4-C02 4-C03'],
    ['Klammern auflösen', '2-T3'], ['Wendepunkt', '11-D02'], ['Hochpunkt', '11-C02'], ['logaritmus', '6-F03'], ['Steigung', '7-LF32 7-LF31'], ['Brüche', '2-T1'], ['Gerade durch zwei Punkte', '7-LF47'], ['Tangens', '4-B01 4-B02'], ['Punktprobe', '7-LF25 8-A09'],
    ['Gleichungssystem', 'T9'], ['Pythagoras', 'Tpythagoras'], ['Volumen', 'Tkugel Tquader Tprismen Tpyramiden'], ['Prozent', 'Tprozentrechnung'], ['Ableitungen', 'T10'], ['Parabel', 'T8'], ['Terme', 'T2']]) {
    const r = S.finde(q, V, T), da = r.typen.slice(0, 3).map(K).concat(r.themen.map(t => 'T' + (t.id || t.slug)));
    ok(soll.split(' ').some(k => da.includes(k)), `Suche „${q}“: ${da}`);
  }
  V.typen.forEach((t, i) => ok(S.finde(t.name, V, T, 20).typen.some(j => V.typen[j].name === t.name), `Suche findet „${t.name}“ (${K(i)}) nicht`));
  T.forEach(t => ok(S.finde(t.titel, V, T).themen.some(x => x === t), `Suche findet das Thema „${t.titel}“ nicht`));
  for (const q of ['', '  ', 'xyzzy', 'Mathe', '<b>', '((', '😀', 'a'.repeat(500)]) { const r = S.finde(q, V, T); ok(!r.typen.length && !r.themen.length, `Suche „${q.slice(0, 9)}“ sollte nichts finden`); }
  ok(S.abstand('nulstelle', 'nullstelle', 2) === 1 && S.abstand('stiegung', 'steigung', 2) === 1 && S.abstand('abc', 'abcdef', 2) > 2, 'Abstand zweier Wörter');

  /* Zuletzt geöffnete Blätter */
  let l = []; for (let i = 0; i < 12; i++) l = L.setze(l, '1-' + String(i).padStart(6, '0'), 'Übung', 'Basis', 1000 + i);
  ok(l.length === L.MAX && l[0][0] === '1-000011', 'höchstens acht, neuestes vorne'); l = L.setze(l, '1-000007', 'Übung', 'Basis', 5000); ok(l.length === L.MAX && l[0][0] === '1-000007' && l.filter(x => x[0] === '1-000007').length === 1, 'dasselbe Blatt nur einmal');
  for (const s of [null, '', '{', '5', '{}', '[null,3,["x"],["1-000001",2,"",1],["<b>","a","b",1]]']) ok(L.lese(s).length === 0, 'kaputter Speicher: ' + s);
  for (const n of ['8b-1567491073', '6b-0904860760', '10-123456']) ok(L.lese(JSON.stringify([[n, 'a', '', 1]])).length === 1, n);
  const z = (t, m, h) => new Date(2026, m - 1, t, h).getTime(); ok(L.wann(z(25, 12, 0), z(25, 12, 23)) === 'heute' && L.wann(z(24, 12, 23), z(25, 12, 0)) === 'gestern' && L.wann(z(3, 12, 9), z(25, 12, 9)) === '3.12.' && L.wann(z(28, 3, 12), z(29, 3, 12)) === 'gestern', 'Datum');

  /* Jede Animation über einem Blatt steht auf der Seite „Animationen“, mit Satz, Bild und passendem Übungsblatt. Lineare und quadratische Funktionen (#3) haben dieselben wie Klasse 8 */
  const D = A.alle();
  for (const t of T.filter(t => t.fertig)) {
    const n = A.titel(t.slug), hat = fs.existsSync(path.join(src, 'themen', t.slug, 'anim.js')); ok(hat === n.length > 0, `${t.titel}: Animationen`);
    if (t.id === 3) { ok(JSON.stringify(n) === JSON.stringify(A.titel('lineare-funktionen')), '#3 hat andere Animationen als #7, in liste.js ergänzen'); continue; }
    ok(n.length === (A.LISTE[t.id] || []).length, `${t.titel}: ${n.length} Animationen, in liste.js stehen ${(A.LISTE[t.id] || []).length}`);
  }
  D.forEach(x => { ok(x.satz && /[.?]$/.test(x.satz) && x.satz.length < 100, x.titel + ': Satz'); ok(nr.has(x.typ) && V.themen[V.typen[nr.get(x.typ)].t].id === x.t.id, `${x.titel}: ${x.typ}`); ok(/M[\d.]/.test(x.bild) && !/NaN|Infinity/.test(x.bild), x.titel + ': Bild'); });
  const H = A.html(V, '../'); ok(D.length >= 27 && (H.match(/\?film=/g) || []).length === D.length, 'Animationsseite');
  // jede Nummer hinter „Dazu üben“ öffnet genau den Typ
  for (const m of H.matchAll(/data-a="[^"]*\?nr=(\d+)[a-z]?-" data-n="(\d+) (\d+)"/g)) { const t = T.find(t => t.id === +m[1]), M = require('../../src/themen/' + t.slug + '/gen.js'); for (const n of [0, m[3] - 1]) ok(!!M.decode(String(+m[2] + n).padStart(6, '0')), `Dazu üben: ${m[1]}-${+m[2] + n}`); }

  /* Reiter: überall dieselben drei, höchstens zwei Platzhalter je Reiter, und sie stehen unter dem, was schon geht */
  for (const p of ['start', 'klassenarbeit', 'mein-bereich', 'animationen', 'eltern']) {
    const h = lies(p + '/index.html'), nav = /<nav class="reiter"[^>]*>(.*?)<\/nav>/.exec(h);
    ok(nav && [...nav[1].matchAll(/>([^<]+)<\/a>/g)].map(m => m[1]).join('|') === 'Übungsblätter|Klassenarbeit|Mein Bereich', p + ': Reiter'); ok(p === 'eltern' || /eltern\/">Für Eltern/.test(h), p + ': Link „Für Eltern“');
    const n = (h.match(/<span>in Arbeit<\/span>/g) || []).length; ok(n === (p === 'klassenarbeit' || p === 'mein-bereich' ? 2 : 0), `${p}: ${n} Platzhalter`);
    if (n) ok(h.indexOf('class="bald"') > h.lastIndexOf('class="kt"'), p + ': Platzhalter stehen unten'); ok(!/https?:\/\/(?!www\.w3\.org)/.test(h), p + ': Adresse nach außen');
  }
  for (const t of T.filter(t => t.fertig)) ok(lies(`themen/${t.vorlage || t.slug}/app.html`).includes('/*@include shared/themenseite.js*/'), t.titel + ': themenseite.js fehlt');
  return { name: 'Klassenarbeit, Mein Bereich, Suche, Animationsseite', count, bad };
};
