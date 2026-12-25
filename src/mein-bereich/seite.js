/* Ablauf auf „Mein Bereich“: einscannen → „Stimmt das?“ → eigene Liste. Die Liste ist dieselbe Merkliste wie auf den Themenseiten. */
{
const { $, esc, seg } = MTC, V = VERZ, KI = '%KI%' === 'ja', T = V.typen, H = V.themen;
const KL = MT_THEMEN.klassen.filter(k => H.some(t => String(t.klasse) === String(k.k)));
const online = !KI;                                      // auf der Website führen die Links relativ zu den Themenseiten
const holen = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const NACH = {};                                          // falls das Gerät nichts speichern darf: nur bis zum Schließen der Seite
const lesen = th => MTM.lese(th.merk in NACH ? NACH[th.merk] : holen(th.merk), () => true);
const schreiben = (th, l) => { const s = JSON.stringify(l); try { if (l.length) localStorage.setItem(th.merk, s); else localStorage.removeItem(th.merk); delete NACH[th.merk]; } catch (e) { NACH[th.merk] = s; } };
const nrVon = new Map(T.map((t, i) => [t.t + ' ' + t.id, i]));
const stufeOk = (i, d) => T[i].n[d] !== null ? d : T[i].n.findIndex(n => n !== null);
/* Aufgabentext für die Anzeige: Exponenten hoch, · und − statt * und - */
const schoen = s => esc(s).replace(/\^(-?\w+|\([^()]*\))/g, (_, e) => '<sup>' + e.replace(/^\((.*)\)$/, '$1') + '</sup>').replace(/\*/g, '·').replace(/(^|[\s(=>])-(?=[\s\d(a-z√])/g, '$1−');
const klTitel = th => 'Klasse ' + String(th.klasse).replace('-', '/');

let ki = Math.max(0, KL.findIndex(k => String(k.k) === '10')), weg = KI ? 0 : 1, d = 1, E = [], neu = 0, sicher = false;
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
}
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
  box.innerHTML = '<input type="search" placeholder="Suchen, z. B. Nullstellen" aria-label="Aufgabentyp suchen"><div></div>';
  const f = box.firstChild, aus = box.lastChild;
  // eigene Klasse zuerst, dann die Klassen davor
  const TH = H.map((t, n) => ({ t, n })).filter(x => (x.t.ab || +String(x.t.klasse).split('-')[0]) <= k).sort((a, b) => (String(b.t.klasse) === S) - (String(a.t.klasse) === S) || parseInt(b.t.klasse) - parseInt(a.t.klasse));
  const zeile = i => `<label class="w"><input type="checkbox" data-i="${i}" ${an(i) ? 'checked' : ''}><span>${esc(T[i].name)}${f.value ? `<small>${esc(H[T[i].t].titel)}, ${klTitel(H[T[i].t])}</small>` : ''}</span></label>`;
  const zeig = () => {
    const q = f.value.trim().toLowerCase();
    if (!q) {
      aus.innerHTML = TH.map(x => { const L = T.map((_, i) => i).filter(i => T[i].t === x.n), K = L.filter(i => !T[i].z), Z = L.filter(i => T[i].z);
        return `<details><summary>${esc(x.t.titel)} <small>${klTitel(x.t)}</small></summary><div class="in">${K.map(zeile).join('')}${Z.length && K.length ? '<p class="wt">Weitere Aufgaben</p>' : ''}${Z.map(zeile).join('')}</div></details>`; }).join('');
      return;
    }
    const da = new Set(TH.map(x => x.n)), l = T.map((_, i) => i).filter(i => da.has(T[i].t) && q.split(/\s+/).every(w => (T[i].name + ' ' + H[T[i].t].titel).toLowerCase().includes(w))).slice(0, 24);
    MTX.treffer(q, V, klasse()).slice(0, 5).forEach(x => { if (l.length < 8 && !l.includes(x.i)) l.push(x.i); });
    aus.innerHTML = l.length ? l.map(zeile).join('') : '<p class="kl">Dazu gibt es noch keine Übungsblätter. Versuche ein anderes Wort.</p>';
  };
  f.oninput = zeig; aus.onchange = e => { const c = e.target.closest('[data-i]'); if (c) setze(+c.dataset.i, c.checked); }; zeig();
}
const gewaehlt = () => new Set(E.flatMap(a => a.typen.filter(t => t.an).map(t => t.typ)));
function selbst(i, an) {
  let a = E.find(a => a.selbst); if (!a) E.push(a = { selbst: true, nr: '', text: '', typen: [] });
  if (an) { if (!gewaehlt().has(i)) a.typen.push({ typ: i, an: true, auch: [], sicher: true }); }
  else E.forEach(a => a.typen.forEach(t => { if (t.typ === i) t.an = false; }));
  a.typen = a.typen.filter(t => t.an); E = E.filter(a => !a.selbst || a.typen.length); zeigErg();
}

/* ---- Schritt 2: „Stimmt das?“ ---- */
function ergebnis(l) {
  E = l.map(a => ({ ...a, typen: a.typen.map(t => ({ ...t, an: t.sicher })) })); neu = 0; sag('');
  const S = l.flatMap(a => a.typen.map(t => t.d)).filter(x => x !== undefined); if (S.length) d = [0, 1, 2].sort((a, b) => S.filter(x => x === b).length - S.filter(x => x === a).length)[0];
  zeigErg(); $('erg').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); $('hErg').focus({ preventScroll: true });
}
const zeileE = (n, i, an) => `<label class="w"><input type="checkbox" data-a="${n}" data-i="${i}" ${an ? 'checked' : ''}><span>${esc(T[i].name)}<small>${esc(H[T[i].t].titel)}, ${klTitel(H[T[i].t])}</small></span></label>`;
function zeigErg() {
  $('erg').hidden = !E.length; if (!E.length) return;
  const offen = E.filter(a => a.typen.length && !a.typen.some(t => t.an)).length, nix = E.filter(a => !a.typen.length).length;
  $('ergT').textContent = E.every(a => a.selbst) ? 'Diese Aufgabentypen hast du ausgewählt.' : 'Die Erkennung kann sich irren. Vergleiche mit deinem Blatt und entferne, was nicht passt.' + (offen ? ` Bei ${offen === 1 ? 'einer Aufgabe' : offen + ' Aufgaben'} musst du selbst wählen.` : '') + (nix ? ` ${nix === 1 ? 'Eine Aufgabe' : nix + ' Aufgaben'} konnte${nix === 1 ? '' : 'n'} nicht zugeordnet werden.` : '');
  $('ergA').innerHTML = E.map((a, n) => {
    const kopf = a.selbst ? 'Selbst ausgewählt' : a.nr ? 'Aufgabe ' + a.nr : 'Aufgabe';
    let h = `<div class="a"><h3>${esc(kopf)}</h3>${a.text ? `<p class="tx">${schoen(a.text)}</p>` : ''}`;
    a.typen.forEach(t => {
      if (t.sicher || t.fest) h += zeileE(n, t.typ, t.an);
      else h += `<p class="frage">Was passt am besten?</p>` + [t.typ, ...t.auch].slice(0, 4).map(i => zeileE(n, i, a.typen.some(x => x.typ === i && x.an) || (t.mehr || []).includes(i))).join('');
    });
    if (!a.typen.length) h += `<p class="kl">${a.fehlt ? 'Zu diesem Thema gibt es noch keine Übungsblätter.' : 'Hier ist nicht klar, worum es geht.'}</p>`;
    if (!a.selbst && !a.fehlt) h += `<button type="button" class="lk" data-w="${n}">${a.typen.length ? 'Passt nicht? Anderen Aufgabentyp auswählen' : 'Aufgabentyp selbst auswählen'}</button>`;
    return h + '</div>';
  }).join('');
  seg('sD', MTX.NAMEN, () => d, i => { d = i; zeigErg(); });
  const n = alleAn().length; $('bUeber').textContent = n ? `Zum Üben übernehmen (${n})` : 'Zum Üben übernehmen'; $('bUeber').disabled = !n;
}
const alleAn = () => [...new Set(E.flatMap(a => a.typen.flatMap(t => (t.an ? [t.typ] : []).concat(t.mehr || []))))];
$('ergA').onchange = e => {
  const c = e.target; if (!c.dataset.i) return; const a = E[+c.dataset.a], i = +c.dataset.i, t = a.typen.find(t => t.typ === i);
  if (t) t.an = c.checked; else { const u = a.typen.find(t => !t.sicher && t.auch.includes(i)); u.mehr = (u.mehr || []).filter(x => x !== i).concat(c.checked ? [i] : []); }
  const s = `#ergA [data-a="${c.dataset.a}"][data-i="${i}"]`; zeigErg(); const b = document.querySelector(s); if (b) b.focus({ preventScroll: true });
};
$('ergA').onclick = e => {
  const b = e.target.closest('[data-w]'); if (!b) return; const n = +b.dataset.w, a = E[n];
  auswahl($('dlgL'), i => a.typen.some(t => t.typ === i && t.an || (t.mehr || []).includes(i)), (i, an) => {
    const t = a.typen.find(t => t.typ === i); a.typen.forEach(t => { if (t.mehr) t.mehr = t.mehr.filter(x => x !== i); });
    if (t) { t.an = an; } else if (an) a.typen.push({ typ: i, an: true, fest: true, sicher: true, auch: [] });
    zeigErg();
  });
  $('dlg').showModal();
};
$('dlgZu').onclick = () => $('dlg').close(); $('dlg').onclick = e => { if (e.target === $('dlg')) $('dlg').close(); };
$('bWeg').onclick = () => { E = []; zeigErg(); oben(); $('hScan').scrollIntoView({ block: 'center' }); };
$('bUeber').onclick = () => {
  const l = alleAn(); neu = l.length;
  l.slice().reverse().forEach(i => { const th = H[T[i].t]; schreiben(th, MTM.setze(lesen(th), T[i].id, stufeOk(i, d), 0)); });
  E = []; zeigErg(); if (weg === 2) oben(); sicher = false; zeigListe(); $('liste').scrollIntoView({ block: 'start' }); $('hListe').focus({ preventScroll: true });
};

/* ---- Eigene Liste ---- */
/* In der privaten Fassung führen die Links zur Website, noch nicht veröffentlichte Themen zur Vorschau auf dem Rechner */
const FERN = '%FERN%'.split(' ');
const adresse = (th, nr) => MTC.themaUrl(online ? '%BASE%' : FERN.includes(String(th.id)) ? 'https://paul-tonak-ctrl.github.io/mathe-tonak/' : 'http://localhost:8080/', th, nr);
const verweis = (typen, st, text, cls) => `<a ${cls ? `class="${cls}"` : ''} href="${adresse(H[T[typen[0]].t], MTX.nummer(V, typen, st, Math.random()))}" data-n="${typen.join(' ')}" data-d="${st}"${online ? '' : ' target="_blank" rel="noopener"'}>${text}</a>`;
function zeigListe() {
  const A = H.map((th, n) => ({ th, n, l: lesen(th).map(x => ({ i: nrVon.get(n + ' ' + x[0]), d: x[1], w: x[2] })).filter(x => x.i !== undefined && T[x.i].n[x.d] !== null) }));
  const ueben = A.map(a => ({ ...a, l: a.l.filter(x => x.w === 0) })).filter(a => a.l.length), kann = A.flatMap(a => a.l.filter(x => x.w === 1)), nie = A.flatMap(a => a.l.filter(x => x.w === 2)).length, n = ueben.reduce((s, a) => s + a.l.length, 0);
  let h = neu ? `<p class="neuda" role="status">${neu === 1 ? 'Ein Aufgabentyp ist' : neu + ' Aufgabentypen sind'} dazugekommen.</p>` : '';
  if (!n) h += `<p class="leer">${kann.length ? 'Gerade steht hier nichts mehr zum Üben.' : 'Hier steht noch nichts.'} Scanne ein Arbeitsblatt ein oder markiere auf einem Übungsblatt „Noch üben“.</p>`;
  else h += `<p class="kl">${n === 1 ? 'Ein Aufgabentyp' : n + ' Aufgabentypen'} aus ${ueben.length === 1 ? 'einem Thema' : ueben.length + ' Themen'}. Jeder Link öffnet ein neues Blatt mit Lösung.</p>`;
  ueben.forEach(({ th, l }) => {
    h += `<div class="th"><h3>${esc(th.titel)} <small>${klTitel(th)}</small></h3>`;
    // ein gemeinsames Blatt je Schwierigkeit, höchstens max Themen, das Grundlegende zuerst
    const B = [0, 1, 2].flatMap(s => { const S = l.filter(x => x.d === s && MTX.sammelbar(V, x.i)).map(x => x.i).sort((a, b) => T[a].k - T[b].k), t = []; if (S.length > 1) for (let j = 0; j < S.length; j += th.max) t.push(S.slice(j, j + th.max)); return t.map((x, j) => ({ s, x, nr: t.length > 1 ? j + 1 : 0 })); });
    const stufen = new Set(B.map(b => b.s)).size > 1;
    B.filter(b => b.x.length > 1).forEach(b => { h += verweis(b.x, b.s, 'Mein Übungsblatt' + (b.nr ? ' ' + b.nr : '') + ' mit ' + b.x.length + ' Themen' + (stufen ? ' · ' + MTX.NAMEN[b.s] : ''), 'btn'); });
    h += '<ul>' + l.map(x => `<li><span>${verweis([x.i], x.d, esc(T[x.i].name))}<small>${MTX.NAMEN[x.d]}</small></span><button type="button" class="kann" data-i="${x.i}" data-d="${x.d}" data-w="1" aria-label="Kann ich: ${esc(T[x.i].name)}, ${MTX.NAMEN[x.d]}">Kann ich</button></li>`).join('') + '</ul></div>';
  });
  if (kann.length) h += `<details class="fertig"${$('listeA').querySelector('.fertig[open]') ? ' open' : ''}><summary>Das kannst du schon (${kann.length})</summary><div class="th" style="border:0;margin:0;padding:0"><ul>${kann.map(x => `<li><span>${esc(T[x.i].name)}<small>${esc(H[T[x.i].t].titel)}, ${MTX.NAMEN[x.d]}</small></span><button type="button" class="kann" data-i="${x.i}" data-d="${x.d}" data-w="0" aria-label="Wieder üben: ${esc(T[x.i].name)}, ${MTX.NAMEN[x.d]}">Wieder üben</button></li>`).join('')}</ul></div></details>`;
  if (nie) h += `<p class="kl">Hattet ihr noch nicht: ${nie === 1 ? 'ein Aufgabentyp' : nie + ' Aufgabentypen'}.</p>`;
  if (n || kann.length || nie) h += `<p class="kl" style="margin-top:14px">Nur auf diesem Gerät gespeichert${online ? '. Deine Markierungen von den Übungsblättern stehen auch hier' : ', getrennt von der Website'}.</p><button type="button" class="lk" data-l="1">${sicher ? 'Wirklich alles löschen?' : 'Liste löschen'}</button>`;
  $('listeA').innerHTML = h; $('aListe').hidden = !n; $('aListe').textContent = `Das übst du noch (${n})`;
}
$('listeA').onclick = e => {
  const a = e.target.closest('a[data-n]'), b = e.target.closest('button');
  // beim nächsten Klick ein anderes Blatt
  if (a) setTimeout(() => { const t = a.dataset.n.split(' ').map(Number); a.href = adresse(H[T[t[0]].t], MTX.nummer(V, t, +a.dataset.d, Math.random())); }, 0);
  if (!b) return; neu = 0;
  if (b.dataset.l) { if (sicher) { H.forEach(th => { if (lesen(th).length) schreiben(th, []); }); sicher = false; } else sicher = true; zeigListe(); const l = $('listeA').querySelector('[data-l]'); (l || $('hListe')).focus({ preventScroll: true }); return; }
  sicher = false; const i = +b.dataset.i, th = H[T[i].t]; schreiben(th, MTM.setze(lesen(th), T[i].id, +b.dataset.d, +b.dataset.w)); zeigListe(); $('hListe').focus({ preventScroll: true });
};
addEventListener('storage', () => zeigListe()); addEventListener('pageshow', e => { if (e.persisted) zeigListe(); });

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
const FEHLER = { not_granted: 'Ohne deine Erlaubnis kann Claude das Foto nicht ansehen. Klicke noch einmal und erlaube es.', rate_limited: 'Gerade sind keine weiteren Anfragen möglich. Versuche es später noch einmal.', image_rejected: 'Dieses Bild wurde nicht angenommen. Versuche ein kleineres oder schärferes Foto.', cancelled: 'Abgebrochen.' };
$('bStopp').onclick = () => { if (ab) ab.abort(); };
$('bFoto').onclick = async () => {
  if (ab) return; ab = new AbortController(); $('bFoto').disabled = true; $('bStopp').hidden = false; sag('Das Blatt wird gelesen. Das kann einen Moment dauern.');
  try {
    const s = window.claude && claude.use ? await claude.use('sample') : null; if (!s) { sag('Die Fotoerkennung ist hier nicht verfügbar. Öffne die Seite auf claude.ai und melde dich an.'); return; }
    const g = await s.limits(); if (!g || !g.images) { sag('Bilder sind hier gerade nicht möglich. Nutze „Text vom Blatt“.'); return; }
    const l = MTX.ausKI(await s.json(MTX.auftrag(V, klasse()), { images: await Promise.all(F.map(ausschnitt)), signal: ab.signal }), V);
    if (l.length) ergebnis(l); else sag('Auf dem Foto war keine Aufgabe zu erkennen. Fotografiere das Blatt gerade, hell und ohne Schatten.');
  } catch (e) { sag(ab.signal.aborted ? FEHLER.cancelled : FEHLER[e && e.code] || 'Das hat nicht geklappt. Versuche es noch einmal oder nutze „Text vom Blatt“.'); }
  finally { ab = null; $('bFoto').disabled = false; $('bStopp').hidden = true; }
};

$('foot').textContent = KI ? 'Private Fassung zum Ausprobieren. Fotos gehen nur zum Erkennen an Claude. Links zu noch nicht veröffentlichten Themen öffnen die Vorschau auf dem Rechner.' : 'Keine Anmeldung, kein Tracking: Dein Text wird nur auf diesem Gerät gelesen und nirgends gespeichert.';
MTC.themeCtl(); oben(); zeigListe();
}
