/* mathe-tonak · gemeinsame Helfer für alle Seiten (Startseite und Themen) */
var MTC = (function () {
'use strict';
const $ = id => document.getElementById(id);
// Ab #9b müssen auch auf anderen Themenseiten Buchstaben eingegeben werden können.
if(typeof document!=='undefined'&&$('iCode'))$('iCode').inputMode='text';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Rechenweg als HTML, eine Zeile je Eintrag. Umformungen mit Strich stehen ausgerichtet untereinander: = unter =, | unter | (Paul, 23.12.2026).
   Eine Gruppe reicht von der Zeile vor dem ersten Strich bis zur Zeile nach dem letzten. text und K kommen von der Themenseite. */
function solHTML(lines, text, K) {
  const teile = l => {
    const m = /^\$([^$]+)\$([^:]*)$/.exec(l.replace(/^\$\{(.*)\}\$ \$(\\quad \|[^$]*)\$$/, '$$$1$2$$')); if (!m || /\{:\}\\quad/.test(m[1])) return null;
    const [, g, s] = /^(.*?)(?:\\quad *(\|.*))?$/.exec(m[1]);
    for (let i = 0, k = 0; i < g.length; i++) { if (g[i] === '{') k++; else if (g[i] === '}') k--; else if (g[i] === '=' && !k) return { l: g.slice(0, i), r: g.slice(i), s, rest: m[2] }; }
    return null;
  };
  // Nach x_{1;2} = … beginnt die nächste Zeile nur mit =. Die linke Seite bleibt als Lücke stehen, damit = unter = steht (Paul, 24.12.2026)
  let links = ''; lines = lines.map(l => { const m = /^\$([^={]*_\{\d;\d\})=/.exec(l); if (m) links = m[1]; else if (!l.startsWith('$=')) links = ''; return links && !m ? '$\\phantom{' + links + '}' + l.slice(1) : l; });
  const T = lines.map(teile), out = [], einfach = i => '<div>' + text(lines[i]) + '</div>';
  for (let i = 0; i < lines.length;) {
    let e = i; while (e < lines.length && T[e]) e++;
    const st = []; for (let j = i; j < e; j++) if (T[j].s) st.push(j);
    if (!st.length) { do out.push(einfach(i++)); while (i < e); continue; }
    const a = Math.max(i, st[0] - 1); let b = Math.min(e, st[st.length - 1] + 2);
    while (b < e && /^[xt]_\d/.test(T[b].l)) b++;   // x₁ und x₂ zusammen
    for (; i < a; i++) out.push(einfach(i));
    if (b - a < 2) { out.push(einfach(i++)); continue; }
    let h = '';
    for (; i < b; i++) { const t = T[i]; h += '<span class="gl">' + K(t.l) + '</span>' + (t.s ? '<span>' + K('{}' + t.r) + '</span><span class="gs">' + K(t.s) + '</span>' : '<span class="ge">' + K('{}' + t.r) + text(t.rest) + '</span>'); }
    out.push('<div class="gz" data-z="' + (b - a) + '">' + h + '</div>');
  }
  return out.join('');
}

/* Knopfgruppe (aria-pressed); set(i) wird beim Klick aufgerufen */
function seg(id, opts, get, set, dis) {
  const el = $(id), fokus = el.contains(document.activeElement) ? document.activeElement.dataset.i : null;      // Knöpfe entstehen neu, mit der Tastatur bleibt man trotzdem auf seinem Knopf
  el.innerHTML = opts.map((o, i) => `<button type="button" data-i="${i}" aria-pressed="${get() === i}" ${dis && dis(i) ? 'disabled' : ''}>${esc(o)}</button>`).join('');
  if (fokus && el.children[fokus]) el.children[fokus].focus({ preventScroll: true });
  el.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; set(+b.dataset.i); };
}

/* Hell/Dunkel: ohne gespeicherte Wahl gilt die Einstellung des Geräts */
function themeNow() { return document.documentElement.dataset.theme || 'dark'; }   // Standard Dunkel, unabhängig vom Gerät
function themeCtl() {
  if (!$('sTheme')) return;
  seg('sTheme', ['Hell', 'Dunkel'], () => themeNow() === 'dark' ? 1 : 0, i => {
    const t = i ? 'dark' : 'light'; document.documentElement.dataset.theme = t;
    try { localStorage.setItem('mathe-tonak-thema', t); } catch (e) {}
    themeCtl();
  });
}

/* Blattnummer mit Themen-Kennung: "1-482193" = Thema 1, Blatt 482193 (Generator-Version 1).
   Ab Version 2 steht ein Buchstabe hinter der Kennung: "1b-482193" = Version 2, "1c-…" = Version 3.
   Version 1 hat keinen Buchstaben, damit schon gedruckte Nummern gültig bleiben.
   Erlaubt beim Eintippen auch "1482193", "1b482193", "#1-482193" oder nur "482193" (dann ohne Thema).
   Zehn statt sechs Stellen: Blatt aus einer eigenen Auswahl (#6, #8, #9), dreizehn: mit Zusatztypen. */
const verChar = v => v > 1 ? String.fromCharCode(96 + v) : '';
function fmtNr(themaId, code, ver) { return themaId + verChar(ver || 1) + '-' + code; }
function parseNr(s) {
  s = String(s || '').trim().replace(/^#/, '');
  let m = /^(\d{1,2})\s*([a-z])?\s*[-–]?\s*(\d{13}|\d{10}|\d{6})$/i.exec(s);
  if (m && (m[2] || /[-–]/.test(s))) return { id: +m[1], ver: m[2] ? Math.max(1, m[2].toLowerCase().charCodeAt(0) - 96) : 1, code: m[3] };
  if (/[a-z]/i.test(s)) return null;
  const d = s.replace(/\D/g, '');
  if (d.length === 6) return { id: null, ver: 1, code: d };
  if (d.length === 10 || d.length === 13) return { id: null, ver: 1, code: d };
  if (d.length === 7 || d.length === 8) return { id: +d.slice(0, d.length - 6), ver: 1, code: d.slice(-6) };
  return null;
}
/* Thema zu einer Kennung aus dem Themenverzeichnis */
function thema(id) {
  return MT_THEMEN.alle().find(t => t.id === id) || null;
}
function themaUrl(base, t, nr) { return base + t.klasse + '/' + t.slug + '/' + (nr ? '?nr=' + encodeURIComponent(nr) : ''); }

/* Kasten „So gehst du vor“: [Basis und Standard, Experte]. Bei Experte ist er am Anfang aus (Paul, 23.12.2026).
   Früher war nur ein Wert für alle Stufen gespeichert, er gilt weiter für Basis und Standard. */
function kasten(v) { return Array.isArray(v) ? [v[0] !== false, v[1] === true] : [v !== false, false]; }

/* Am Handy stehen die Einstellungen über dem Blatt und über der Aufgabe: dann gleich dorthin springen (Paul, 25.12.2026) */
const schmal = () => innerWidth <= 900;
/* Nach „Nächster Schritt“: Liegt die neue Zeile unter dem Rand, rutscht das Beispiel einmal nach oben. Danach bleiben die Knöpfe an ihrem Platz */
function insBild(el) {
  if (el.getBoundingClientRect().bottom > innerHeight) el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}

return { solHTML, $, esc, seg, schmal, insBild, kasten, themeCtl, fmtNr, parseNr, thema, themaUrl };
})();
if (typeof module !== 'undefined') module.exports = MTC;
