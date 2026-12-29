/* mathe-tonak · Freiwilliges Konto (MTKO). Braucht MTM (merken.js) und MTL (zuletzt.js).
   Ohne Anmeldung wird nichts verschickt. Mit Anmeldung liegen Markierungen und Favoriten zusätzlich bei Supabase (Tabelle stand, supabase/schema.sql).
   Konten legt Paul an (supabase/konten.mjs). Benutzername statt E-Mail: Supabase verlangt eine Adresse, deshalb steht intern eine erfundene dahinter.
   KEY ist der öffentliche Schlüssel, er darf hier stehen. Den Zugriff regelt die Datenbank.

   MTKO.start(danach)                 gleicht beim Laden und nach Klicks ab; danach() läuft, wenn von einem anderen Gerät etwas dazugekommen ist
   MTKO.konto()                       { name, an } oder null, an = false: Anmeldung abgelaufen
   MTKO.anmelden(name, passwort, uebernehmen), abmelden(trotzdem), abgleich()    werfen Error mit einem Satz für den Schüler */
var MTKO = (function () {
'use strict';
const ADR = 'https://ymznuwfdcyqxlltfzqmo.supabase.co', KEY = 'sb_publishable_oy4ScyDLd2V8xWaQo09Jqw_LQ_B7fwQ', DOMAIN = 'konto.mathe-tonak.invalid';
const SP = 'mathe-tonak-konto', MERK = /^mathe-tonak-[\w-]{1,40}-merkliste$/;
const holen = () => { try { return JSON.parse(localStorage.getItem(SP)) || null; } catch (e) { return null; } };
const sichern = k => localStorage.setItem(SP, JSON.stringify(k));

/* ---- Stand: { merk: { Name der Merkliste: Einträge }, fav: Favoriten } ---- */
function sauber(d) {
  const merk = {}; d = d || {};
  for (const n of Object.keys(d.merk || {})) if (MERK.test(n)) { const l = MTM.lese(JSON.stringify(d.merk[n]), typ => typ.length < 12); if (l.length) merk[n] = l; }
  return { merk, fav: MTL.lese(JSON.stringify(d.fav || []), MTL.MAXF) };
}
function lokal() {
  const merk = {};
  for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (MERK.test(n)) try { merk[n] = JSON.parse(localStorage.getItem(n)); } catch (e) {} }
  return sauber({ merk, fav: MTL.favoriten() });
}
function schreiben(d) {
  for (const n of Object.keys(lokal().merk)) if (!d.merk[n]) localStorage.removeItem(n);
  for (const n in d.merk) localStorage.setItem(n, JSON.stringify(d.merk[n]));
  if (d.fav.length) localStorage.setItem(MTL.FAV, JSON.stringify(d.fav)); else localStorage.removeItem(MTL.FAV);
}
const flach = d => new Map([...Object.entries(d.merk).flatMap(([n, l]) => l.map(x => [JSON.stringify([n, x[0], x[1]]), x])), ...d.fav.map(x => [JSON.stringify([x[0]]), x])]);
const gleich = (a, b) => { const A = flach(a), B = flach(b); return A.size === B.size && [...A].every(([k, x]) => JSON.stringify(x) === JSON.stringify(B.get(k))); };
/* Was seit basis auf dieser Seite geändert oder gelöscht wurde, gilt. Alles andere kommt von der anderen Seite */
function misch(basis, hier, dort) {
  const B = flach(basis), H = flach(hier), D = flach(dort), merk = {}, fav = [];
  for (const k of new Set([...H.keys(), ...D.keys()])) {
    const x = JSON.stringify(H.get(k)) !== JSON.stringify(B.get(k)) ? H.get(k) : D.get(k), [n, typ] = JSON.parse(k);
    if (x) (typ === undefined ? fav : merk[n] = merk[n] || []).push(x);
  }
  for (const n in merk) merk[n].sort((a, b) => (b[3] || 0) - (a[3] || 0));                 // das Neueste steht vorne
  return { merk, fav: fav.sort((a, b) => b[3] - a[3]).slice(0, MTL.MAXF) };
}

/* ---- Anfragen ---- */
const NETZ = 'Gerade gibt es keine Verbindung. Versuche es später noch einmal.', WEG = 'Deine Anmeldung ist abgelaufen. Melde dich noch einmal an.';
async function ruf(weg, method, inhalt, at, mehr) {
  let r; try { r = await fetch(ADR + weg, { method, headers: { apikey: KEY, 'Content-Type': 'application/json', ...(at ? { Authorization: 'Bearer ' + at } : {}), ...mehr }, body: inhalt && JSON.stringify(inhalt), signal: AbortSignal.timeout(15000) }); } catch (e) { throw Error(NETZ); }
  return { ok: r.ok, status: r.status, j: await r.json().catch(() => null) };
}
const zugang = j => ({ at: j.access_token, rt: j.refresh_token, bis: Date.now() + j.expires_in * 1000 });
async function token() {
  const k = holen(); if (!k || !k.rt) throw Error(WEG);
  if (k.bis > Date.now() + 60000) return k.at;
  const r = await ruf('/auth/v1/token?grant_type=refresh_token', 'POST', { refresh_token: k.rt });
  if (r.ok) { sichern({ ...k, ...zugang(r.j) }); return r.j.access_token; }
  if (![400, 401, 403].includes(r.status)) throw Error(NETZ);
  sichern({ ...k, at: '', rt: '' }); throw Error(WEG);
}
/* Nur ein Abgleich zur selben Zeit, auch über mehrere Tabs */
const allein = f => typeof navigator !== 'undefined' && navigator.locks ? navigator.locks.request(SP, f) : f();
async function gleicheAb() {
  const at = await token();
  for (let i = 0; i < 4; i++) {
    const r = await ruf('/rest/v1/stand?select=daten,geaendert', 'GET', null, at); if (!r.ok) throw Error(NETZ);
    const z = r.j[0], L = lokal(), dort = sauber(z && z.daten), M = misch(sauber(holen().basis), L, dort);
    if (!z || !gleich(M, dort)) {
      // gespeichert wird nur, wenn seit dem Lesen kein anderes Gerät schneller war
      const s = await ruf('/rest/v1/stand?select=geaendert' + (z ? '&geaendert=eq.' + encodeURIComponent(z.geaendert) : ''), z ? 'PATCH' : 'POST', { daten: M, geaendert: new Date().toISOString() }, at, { Prefer: 'return=representation' });
      if (s.status === 409 || s.ok && !s.j.length) continue;
      if (!s.ok) throw Error(NETZ);
    }
    const jetzt = lokal(), neu = misch(L, jetzt, M), anders = !gleich(neu, jetzt);        // inzwischen Angeklicktes bleibt
    if (anders) schreiben(neu); sichern({ ...holen(), basis: M });
    return anders;
  }
  throw Error(NETZ);
}
const abgleich = () => allein(gleicheAb);
/* Markierungen, Favoriten und zuletzt geöffnete Blätter von diesem Gerät nehmen: Der Nächste am selben Computer darf sie nicht bekommen */
const leeren = () => { schreiben({ merk: {}, fav: [] }); MTL.leere(); localStorage.removeItem('mathe-tonak-termin'); localStorage.removeItem(SP); };
const anmelden = (name, passwort, uebernehmen) => allein(async () => {
  name = name.trim().toLowerCase(); const FALSCH = 'Benutzername oder Passwort stimmt nicht.';
  if (!/^[a-z0-9-]{3,30}$/.test(name) || !passwort) throw Error(FALSCH);
  const r = await ruf('/auth/v1/token?grant_type=password', 'POST', { email: name + '@' + DOMAIN, password: passwort });
  if (!r.ok) throw Error(r.status === 429 ? 'Das waren zu viele Versuche. Warte ein paar Minuten.' : r.status === 400 ? FALSCH : NETZ);
  const alt = holen(), id = r.j.user.id;
  if (alt ? alt.id !== id : !uebernehmen) leeren();
  sichern({ id, name, basis: alt && alt.id === id ? alt.basis : null, ...zugang(r.j) });
  try { await gleicheAb(); } catch (e) {}                                                  // angemeldet ist man trotzdem, der nächste Abgleich holt es nach
});
const abmelden = trotzdem => allein(async () => {
  try { await gleicheAb(); } catch (e) { if (!trotzdem) throw e; }
  const k = holen(); leeren();
  if (k && k.at) try { await ruf('/auth/v1/logout?scope=local', 'POST', null, k.at); } catch (e) {}
});

const konto = () => { const k = holen(); return k && { name: k.name, an: !!k.rt }; };
const leer = () => !flach(lokal()).size;
function start(danach) {
  let uhr, zuletzt = 0;
  const los = () => { const k = holen(); if (!k || !k.rt) return; zuletzt = Date.now(); abgleich().then(anders => { if (anders) danach(); }).catch(() => {}); };
  const offen = () => { const k = holen(); return k && k.rt && !gleich(lokal(), sauber(k.basis)); };
  document.addEventListener('click', () => { clearTimeout(uhr); uhr = setTimeout(() => { if (offen()) los(); }, 1500); });
  document.addEventListener('visibilitychange', () => { if (document.hidden ? offen() : Date.now() - zuletzt > 60000) los(); });
  los();
}
return { SP, DOMAIN, sauber, lokal, misch, gleich, konto, leer, start, anmelden, abmelden, abgleich };
})();
if (typeof module !== 'undefined') module.exports = MTKO;
