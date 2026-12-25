/* mathe-tonak · Zuletzt geöffnete Blätter (MTL). Nur im localStorage des Geräts, höchstens acht, das neueste vorne.
   Ein Eintrag ist [Blattnummer, Überschrift, Schwierigkeit, Zeitpunkt]. Geschrieben von shared/themenseite.js, gezeigt auf „Mein Bereich“. Browser und Node. */
var MTL = (function () {
'use strict';
const KEY = 'mathe-tonak-zuletzt', MAX = 8, NR = /^\d{1,2}[b-z]?-(\d{6}|\d{10})$/;
function lese(text) {
  let l; try { l = JSON.parse(text); } catch (e) {}
  const da = new Set();
  return (Array.isArray(l) ? l : []).filter(x => Array.isArray(x) && NR.test(x[0]) && typeof x[1] === 'string' && typeof x[2] === 'string' && Number.isFinite(x[3]) && !da.has(x[0]) && da.add(x[0])).map(x => [x[0], x[1].slice(0, 90), x[2].slice(0, 12), x[3]]).slice(0, MAX);
}
const setze = (l, nr, titel, stufe, zeit) => lese(JSON.stringify([[nr, titel, stufe, zeit]].concat(l.filter(x => x[0] !== nr))));
/* „heute“, „gestern“ oder „24.12.“ */
function wann(zeit, jetzt) {
  const tag = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), z = new Date(zeit), n = Math.round((tag(new Date(jetzt)) - tag(z)) / 864e5);
  return n <= 0 ? 'heute' : n === 1 ? 'gestern' : z.getDate() + '.' + (z.getMonth() + 1) + '.';
}
const alle = () => { try { return lese(localStorage.getItem(KEY)); } catch (e) { return []; } };
const merke = (nr, titel, stufe) => { try { localStorage.setItem(KEY, JSON.stringify(setze(alle(), nr, titel, stufe, Date.now()))); } catch (e) {} };
const leere = () => { try { localStorage.removeItem(KEY); } catch (e) {} };
return { KEY, MAX, lese, setze, wann, alle, merke, leere };
})();
if (typeof module !== 'undefined') module.exports = MTL;
