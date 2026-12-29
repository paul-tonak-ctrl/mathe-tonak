/* Termin eintragen, ändern und löschen, darunter der Lernplan und die Probeklassenarbeit. Braucht MTKA (shared/termin.js), MTHT, MTM, gemeinsam.js und liste.js */
let terminOffen = false, planOffen = false;
const eintraege = () => H.flatMap((th, n) => gemerkt(th, n).map(x => ({ t: th.id, typ: T[x.i].id, d: x.d, w: x.w, tag: x.tag, i: x.i })));
const kurz = tag => new Date(tag * 864e5).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC' });
function planHTML(t) {
  if (KI || !t.n) return '';
  const p = MTKA.plan(eintraege(), t, MTM.heute()); if (!p) return '<p class="kl">Gib unten an, was drankommt. Dann entsteht hier dein Lernplan.</p>';
  const Z = [], namen = l => '<ul>' + l.map(x => `<li>${esc(T[x.i].name)}</li>`).join('') + '</ul>';
  // Tage, an denen nur wiederholt wird, stehen zusammen in einer Zeile
  p.tage.forEach(d => { const v = Z[Z.length - 1]; if (v && !d.l.length && !v.l.length) v.bis = d.tag; else Z.push({ tag: d.tag, bis: d.tag, l: d.l }); });
  return `<p class="pl">${p.dran.length ? `Heute übst du ${p.soll === 1 ? 'eine Aufgabe' : p.soll + ' Aufgaben'}${p.fertig ? `, ${p.fertig} davon hast du schon geübt` : ''}.` : 'Für heute hast du alles geschafft.'}</p>` +
    (p.dran.length ? '<a class="btn" href="%MB%">Heute üben</a>' : '') +
    `<details class="mehr" id="planD"${planOffen ? ' open' : ''}><summary>Lernplan ansehen</summary><dl class="plan">${p.dran.length ? `<dt>Heute</dt><dd>${namen(p.dran)}</dd>` : ''}${Z.map(z => `<dt>${kurz(z.tag)}${z.bis > z.tag ? ' bis ' + kurz(z.bis) : ''}</dt><dd>${z.l.length ? namen(z.l) : 'Wiederholung'}</dd>`).join('')}</dl>` +
    (p.rest ? `<p class="kl">${p.rest === 1 ? 'Ein Aufgabentyp passt' : p.rest + ' Aufgabentypen passen'} nicht mehr in den Plan. Dafür gibt es die Übungsblätter unter „Das übst du noch“ in „Mein Bereich“.</p>` : '') +
    '<p class="kl">Der Plan passt sich jeden Tag an: Was noch nicht klappt, kommt wieder dran. Lässt du einen Tag aus, rücken die Aufgaben nach.</p></details>';
}
/* Kalender: Ein Klick auf einen Tag trägt ihn ein. Pfeiltasten, Bild auf und Bild ab gehen von Tag zu Tag und von Monat zu Monat */
const pfeil = (r, name) => `<button type="button" class="kal-p" data-m="${r}" aria-label="${name}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${r < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
function kalender(k, t, heute) {
  const bis = heute + MTKA.WEIT, wahl = t ? heute + t.n : -1; let tag = t ? wahl : heute;          // tag: Dieser Tag ist mit der Tabulatortaste erreichbar, sein Monat ist zu sehen
  k.innerHTML = `<div class="kal" role="group" aria-label="Tag der Klassenarbeit"><div class="kal-k">${pfeil(-1, 'Voriger Monat')}<b aria-live="polite"></b>${pfeil(1, 'Nächster Monat')}</div><div class="kal-w" aria-hidden="true">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<span>${x}</span>`).join('')}</div><div class="kal-t"></div></div><div class="row"><button type="button" class="btn o" id="bZu">Abbrechen</button>${t ? '<button type="button" class="btn o" id="bLoe">Termin löschen</button>' : ''}</div><div class="msg" id="mTermin" role="status"></div>`;
  const zeig = fokus => {
    const m = MTKA.monat(tag);
    k.querySelector('.kal-k b').textContent = m.name;
    k.querySelector('[data-m="-1"]').disabled = m.erster <= heute; k.querySelector('[data-m="1"]').disabled = m.erster + m.anzahl > bis;
    k.querySelector('.kal-t').innerHTML = Array.from({ length: m.anzahl }, (_, i) => { const x = m.erster + i; return `<button type="button" data-tag="${x}"${i ? '' : ` style="grid-column:${m.spalte + 1}"`} tabindex="${x === tag ? 0 : -1}" aria-label="${MTKA.lang(MTKA.iso(x))}${x === heute ? ', heute' : ''}"${x === heute ? ' class="heute"' : ''}${x === wahl ? ' aria-current="date"' : ''}${x < heute || x > bis ? ' disabled' : ''}>${i + 1}</button>`; }).join('');
    if (fokus) k.querySelector('[tabindex="0"]').focus();
  };
  const geh = (x, fokus) => { tag = Math.max(heute, Math.min(bis, x)); zeig(fokus); };
  const blatt = r => { const m = MTKA.monat(tag); return r < 0 ? MTKA.monat(m.erster - 1).erster : m.erster + m.anzahl; };
  k.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => geh(blatt(+b.dataset.m)); });
  const T = k.querySelector('.kal-t');
  T.onkeydown = e => { const w = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], r = { PageUp: -1, PageDown: 1 }[e.key]; if (!w && !r) return; e.preventDefault(); geh(w ? tag + w : blatt(r), true); };
  T.onclick = e => {
    const b = e.target.closest('[data-tag]'); if (!b) return;
    if (!MTKA.setze(MTKA.iso(+b.dataset.tag), heute)) { $('mTermin').textContent = 'Dein Browser speichert hier nichts. Vielleicht ist ein privates Fenster offen.'; return; }
    terminOffen = false; zeigTermin(true); zeigProbe();
  };
  k.onkeydown = e => { if (e.key === 'Escape') $('bZu').click(); };
  $('bZu').onclick = () => { terminOffen = false; zeigTermin(true); };
  if (t) $('bLoe').onclick = () => { MTKA.loesche(); terminOffen = false; zeigTermin(true); zeigProbe(); };
  zeig(true);
}
function zeigTermin(fokus) {
  const heute = MTM.heute(), t = MTKA.hole(heute), k = $('terminA'); k.onkeydown = null;
  if (terminOffen) return kalender(k, t, heute);
  k.innerHTML = t ? `<div class="tm"><p><b>${MTKA.noch(t.n)}</b><span>${t.n ? MTKA.lang(t.datum) : 'Viel Erfolg!'}</span></p><button type="button" class="lk">Termin ändern</button></div>${planHTML(t)}`
    : '<div class="tm"><button type="button" class="btn"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Tag auswählen</button></div>';
  const b = k.querySelector('.tm button'); b.onclick = () => { terminOffen = true; zeigTermin(); };
  if ($('planD')) $('planD').ontoggle = e => { planOffen = e.target.open; };
  if (fokus) b.focus();
}
/* Probeklassenarbeit: Die Aufgaben stehen auf den Themenseiten (shared/heute-aufgabe.js). Nach der letzten Lösung kommt ?probe=…&e=101 hierher zurück */
let probe = MTHT.lese(location.search); if (probe && (!probe.probe || probe.e.length < probe.P.length)) probe = null;
if (/[?&]probe=/.test(location.search)) history.replaceState(null, '', location.pathname);
function zeigProbe() {
  const S = MTKA.auswahl(eintraege(), MTKA.hole(MTM.heute())), n = MTHT.probe(S).length;
  const ergebnis = () => `<p class="tm"><b>${probe.e.split('1').length - 1} von ${probe.P.length} geschafft</b></p><ul>` + probe.P.map((x, k) => { const t = H.findIndex(th => th.id === x.t), i = nrVon.get(t + ' ' + x.typ); return i === undefined ? '' : `<li><span>${esc(T[i].name)}<small>${esc(H[t].titel)}, ${MTX.NAMEN[x.d]}</small></span>${probe.e[k] === '1' ? '<b>Kann ich</b>' : verweis([i], x.d, 'Übungsblatt öffnen')}</li>`; }).join('') +
    `</ul>${probe.e.includes('0') ? '<p class="kl">Was noch nicht geklappt hat, steht jetzt in „Mein Bereich“ unter „Das übst du noch“.</p>' : ''}`;
  $('hProbe').textContent = probe ? 'Deine Probeklassenarbeit' : 'Probeklassenarbeit';
  $('probeA').innerHTML = (probe ? ergebnis() : '') + (!n ? '<p>Hier rechnest du Aufgaben wie in der Klassenarbeit, ohne Hilfe und mit Zeit. Gib dafür zuerst oben an, was drankommt.</p>'
    : (probe ? '' : `<p>${n} Aufgaben, ${n * MTHT.MINUTEN} Minuten, ohne Hilfe. Rechne auf Papier. Nach dem Abgeben siehst du die Lösungen.</p>`) + `<button type="button" class="btn">${probe ? 'Neue Probeklassenarbeit' : 'Probeklassenarbeit starten'}</button>`);
  const b = $('probeA').querySelector('button'); if (b) b.onclick = () => { const P = MTHT.probe(S); location.href = MTHT.adresse('%BASE%', P, '', { k: 0, bis: Math.ceil(Date.now() / 6e4) + P.length * MTHT.MINUTEN }); };
}
zeigTermin();
if (KI) $('probe').hidden = true; else { zeigProbe(); if (probe) { $('probe').scrollIntoView(); $('hProbe').focus({ preventScroll: true }); } }
const frisch = () => { if (!terminOffen) zeigTermin(); if (!KI) zeigProbe(); };
addEventListener('storage', frisch); addEventListener('pageshow', e => { if (e.persisted) frisch(); });
