/* mathe-tonak · Termin der Klassenarbeit (MTKA). Nur ein Datum wie „2027-01-12“ im localStorage des Geräts, am Tag danach ist es gelöscht.
   Eingetragen auf „Klassenarbeit“, gezeigt auch auf „Mein Bereich“. Braucht MTM.heute() aus merken.js. Beim Abmelden löscht konto.js den Termin. Browser und Node. */
var MTKA = (function () {
'use strict';
const KEY = 'mathe-tonak-termin', WEIT = 366;
/* Tage bis zum Datum, heute = 0. null: kein echtes Datum, vorbei oder über ein Jahr weit weg (Tippfehler beim Jahr) */
function tage(datum, heute) {
  if (!/^\d{4}-\d\d-\d\d$/.test(datum)) return null;
  const z = Date.parse(datum + 'T00:00:00Z'), n = z / 864e5 - heute;
  return new Date(z || 0).toISOString().slice(0, 10) === datum && n >= 0 && n <= WEIT ? n : null;
}
const iso = tag => new Date(tag * 864e5).toISOString().slice(0, 10);
const noch = n => n === 0 ? 'Heute' : n === 1 ? 'Morgen' : `Noch ${n} Tage`;
const lang = datum => new Date(datum + 'T00:00:00Z').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const satz = n => n === 0 ? 'Heute schreibst du deine Klassenarbeit. Viel Erfolg!' : n === 1 ? 'Morgen schreibst du deine Klassenarbeit.' : `Noch ${n} Tage bis zur Klassenarbeit`;
/* { datum, n } oder null */
function hole(heute) {
  let d = null; try { d = localStorage.getItem(KEY); } catch (e) {}
  const n = d === null ? null : tage(d, heute); if (d !== null && n === null) loesche();
  return n === null ? null : { datum: d, n };
}
/* false, wenn das Gerät nichts speichern kann */
const setze = datum => { try { localStorage.setItem(KEY, datum); return true; } catch (e) { return false; } };
const loesche = () => { try { localStorage.removeItem(KEY); } catch (e) {} };
return { KEY, WEIT, tage, iso, noch, lang, satz, hole, setze, loesche };
})();
if (typeof module !== 'undefined') module.exports = MTKA;
