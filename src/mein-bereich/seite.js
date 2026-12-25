/* „Mein Bereich“: eigene Liste (liste.js) sowie Favoriten und zuletzt geöffnete Blätter (shared/zuletzt.js). Nach „Zum Üben übernehmen“ kommt ?neu=3 von der Seite „Klassenarbeit“ */
let leeren = false;
function zeigZuletzt() {
  const mit = l => l.map(x => ({ x, t: MTC.thema(parseInt(x[0])) })).filter(e => e.t && e.t.fertig), F = mit(MTL.favoriten()), L = mit(MTL.alle()).filter(e => !F.some(f => f.x[0] === e.x[0]));
  const liste = (l, an) => '<ul class="zl">' + l.map(({ x, t }) => `<li><div><a href="${esc(MTC.themaUrl('%BASE%', t, x[0]))}">${esc(x[1])}</a><small>${esc([x[1] === t.titel ? '' : t.titel, klTitel(t), x[2], an ? '' : wann(x[3])].filter(Boolean).join(' · '))}</small><small>#${esc(x[0])}</small></div>` +
    `<button type="button" class="stern" data-f="${esc(x[0])}" aria-pressed="${an}" aria-label="Favorit: ${esc(x[1])}, Blatt ${esc(x[0])}" title="${an ? 'Aus den Favoriten entfernen' : 'Zu den Favoriten'}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 3l2.8 5.8 6.4.9-4.6 4.4 1.1 6.3L12 17.4l-5.7 3 1.1-6.3L2.8 9.7l6.4-.9z"/></svg></button></li>`).join('') + '</ul>';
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
{ const n = parseInt(new URLSearchParams(location.search).get('neu')); if (n > 0 && n < 400) { neu = n; history.replaceState(null, '', location.pathname); } }
zeigListe(); zeigZuletzt(); if (neu) $('hListe').focus();
addEventListener('pageshow', e => { if (e.persisted) { zeigListe(); zeigZuletzt(); } });      // zurück vom Übungsblatt: dort kann sich etwas geändert haben
