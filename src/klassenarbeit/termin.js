/* Termin eintragen, ändern und löschen, darunter der Lernplan und die Probeklassenarbeit. Braucht MTKA (shared/termin.js), MTHT, MTM, gemeinsam.js und liste.js */
let terminOffen = false, planOffen = false;
const eintraege = () => H.flatMap((th, n) => gemerkt(th, n).map(x => ({ t: th.id, typ: T[x.i].id, d: x.d, w: x.w, tag: x.tag, i: x.i })));
const kurz = tag => new Date(tag * 864e5).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC' });
function planHTML(t) {
  if (KI || !t.n) return '';
  const p = MTKA.plan(eintraege(), t, MTM.heute()); if (!p) return '<p class="kl">Scanne unten dein Arbeitsblatt ein. Dann entsteht hier dein Lernplan.</p>';
  const Z = [], namen = l => '<ul>' + l.map(x => `<li>${esc(T[x.i].name)}</li>`).join('') + '</ul>';
  // Tage, an denen nur wiederholt wird, stehen zusammen in einer Zeile
  p.tage.forEach(d => { const v = Z[Z.length - 1]; if (v && !d.l.length && !v.l.length) v.bis = d.tag; else Z.push({ tag: d.tag, bis: d.tag, l: d.l }); });
  return `<p class="pl">${p.dran.length ? `Heute übst du ${p.soll === 1 ? 'eine Aufgabe' : p.soll + ' Aufgaben'}${p.fertig ? `, ${p.fertig} davon hast du schon geübt` : ''}.` : 'Für heute hast du alles geschafft.'}</p>` +
    (p.dran.length ? '<a class="btn" href="%MB%">Heute üben</a>' : '') +
    `<details class="mehr" id="planD"${planOffen ? ' open' : ''}><summary>Lernplan ansehen</summary><dl class="plan">${p.dran.length ? `<dt>Heute</dt><dd>${namen(p.dran)}</dd>` : ''}${Z.map(z => `<dt>${kurz(z.tag)}${z.bis > z.tag ? ' bis ' + kurz(z.bis) : ''}</dt><dd>${z.l.length ? namen(z.l) : 'Wiederholung'}</dd>`).join('')}</dl>` +
    (p.rest ? `<p class="kl">${p.rest === 1 ? 'Ein Aufgabentyp passt' : p.rest + ' Aufgabentypen passen'} nicht mehr in den Plan. Dafür gibt es die Übungsblätter unter „Das übst du noch“ in „Mein Bereich“.</p>` : '') +
    '<p class="kl">Der Plan passt sich jeden Tag an: Was noch nicht klappt, kommt wieder dran. Lässt du einen Tag aus, rücken die Aufgaben nach.</p></details>';
}
function zeigTermin(fokus) {
  const heute = MTM.heute(), t = MTKA.hole(heute), k = $('terminA');
  if (t && !terminOffen) {
    k.innerHTML = `<div class="tm"><p><b>${MTKA.noch(t.n)}</b><span>${t.n ? MTKA.lang(t.datum) : 'Viel Erfolg!'}</span></p><button type="button" class="lk">Termin ändern</button></div>${planHTML(t)}`;
    k.querySelector('button').onclick = () => { terminOffen = true; zeigTermin('input'); };
    if ($('planD')) $('planD').ontoggle = e => { planOffen = e.target.open; };
  } else {
    k.innerHTML = `<form class="tm" novalidate><label for="iTermin">Tag der Klassenarbeit</label><input type="date" id="iTermin" min="${MTKA.iso(heute)}" max="${MTKA.iso(heute + MTKA.WEIT)}" value="${t ? t.datum : ''}" aria-describedby="mTermin"><button class="btn" type="submit">Eintragen</button>${t ? '<button type="button" class="btn o">Löschen</button>' : ''}</form><div class="msg" id="mTermin" role="status"></div>`;
    const meldung = s => { $('mTermin').textContent = s; $('iTermin').focus(); };
    k.querySelector('form').onsubmit = e => {
      e.preventDefault(); const d = $('iTermin').value;
      if (!d) return meldung('Wähle zuerst einen Tag aus.');
      if (MTKA.tage(d, heute) === null) return meldung('Wähle einen Tag, der noch kommt, höchstens ein Jahr im Voraus.');
      if (!MTKA.setze(d, heute)) return meldung('Dein Browser speichert hier nichts. Vielleicht ist ein privates Fenster offen.');
      terminOffen = false; zeigTermin('button'); zeigProbe();
    };
    const weg = k.querySelector('.btn.o'); if (weg) weg.onclick = () => { MTKA.loesche(); terminOffen = false; zeigTermin('input'); zeigProbe(); };
  }
  if (fokus) k.querySelector(fokus).focus();
}
/* Probeklassenarbeit: Die Aufgaben stehen auf den Themenseiten (shared/heute-aufgabe.js). Nach der letzten Lösung kommt ?probe=…&e=101 hierher zurück */
let probe = MTHT.lese(location.search); if (probe && (!probe.probe || probe.e.length < probe.P.length)) probe = null;
if (/[?&]probe=/.test(location.search)) history.replaceState(null, '', location.pathname);
function zeigProbe() {
  const S = MTKA.auswahl(eintraege(), MTKA.hole(MTM.heute())), n = MTHT.probe(S).length;
  const ergebnis = () => `<p class="tm"><b>${probe.e.split('1').length - 1} von ${probe.P.length} geschafft</b></p><ul>` + probe.P.map((x, k) => { const t = H.findIndex(th => th.id === x.t), i = nrVon.get(t + ' ' + x.typ); return i === undefined ? '' : `<li><span>${esc(T[i].name)}<small>${esc(H[t].titel)}, ${MTX.NAMEN[x.d]}</small></span>${probe.e[k] === '1' ? '<b>Kann ich</b>' : verweis([i], x.d, 'Übungsblatt öffnen')}</li>`; }).join('') +
    `</ul>${probe.e.includes('0') ? '<p class="kl">Was noch nicht geklappt hat, steht jetzt in „Mein Bereich“ unter „Das übst du noch“.</p>' : ''}`;
  $('hProbe').textContent = probe ? 'Deine Probeklassenarbeit' : 'Probeklassenarbeit';
  $('probeA').innerHTML = (probe ? ergebnis() : '') + (!n ? '<p>Hier rechnest du Aufgaben wie in der Klassenarbeit, ohne Hilfe und mit Zeit. Scanne dafür zuerst dein Arbeitsblatt ein.</p>'
    : (probe ? '' : `<p>${n} Aufgaben, ${n * MTHT.MINUTEN} Minuten, ohne Hilfe. Rechne auf Papier. Nach dem Abgeben siehst du die Lösungen.</p>`) + `<button type="button" class="btn">${probe ? 'Neue Probeklassenarbeit' : 'Probeklassenarbeit starten'}</button>`);
  const b = $('probeA').querySelector('button'); if (b) b.onclick = () => { const P = MTHT.probe(S); location.href = MTHT.adresse('%BASE%', P, '', { k: 0, bis: Math.ceil(Date.now() / 6e4) + P.length * MTHT.MINUTEN }); };
}
zeigTermin();
if (KI) $('probe').hidden = true; else { zeigProbe(); if (probe) { $('probe').scrollIntoView(); $('hProbe').focus({ preventScroll: true }); } }
const frisch = () => { if (!terminOffen) zeigTermin(); if (!KI) zeigProbe(); };
addEventListener('storage', frisch); addEventListener('pageshow', e => { if (e.persisted) frisch(); });
