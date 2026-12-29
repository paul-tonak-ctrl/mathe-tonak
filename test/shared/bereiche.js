// Reiter Klassenarbeit und Mein Bereich, Themensuche, zuletzt geöffnete Blätter, Animationsseite, Für Eltern
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '../../src'), lies = p => fs.readFileSync(path.join(src, p), 'utf8');
const X = require('../../src/shared/scannen.js'), S = require('../../src/shared/suche.js'), L = require('../../src/shared/zuletzt.js'), A = require('../../src/animationen/liste.js'), T = require('../../src/themen.js').alle();
module.exports = () => {
  let count = 0, bad = 0; const ok = (b, s) => { count++; if (!b) { bad++; console.log('FEHLER Bereiche:', s); } };
  const V = require('../../src/mein-bereich/verzeichnis.js').bauen({}), K = i => X.kennung(V, i), nr = new Map(V.typen.map((_, i) => [K(i), i]));

  /* Suche: Alltagswörter führen zu Typen, die es gibt. Links die Eingabe, rechts muss unter den ersten drei stehen (T: Thema) */
  const themen = new Set(T.map(t => 'T' + (t.id || t.slug)));
  S.ALLTAG.forEach(a => a.k.forEach(k => ok(k[0] === 'T' ? themen.has(k) : nr.has(k), `Suche: ${k} gibt es nicht`)));
  for (const [q, soll] of [['Nullstellen', '7-LF29 8-E01 8-E02 6-F09 8-E09 8-F10'], ['nulstelen', '7-LF29 8-E04 6-F09'], ['pq-Formel', '8-E07 1-P'], ['Mitternachtsformel', '8-E07'], ['Handytarif', '7-LF74'], ['Zinsen', '6-B11'], ['Kettenregel', '10-D51'], ['Sinussatz', '4-C02 4-C03'],
    ['Klammern auflösen', '2-T3'], ['Wendepunkt', '11-D02'], ['Randwerte', '11-C03'], ['Vorzeichenwechsel', '11-C02'], ['Hochpunkt', '11-C02'], ['logaritmus', '6-F03'], ['Steigung', '7-LF32 7-LF31'], ['Brüche', '2-T1'], ['Gerade durch zwei Punkte', '7-LF47'], ['Tangens', '4-B01 4-B02'], ['Punktprobe', '7-LF25 8-A09'],
    ['Gleichungssystem', 'T9'], ['Pythagoras', 'Tpythagoras'], ['Volumen', 'Tkugel Tquader Tprismen Tpyramiden'], ['Prozent', 'Tprozentrechnung'], ['Ableitungen', 'T10'], ['Parabel', 'T8'], ['Terme', 'T2']]) {
    const r = S.finde(q, V, T), da = r.typen.slice(0, 3).map(K).concat(r.themen.map(t => 'T' + (t.id || t.slug)));
    ok(soll.split(' ').some(k => da.includes(k)), `Suche „${q}“: ${da}`);
  }
  for (const [q, soll] of require('../daten/suche.js')) { const r = S.finde(q, V, T), da = r.typen.slice(0, 4).map(K).concat(r.themen.map(t => 'T' + (t.id || t.slug))); ok(soll.some(k => da.includes(k)), `Suche „${q}“: ${da}`); }
  V.typen.forEach((t, i) => ok(S.finde(t.name, V, T, 20).typen.some(j => V.typen[j].name === t.name), `Suche findet „${t.name}“ (${K(i)}) nicht`));
  T.forEach(t => ok(S.finde(t.titel, V, T).themen.some(x => x === t), `Suche findet das Thema „${t.titel}“ nicht`));
  for (const q of ['', '  ', 'xyzzy', 'Mathe', '<b>', '((', '😀', 'a'.repeat(500)]) { const r = S.finde(q, V, T); ok(!r.typen.length && !r.themen.length, `Suche „${q.slice(0, 9)}“ sollte nichts finden`); }
  ok(S.abstand('nulstelle', 'nullstelle', 2) === 1 && S.abstand('stiegung', 'steigung', 2) === 1 && S.abstand('abc', 'abcdef', 2) > 2, 'Abstand zweier Wörter');

  /* Suche nach Klassen: die eigene zuerst, dann nach Abstand. Wer in Klasse 7 „Funktion“ sucht, sieht die Oberstufe ganz zuletzt */
  const KL = require('../../src/themen.js').klassen.map(k => k.k), je = (q, k) => S.gruppen(q, V, T, KL, k), kl = t => String(V.themen[t.t].klasse);
  for (const k of KL) for (const q of ['Funktion', 'Nullstelle', 'Bruch', 'Prozent', 'Steigung', 'Winkel', 'Gleichung', 'x']) {
    const G = je(q, k), ab = i => Math.abs(i - KL.indexOf(k)); let vor = -1;
    G.forEach(g => { ok(g.weit === ab(KL.indexOf(g.k)) && g.weit >= vor, `Suche ${q} in ${k}: Reihenfolge`); vor = g.weit; ok(g.typen.length + g.themen.length > 0 && g.typen.length <= (g.weit ? 4 : 8), `Suche ${q} in ${k}: Anzahl`);
      ok(g.typen.every(i => kl(V.typen[i]) === String(g.k) && !(V.typen[i].w && KL.indexOf(k) < KL.indexOf(g.k))) && g.themen.every(t => String(t.klasse) === String(g.k)), `Suche ${q} in ${k}: falsche Klasse`); });
  }
  ok(je('Funktion', 7)[0].k === 8 && je('Funktion', 7).at(-1).k === '11-12' && je('Funktion', '11-12')[0].k === '11-12' && je('Nullstellen', 9)[0].k === 9 && je('Prozent', 7)[0].k === 7 && !je('xyzzy', 7).length, 'Suche nach Klassen');

  /* Favoriten */
  { const mem = {}; global.localStorage = { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
    for (let i = 0; i < 12; i++) L.favorit('1-' + String(i).padStart(6, '0'), 'Übung', 'Basis', true);
    ok(L.favoriten().length === 12 && L.istFavorit('1-000000') && !L.alle().length, 'Favoriten: mehr als acht'); L.favorit('1-000003', 'Übung', 'Basis', true); ok(L.favoriten().length === 12, 'Favorit nur einmal');
    L.favorit('1-000003', 'Übung', 'Basis', false); ok(!L.istFavorit('1-000003') && L.alle()[0][0] === '1-000003', 'Stern weg: Blatt steht wieder unter den letzten'); L.leere(); ok(L.favoriten().length === 11, 'Löschen lässt Favoriten stehen');
    mem[L.FAV] = '{kaputt'; ok(!L.favoriten().length, 'kaputte Favoriten'); delete global.localStorage; }

  /* Zuletzt geöffnete Blätter */
  let l = []; for (let i = 0; i < 12; i++) l = L.setze(l, '1-' + String(i).padStart(6, '0'), 'Übung', 'Basis', 1000 + i);
  ok(l.length === L.MAX && l[0][0] === '1-000011', 'höchstens acht, neuestes vorne'); l = L.setze(l, '1-000007', 'Übung', 'Basis', 5000); ok(l.length === L.MAX && l[0][0] === '1-000007' && l.filter(x => x[0] === '1-000007').length === 1, 'dasselbe Blatt nur einmal');
  for (const s of [null, '', '{', '5', '{}', '[null,3,["x"],["1-000001",2,"",1],["<b>","a","b",1]]']) ok(L.lese(s).length === 0, 'kaputter Speicher: ' + s);
  for (const n of ['8b-1567491073', '6b-0904860760', '10-123456']) ok(L.lese(JSON.stringify([[n, 'a', '', 1]])).length === 1, n);
  const z = (t, m, h) => new Date(2026, m - 1, t, h).getTime(); ok(L.wann(z(25, 12, 0), z(25, 12, 23)) === 'heute' && L.wann(z(24, 12, 23), z(25, 12, 0)) === 'gestern' && L.wann(z(3, 12, 9), z(25, 12, 9)) === '3.12.' && L.wann(z(28, 3, 12), z(29, 3, 12)) === 'gestern', 'Datum');

  /* Jede Animation über einem Blatt steht auf der Seite „Animationen“, mit Satz, Bild und passendem Übungsblatt. Lineare und quadratische Funktionen (#3) haben dieselben wie Klasse 8 */
  const D = A.alle();
  for (const t of T.filter(t => t.fertig && !t.vorlage)) {                               // vorlage: dieselben Animationen wie das andere Thema, dort stehen sie
    const n = A.titel(t.slug), hat = fs.existsSync(path.join(src, 'themen', t.slug, 'anim.js')); ok(hat === n.length > 0, `${t.titel}: Animationen`);
    if (t.id === 3) { ok(JSON.stringify(n) === JSON.stringify(A.titel('lineare-funktionen')), '#3 hat andere Animationen als #7, in liste.js ergänzen'); continue; }
    ok(n.length === (A.LISTE[t.id] || []).length, `${t.titel}: ${n.length} Animationen, in liste.js stehen ${(A.LISTE[t.id] || []).length}`);
  }
  D.forEach(x => { ok(x.satz && /[.?]$/.test(x.satz) && x.satz.length < 100, x.titel + ': Satz'); ok(nr.has(x.typ) && V.themen[V.typen[nr.get(x.typ)].t].id === x.t.id, `${x.titel}: ${x.typ}`); ok(/M[\d.]/.test(x.bild) && !/NaN|Infinity/.test(x.bild), x.titel + ': Bild'); });
  const H = A.html(V, '../'); ok(D.length >= 27 && (H.match(/\?film=/g) || []).length === D.length, 'Animationsseite');
  ok(KL.every(k => H.includes(`data-k="${k}" aria-label`)) && (H.match(/class="leer"/g) || []).length === KL.filter(k => ![8, 9, 10].includes(k)).length, 'Animationsseite: jede Klasse hat Animationen oder einen Hinweis');
  for (const m of H.matchAll(/href="#(a\d+)"/g)) ok(H.includes(`id="${m[1]}"`), 'Animationsseite: ' + m[1]);
  // jede Nummer hinter „Dazu üben“ öffnet genau den Typ
  for (const m of H.matchAll(/data-a="[^"]*\?nr=(\d+)[a-z]?-" data-n="(\d+) (\d+)"/g)) { const t = T.find(t => t.id === +m[1]), M = require('../../src/themen/' + t.slug + '/gen.js'); for (const n of [0, m[3] - 1]) ok(!!M.decode(String(+m[2] + n).padStart(6, '0')), `Dazu üben: ${m[1]}-${+m[2] + n}`); }

  for (const d of fs.readdirSync(path.join(__dirname, '../../src/themen'))) if (fs.existsSync(path.join(__dirname, '../../src/themen', d, 'app.html'))) ok(lies('themen/' + d + '/app.html').includes('shared/reiter-themen.html'), d + ': Reiter fehlen');
  ok(lies('shared/thema.html').includes('shared/reiter-themen.html'), 'gemeinsame Seite: Reiter fehlen');
  /* Reiter: überall dieselben drei, höchstens zwei Platzhalter je Reiter, und sie stehen unter dem, was schon geht */
  for (const p of ['start', 'klassenarbeit', 'mein-bereich', 'animationen', 'eltern', 'anleitung', 'impressum']) {
    const h = lies(p + '/index.html'), nav = /<nav class="reiter"[^>]*>(.*?)<\/nav>/.exec(h);
    ok(nav && [...nav[1].matchAll(/>([^<]+)<\/a>/g)].map(m => m[1]).join('|') === 'Übungsblätter|Klassenarbeit|Mein Bereich', p + ': Reiter'); ok(p === 'eltern' || /eltern\/">Für Eltern/.test(h), p + ': Link „Für Eltern“'); ok(p === 'impressum' || /impressum\/">Impressum und Datenschutz/.test(h), p + ': Link „Impressum und Datenschutz“');
    const n = (h.match(/<span>in Arbeit<\/span>/g) || []).length; ok(n === ({ klassenarbeit: 1 }[p] || 0), `${p}: ${n} Platzhalter`);
    if (n) ok(h.indexOf('class="bald"') > h.lastIndexOf('class="kt"'), p + ': Platzhalter stehen unten'); ok(!/https?:\/\/(?!www\.w3\.org)/.test(p === 'impressum' ? h.replace(/<a href="https:[^"]*"/g, '') : h), p + ': Adresse nach außen');
  }
  for (const t of T.filter(t => t.fertig)) ok(require('../../src/seite.js')(t).includes('/*@include shared/themenseite.js*/'), t.titel + ': themenseite.js fehlt');

  /* Termin der Klassenarbeit: Tage zählen über Monat, Jahr und Zeitumstellung, Vergangenes und Unsinn löschen sich */
  { const M = require('../../src/shared/termin.js'), h = d => Date.parse(d + 'T00:00:00Z') / 864e5, mem = {};
    for (const [d, e, n, s, name] of [['2026-12-29', '2026-12-01', 31, 1, 'Dezember 2026'], ['2027-02-28', '2027-02-01', 28, 0, 'Februar 2027'], ['2028-02-29', '2028-02-01', 29, 1, 'Februar 2028']]) { const m = M.monat(h(d)); ok(m.erster === h(e) && m.anzahl === n && m.spalte === s && m.name === name, 'Kalender ' + d); }
    for (const [d, heute, n] of [['2027-01-04', '2026-12-29', 6], ['2026-12-29', '2026-12-29', 0], ['2027-03-29', '2027-03-27', 2], ['2028-03-01', '2028-02-28', 2], ['2026-12-28', '2026-12-29', null], ['2027-02-30', '2026-12-29', null], ['2027-13-01', '2026-12-29', null], ['0027-01-04', '2026-12-29', null], ['2029-01-04', '2026-12-29', null], ['', '2026-12-29', null]]) ok(M.tage(d, h(heute)) === n, `Termin ${d}: ${M.tage(d, h(heute))}`);
    ok(M.noch(0) === 'Heute' && M.noch(1) === 'Morgen' && M.noch(6) === 'Noch 6 Tage' && M.lang('2027-01-12') === 'Dienstag, 12. Januar' && M.iso(h('2027-01-12')) === '2027-01-12', 'Termin: Texte');
    global.localStorage = { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
    M.setze('2027-01-04', h('2026-12-29')); ok(M.hole(h('2027-01-04')).n === 0 && M.KEY in mem, 'Termin am Tag selbst'); ok(M.hole(h('2027-01-05')) === null && !(M.KEY in mem), 'Termin am Tag danach gelöscht'); ok(lies('shared/konto.js').includes(`removeItem('${M.KEY}')`), 'Termin beim Abmelden löschen'); delete global.localStorage; }

  /* Seite „nicht gefunden“: Startseite mit Suche und eigenem Kopf, Adressen gehen von der Wurzel aus */
  { const h = fs.readFileSync(path.join(__dirname, '../../docs/404.html'), 'utf8'); ok(h.includes('Diese Seite gibt es nicht') && !h.includes('<h1>Übungsblätter mit Lösung') && h.includes('id="iS"') && h.indexOf("createElement('base')") < h.indexOf('rel="icon"'), '404.html'); }

  /* Anleitung: von jeder Seite aus erreichbar, und jeder Knopf, den sie in „…“ nennt, heißt auf der Website wirklich so. Fragen und Sätze in „…“ zählen nicht */
  { const alle = d => fs.readdirSync(path.join(src, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? alle(d + '/' + e.name) : /\.(html|js)$/.test(e.name) ? [d + '/' + e.name] : []);
    const S = alle('.').filter(f => !/^\.\/(anleitung|vorschau)\//.test(f)).map(lies).join('\n'), an = lies('anleitung/index.html'), K = new Set([...an.matchAll(/„([^“]+)“/g)].map(m => m[1]).filter(k => !/[.?]$/.test(k)));
    ok(K.size > 12, 'Anleitung nennt kaum Knöpfe'); for (const k of K) ok(S.includes('>' + k + '<') || S.includes("'" + k + "'") || S.includes('> ' + k + '<') || S.includes(' ' + k + '<'), `Anleitung: „${k}“ gibt es auf der Website nicht`);
    for (const f of S.length ? alle('.').filter(f => !/vorschau/.test(f) && lies(f).includes('id="sTheme"')) : []) ok(/class="anl"/.test(lies(f)), f + ': Knopf „Anleitung“ fehlt'); for (const id of ['thema']) ok(an.includes(`id="${id}"`), 'Anleitung: #' + id); }

  /* Jedes Thema hat dieselbe Leiste, eine Merkliste unter dem Namen, den „Mein Bereich“ liest, und eine Übersicht mit Typen, die es gibt */
  for (const t of T.filter(t => t.fertig)) {
    const d = path.join(src, 'themen', t.vorlage || t.slug), h = [require('../../src/seite.js')(t), ...['wege.js', 'seite.js'].filter(f => fs.existsSync(path.join(d, f))).map(f => fs.readFileSync(path.join(d, f), 'utf8'))].join('\n'), v = V.themen.find(x => x.id === t.id);
    const teil = n => h.includes(`/*@include shared/${n}*/`); ok(teil('merken.js') && (teil('leiste.js') || teil('uebersicht.js')), t.titel + ': Leiste oder Merkliste fehlt'); ok(/wegStart\(AUF\)|'uebersicht'/.test(h), t.titel + ': ?weg=uebersicht');
    const merk = /MERK=(?:LIN\?'[^']*':)?'([^']+)'/.exec(h), fest = /key:'([^']+)'/.exec(h), key = fest ? fest[1].replace(/-merkliste$/, '') : merk && merk[1] + (t.vorlage ? '-' + t.id : ''); ok(key && v.merk === key + '-merkliste' || v.merk === key, `${t.titel}: Merkliste ${key}, „Mein Bereich“ liest ${v.merk}`);
    const u = /uebersicht:\[([^\]]*)\]/.exec(h); if (u) for (const id of u[1].match(/\w+/g)) ok(nr.has(t.id + '-' + id), `${t.titel}: ${id} aus der Übersicht gibt es nicht`);
  }
  /* Was ui.css ausblendet, darf weder das Blatt noch eine Animation als Klasse benutzen: So verschwanden „Grundlagen-Training“ und die Griffe */
  { const aus = u => [...u.matchAll(/([^{}]*)\{display:none/g)].flatMap(m => m[1].split(',')).map(x => /\.([\w-]+)$/.exec(x.trim())).filter(Boolean).map(m => m[1]), dort = lies('shared/sheet.css') + lies('shared/experiment.js').replace(/class="([^"]+)"/g, (_, k) => k.split(/\s+/).map(x => '.' + x).join(' '));
    const doppelt = u => aus(u).filter(k => new RegExp('\\.' + k + '(?![\\w-])').test(dort));
    ok(doppelt('.gr{display:none}').length === 1, 'Prüfung auf doppelte Klassen greift nicht'); ok(!doppelt(lies('shared/ui.css')).length, 'ui.css blendet eine Klasse des Blatts oder der Animationen aus: ' + doppelt(lies('shared/ui.css'))); }
  return { name: 'Klassenarbeit, Mein Bereich, Suche, Animationsseite', count, bad };
};
