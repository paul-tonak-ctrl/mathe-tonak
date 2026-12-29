/* „Klassenarbeit“: einscannen → Übersicht → „Zum Üben übernehmen“. Danach geht es auf „Mein Bereich“ weiter. Braucht gemeinsam.js */
const KL = MT_THEMEN.klassen.filter(k => H.some(t => String(t.klasse) === String(k.k)));
/* Aufgabentext für die Anzeige: Exponenten hoch, Indizes tief, · und − statt * und - */
const schoen = s => esc(s).replace(/([\d)a-z])-(?=[\d(]|[a-z](?![a-zäöü]))/g, '$1−').replace(/(^|[\s(=>|;,*^\[])-(?=[\s\d(a-z√∞])/g, '$1−').replace(/\^([−-]?\w+|\([^()]*\))/g, (_, e) => '<sup>' + e.replace(/^\((.*)\)$/, '$1') + '</sup>').replace(/([a-zS])_(\w)/g, '$1<sub>$2</sub>').replace(/\s*\*\s*/g, ' · ');
/* Beispielaufgabe zu einem Typ. Das Verzeichnis kürzt nach 110 Zeichen, hier endet sie mit einem ganzen Wort */
const beispiel = i => { const b = V.beispiele[i]; return b ? 'Zum Beispiel: ' + schoen(b.length < 110 ? b : b.replace(/\s+\S*$/, '') + ' …') : ''; };
let ki = Math.max(0, KL.findIndex(k => String(k.k) === '10')), weg = KI ? 0 : 1, d = 1, E = [];
{ const k = holen('mathe-tonak-klasse'), i = KL.findIndex(x => String(x.k) === k || k && String(x.k).split('-').includes(k)); if (i >= 0) ki = i; }
const klasse = () => KL[ki].k;
const sag = s => { $('mScan').textContent = s; };

/* ---- Schritt 1: Klasse und Weg ---- */
function oben() {
  seg('sK', KL.map(k => k.titel), () => ki, i => { ki = i; try { localStorage.setItem('mathe-tonak-klasse', KL[i].k); } catch (e) {} oben(); });
  seg('sW', [KI ? 'Foto' : 'Foto (in Arbeit)', 'Text vom Blatt', 'Aus der Liste wählen'], () => weg, i => { weg = i; sag(''); oben(); });
  ['wFoto', 'wText', 'wListe'].forEach((w, i) => { $(w).hidden = i !== weg; });
  $('fAn').hidden = !KI; $('fAus').hidden = KI;
  if (weg === 2) auswahl($('wListe'), i => gewaehlt().has(i), (i, an) => { selbst(i, an); });
  mitZeig();
}
/* Die Liste ist lang: Der Knopf bleibt beim Scrollen unten stehen */
function mitZeig() { const n = alleAn().length; $('mit').hidden = weg !== 2 || !n; $('bMit').textContent = `Weiter mit ${n} ${n === 1 ? 'Aufgabentyp' : 'Aufgabentypen'}`; }
$('bMit').onclick = () => { $('erg').scrollIntoView({ block: 'start' }); $('hErg').focus({ preventScroll: true }); };
const BSP = '1. Berechne die Nullstellen mit der pq-Formel.\na) f(x) = x² − 4x + 3\nb) f(x) = 2x² + 4x − 16\n2. Gib den Scheitelpunkt an.\nf(x) = 2(x − 1)² + 5\n3. Berechne die Schnittpunkte der Parabel f(x) = x² − 2 mit der Geraden g(x) = x + 4.\n4. Berechne das Volumen des Zylinders.';
$('bZuText').onclick = () => { weg = 1; oben(); $('tText').focus(); };
$('bBsp').onclick = () => { if ($('tText').value.trim() && $('tText').value !== BSP) { sag('Leere zuerst das Textfeld, dann kannst du das Beispiel ansehen.'); return; } $('tText').value = BSP; const i = KL.findIndex(k => String(k.k) === '9'); if (i >= 0) { ki = i; oben(); } lies(); };
$('bText').onclick = () => lies();
function lies() {
  const t = $('tText').value; if (!t.trim()) { sag('Füge zuerst den Text des Arbeitsblatts ein.'); $('tText').focus(); return; }
  const l = MTX.erkenne(t.slice(0, 30000), V, klasse()); if (!l.length) { sag('In diesem Text ist keine Aufgabe zu finden.'); return; }
  ergebnis(l);
}

/* ---- Liste aller Aufgabentypen: für den Weg „Aus der Liste wählen“ und zum Verbessern ---- */
function auswahl(box, an, setze) {
  const k = +String(klasse()).split('-').pop(), S = String(klasse());
  box.innerHTML = '<input type="search" placeholder="Suchen, z. B. Parabel" aria-label="Aufgabentyp suchen"><div></div>';
  const f = box.firstChild, aus = box.lastChild;
  // eigene Klasse zuerst, dann die Klassen davor
  const TH = H.map((t, n) => ({ t, n })).filter(x => (x.t.ab || +String(x.t.klasse).split('-')[0]) <= k).sort((a, b) => (String(b.t.klasse) === S) - (String(a.t.klasse) === S) || parseInt(b.t.klasse) - parseInt(a.t.klasse));
  const zeile = i => `<label class="w"><input type="checkbox" data-i="${i}" ${an(i) ? 'checked' : ''}><span>${esc(T[i].name)}${f.value ? `<small>${esc(H[T[i].t].titel)}, ${klTitel(H[T[i].t])}</small>` : ''}</span></label>`;
  const zeig = () => {
    const q = f.value.trim().toLowerCase();
    if (!q) {
      aus.innerHTML = TH.map(x => { const L = T.map((_, i) => i).filter(i => T[i].t === x.n && !T[i].w), K = L.filter(i => !T[i].z), Z = L.filter(i => T[i].z);
        return `<details><summary>${esc(x.t.titel)} <small>${klTitel(x.t)}</small></summary><div class="in">${K.map(zeile).join('')}${Z.length && K.length ? `<details${Z.some(an) ? ' open' : ''}><summary class="wt">Weitere Aufgaben (${Z.length})</summary>${Z.map(zeile).join('')}</details>` : Z.map(zeile).join('')}</div></details>`; }).join('');
      return;
    }
    const da = new Set(TH.map(x => x.n)), l = T.map((_, i) => i).filter(i => da.has(T[i].t) && !T[i].w && q.split(/\s+/).every(w => (T[i].name + ' ' + H[T[i].t].titel).toLowerCase().includes(w))).slice(0, 24);
    MTX.treffer(q, V, klasse()).slice(0, 5).forEach(x => { if (l.length < 8 && !l.includes(x.i)) l.push(x.i); });
    aus.innerHTML = l.length ? l.map(zeile).join('') : '<p class="kl">Dazu gibt es noch keine Übungsblätter. Versuche ein anderes Wort.</p>';
  };
  f.oninput = zeig; aus.onchange = e => { const c = e.target.closest('[data-i]'); if (c) setze(+c.dataset.i, c.checked); }; zeig();
}
const alleAn = () => MTX.uebersicht(E).filter(x => x.an).map(x => x.typ), gewaehlt = () => new Set(alleAn());
const setze = (a, i, an) => { const t = a.typen.find(t => t.typ === i); if (t) t.an = an; else if (an) a.typen.push({ typ: i, an: true, sicher: true, auch: [] }); };
function selbst(i, an) {
  let a = E.find(a => a.selbst); if (!a) E.push(a = { selbst: true, nr: '', text: '', typen: [] });
  if (an) setze(a, i, true); else E.forEach(a => setze(a, i, false));
  a.typen = a.typen.filter(t => t.an); E = E.filter(a => !a.selbst || a.typen.length); zeigErg();
}

/* ---- Schritt 2: Übersicht. Die Seite entscheidet selbst und fragt nichts Fachliches: Auch unsichere Vorschläge sind angekreuzt, wegnehmen ist leichter als auswählen ---- */
function ergebnis(l) {
  E = l.map(a => ({ ...a, typen: a.typen.map(t => ({ ...t, an: true })) })); neu = 0; sag('');
  const S = l.flatMap(a => a.typen.map(t => t.d)).filter(x => x !== undefined); if (S.length) d = [0, 1, 2].sort((a, b) => S.filter(x => x === b).length - S.filter(x => x === a).length)[0];
  $('ergD').open = !alleAn().length; offenE.clear();
  zeigErg(); $('erg').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); $('hErg').focus({ preventScroll: true });
}
const nummern = l => { const n = [...new Set(l.map(a => a.nr).filter(Boolean))]; return n.length ? (n.length === 1 ? 'Aufgabe ' : 'Aufgaben ') + n.join(', ') : ''; };
const kreuz = (i, an, unten, n) => `<label class="w"><input type="checkbox" data-i="${i}"${n === undefined ? '' : ` data-a="${n}"`} ${an ? 'checked' : ''}><span>${esc(T[i].name)}${unten.filter(Boolean).map(u => `<small>${u}</small>`).join('')}</span></label>`;
const offenE = new Set(); $('ergU').addEventListener('toggle', e => { const t = e.target.dataset.e; if (t) offenE[e.target.open ? 'add' : 'delete'](t); }, true);
function zeigErg() {
  mitZeig();
  $('erg').hidden = !E.length; if (!E.length) return;
  const U = MTX.uebersicht(E), nurSelbst = E.every(a => a.selbst), nix = E.filter(a => !a.selbst && !a.typen.length), offen = nix.filter(a => !a.fehlt), fehlt = nix.filter(a => a.fehlt);
  $('hErg').textContent = nurSelbst ? 'Deine Auswahl' : 'Darum geht es auf deinem Blatt';
  $('ergT').textContent = !U.length ? 'Zu diesem Blatt wurde noch nichts Passendes gefunden.' : nurSelbst ? 'Diese Aufgabentypen hast du ausgewählt.' : `${U.length === 1 ? 'Ein Aufgabentyp' : U.length + ' Aufgabentypen'} erkannt. Du musst nichts auswählen, übernimm einfach alles. Wenn du willst, klappst du ein Thema auf und nimmst weg, was nicht zu deinem Blatt passt.`;
  $('ergU').innerHTML = H.map((th, n) => ({ th, l: U.filter(x => T[x.typ].t === n) })).filter(x => x.l.length).map(({ th, l }) => `<details class="a zu" data-e="${th.id}"${nurSelbst || offenE.has(String(th.id)) ? ' open' : ''}><summary><h3>${esc(th.titel)} <small>${klTitel(th)}</small></h3><span>${l.filter(x => x.an).length}</span></summary>${l.map(x => kreuz(x.typ, x.an, [beispiel(x.typ), x.nr.length ? esc(nummern(x.nr.map(nr => ({ nr })))) + ' auf deinem Blatt' : ''])).join('')}</details>`).join('')
    + (offen.length ? `<p class="kl">Nicht erkannt: ${esc(nummern(offen)) || (offen.length === 1 ? 'eine Aufgabe' : offen.length + ' Aufgaben')}. Unten bei „Einzelne Aufgaben ansehen“ kannst du selbst etwas auswählen.</p>` : '')
    + (fehlt.length ? `<p class="kl">Noch keine Übungsblätter gibt es zu: ${esc(nummern(fehlt)) || (fehlt.length === 1 ? 'einer Aufgabe' : fehlt.length + ' Aufgaben')}.</p>` : '');
  $('ergD').hidden = nurSelbst;
  $('ergA').innerHTML = E.map((a, n) => {
    if (a.selbst) return '';
    const auch = [...new Set(a.typen.filter(t => !t.sicher).flatMap(t => t.auch))].filter(i => !a.typen.some(t => t.typ === i)).slice(0, 3), thema = i => esc(H[T[i].t].titel) + ', ' + klTitel(H[T[i].t]);
    return `<div class="a"><h3>${a.nr ? `Aufgabe ${esc(a.nr)} auf deinem Blatt` : 'Aufgabe'}</h3>${a.text ? `<p class="tx">${schoen(a.text)}</p>` : ''}`
      + a.typen.map(t => kreuz(t.typ, t.an, [thema(t.typ)], n)).join('') + (auch.length ? '<p class="frage">Das könnte auch passen:</p>' + auch.map(i => kreuz(i, false, [thema(i)], n)).join('') : '')
      + (a.typen.length ? '' : `<p class="kl">${a.fehlt ? 'Zu diesem Thema gibt es noch keine Übungsblätter.' : 'Hier ist nicht klar, worum es geht.'}</p>`)
      + (a.fehlt ? '' : `<button type="button" class="lk" data-w="${n}">${a.typen.length ? 'Anderen Aufgabentyp auswählen' : 'Aufgabentyp selbst auswählen'}</button>`) + '</div>';
  }).join('');
  seg('sD', MTX.NAMEN, () => d, i => { d = i; zeigErg(); });
  const n = alleAn().length; $('bUeber').textContent = n ? `Zum Üben übernehmen (${n})` : 'Zum Üben übernehmen'; $('bUeber').disabled = !n;
}
/* In der Übersicht gilt ein Häkchen für das ganze Blatt, bei den einzelnen Aufgaben nur für diese */
$('erg').onchange = e => {
  const c = e.target; if (!c.dataset.i) return; const i = +c.dataset.i, n = c.dataset.a;
  if (n === undefined) E.forEach(a => { if (a.typen.some(t => t.typ === i)) setze(a, i, c.checked); }); else setze(E[+n], i, c.checked);
  zeigErg(); const b = document.querySelector(n === undefined ? `#ergU [data-i="${i}"]` : `#ergA [data-a="${n}"][data-i="${i}"]`); if (b) b.focus({ preventScroll: true });
};
$('ergA').onclick = e => {
  const b = e.target.closest('[data-w]'); if (!b) return; const a = E[+b.dataset.w];
  auswahl($('dlgL'), i => a.typen.some(t => t.typ === i && t.an), (i, an) => { setze(a, i, an); zeigErg(); });
  $('dlg').showModal();
};
$('dlgZu').onclick = () => $('dlg').close(); $('dlg').onclick = e => { if (e.target === $('dlg')) $('dlg').close(); };
$('bWeg').onclick = () => { E = []; zeigErg(); oben(); $('hScan').scrollIntoView({ block: 'center' }); };
$('bUeber').onclick = () => {
  const l = alleAn(); neu = l.length;
  l.forEach(i => { const th = H[T[i].t]; schreiben(th, MTM.setze(lesen(th), T[i].id, stufeOk(i, d), 0)); });
  MTKA.stoff(l.map(i => H[T[i].t].id + '.' + T[i].id), MTM.heute());        // mit Termin: Daraus entsteht der Lernplan
  if (online && !Object.keys(NACH).length) { location.href = '%BASE%mein-bereich/?neu=' + neu; return; }        // darf das Gerät nichts speichern, steht die Liste gleich hier
  E = []; zeigErg(); if (weg === 2) oben(); sicher = false; $('liste').hidden = false; zeigListe(); $('liste').scrollIntoView({ block: 'start' }); $('hListe').focus({ preventScroll: true });
};

/* ---- Foto (nur mit KI) ---- */
const F = []; let ab = null;
function fotos() {
  $('fotos').innerHTML = F.map((f, n) => `<div class="foto"><div class="kopf"><b>Foto ${n + 1}</b><button type="button" class="lk" data-x="${n}">Entfernen</button></div><div class="bild" data-f="${n}"><img src="${f.url}" alt="Dein Foto ${n + 1}" draggable="false"><div class="rahmen"></div>${['oben links', 'oben rechts', 'unten links', 'unten rechts'].map((t, e) => `<button type="button" class="ecke" data-e="${e}" aria-label="Ecke ${t} verschieben, auch mit den Pfeiltasten"></button>`).join('')}</div></div>`).join('');
  $('fLos').hidden = !F.length; $('lFoto').textContent = F.length ? 'Weiteres Foto' : 'Foto aufnehmen oder auswählen'; F.forEach((_, n) => rahmen(n));
}
function rahmen(n) {
  const f = F[n], b = $('fotos').querySelector(`[data-f="${n}"]`), r = b.querySelector('.rahmen'), p = x => 100 * x + '%';
  Object.assign(r.style, { left: p(f.x[0]), right: p(1 - f.x[1]), top: p(f.y[0]), bottom: p(1 - f.y[1]) });
  b.querySelectorAll('.ecke').forEach((k, e) => { k.style.left = `clamp(0px, calc(${p(f.x[e % 2])} - 22px), calc(100% - 44px))`; k.style.top = `clamp(0px, calc(${p(f.y[e >> 1])} - 22px), calc(100% - 44px))`; });
}
function ziehe(n, e, x, y) { const f = F[n], a = e % 2, b = e >> 1; f.x[a] = a ? Math.min(1, Math.max(f.x[0] + .1, x)) : Math.max(0, Math.min(f.x[1] - .1, x)); f.y[b] = b ? Math.min(1, Math.max(f.y[0] + .05, y)) : Math.max(0, Math.min(f.y[1] - .05, y)); rahmen(n); }
$('fotos').onpointerdown = ev => {
  const k = ev.target.closest('.ecke'); if (!k) return; const b = k.parentNode, n = +b.dataset.f, e = +k.dataset.e; k.setPointerCapture(ev.pointerId);
  k.onpointermove = m => { const r = b.getBoundingClientRect(); ziehe(n, e, (m.clientX - r.left) / r.width, (m.clientY - r.top) / r.height); };
  k.onpointerup = k.onpointercancel = () => { k.onpointermove = null; };
};
$('fotos').onkeydown = ev => { const k = ev.target.closest('.ecke'), w = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[ev.key]; if (!k || !w) return; ev.preventDefault(); const n = +k.parentNode.dataset.f, e = +k.dataset.e; ziehe(n, e, F[n].x[e % 2] + w[0], F[n].y[e >> 1] + w[1]); };
$('fotos').onclick = ev => { const x = ev.target.closest('[data-x]'); if (!x || ab) return; URL.revokeObjectURL(F[+x.dataset.x].url); F.splice(+x.dataset.x, 1); fotos(); };
$('iFoto').onchange = async ev => {
  const D = [...ev.target.files]; ev.target.value = ''; sag('');
  for (const f of D) {
    const url = URL.createObjectURL(f), img = new Image(); img.src = url;
    try { await img.decode(); F.push({ url, img, x: [0, 1], y: [.1, 1] }); } catch (e) { URL.revokeObjectURL(url); sag('Dieses Bild lässt sich nicht öffnen. Speichere es als JPG oder PNG, oder mache einen Screenshot davon.'); }       // oben ist am Anfang frei, dort steht meistens der Name
  }
  fotos();
};
/* Nur der Ausschnitt, neu gezeichnet: Ort und Gerät aus der Fotodatei gehen dabei verloren */
function ausschnitt(f) {
  const w = f.img.naturalWidth, h = f.img.naturalHeight, bw = (f.x[1] - f.x[0]) * w, bh = (f.y[1] - f.y[0]) * h, m = Math.min(1, 1900 / Math.max(bw, bh)), c = document.createElement('canvas');
  c.width = Math.round(bw * m); c.height = Math.round(bh * m); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(f.img, f.x[0] * w, f.y[0] * h, bw, bh, 0, 0, c.width, c.height);
  return new Promise((ok, nein) => c.toBlob(b => b ? ok(b) : nein(Error('bild')), 'image/jpeg', .86));
}
let LOKAL = false, openrouter;                              // setzt lokal.js, nur in der privaten Fassung
/*LOKAL*/
const FEHLER = { not_granted: 'Ohne deine Erlaubnis kann Claude das Foto nicht ansehen. Klicke noch einmal und erlaube es.', rate_limited: 'Gerade sind keine weiteren Anfragen möglich. Versuche es später noch einmal.', image_rejected: 'Dieses Bild wurde nicht angenommen. Versuche ein kleineres oder schärferes Foto.', cancelled: 'Abgebrochen.' };
function fertig(antwort) { const l = MTX.ausKI(antwort, V); if (l.length) ergebnis(l); else sag('Auf dem Foto war keine Aufgabe zu erkennen. Fotografiere das Blatt gerade, hell und ohne Schatten.'); }
$('bStopp').onclick = () => { if (ab) ab.abort(); };
$('bFoto').onclick = async () => {
  if (ab) return; ab = new AbortController(); $('bFoto').disabled = true; $('bStopp').hidden = false; sag('Das Blatt wird gelesen. Das kann einen Moment dauern.');
  try {
    if (LOKAL) { fertig(await openrouter(MTX.auftrag(V, klasse()), await Promise.all(F.map(ausschnitt)), ab.signal)); return; }
    const s = window.claude && claude.use ? await claude.use('sample') : null; if (!s) { sag('Die Fotoerkennung ist hier nicht verfügbar. Öffne die Seite auf claude.ai und melde dich an.'); return; }
    const g = await s.limits(); if (!g || !g.images) { sag('Bilder sind hier gerade nicht möglich. Nutze „Text vom Blatt“.'); return; }
    fertig(await s.json(MTX.auftrag(V, klasse()), { images: await Promise.all(F.map(ausschnitt)), signal: ab.signal }));
  } catch (e) { sag(ab.signal.aborted ? FEHLER.cancelled : e && e.text || FEHLER[e && e.code] || 'Das hat nicht geklappt. Versuche es noch einmal oder nutze „Text vom Blatt“.'); }
  finally { ab = null; $('bFoto').disabled = false; $('bStopp').hidden = true; }
};
oben();
