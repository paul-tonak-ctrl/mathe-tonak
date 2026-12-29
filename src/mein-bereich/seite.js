/* „Mein Bereich“: eigene Liste (liste.js) sowie Favoriten und zuletzt geöffnete Blätter (shared/zuletzt.js). Nach „Zum Üben übernehmen“ kommt ?neu=3 von der Seite „Klassenarbeit“ */
let leeren = false;
/* „Heute üben“: drei Aufgaben aus der Liste. Nach der dritten kommt ?heute=…&e=101 von der Themenseite zurück, dann steht hier das Ergebnis */
let runde = MTHT.lese(location.search); if (runde && runde.e.length < runde.P.length) runde = null;
if (/[?&]heute=/.test(location.search)) history.replaceState(null, '', location.pathname);
/* Ein Übungsblatt aus der Liste, jeden Tag aus einem anderen Thema. Mehrere Aufgabentypen auf einem Blatt gehen nur in manchen Themen */
function heuteBlatt() {
  const B = H.map((th, n) => gemerkt(th, n).filter(x => x.w === 0).reverse()).filter(l => l.length); if (!B.length) return '';
  const l = B[MTM.heute() % B.length], d = l[0].d, b = MTX.blaetter(V, l.filter(x => x.d === d).map(x => x.i))[0] || [l[0].i];
  return verweis(b, d, 'Als Übungsblatt', 'btn o') + `<p class="kl">Das Übungsblatt ist heute aus dem Thema ${esc(H[T[b[0]].t].titel)}.</p>`;
}
function zeigHeute() {
  const A = H.map((th, n) => gemerkt(th, n).map(x => ({ t: th.id, typ: T[x.i].id, d: x.d, w: x.w, tag: x.tag }))), L = A.flat(), tag = MTM.heute(), p = MTKA.plan(L, MTKA.hole(tag), tag), dran = p ? p.dran : [], waehle = () => dran.length ? dran.slice(0, MTHT.ANZ).map(x => MTHT.mitZahl(x)) : MTHT.waehle(A, tag, runde ? runde.P : []), n = waehle().length, dann = MTHT.naechste(A, tag);
  const datum = t => { const d = new Date(t * 864e5); return d.getUTCDate() + '.' + (d.getUTCMonth() + 1) + '.'; };
  const ergebnis = () => '<ul>' + runde.P.map((x, k) => { const t = H.findIndex(th => th.id === x.t), i = nrVon.get(t + ' ' + x.typ); if (i === undefined) return ''; return `<li><span>${esc(T[i].name)}<small>${esc(H[t].titel)}, ${MTX.NAMEN[x.d]}</small></span>${runde.e[k] === '1' ? '<b>Kann ich</b>' : verweis([i], x.d, 'Übungsblatt öffnen')}</li>`; }).join('') + '</ul>';
  $('hH').textContent = runde ? dran.length ? 'Runde geschafft' : 'Geschafft für heute' : 'Heute üben, 10 Minuten';
  $('heuteA').innerHTML = (runde ? ergebnis() + (p ? `<p class="kl">${dran.length ? `Aus deinem Lernplan ${dran.length === 1 ? 'fehlt heute noch eine Aufgabe' : `fehlen heute noch ${dran.length} Aufgaben`}.` : 'Dein Lernplan ist für heute geschafft.'}</p>` : '<p class="kl">Was geklappt hat, kommt in einer Woche zur Wiederholung dran, alles andere schon in einer der nächsten Runden.</p>')
    : dran.length ? `<p>In deinem Lernplan ${p.soll === 1 ? 'steht heute eine Aufgabe' : `stehen heute ${p.soll} Aufgaben`}${p.fertig ? `, ${p.fertig} davon hast du schon geübt` : ''}. Rechne auf Papier und vergleiche danach.</p>`
    : p ? `<p>Dein Lernplan ist für heute geschafft.${n ? ' Wenn du möchtest, übe noch eine Runde.' : ''}</p>`
    : n ? `<p>${L.some(x => x.w === 0) ? 'Drei Aufgaben aus deiner Liste.' : (n === 1 ? 'Eine Aufgabe' : n === 2 ? 'Zwei Aufgaben' : 'Drei Aufgaben') + ' zur Wiederholung: Klappt es noch?'} Rechne auf Papier und vergleiche danach.</p>`
    : dann !== null ? `<p>Für heute ist alles erledigt. Die nächste Wiederholung kommt am ${datum(dann)}</p>`
    : '<p>Wähle ein Thema und markiere auf dem Übungsblatt „Noch üben“. Dann bekommst du hier jeden Tag drei passende Aufgaben.</p><a class="btn" href="%BASE%">Thema auswählen</a>') + (n ? `<div class="los"><button type="button" class="btn">${runde || p && !dran.length ? 'Noch eine Runde' : 'Los geht’s'}</button>${heuteBlatt()}</div>` : '');
  const b = $('heuteA').querySelector('button'); if (b) b.onclick = () => { location.href = MTHT.adresse('%BASE%', waehle(), ''); };
}
function zeigZuletzt() {
  const mit = l => l.map(x => ({ x, t: MTC.thema(parseInt(x[0])) })).filter(e => e.t && e.t.fertig), F = mit(MTL.favoriten()), L = mit(MTL.alle()).filter(e => !F.some(f => f.x[0] === e.x[0]));
  const liste = (l, an) => '<ul class="zl">' + l.map(({ x, t }) => `<li><div><a href="${esc(MTC.themaUrl('%BASE%', t, x[0]))}">${esc(x[1])}</a><small>${esc([x[1] === t.titel ? '' : t.titel, klTitel(t), x[2], an ? '' : wann(x[3])].filter(Boolean).join(' · '))}</small><small>#${esc(x[0])}</small></div>` +
    `<button type="button" class="stern" data-f="${esc(x[0])}" aria-pressed="${an}" aria-label="Favorit: ${esc(x[1])}, Blatt ${esc(x[0])}" title="${an ? 'Aus den Favoriten entfernen' : 'Zu den Favoriten'}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 3l2.8 5.8 6.4.9-4.6 4.4 1.1 6.3L12 17.4l-5.7 3 1.1-6.3L2.8 9.7l6.4-.9z"/></svg></button></li>`).join('') + '</ul>';
  $('nZ').textContent = F.length + L.length || 'leer';
  $('zuA').innerHTML = (F.length ? '<h3 class="lbl">Favoriten</h3>' + liste(F, true) : '') + '<h3 class="lbl">Zuletzt geöffnet</h3>' + (L.length ? liste(L, false) : `<p class="leer">${F.length ? 'Hier steht gerade kein weiteres Blatt.' : 'Hier steht noch kein Blatt.'} Es erscheint, sobald du ein Blatt über die Nummer öffnest, als PDF speicherst oder länger als eine halbe Minute ansiehst.</p>`) +
    (L.length ? `<p class="kl" style="margin-top:12px">${leeren ? 'Wirklich alle zuletzt geöffneten Blätter löschen? Favoriten bleiben stehen.' : 'Jeder Link öffnet genau dieses Blatt mit denselben Zahlen. Mit dem Stern wird ein Blatt zum Favoriten und bleibt oben stehen.'}</p><button type="button" class="lk" id="bLeer">${leeren ? 'Ja, löschen' : 'Einträge löschen'}</button>${leeren ? ' <button type="button" class="lk" id="bNein" style="margin-left:16px">Abbrechen</button>' : ''}` : '');
  $('zuA').querySelectorAll('[data-f]').forEach(k => k.onclick = () => {
    const nr = k.dataset.f, an = k.getAttribute('aria-pressed') === 'true', e = (an ? F : L).find(e => e.x[0] === nr); leeren = false;
    MTL.favorit(nr, e.x[1], e.x[2], !an); zeigZuletzt(); $('zuA').querySelector(`[data-f="${nr}"]`)?.focus();
  });
  const b = $('bLeer'); if (!b) return;
  b.onclick = () => { if (leeren) { MTL.leere(); leeren = false; zeigZuletzt(); $('hZ').focus(); } else { leeren = true; zeigZuletzt(); $('bLeer').focus(); } };
  if ($('bNein')) $('bNein').onclick = () => { leeren = false; zeigZuletzt(); $('bLeer').focus(); };
}
const wann = z => MTL.wann(z, Date.now());
{ const n = parseInt(new URLSearchParams(location.search).get('neu')); if (n > 0 && n < 400) { neu = n; $('liste').open = true; history.replaceState(null, '', location.pathname); } }
/* Termin der Klassenarbeit: eine Zeile, nur wenn einer eingetragen ist */
function zeigTermin() { const t = MTKA.hole(MTM.heute()); $('termin').hidden = !t; if (t) $('termin').textContent = MTKA.satz(t.n); }
addEventListener('pageshow', zeigTermin);
zeigListe(); zeigHeute(); zeigZuletzt(); zeigTermin(); if (neu) $('hListe').focus(); else if (runde) $('hH').focus();
$('listeA').addEventListener('click', zeigHeute); addEventListener('storage', zeigHeute);
addEventListener('pageshow', e => { if (e.persisted) { zeigListe(); zeigHeute(); zeigZuletzt(); } });      // zurück vom Übungsblatt: dort kann sich etwas geändert haben
