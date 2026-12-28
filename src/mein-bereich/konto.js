/* „Dein Konto“ auf „Mein Bereich“: anmelden, abmelden (shared/konto.js). Braucht zeigListe, zeigHeute, zeigZuletzt */
let trotzdem = false;
const alles = () => { zeigListe(); zeigHeute(); zeigZuletzt(); };
function zeigKonto(satz = '') {
  const k = MTKO.konto(), an = k && k.an;
  $('bKonto').textContent = an ? k.name : 'Anmelden'; $('bKonto').setAttribute('aria-label', an ? 'Dein Konto: ' + k.name : 'Anmelden');
  $('kontoA').innerHTML = (an
    ? `<p>Du bist als <b>${esc(k.name)}</b> angemeldet. Deine Markierungen und Favoriten siehst du auf jedem Gerät, auf dem du dich anmeldest.</p><p class="kl">An einem fremden Computer meldest du dich am Ende ab.</p>`
    : `${k ? `<p>Die Anmeldung von <b>${esc(k.name)}</b> ist abgelaufen. Melde dich noch einmal an.</p>` : '<p>Du hast Zugangsdaten bekommen? Dann siehst du deine Markierungen und Favoriten auf jedem Gerät. Alle Übungsblätter gehen auch ohne Konto.</p>'}
      <form id="fKonto"><label for="kN">Benutzername</label><input id="kN" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${k ? esc(k.name) : ''}">
      <label for="kP">Passwort</label><input id="kP" name="password" type="password" autocomplete="current-password" required>
      ${k || MTKO.leer() ? '' : '<label class="w"><input type="checkbox" id="kU" checked><span>Markierungen von diesem Gerät in mein Konto übernehmen<small>Nimm das Häkchen weg, wenn sie nicht von dir sind. Dann werden sie hier gelöscht.</small></span></label>'}
      <button class="btn">Anmelden</button></form>`) +
    `<p class="msg" role="status">${esc(satz)}</p>` + (k ? `<button type="button" class="lk" id="bAb">${trotzdem ? 'Trotzdem abmelden' : an ? 'Abmelden' : 'Konto von diesem Gerät entfernen'}</button>` : '');
  const f = $('fKonto'), b = $('bAb'), sag = s => { $('kontoA').querySelector('.msg').textContent = s; };
  if (f) f.onsubmit = async e => {
    e.preventDefault(); const knopf = f.querySelector('button'); knopf.disabled = true; sag('Du wirst angemeldet.');
    try { await MTKO.anmelden($('kN').value, $('kP').value, !$('kU') || $('kU').checked); trotzdem = false; alles(); zeigKonto('Angemeldet.'); $('hKo').focus(); }
    catch (x) { knopf.disabled = false; sag(x.message); $('kP').focus(); }
  };
  if (b) b.onclick = async () => {
    b.disabled = true;
    try { await MTKO.abmelden(trotzdem); trotzdem = false; alles(); zeigKonto('Abgemeldet. Auf diesem Gerät steht nichts mehr von dir.'); }
    catch (x) { trotzdem = true; zeigKonto(x.message + ' Was du zuletzt markiert hast, ist vielleicht noch nicht in deinem Konto und ginge verloren.'); }
    $('hKo').focus();
  };
}
const kontoAuf = an => { $('konto').hidden = !an; $('bKonto').setAttribute('aria-expanded', an); };
$('bKonto').onclick = () => { const an = $('konto').hidden; kontoAuf(an); if (an) ($('kN') || $('hKo')).focus(); };
zeigKonto(); { const k = MTKO.konto(); kontoAuf(location.hash === '#konto' || !!k && !k.an); } MTKO.start(alles);
