/* „Das übst du noch“ und „Das kannst du schon“. Steht auf „Mein Bereich“, in der privaten Fassung auch unter „Klassenarbeit“. Braucht gemeinsam.js, #listeA, #hListe */
let neu = 0, sicher = false;
const verweis = (typen, st, text, cls) => `<a ${cls ? `class="${cls}"` : ''} href="${adresse(H[T[typen[0]].t], MTX.nummer(V, typen, st, Math.random()))}" data-n="${typen.join(' ')}" data-d="${st}"${online ? '' : ' target="_blank" rel="noopener"'}>${text}</a>`;
function zeigListe() {
  const A = H.map((th, n) => ({ th, n, l: lesen(th).map(x => ({ i: nrVon.get(n + ' ' + x[0]), d: x[1], w: x[2] })).filter(x => x.i !== undefined && T[x.i].n[x.d] !== null) }));
  const ueben = A.map(a => ({ ...a, l: a.l.filter(x => x.w === 0) })).filter(a => a.l.length), kann = A.flatMap(a => a.l.filter(x => x.w === 1)), nie = A.flatMap(a => a.l.filter(x => x.w === 2)).length, n = ueben.reduce((s, a) => s + a.l.length, 0);
  let h = neu ? `<p class="neuda" role="status">${neu === 1 ? 'Ein Aufgabentyp ist' : neu + ' Aufgabentypen sind'} dazugekommen.</p>` : '';
  if (!n) h += `<p class="leer">${kann.length ? 'Gerade steht hier nichts mehr zum Üben.' : 'Hier steht noch nichts.'} ${online ? '<a href="%BASE%klassenarbeit/">Scanne ein Arbeitsblatt ein</a>' : 'Scanne ein Arbeitsblatt ein'} oder markiere auf einem Übungsblatt „Noch üben“.</p>`;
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
  $('listeA').innerHTML = h;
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
