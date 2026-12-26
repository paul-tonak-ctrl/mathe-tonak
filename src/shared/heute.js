/* mathe-tonak · „Heute üben, 10 Minuten“ (MTHT): drei Aufgaben aus der Merkliste, auch aus verschiedenen Themen.
   „Mein Bereich“ stellt die Runde zusammen, jede Aufgabe steht auf der Seite ihres Themas (shared/themenseite.js), am Ende geht es zurück zu „Mein Bereich“.
   Die Runde steht nur in der Adresse, gespeichert wird nichts außer den Antworten in der Merkliste:
     ?heute=8.E07.1.4711-6.F03.0.22-…&e=10     // Thema.Aufgabentyp.Stufe.Zufallszahl; e = Antworten bisher (1 Kann ich, 0 Noch üben), ihre Anzahl sagt, welche Aufgabe dran ist
   Mit der Zufallszahl bleibt es dieselbe Aufgabe, wenn das Handy die Seite neu lädt, während jemand auf Papier rechnet. */
var MTHT = (function () {
'use strict';
const ANZ = 3, PAUSE = 7, key = x => x.t + '.' + x.typ + '.' + x.d;
/* „Kann ich“ kommt erst PAUSE Tage nach der Markierung wieder. Ohne Tag oder mit einem Tag in der Zukunft (Uhr verstellt) ist der Eintrag gleich dran */
const wartet = (x, heute) => x.w === 1 && x.tag <= heute && x.tag > heute - PAUSE;
/* Tag, an dem die nächste Wiederholung dran ist, null = es wartet keine */
const naechste = (A, heute) => { const l = A.flat().filter(x => wartet(x, heute)).map(x => x.tag + PAUSE); return l.length ? Math.min(...l) : null; };
/* A: je Thema die Einträge [{ t, typ, d, w, tag }], der neueste vorne. Zuerst eine Aufgabe zum Wiederholen (w 1), dann zwei zum Üben (w 0).
   Am längsten nicht markiert kommt zuerst dran. ohne: die letzte Runde, sie kommt nur noch einmal dran, wenn sonst nichts da ist */
function waehle(A, heute, ohne = [], zufall = Math.random) {
  const O = new Set(ohne.map(key)), alt = x => O.has(key(x));
  const reihe = w => A.flatMap(l => l.filter(x => x.w === w && !wartet(x, heute)).reverse().map((x, i) => ({ x, i, r: zufall() }))).sort((a, b) => alt(a.x) - alt(b.x) || (a.x.tag || 0) - (b.x.tag || 0) || a.i - b.i || a.r - b.r).map(a => a.x);
  const U = reihe(0), K = reihe(1), P = [...K.slice(0, 1), ...U.slice(0, ANZ - 1)];
  P.push(...[...U, ...K].filter(x => !P.includes(x)).slice(0, ANZ - P.length));
  for (let i = 0; U.length && P.length < ANZ; i++) P.push(U[i % U.length]);              // kurze Liste: derselbe Aufgabentyp mit neuen Zahlen. Was schon klappt, kommt nur einmal
  return P.map(({ t, typ, d }) => ({ t, typ, d, z: Math.floor(zufall() * 1e6) }));
}
/* { P, e } oder null, wenn die Adresse keine Runde enthält */
function lese(suche) {
  const q = new URLSearchParams(suche), e = q.get('e') || '', P = (q.get('heute') || '').split('-').map(s => /^(\d{1,2})\.(\w{1,8})\.([012])\.(\d{1,6})$/.exec(s));
  return P.every(Boolean) && P.length <= ANZ && /^[01]*$/.test(e) && e.length <= P.length ? { P: P.map(m => ({ t: +m[1], typ: m[2], d: +m[3], z: +m[4] })), e } : null;
}
const adresse = (base, P, e) => (e.length < P.length ? MTC.themaUrl(base, MTC.thema(P[e.length].t)) : base + 'mein-bereich/') + '?heute=' + P.map(x => key(x) + '.' + x.z).join('-') + '&e=' + e;
return { ANZ, PAUSE, naechste, waehle, lese, adresse };
})();
if (typeof module !== 'undefined') module.exports = MTHT;
