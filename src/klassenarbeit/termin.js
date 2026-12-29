/* Termin eintragen, ändern und löschen. Braucht MTKA (shared/termin.js) und MTM */
let terminOffen = false;
function zeigTermin(fokus) {
  const heute = MTM.heute(), t = MTKA.hole(heute), k = $('terminA');
  if (t && !terminOffen) {
    k.innerHTML = `<div class="tm"><p><b>${MTKA.noch(t.n)}</b><span>${t.n ? MTKA.lang(t.datum) : 'Viel Erfolg!'}</span></p><button type="button" class="lk">Termin ändern</button></div>`;
    k.querySelector('button').onclick = () => { terminOffen = true; zeigTermin('input'); };
  } else {
    k.innerHTML = `<form class="tm" novalidate><label for="iTermin">Tag der Klassenarbeit</label><input type="date" id="iTermin" min="${MTKA.iso(heute)}" max="${MTKA.iso(heute + MTKA.WEIT)}" value="${t ? t.datum : ''}" aria-describedby="mTermin"><button class="btn" type="submit">Eintragen</button>${t ? '<button type="button" class="btn o">Löschen</button>' : ''}</form><div class="msg" id="mTermin" role="status"></div>`;
    const meldung = s => { $('mTermin').textContent = s; $('iTermin').focus(); };
    k.querySelector('form').onsubmit = e => {
      e.preventDefault(); const d = $('iTermin').value;
      if (!d) return meldung('Wähle zuerst einen Tag aus.');
      if (MTKA.tage(d, heute) === null) return meldung('Wähle einen Tag, der noch kommt, höchstens ein Jahr im Voraus.');
      if (!MTKA.setze(d)) return meldung('Dein Browser speichert hier nichts. Vielleicht ist ein privates Fenster offen.');
      terminOffen = false; zeigTermin('button');
    };
    const weg = k.querySelector('.btn.o'); if (weg) weg.onclick = () => { MTKA.loesche(); terminOffen = false; zeigTermin('input'); };
  }
  if (fokus) k.querySelector(fokus).focus();
}
zeigTermin();
addEventListener('pageshow', e => { if (e.persisted) zeigTermin(); });
