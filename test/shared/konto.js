// Konto: Mischen zweier Geräte, Anmelden, Abmelden und Abgleich gegen einen nachgebauten Server
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const lies = f => fs.readFileSync(path.join(__dirname, '../../src/shared', f), 'utf8');
/* Ein Gerät mit eigenem localStorage */
function geraet(server) {
  const s = new Map(), localStorage = { getItem: k => s.has(k) ? s.get(k) : null, setItem: (k, v) => s.set(k, String(v)), removeItem: k => s.delete(k), key: i => [...s.keys()][i] ?? null, get length() { return s.size; } };
  const M = new Function('localStorage', 'fetch', 'module', 'navigator', lies('merken.js') + lies('zuletzt.js') + lies('konto.js') + ';return {K:MTKO,L:MTL}')(localStorage, server.fetch, undefined, {});
  return { ...M, s, liste: n => JSON.parse(localStorage.getItem(n) || '[]'), merke: (n, l) => localStorage.setItem(n, JSON.stringify(l)) };
}
function dienst() {
  const S = { konten: { fuchs12: 'a', dachs34: 'b' }, stand: {}, an: true, anfragen: 0, gueltig: true, vorher: null };
  S.fetch = async (url, o) => {
    S.anfragen++; if (!S.an) throw Error('offline');
    const u = new URL(url), b = o.body && JSON.parse(o.body), r = (status, j) => ({ ok: status < 300, status, json: async () => j === undefined ? JSON.parse('') : JSON.parse(JSON.stringify(j)) });
    const neu = n => r(200, { access_token: n, refresh_token: 'r-' + n, expires_in: S.dauer ?? 3600, user: { id: 'id-' + n } });
    if (u.pathname.endsWith('/token')) {
      if (b.refresh_token) return S.gueltig ? neu(b.refresh_token.slice(2)) : r(400, {});
      const n = b.email.split('@')[0]; return S.konten[n] && S.konten[n] === b.password ? neu(n) : r(400, {});
    }
    if (u.pathname.endsWith('/logout')) return r(204);
    const wer = o.headers.Authorization.slice(7), z = S.stand[wer];
    if (o.method === 'GET') { const a = r(200, z ? [z] : []); if (S.vorher) { const f = S.vorher; S.vorher = null; f(); } return a; }
    if (o.method === 'POST') { if (z) return r(409, {}); S.stand[wer] = { ...b, n: 1 }; return r(201, [{}]); }
    if (!z || 'eq.' + z.geaendert !== u.searchParams.get('geaendert')) return r(200, []);
    S.stand[wer] = { ...b, geaendert: b.geaendert + z.n, n: z.n + 1 }; return r(200, [{}]);
  };
  return S;
}
module.exports = async () => {
  let count = 0; const eq = (a, b, t) => { count++; assert.deepEqual(a, b, t); }, wirft = async (p, re) => { count++; await assert.rejects(p, re); };
  const G = 'mathe-tonak-gl-merkliste', F = 'mathe-tonak-fu-merkliste', S = dienst(), a = geraet(S), b = geraet(S);

  /* Ohne Anmeldung geht nichts raus */
  a.merke(G, [['P', 1, 0, 10]]); await wirft(a.K.abgleich(), /abgelaufen/); eq(S.anfragen, 0);
  await wirft(a.K.anmelden('fuchs12', 'falsch', true), /stimmt nicht/); await wirft(a.K.anmelden('<x>', 'a', true), /stimmt nicht/); eq(S.anfragen, 1); eq(a.K.konto(), null); eq(a.liste(G).length, 1);

  /* Anmelden, zweites Gerät, Ändern, Löschen */
  await a.K.anmelden(' Fuchs12 ', 'a', true); eq(a.K.konto(), { name: 'fuchs12', an: true }); eq(S.stand.fuchs12.daten.merk[G], [['P', 1, 0, 10]]);
  b.merke(F, [['Q1', 0, 1, 12]]); b.L.favorit('1-482193', 'Gleichungen', 'Basis', true);
  await b.K.anmelden('fuchs12', 'a', true); eq(b.liste(G), [['P', 1, 0, 10]]); eq(await a.K.abgleich(), true); eq(a.liste(F), [['Q1', 0, 1, 12]]); eq(a.L.favoriten().length, 1);
  a.merke(G, [['P', 1, 1, 13]]); b.s.delete(F); b.L.favorit('1-482193', '', '', false);
  await a.K.abgleich(); await b.K.abgleich(); await a.K.abgleich();
  for (const g of [a, b]) { eq(g.liste(G), [['P', 1, 1, 13]]); eq(g.liste(F), [], 'Gelöschtes kommt nicht zurück'); eq(g.L.favoriten(), []); }
  const n = S.anfragen; eq(await a.K.abgleich(), false); eq(S.anfragen, n + 1, 'ohne Änderung nur lesen');

  /* Ein anderes Gerät ist zwischen Lesen und Speichern schneller; ein Klick während des Abgleichs bleibt */
  a.merke(G, [['U', 0, 0, 14], ['P', 1, 1, 13]]);
  S.vorher = () => { S.stand.fuchs12 = { ...S.stand.fuchs12, geaendert: 'inzwischen', daten: { merk: { [G]: [['A', 2, 0, 14], ['P', 1, 1, 13]] }, fav: [] } }; a.merke(F, [['L1', 1, 0, 14]]); };
  await a.K.abgleich(); await a.K.abgleich(); eq(a.liste(G).map(x => x[0]).sort(), ['A', 'P', 'U']); eq(S.stand.fuchs12.daten.merk[F], [['L1', 1, 0, 14]]);

  /* Offline: Abmelden warnt, nichts geht verloren. Danach ist das Gerät leer, das Konto nicht */
  S.an = false; await wirft(a.K.abmelden(), /keine Verbindung/); eq(a.K.konto().an, true); eq(a.liste(G).length, 3);
  S.an = true; a.L.merke('1-482193', 'x', 'Basis'); a.s.set('mathe-tonak-termin', '{"d":"2027-01-12"}'); await a.K.abmelden(); eq([...a.s.keys()], []); eq(S.stand.fuchs12.daten.merk[G].length, 3);

  /* Der Nächste am selben Gerät bekommt nichts vom Vorigen, auch nicht nach abgelaufener Anmeldung */
  S.dauer = 0; await b.K.anmelden('fuchs12', 'a', true); S.gueltig = false; await wirft(b.K.abgleich(), /abgelaufen/); eq(b.K.konto(), { name: 'fuchs12', an: false }); eq(b.liste(G).length, 3);
  S.dauer = 3600; await b.K.anmelden('dachs34', 'b', true); eq(b.liste(G), []); eq(S.stand.dachs34.daten, { merk: {}, fav: [] });
  a.merke(G, [['P', 0, 0, 9]]); await a.K.anmelden('dachs34', 'b', false); eq(a.liste(G), [], 'ohne Häkchen nichts übernehmen');

  /* Kaputte oder fremde Daten */
  eq(a.K.sauber({ merk: { [G]: [['P', 9, 0], 5, ['P', 1, 0]], 'mathe-tonak-konto': [['P', 1, 0]], x: 1 }, fav: [['<b>', 1]] }), { merk: { [G]: [['P', 1, 0]] }, fav: [] }); eq(a.K.sauber(null), { merk: {}, fav: [] });
  return { name: 'Konto', count, bad: 0 };
};
