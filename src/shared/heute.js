/* mathe-tonak · „Heute üben, 10 Minuten“ (MTHT): drei Aufgaben aus der Merkliste, auch aus verschiedenen Themen.
   „Mein Bereich“ stellt die Runde zusammen, jede Aufgabe steht auf der Seite ihres Themas (shared/themenseite.js), am Ende geht es zurück zu „Mein Bereich“.
   Die Runde steht nur in der Adresse, gespeichert wird nichts außer den Antworten in der Merkliste:
     ?heute=8.E07.1.4711-6.F03.0.22-…&e=10     // Thema.Aufgabentyp.Stufe.Zufallszahl; e = Antworten bisher (1 Kann ich, 0 Noch üben), ihre Anzahl sagt, welche Aufgabe dran ist
   Die Probeklassenarbeit (gestartet auf „Klassenarbeit“) geht genauso, mit bis zu acht Aufgaben und erst am Ende mit Lösungen:
     ?probe=…&k=2&bis=29712345                 // beim Schreiben: Aufgabe k ab 0, bis = Ende der Zeit in Minuten seit 1970
     ?probe=…&e=10                             // nach dem Abgeben: vergleichen, sonst wie oben
   Mit der Zufallszahl bleibt es dieselbe Aufgabe, wenn das Handy die Seite neu lädt, während jemand auf Papier rechnet. */
var MTHT = (function () {
'use strict';
const ANZ = 3, PAUSE = 7, PROBE = 8, MINUTEN = 5, key = x => x.t + '.' + x.typ + '.' + x.d;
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
  return P.map(x => mitZahl(x, zufall));
}
const mitZahl = ({ t, typ, d }, zufall = Math.random) => ({ t, typ, d, z: Math.floor(zufall() * 1e6) });
/* Probeklassenarbeit aus L = [{ t, typ, d }]: höchstens PROBE Aufgaben, reihum aus allen Themen, nach Themen sortiert. Bei wenigen Aufgabentypen kommt jeder mehrmals, bis es vier sind */
function probe(L, zufall = Math.random) {
  const R = {}; L.map(x => ({ x, r: zufall() })).sort((a, b) => a.r - b.r).forEach(({ x }) => (R[x.t] = R[x.t] || []).push(x));
  const W = Object.values(R), P = []; for (let i = 0; P.length < Math.min(PROBE, L.length); i++) W.forEach(l => { if (l[i] && P.length < PROBE) P.push(l[i]); });
  for (let i = 0; L.length && P.length < 4; i++) P.push(P[i]);
  return P.sort((a, b) => L.indexOf(a) - L.indexOf(b)).map(x => mitZahl(x, zufall));
}
/* { P, e }, bei der Probeklassenarbeit dazu probe: { k, bis } (k = null: abgegeben), oder null, wenn die Adresse keine Runde enthält */
function lese(suche) {
  const q = new URLSearchParams(suche), pr = q.has('probe'), k = q.get('k'), e = q.get('e') || '', P = (q.get(pr ? 'probe' : 'heute') || '').split('-').map(s => /^(\d{1,2})\.(\w{1,8})\.([012])\.(\d{1,6})$/.exec(s));
  return P.every(Boolean) && P.length <= (pr ? PROBE : ANZ) && (!pr || k === null || /^\d$/.test(k) && +k < P.length && /^\d{1,9}$/.test(q.get('bis'))) && /^[01]*$/.test(e) && e.length <= P.length ? { P: P.map(m => ({ t: +m[1], typ: m[2], d: +m[3], z: +m[4] })), e, ...(pr ? { probe: { k: k === null ? null : +k, bis: k === null ? 0 : +q.get('bis') } } : {}) } : null;
}
function adresse(base, P, e, pr) {
  const k = pr && pr.k !== null ? pr.k : e.length;
  return (k < P.length ? MTC.themaUrl(base, MTC.thema(P[k].t)) : base + (pr ? 'klassenarbeit/' : 'mein-bereich/')) + (pr ? '?probe=' : '?heute=') + P.map(x => key(x) + '.' + x.z).join('-') + (pr && pr.k !== null ? `&k=${k}&bis=${pr.bis}` : '&e=' + e);
}
return { ANZ, PAUSE, PROBE, MINUTEN, naechste, waehle, mitZahl, probe, lese, adresse };
})();
if (typeof module !== 'undefined') module.exports = MTHT;
