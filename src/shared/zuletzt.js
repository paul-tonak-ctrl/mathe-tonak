/* mathe-tonak · Zuletzt geöffnete Blätter und Favoriten (MTL). Nur im localStorage des Geräts, das neueste vorne, höchstens acht bzw. 100 Favoriten.
   Ein Eintrag ist [Blattnummer, Überschrift, Schwierigkeit, Zeitpunkt]. Geschrieben von shared/themenseite.js, gezeigt auf „Mein Bereich“. Browser und Node. */
var MTL = (function () {
'use strict';
const KEY = 'mathe-tonak-zuletzt', FAV = 'mathe-tonak-favoriten', MAX = 8, MAXF = 100, NR = /^\d{1,2}[b-z]?-(\d{6}|\d{10}|\d{13})$/;
function lese(text, max = MAX) {
  let l; try { l = JSON.parse(text); } catch (e) {}
  const da = new Set();
  return (Array.isArray(l) ? l : []).filter(x => Array.isArray(x) && NR.test(x[0]) && typeof x[1] === 'string' && typeof x[2] === 'string' && Number.isFinite(x[3]) && !da.has(x[0]) && da.add(x[0])).map(x => [x[0], x[1].length > 90 ? x[1].slice(0, 89) + '…' : x[1], x[2].slice(0, 12), x[3]]).slice(0, max);
}
const setze = (l, nr, titel, stufe, zeit, max) => lese(JSON.stringify([[nr, titel, stufe, zeit]].concat(l.filter(x => x[0] !== nr))), max);
/* „heute“, „gestern“ oder „24.12.“ */
function wann(zeit, jetzt) {
  const tag = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), z = new Date(zeit), n = Math.round((tag(new Date(jetzt)) - tag(z)) / 864e5);
  return n <= 0 ? 'heute' : n === 1 ? 'gestern' : z.getDate() + '.' + (z.getMonth() + 1) + '.';
}
const alle = () => { try { return lese(localStorage.getItem(KEY)); } catch (e) { return []; } };
const merke = (nr, titel, stufe) => { try { localStorage.setItem(KEY, JSON.stringify(setze(alle(), nr, titel, stufe, Date.now()))); } catch (e) {} };
const leere = () => { try { localStorage.removeItem(KEY); } catch (e) {} };
const favoriten = () => { try { return lese(localStorage.getItem(FAV), MAXF); } catch (e) { return []; } };
const istFavorit = nr => favoriten().some(x => x[0] === nr);
/* Stern an oder aus. Wer den Stern wegnimmt, verliert das Blatt nicht: Es steht dann wieder unter „Zuletzt geöffnet“ */
function favorit(nr, titel, stufe, an) {
  const l = favoriten();
  try { localStorage.setItem(FAV, JSON.stringify(an ? setze(l, nr, titel, stufe, Date.now(), MAXF) : l.filter(x => x[0] !== nr))); } catch (e) {}
  if (!an && !alle().some(x => x[0] === nr)) merke(nr, titel, stufe);
}
return { KEY, FAV, MAX, MAXF, lese, setze, wann, alle, merke, leere, favoriten, istFavorit, favorit };
})();
if (typeof module !== 'undefined') module.exports = MTL;
