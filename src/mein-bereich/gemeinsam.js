/* Gemeinsam für „Klassenarbeit“ und „Mein Bereich“: Merklisten der Themenseiten lesen und schreiben, Links zu Blättern */
const { $, esc, seg } = MTC, V = VERZ, KI = '%KI%' === 'ja', T = V.typen, H = V.themen;
const online = !KI;                                      // auf der Website führen die Links relativ zu den Themenseiten
const holen = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const NACH = {};                                          // falls das Gerät nichts speichern darf: nur bis zum Schließen der Seite
const lesen = th => MTM.lese(th.merk in NACH ? NACH[th.merk] : holen(th.merk), () => true);
const schreiben = (th, l) => { const s = JSON.stringify(l); try { if (l.length) localStorage.setItem(th.merk, s); else localStorage.removeItem(th.merk); delete NACH[th.merk]; } catch (e) { NACH[th.merk] = s; } };
const nrVon = new Map(T.map((t, i) => [t.t + ' ' + t.id, i]));
const stufeOk = (i, d) => T[i].n[d] !== null ? d : T[i].n.findIndex(n => n !== null);
const klTitel = th => 'Klasse ' + String(th.klasse).replace('-', '/');
/* In der privaten Fassung führen die Links zur Website, noch nicht veröffentlichte Themen zur Vorschau auf dem Rechner */
const FERN = '%FERN%'.split(' ');
const adresse = (th, nr) => MTC.themaUrl(online ? '%BASE%' : FERN.includes(String(th.id)) ? 'https://paul-tonak-ctrl.github.io/mathe-tonak/' : 'http://localhost:8080/', th, nr);
