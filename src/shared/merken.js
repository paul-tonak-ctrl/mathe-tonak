/* mathe-tonak · Merkliste „Kann ich“ und „Noch üben“ (MTM). Liegt im localStorage des Geräts. Dieser Baustein verschickt nichts, das macht nur shared/konto.js nach einer Anmeldung.
   Aussehen in shared/merken.css. Ein Eintrag ist [Aufgabentyp, Schwierigkeit, 1 kann ich / 0 noch üben / 2 hatten wir noch nicht, Tag], der neueste steht vorne.
   Tag: wann markiert wurde, als Nummer des Kalendertags ohne Uhrzeit, für „Heute üben“ (shared/heute.js). Einträge von vor dem 26.12.2026 haben keinen.

   MTM.init({ key,                           // Name im localStorage
     gueltig(typ, d),                        // gibt es diesen Aufgabentyp noch?
     name(typ),                              // Name in der Liste, die Schwierigkeit steht als Überschrift darüber
     gruppen(): [{ typ, d, n }],             // Aufgaben auf dem Blatt in der Reihenfolge der Überschriften (.auf), n = Nummer
                                             // typ null = Überschrift ohne Aufgabentyp (keine Knöpfe)
     teile: true,                            // freiwillig: Knöpfe als Fußzeile im Rechenfeld jeder Teilaufgabe (n = '1a'), das Thema hält dort Platz frei (luft in gleichungen/app.html), wenn eine Überschrift mehrere Aufgabentypen hat
     blatt(typ, d),                          // Übungsblatt dazu öffnen
     sammelbar(typ), sammel([typ, …], d)     // freiwillig: ein gemeinsames Blatt aus allen Themen einer Schwierigkeit
     max,                                    // so viele Themen passen auf das gemeinsame Blatt
     geleert() })                            // freiwillig: nach „Markierungen löschen“
   Die Seite braucht #pgwrap, #pages, #mkBox (Liste in den Einstellungen) und #mkBlatt (unter dem Blatt, für schmale Bildschirme).
   MTM.platz() nach dem Aufbau des Blatts (nicht bei teile), MTM.neu() nach jedem neuen Blatt, MTM.ergebnis([[typ, d, gut]]) nach einem Test.
   MTM.knoepfe(element, { typ, d, n }, danach) setzt die drei Antworten auch an andere Stellen, MTM.wert(typ, d) liest eine Antwort, MTM.offen(d) die Typen mit „Noch üben“. */
var MTM = (function () {
'use strict';
const BREIT = 80, LUFT = 10;                                // Platz für die drei Symbole und Abstand zur Überschrift in Pixeln des Blatts
const ZEIG = 3;                                             // bis zu so vielen Themen ist die Liste aufgeklappt
const STUFE = ['Basis', 'Standard', 'Experte'];
function lese(text, gueltig) {
  let l; try { l = JSON.parse(text); } catch (e) {}
  const da = {};
  return (Array.isArray(l) ? l : []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && [0, 1, 2].includes(x[1]) && [0, 1, 2].includes(x[2]) && gueltig(x[0], x[1]) &&
    !da[x[0] + x[1]] && (da[x[0] + x[1]] = 1)).map(x => x.slice(0, Number.isInteger(x[3]) ? 4 : 3));
}
/* Mit Konto (shared/konto.js) liegt die Liste nicht nur hier */
const wo = () => { try { if (JSON.parse(localStorage.getItem('mathe-tonak-konto')).rt) return 'In deinem Konto gespeichert'; } catch (e) {} return 'Nur auf diesem Gerät gespeichert'; };
const stand = (l, typ, d) => { const x = l.find(x => x[0] === typ && x[1] === d); return x ? x[2] : null; };
/* Kalendertag auf diesem Gerät als fortlaufende Nummer */
const heute = (t = new Date()) => Math.round(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
/* gut = null nimmt die Markierung weg */
const setze = (l, typ, d, gut, tag = heute()) => (gut === null ? [] : [[typ, d, gut, tag]]).concat(l.filter(x => x[0] !== typ || x[1] !== d));
/* Testergebnis: Eine falsche Aufgabe reicht für „noch üben“, auch wenn eine andere desselben Typs richtig war.
   „Hatten wir noch nicht“ bleibt stehen, wenn die Aufgabe falsch oder leer ist. */
function eintragen(l, E) {
  const alle = {}; E.forEach(([typ, d, gut]) => { const k = typ + '-' + d; alle[k] = [typ, d, alle[k] ? alle[k][2] & gut : gut]; });
  return Object.values(alle).filter(x => x[2] || stand(l, x[0], x[1]) !== 2).reverse().reduce((m, x) => setze(m, ...x), l);
}

let o, layer, liste = [], auf = null, sicher = false;
const $ = id => document.getElementById(id);
const holen = () => { try { liste = lese(localStorage.getItem(o.key), o.gueltig); } catch (e) {} };
const sichern = () => { try { if (liste.length) localStorage.setItem(o.key, JSON.stringify(liste)); else localStorage.removeItem(o.key); } catch (e) {} };
const WORT = [['Kann ich', 1, 'M5 12.5l4.5 4.5L19 7.5'], ['Noch üben', 0, 'M19 12a7 7 0 1 1-2-4.9M19 3.5V8h-4.5'], ['Hatten wir noch nicht', 2, 'M20 12a8 8 0 1 1-16 0a8 8 0 0 1 16 0M12 7.5V12l3 2']];
function knoepfe(box, g, danach) {
  WORT.forEach(([text, gut, bild]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + bild + '"/></svg><i>' + text + '</i>'; b.title = text; b.dataset.gut = gut; b.setAttribute('aria-pressed', stand(liste, g.typ, g.d) === gut); b.setAttribute('aria-label', (g.n ? 'Aufgabe ' + g.n : g.titel) + ': ' + text);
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
  layer.replaceChildren(...G.map(g => { const e = document.createElement('div'); e.dataset.n = g.n; if (o.teile) e.className = 'mk-f'; if (g.typ) knoepfe(e, g); return e; }));
  unten.innerHTML = '<h2>Wie lief es?</h2><div class="mk-z"></div>';
  const E = G.filter((g, i) => g.typ && G.findIndex(x => x.typ === g.typ) === i);      // Blatt mit nur einem Aufgabentyp: eine Zeile reicht
  unten.lastChild.append(...E.map(g => { const e = document.createElement('div'), t = document.createElement('span'); t.textContent = (o.teile || E.length < G.length || !g.n ? '' : g.n + '. ') + g.titel; e.append(t); knoepfe(e, g); return e; }));
  kasten(); ort();
}
function kasten() {
  const L = liste.filter(x => x[2] === 0), k = liste.filter(x => x[2] === 1).length, nie = liste.length - L.length - k, box = $('mkBox');
  box.hidden = !liste.length; box.replaceChildren(); if (!liste.length) return;
  const neu = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; if (tag === 'button') e.type = 'button'; box.append(e); return e; };
  if (L.length) {
    neu('b', 'Das übst du noch');
    const S = STUFE.map((name, d) => ({ name, d, alle: L.filter(x => x[1] === d) })).filter(s => s.alle.length);
    // zuerst ein Blatt aus allen Themen einer Schwierigkeit, die einzelnen Themen darunter, bei vielen zugeklappt
    S.forEach(s => {
      const l = o.sammel ? s.alle.map(x => x[0]).filter(o.sammelbar) : [];
      if (l.length < 2) return;
      neu('button', 'Mein Übungsblatt' + (S.length > 1 ? ' · ' + s.name : ''), 'btn mk-g').onclick = () => o.sammel(l, s.d);
      if (l.length > o.max) neu('p', 'Mit ' + o.max + ' von ' + l.length + ' Themen. Die übrigen kommen dran, wenn du „Kann ich“ markierst.');
    });
    const e = neu('details', ''), kopf = document.createElement('summary');
    kopf.textContent = L.length === 1 ? 'Einzelnes Thema' : 'Einzelne Themen (' + L.length + ')'; e.append(kopf);
    e.open = auf === null ? L.length <= ZEIG : auf; kopf.onclick = () => { auf = !e.open; };
    S.forEach(s => {
      const h = document.createElement('h4'), u = document.createElement('ul'); h.textContent = s.name; e.append(h, u);
      s.alle.forEach(x => { const z = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.className = 'mk-t'; b.textContent = o.name(x[0]); b.setAttribute('aria-label', 'Übungsblatt öffnen: ' + o.name(x[0]) + ', ' + s.name); b.onclick = () => o.blatt(x[0], x[1]); z.append(b); u.append(z); });
    });
  }
  const T = n => n + (n === 1 ? ' Thema' : ' Themen');
  if (k) neu('p', 'Das kannst du schon: ' + T(k) + '.');
  if (nie) neu('p', 'Hattet ihr noch nicht: ' + T(nie) + '.');
  neu('p', wo() + '.', 'mk-n');
  neu('button', sicher ? 'Wirklich alles löschen?' : 'Markierungen löschen', 'mk-k').onclick = () => { if (sicher) { liste = []; sichern(); sicher = false; zeig(); if (o.geleert) o.geleert(); } else { sicher = true; kasten(); box.lastChild.focus(); } };
}
const kopf = n => [...$('pages').querySelectorAll('.auf')].find(a => a.querySelector('b')?.textContent === 'Aufgabe ' + n);
/* Hält in jeder Überschrift Platz für die Knöpfe frei, nach render() und vor applyView() aufrufen. Reicht die Zeile nicht, bekommt die Überschrift eine
   Zeile mehr. Die ist so hoch wie ein Kästchen, deshalb gibt dafür das Rechenfeld mit der meisten Luft auf derselben Seite eine Reihe ab: Reihenfolge und Seiten bleiben gleich (Paul, 29.12.2026) */
function platz() {
  if (!o || o.teile) return;
  const P = $('pages'), an = P.classList.contains('show-lsg'); P.classList.add('show-lsg');      // Lösungen mitmessen
  o.gruppen().forEach(g => {
    const a = g.typ && kopf(g.n); if (!a) return;
    const vor = a.offsetHeight, s = document.createElement('span'); s.className = 'mk-p'; s.style.cssText = 'display:inline-block;width:' + (BREIT + LUFT) + 'px;height:1px;vertical-align:middle'; a.append(s);
    const mehr = a.offsetHeight - vor; if (mehr < 2) return;
    const ct = a.closest('.ct'), ueber = ct.lastElementChild.offsetTop + ct.lastElementChild.offsetHeight - ct.clientHeight; if (ueber <= 0) return;
    const R = [...ct.querySelectorAll('.rw,.g4')].map(r => { const F = [...r.querySelectorAll('.fd')]; return { r, F, luft: Math.min(...F.map(f => f.offsetHeight - Math.max(75, ...[...f.querySelectorAll('.ls')].map(l => l.offsetTop + l.offsetHeight)))) }; })
      .filter(x => x.F.length && x.luft >= 19).sort((x, y) => y.luft - x.luft);
    for (const x of R) {
      const H = x.F.map(f => f.style.height), h = x.r.offsetHeight; x.F.forEach(f => { f.style.height = parseFloat(f.style.height) - 5 + 'mm'; });
      if (h - x.r.offsetHeight >= 18) return;
      x.F.forEach((f, k) => { f.style.height = H[k]; });
    }
    if (ueber > 20) s.remove();      // sonst ragt die Seite höchstens ein Kästchen in den 15 mm breiten unteren Rand
  });
  P.classList.toggle('show-lsg', an);
}
/* direkt hinter der Überschrift „Aufgabe 1“ (platz), nicht rechts am Rand: dort wirken sie wie Knöpfe zu b). Drei kleine Symbole, das Wort steht erst nach dem Anklicken daneben (Paul, 29.12.2026). Bei teile als Fußzeile im Rechenfeld (Paul, 28.12.2026: auf der Unterkante war unklar, zu welcher Aufgabe sie gehören), ohne das Verfahren zu nennen. Ist das Blatt stark verkleinert oder nirgends Platz, stehen die Knöpfe stattdessen unter dem Blatt. */
function ort() {
  const pg = $('pages').querySelector('.pg'); if (!pg || !pg.offsetWidth) return;
  layer.hidden = false; [...layer.children].forEach(e => e.classList.remove('mk-o'));
  const z = layer.getBoundingClientRect(), E = [...layer.children].filter(e => e.firstChild), K = E.map(e => o.teile ? $('pages').querySelector(`.tk[data-l="${e.dataset.n}"] .fd`) : kopf(e.dataset.n)?.querySelector('.mk-p'));
  const mass = pg.getBoundingClientRect().width / pg.offsetWidth, klein = mass < .7 || E.some((e, i) => !K[i] || o.teile && K[i].offsetWidth < 262);
  layer.hidden = klein; $('mkBlatt').hidden = !klein || !$('mkBlatt').querySelector('.mk-z button'); if (klein) return;
  const karo = pg.offsetWidth / 42;      // 5 mm auf dem Blatt, die Knöpfe werden mit dem Blatt verkleinert: Die Fußzeile verdeckt genau zwei Reihen, so endet das Karo auf einer Linie (Paul, 29.12.2026)
  E.forEach((e, i) => {
    const r = K[i].getBoundingClientRect(); e.style.transformOrigin = 'top left'; e.style.transform = 'scale(' + mass + ')';
    if (o.teile) { e.style.left = r.left - z.left + 'px'; e.style.top = r.bottom - z.top - 2 * karo * mass + 'px'; e.style.width = K[i].offsetWidth + 'px'; e.style.height = 2 * karo + 'px'; return; }
    const eigen = K[i].offsetLeft - K[i].parentNode.offsetLeft < 5, l = r.left + (eigen ? 0 : LUFT * mass);
    e.classList.toggle('mk-o', l + e.offsetWidth * mass > K[i].parentNode.getBoundingClientRect().right + 1);      // kein Platz für das Wort: nur das Symbol
    e.style.left = l - z.left + 'px'; e.style.top = r.top - z.top - 12 * mass + 'px';
  });
}
function init(opt) {
  o = opt; layer = document.createElement('div'); layer.className = 'mk'; $('pgwrap').append(layer);
  const ob = new ResizeObserver(() => requestAnimationFrame(() => requestAnimationFrame(ort))); ob.observe($('pgwrap')); ob.observe($('pages'));
}
return { platz, lese, wo, heute, stand, setze, eintragen, init, knoepfe, wert: (typ, d) => stand(liste, typ, d), offen: d => liste.filter(x => x[1] === d && x[2] === 0).map(x => x[0]), neu: () => { holen(); sicher = false; zeig(); }, ergebnis: E => { holen(); liste = eintragen(liste, E); sichern(); zeig(); } };
})();
if (typeof module !== 'undefined') module.exports = MTM;
