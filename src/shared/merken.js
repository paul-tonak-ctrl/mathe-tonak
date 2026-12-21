/* mathe-tonak · Merkliste „Kann ich“ und „Noch üben“ (MTM). Liegt nur im localStorage des Geräts, nichts wird verschickt.
   Aussehen in shared/merken.css. Ein Eintrag ist [Aufgabentyp, Schwierigkeit, 1 kann ich / 0 noch üben / 2 hatten wir noch nicht], der neueste steht vorne.

   MTM.init({ key,                           // Name im localStorage
     gueltig(typ, d),                        // gibt es diesen Aufgabentyp noch?
     name(typ, d),                           // Beschriftung in der Liste
     gruppen(): [{ typ, d, n }],             // Aufgaben auf dem Blatt in der Reihenfolge der Überschriften (.auf), n = Nummer
     blatt(typ, d),                          // Übungsblatt dazu öffnen
     sammelbar(typ), sammel([typ, …], d)     // freiwillig: ein gemeinsames Blatt aus allen Themen einer Schwierigkeit
     geleert() })                            // freiwillig: nach „Markierungen löschen“
   Die Seite braucht #pgwrap, #pages, #mkBox (Liste in den Einstellungen) und #mkBlatt (unter dem Blatt, für schmale Bildschirme).
   MTM.neu() nach jedem neuen Blatt, MTM.ergebnis([[typ, d, gut]]) nach einem Test.
   MTM.knoepfe(element, { typ, d, n }, danach) setzt die drei Antworten auch an andere Stellen, MTM.wert(typ, d) liest eine Antwort. */
var MTM = (function () {
'use strict';
const ZEIG = 5;                                             // so viele Themen stehen gleich da
function lese(text, gueltig) {
  let l; try { l = JSON.parse(text); } catch (e) {}
  const da = {};
  return (Array.isArray(l) ? l : []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && [0, 1, 2].includes(x[1]) && [0, 1, 2].includes(x[2]) && gueltig(x[0], x[1]) &&
    !da[x[0] + x[1]] && (da[x[0] + x[1]] = 1)).map(x => x.slice(0, 3));
}
const stand = (l, typ, d) => { const x = l.find(x => x[0] === typ && x[1] === d); return x ? x[2] : null; };
/* gut = null nimmt die Markierung weg */
const setze = (l, typ, d, gut) => (gut === null ? [] : [[typ, d, gut]]).concat(l.filter(x => x[0] !== typ || x[1] !== d));
/* Testergebnis: Eine falsche Aufgabe reicht für „noch üben“, auch wenn eine andere desselben Typs richtig war.
   „Hatten wir noch nicht“ bleibt stehen, wenn die Aufgabe falsch oder leer ist. */
function eintragen(l, E) {
  const alle = {}; E.forEach(([typ, d, gut]) => { const k = typ + '-' + d; alle[k] = [typ, d, alle[k] ? alle[k][2] & gut : gut]; });
  return Object.values(alle).filter(x => x[2] || stand(l, x[0], x[1]) !== 2).reverse().reduce((m, x) => setze(m, ...x), l);
}

let o, layer, liste = [], alle = false, sicher = false;
const $ = id => document.getElementById(id);
const holen = () => { try { liste = lese(localStorage.getItem(o.key), o.gueltig); } catch (e) {} };
const sichern = () => { try { if (liste.length) localStorage.setItem(o.key, JSON.stringify(liste)); else localStorage.removeItem(o.key); } catch (e) {} };
const WORT = [['Kann ich', 1], ['Noch üben', 0], ['Hatten wir noch nicht', 2]];
function knoepfe(box, g, danach) {
  WORT.forEach(([text, gut]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = text; b.dataset.gut = gut; b.setAttribute('aria-pressed', stand(liste, g.typ, g.d) === gut); b.setAttribute('aria-label', (g.n ? 'Aufgabe ' + g.n : g.titel) + ': ' + text);
    b.onclick = () => {
      holen(); liste = setze(liste, g.typ, g.d, stand(liste, g.typ, g.d) === gut ? null : gut); sichern();
      const eltern = box.parentNode, i = [...eltern.children].indexOf(box); zeig();
      if (danach) { const s = stand(liste, g.typ, g.d); box.querySelectorAll('[data-gut]').forEach(k => k.setAttribute('aria-pressed', +k.dataset.gut === s)); danach(); }
      else eltern.children[i].querySelector(`[data-gut="${gut}"]`).focus({ preventScroll: true });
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
  const L = liste.filter(x => x[2] === 0), k = liste.filter(x => x[2] === 1).length, nie = liste.length - L.length - k, box = $('mkBox');
  box.hidden = !liste.length; box.replaceChildren(); if (!liste.length) return;
  const neu = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; if (tag === 'button') e.type = 'button'; box.append(e); return e; };
  if (L.length) {
    neu('b', 'Das übst du noch'); neu('p', 'Klicke auf ein Thema für ein Übungsblatt.');
    L.slice(0, alle ? L.length : ZEIG).forEach(x => { neu('button', o.name(x[0], x[1]), 'mk-t').onclick = () => o.blatt(x[0], x[1]); });
    if (L.length > ZEIG) neu('button', alle ? 'Weniger zeigen' : 'Alle ' + L.length + ' zeigen', 'mk-k').onclick = () => { alle = !alle; kasten(); };
  }
  if (o.sammel) ['Basis', 'Standard', 'Experte'].forEach((name, d) => {
    const l = L.filter(x => x[1] === d && o.sammelbar(x[0])).map(x => x[0]);
    if (l.length > 1) neu('button', 'Gemeinsames Blatt · ' + name, 'btn mk-g').onclick = () => o.sammel(l, d);
  });
  if (k) neu('p', 'Das kannst du schon: ' + k + (k === 1 ? ' Thema' : ' Themen') + '.');
  if (nie) neu('p', 'Hattet ihr noch nicht: ' + nie + (nie === 1 ? ' Thema' : ' Themen') + '.');
  neu('p', 'Nur auf diesem Gerät gespeichert.', 'mk-n');
  neu('button', sicher ? 'Wirklich alles löschen?' : 'Markierungen löschen', 'mk-k').onclick = () => { if (sicher) { liste = []; sichern(); sicher = false; zeig(); if (o.geleert) o.geleert(); } else { sicher = true; kasten(); box.lastChild.focus(); } };
}
/* rechts in der Zeile mit „Aufgabe 1“. Ist das Blatt stark verkleinert oder eine Überschrift zu lang, stehen die Knöpfe stattdessen unter dem Blatt. */
function ort() {
  const pg = $('pages').querySelector('.pg'); if (!pg || !pg.offsetWidth) return;
  layer.hidden = false;
  const z = layer.getBoundingClientRect(), K = [...$('pages').querySelectorAll('.auf')], text = document.createRange();
  const klein = pg.getBoundingClientRect().width / pg.offsetWidth < .7 || [...layer.children].some((e, i) => { text.selectNodeContents(K[i]); return K[i].getBoundingClientRect().right - text.getBoundingClientRect().right < e.offsetWidth + 10; });
  layer.hidden = klein; $('mkBlatt').hidden = !klein;
  [...layer.children].forEach((e, i) => { const r = K[i].getBoundingClientRect(); e.style.right = (z.right - r.right) + 'px'; e.style.top = (r.top - z.top + r.height / 2 - 13) + 'px'; });
}
function init(opt) {
  o = opt; layer = document.createElement('div'); layer.className = 'mk'; $('pgwrap').append(layer);
  const ob = new ResizeObserver(() => requestAnimationFrame(() => requestAnimationFrame(ort))); ob.observe($('pgwrap')); ob.observe($('pages'));
}
return { lese, stand, setze, eintragen, init, knoepfe, wert: (typ, d) => stand(liste, typ, d), neu: () => { holen(); sicher = false; zeig(); }, ergebnis: E => { holen(); liste = eintragen(liste, E); sichern(); zeig(); } };
})();
if (typeof module !== 'undefined') module.exports = MTM;
