/* mathe-tonak · Merkliste „Kann ich“ und „Noch üben“ (MTM). Liegt nur im localStorage des Geräts, nichts wird verschickt.
   Aussehen in shared/merken.css. Ein Eintrag ist [Aufgabentyp, Schwierigkeit, 1 kann ich / 0 noch üben], der neueste steht vorne.

   MTM.init({ key,                           // Name im localStorage
     gueltig(typ, d),                        // gibt es diesen Aufgabentyp noch?
     name(typ, d),                           // Beschriftung in der Liste
     gruppen(): [{ typ, d, n }],             // Aufgaben auf dem Blatt in der Reihenfolge der Überschriften (.auf), n = Nummer
     blatt(typ, d) })                        // Übungsblatt dazu öffnen
   Die Seite braucht #pgwrap, #pages, #mkBox (Liste in den Einstellungen) und #mkBlatt (unter dem Blatt, für schmale Bildschirme).
   MTM.neu() nach jedem neuen Blatt, MTM.ergebnis([[typ, d, gut]]) nach einem Test. */
var MTM = (function () {
'use strict';
const ZEIG = 5;                                             // so viele Themen stehen gleich da
function lese(text, gueltig) {
  let l; try { l = JSON.parse(text); } catch (e) {}
  const da = {};
  return (Array.isArray(l) ? l : []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && [0, 1, 2].includes(x[1]) && (x[2] === 0 || x[2] === 1) && gueltig(x[0], x[1]) &&
    !da[x[0] + x[1]] && (da[x[0] + x[1]] = 1)).map(x => x.slice(0, 3));
}
const stand = (l, typ, d) => { const x = l.find(x => x[0] === typ && x[1] === d); return x ? x[2] : null; };
/* gut = null nimmt die Markierung weg */
const setze = (l, typ, d, gut) => (gut === null ? [] : [[typ, d, gut]]).concat(l.filter(x => x[0] !== typ || x[1] !== d));
/* Testergebnis: Eine falsche Aufgabe reicht für „noch üben“, auch wenn eine andere desselben Typs richtig war */
function eintragen(l, E) {
  const alle = {}; E.forEach(([typ, d, gut]) => { const k = typ + '-' + d; alle[k] = [typ, d, alle[k] ? alle[k][2] & gut : gut]; });
  return Object.values(alle).reverse().reduce((m, x) => setze(m, ...x), l);
}

let o, layer, liste = [], alle = false, sicher = false;
const $ = id => document.getElementById(id);
const holen = () => { try { liste = lese(localStorage.getItem(o.key), o.gueltig); } catch (e) {} };
const sichern = () => { try { if (liste.length) localStorage.setItem(o.key, JSON.stringify(liste)); else localStorage.removeItem(o.key); } catch (e) {} };
function knoepfe(box, g) {
  const s = stand(liste, g.typ, g.d);
  [['Kann ich', 1], ['Noch üben', 0]].forEach(([text, gut]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = text; b.dataset.gut = gut; b.setAttribute('aria-pressed', s === gut); b.setAttribute('aria-label', 'Aufgabe ' + g.n + ': ' + text);
    b.onclick = () => {
      holen(); liste = setze(liste, g.typ, g.d, stand(liste, g.typ, g.d) === gut ? null : gut); sichern();
      const ort = box.parentNode, i = [...ort.children].indexOf(box); zeig(); ort.children[i].querySelector(`[data-gut="${gut}"]`).focus({ preventScroll: true });
    };
    box.append(b);
  });
}
function zeig() {
  const G = o.gruppen(), unten = $('mkBlatt');
  layer.replaceChildren(...G.map(g => { const e = document.createElement('div'); knoepfe(e, g); return e; }));
  unten.innerHTML = '<h2>Wie lief es?</h2><div class="mk-z"></div>';
  const E = G.filter((g, i) => G.findIndex(x => x.typ === g.typ) === i);        // Blatt mit nur einem Aufgabentyp: eine Zeile reicht
  unten.lastChild.append(...E.map(g => { const e = document.createElement('div'), t = document.createElement('span'); t.textContent = (E.length < G.length ? '' : g.n + '. ') + g.titel; e.append(t); knoepfe(e, g); return e; }));
  kasten(); ort();
}
function kasten() {
  const L = liste.filter(x => !x[2]), k = liste.length - L.length, box = $('mkBox');
  box.hidden = !liste.length; box.replaceChildren(); if (!liste.length) return;
  const neu = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; if (tag === 'button') e.type = 'button'; box.append(e); return e; };
  if (L.length) {
    neu('b', 'Das übst du noch'); neu('p', 'Klicke auf ein Thema für ein Übungsblatt.');
    L.slice(0, alle ? L.length : ZEIG).forEach(x => { neu('button', o.name(x[0], x[1]), 'mk-t').onclick = () => o.blatt(x[0], x[1]); });
    if (L.length > ZEIG) neu('button', alle ? 'Weniger zeigen' : 'Alle ' + L.length + ' zeigen', 'mk-k').onclick = () => { alle = !alle; kasten(); };
  }
  if (k) neu('p', 'Das kannst du schon: ' + k + (k === 1 ? ' Thema' : ' Themen') + '.');
  neu('p', 'Nur auf diesem Gerät gespeichert.', 'mk-n');
  neu('button', sicher ? 'Wirklich alles löschen?' : 'Markierungen löschen', 'mk-k').onclick = () => { if (sicher) { liste = []; sichern(); sicher = false; zeig(); } else { sicher = true; kasten(); box.lastChild.focus(); } };
}
/* rechts in der Zeile mit „Aufgabe 1“. Ist das Blatt stark verkleinert, stehen die Knöpfe stattdessen unter dem Blatt. */
function ort() {
  const pg = $('pages').querySelector('.pg'); if (!pg || !pg.offsetWidth) return;
  const klein = pg.getBoundingClientRect().width / pg.offsetWidth < .7, z = layer.getBoundingClientRect(), K = [...$('pages').querySelectorAll('.auf')];
  layer.hidden = klein; $('mkBlatt').hidden = !klein;
  [...layer.children].forEach((e, i) => { const r = K[i].getBoundingClientRect(); e.style.right = (z.right - r.right) + 'px'; e.style.top = (r.top - z.top + r.height / 2 - 13) + 'px'; });
}
function init(opt) {
  o = opt; layer = document.createElement('div'); layer.className = 'mk'; $('pgwrap').append(layer);
  const ob = new ResizeObserver(() => requestAnimationFrame(() => requestAnimationFrame(ort))); ob.observe($('pgwrap')); ob.observe($('pages'));
}
return { lese, stand, setze, eintragen, init, neu: () => { holen(); sicher = false; zeig(); }, ergebnis: E => { holen(); liste = eintragen(liste, E); sichern(); zeig(); } };
})();
if (typeof module !== 'undefined') module.exports = MTM;
