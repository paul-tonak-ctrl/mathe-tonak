/* „Mein Bereich“: eigene Liste (liste.js) und zuletzt geöffnete Blätter (shared/zuletzt.js). Nach „Zum Üben übernehmen“ kommt ?neu=3 von der Seite „Klassenarbeit“ */
let leeren = false;
function zeigZuletzt() {
  const L = MTL.alle().map(x => ({ x, t: MTC.thema(parseInt(x[0])) })).filter(e => e.t && e.t.fertig);
  $('zuA').innerHTML = L.length ? '<ul class="zl">' + L.map(({ x, t }) => `<li><a href="${esc(MTC.themaUrl('%BASE%', t, x[0]))}">${esc(x[1])}</a><small>${esc([x[1] === t.titel ? '' : t.titel, klTitel(t), x[2], wann(x[3])].filter(Boolean).join(' · '))}</small><small>#${esc(x[0])}</small></li>`).join('') +
    `</ul><p class="kl" style="margin-top:12px">${leeren ? 'Wirklich alle Einträge löschen?' : 'Jeder Link öffnet genau dieses Blatt mit denselben Zahlen.'}</p><button type="button" class="lk" id="bLeer">${leeren ? 'Ja, löschen' : 'Einträge löschen'}</button>${leeren ? ' <button type="button" class="lk" id="bNein" style="margin-left:16px">Abbrechen</button>' : ''}`
    : '<p class="leer">Hier steht noch kein Blatt. Es erscheint, sobald du ein Blatt über die Nummer öffnest, als PDF speicherst oder länger als eine halbe Minute ansiehst.</p>';
  const b = $('bLeer'); if (!b) return;
  b.onclick = () => { if (leeren) { MTL.leere(); leeren = false; zeigZuletzt(); $('hZ').focus(); } else { leeren = true; zeigZuletzt(); $('bLeer').focus(); } };
  if ($('bNein')) $('bNein').onclick = () => { leeren = false; zeigZuletzt(); $('bLeer').focus(); };
}
const wann = z => MTL.wann(z, Date.now());
{ const n = parseInt(new URLSearchParams(location.search).get('neu')); if (n > 0 && n < 400) { neu = n; history.replaceState(null, '', location.pathname); } }
zeigListe(); zeigZuletzt(); if (neu) $('hListe').focus();
addEventListener('pageshow', e => { if (e.persisted) { zeigListe(); zeigZuletzt(); } });      // zurück vom Übungsblatt: dort kann sich etwas geändert haben
