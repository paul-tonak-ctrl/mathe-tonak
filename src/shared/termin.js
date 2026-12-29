/* mathe-tonak · Termin der Klassenarbeit und Lernplan (MTKA). Alles nur im localStorage des Geräts, am Tag danach ist es gelöscht:
     { d: '2027-01-12',              // Tag der Arbeit
       s: ['8.E07', …],              // Stoff vom eingescannten Blatt (Thema.Aufgabentyp), leer = alles aus der Merkliste
       g: [20817, ['8.E07.1', …]] }  // Tag und was an diesem Tag schon geübt wurde (mit Stufe)
   Der Plan selbst wird nicht gespeichert, sondern jeden Tag aus Merkliste und Termin neu verteilt: Wer einen Tag auslässt, dessen Aufgaben rücken nach.
   Eingetragen auf „Klassenarbeit“, geübt über „Heute üben“ auf „Mein Bereich“. Beim Abmelden löscht konto.js alles. Tage sind Nummern wie MTM.heute(). Browser und Node. */
var MTKA = (function () {
'use strict';
const KEY = 'mathe-tonak-termin', WEIT = 366, MIN = 3, MAX = 6, key = x => x.t + '.' + x.typ + '.' + x.d, texte = l => Array.isArray(l) ? l.filter(x => typeof x === 'string') : [];
/* Tage bis zum Datum, heute = 0. null: kein echtes Datum, vorbei oder über ein Jahr weit weg (Tippfehler beim Jahr) */
function tage(datum, heute) {
  if (!/^\d{4}-\d\d-\d\d$/.test(datum)) return null;
  const z = Date.parse(datum + 'T00:00:00Z'), n = z / 864e5 - heute;
  return new Date(z || 0).toISOString().slice(0, 10) === datum && n >= 0 && n <= WEIT ? n : null;
}
const iso = tag => new Date(tag * 864e5).toISOString().slice(0, 10);
/* Der Monat, in dem ein Tag liegt: erster Tag, Anzahl der Tage, Spalte des ersten (Montag = 0) */
const monat = tag => { const d = new Date(tag * 864e5), z = m => Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m, 1) / 864e5, erster = z(0); return { erster, anzahl: z(1) - erster, spalte: (erster + 3) % 7, name: d.toLocaleDateString('de-DE', { month: 'long', year: 'numeric', timeZone: 'UTC' }) }; };
const noch = n => n === 0 ? 'Heute' : n === 1 ? 'Morgen' : `Noch ${n} Tage`;
const lang = datum => new Date(datum + 'T00:00:00Z').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const satz = n => n === 0 ? 'Heute schreibst du deine Klassenarbeit. Viel Erfolg!' : n === 1 ? 'Morgen schreibst du deine Klassenarbeit.' : `Noch ${n} Tage bis zur Klassenarbeit`;
/* { datum, n, stoff, geuebt } oder null */
function hole(heute) {
  let t = null, r = null; try { t = localStorage.getItem(KEY); r = JSON.parse(t); } catch (e) {}
  const n = r ? tage(r.d, heute) : null; if (t !== null && n === null) loesche();
  return n === null ? null : { datum: r.d, n, stoff: texte(r.s), geuebt: Array.isArray(r.g) && r.g[0] === heute ? texte(r.g[1]) : [] };
}
/* false, wenn das Gerät nichts speichern kann */
const schreibe = (d, s, g) => { try { localStorage.setItem(KEY, JSON.stringify({ d, s, g })); return true; } catch (e) { return false; } };
const setze = (datum, heute) => { const r = hole(heute); return schreibe(datum, r ? r.stoff : [], [heute, r ? r.geuebt : []]); };
const loesche = () => { try { localStorage.removeItem(KEY); } catch (e) {} };
/* Ohne Termin passiert bei beiden nichts */
const stoff = (l, heute) => { const r = hole(heute); if (r) schreibe(r.datum, [...new Set([...r.stoff, ...l])], [heute, r.geuebt]); };
const geuebt = (x, heute) => { const r = hole(heute); if (r) schreibe(r.datum, r.stoff, [heute, [...new Set([...r.geuebt, key(x)])]]); };
/* L: Einträge der Merkliste [{ t, typ, d, w, tag }]. Was zur Arbeit gehört, ohne „Hatten wir noch nicht“ */
const auswahl = (L, r) => L.filter(x => x.w !== 2 && (!r || !r.stoff.length || r.stoff.includes(x.t + '.' + x.typ)));
/* Lernplan oder null (kein Termin, Tag der Arbeit, nichts markiert): { soll, fertig, dran, tage: [{ tag, l }], rest }
     soll, fertig    Aufgaben heute und wie viele davon geschafft sind; dran: die übrigen von heute
     tage            die Tage ab morgen, l = [] heißt nur Wiederholung; rest: so viele passen nicht mehr in den Plan
   Je Tag MIN bis MAX Aufgaben. „Noch üben“ wird auf die Tage verteilt, am längsten nicht Geübtes zuerst. Sind es weniger, kommt „Kann ich“ zur Wiederholung dazu. Der letzte Tag ist frei für Wiederholung */
function plan(L, r, heute) {
  if (!r || r.n < 1) return null;
  const S = auswahl(L, r); if (!S.length) return null;
  const G = new Set(r.geuebt), alt = (a, b) => (a.tag || 0) - (b.tag || 0), da = S.filter(x => G.has(key(x))), neu = S.filter(x => !G.has(key(x))).reverse();        // reverse: Der neueste Eintrag steht vorne, bei gleichem Tag ist der hintere der ältere
  const offen = neu.filter(x => x.w === 0).sort(alt), kann = neu.filter(x => x.w === 1).sort(alt), min = Math.min(MIN, S.length);
  const soll = r.n === 1 ? min : Math.min(MAX, Math.max(min, Math.ceil((offen.length + da.length) / (r.n - 1)))), frei = Math.max(0, soll - da.length);
  const dran = [...offen, ...kann].slice(0, frei), Q = [...offen.slice(frei), ...da.filter(x => x.w === 0)], T = [];
  for (let k = 1; k < r.n; k++) { const ueb = r.n - 1 - k; T.push({ tag: heute + k, l: ueb ? Q.splice(0, Math.min(MAX, Math.max(MIN, Math.ceil(Q.length / ueb)))) : [] }); }
  return { soll, fertig: Math.min(soll, da.length), dran, tage: T, rest: Q.length };
}
return { KEY, WEIT, MIN, MAX, tage, iso, monat, noch, lang, satz, hole, setze, loesche, stoff, geuebt, auswahl, plan };
})();
if (typeof module !== 'undefined') module.exports = MTKA;
