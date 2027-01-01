/* mathe-tonak · gemeinsame Blatt-Werkzeuge für alle Themenseiten: Verkleinern auf schmalen Bildschirmen, PDF */
var MTS = (function () {
'use strict';
const $ = id => document.getElementById(id);

/* Schmale Bildschirme: Blatt in voller Größe setzen und nur optisch verkleinern (transform statt zoom).
   So bleibt das Layout identisch mit Desktop und PDF; Handy-Browser vergrößern keine winzigen Schriften
   (Mindestschriftgröße) und runden Karos/Bruchstriche nicht auf halbe Pixel. */
function fitPages(wrapId, pagesId) {
  const wrap = $(wrapId), pg = $(pagesId);
  function fit() {
    if (!wrap.clientWidth) return;                       // verborgen: Breite 0 gäbe eine negative Skalierung, und build() misst danach falsch
    const w = wrap.clientWidth, pw = 210 * 96 / 25.4, z = Math.min(1, (w - 4) / pw);
    if (z < 1 && !wrap.classList.contains('gross')) { pg.style.width = (w / z) + 'px'; pg.style.transform = 'scale(' + z + ')'; const h = Math.ceil(pg.offsetHeight * z) + 'px'; if (wrap.style.height !== h) wrap.style.height = h; }
    else { pg.style.width = ''; pg.style.transform = ''; wrap.style.height = ''; }
  }
  /* Am Handy ist die Schrift auf dem ganzen Blatt sehr klein: „Blatt vergrößern“ zeigt es in voller Größe, eine Spalte passt ins Bild, zur anderen wischt man */
  const gr = document.createElement('button'); gr.type = 'button'; gr.className = 'btn o bgross'; wrap.before(gr);
  const name = () => { const an = wrap.classList.contains('gross'); gr.textContent = an ? 'Ganzes Blatt zeigen' : 'Blatt vergrößern'; gr.setAttribute('aria-pressed', an); };
  gr.onclick = () => { wrap.classList.toggle('gross'); name(); fit(); wrap.scrollLeft = wrap.classList.contains('gross') ? 34 : 0; }; name();
  const obs = new ResizeObserver(() => requestAnimationFrame(fit)); obs.observe(wrap); obs.observe(pg);
  return fit;
}

/* Musterlösung an das Rechenfeld anpassen: Ist im Feld viel frei, wird die Schrift größer (bis 1,25-fach) und der
   Zeilenabstand weiter. Felder nebeneinander bekommen dieselbe Größe, und keine Rechnung darf neu umbrechen (Sätze schon). */
const SIZES = [1.25, 1.12];
let filled = null;                                          // je Blatt nur einmal rechnen, und erst wenn die Lösung gezeigt oder als PDF gebraucht wird
function fillSol(pagesId) {
  const root = $(pagesId); if (!root.firstElementChild || filled === root.firstElementChild) return; filled = root.firstElementChild;
  const rows = [...root.querySelectorAll('.rw,.g4')].map(r => [...r.querySelectorAll('.fd>.ls')].filter(l => l.children.length)).filter(r => r.length);
  const all = rows.flat(), kids = new Map();
  const breit = k => k.scrollWidth <= k.parentNode.clientWidth + 4 && (!k.classList.contains('zw') || [...k.children].every(s => s.firstElementChild.offsetWidth <= s.clientWidth - 12));
  const satz = k => [...k.childNodes].some(n => n.nodeType === 3);
  const set = (l, v) => v === 1 ? l.style.removeProperty('--ls') : l.style.setProperty('--ls', v);
  all.forEach(l => { l.removeAttribute('style'); });
  /* Formeln in Sätzen bleiben zusammen („n = −2“ nie auf zwei Zeilen), nur lange Aufzählungen dürfen umbrechen */
  const inl = all.flatMap(l => [...l.children].filter(satz).flatMap(k => [...k.children].filter(x => x.classList.contains('katex')).map(x => ({ x, w: l.clientWidth }))));
  inl.forEach(o => { o.x.style.whiteSpace = 'nowrap'; });
  inl.filter(o => o.x.offsetWidth > o.w * .6).forEach(o => { o.x.style.whiteSpace = ''; });
  all.forEach(l => kids.set(l, [...l.children].map(k => k.offsetHeight)));
  let open = rows;
  SIZES.forEach(v => {                                      // erst alle setzen, dann alle messen: nur ein Layout je Stufe
    open.forEach(r => r.forEach(l => set(l, v)));
    const bad = open.filter(r => !r.every(l => l.offsetHeight <= l.parentNode.clientHeight * .8 && l.scrollWidth <= l.clientWidth + 1
      && [...l.children].every((k, i) => breit(k) && (satz(k) || k.offsetHeight <= kids.get(l)[i] * v * 1.1 + 1))));
    open = bad;
  });
  open.forEach(r => r.forEach(l => set(l, 1)));
  /* Zu breite Lösung (z. B. lange Umformung „| −23x + 17“ rechts): etwas kleiner setzen, damit nichts über den Feldrand ragt */
  all.forEach(l => { if (l.scrollWidth > l.clientWidth + 1) { const v = parseFloat(l.style.getPropertyValue('--ls')) || 1; set(l, Math.max(.8, v * l.clientWidth / l.scrollWidth * .98).toFixed(3)); } });
  const zeilen = l => l.children.length + [...l.querySelectorAll(':scope>.gz')].reduce((s, e) => s + +e.dataset.z - 1, 0) + [...l.querySelectorAll(':scope>.sp2')].reduce((s, e) => s - 1 + Math.max(...[...e.children].map(c => c.children.length)), 0);   // zwei Spalten: die längere zählt
  const gaps = rows.map(r => Math.min(...r.map(l => (l.parentNode.clientHeight * .85 - l.offsetHeight) / zeilen(l))));
  rows.forEach((r, i) => { const g = Math.min(r[0].querySelector('.zl') ? 22 : 11, gaps[i]); if (g > 1) r.forEach(l => l.style.setProperty('--lg', (g + 3).toFixed(1) + 'px')); });
}

/* PDF ohne Bibliotheken: Jede Seite wird als SVG mit eingebettetem HTML gezeichnet, als JPEG gespeichert und in ein
   einfaches PDF gesetzt. Das Stylesheet der Seite wird als Ganzes mitgegeben – nicht die berechneten Stile jedes
   einzelnen Elements (das waren 18 MB je Seite und dauerte Sekunden). */
const PW = 794, PH = 1123, SCALE = 3;                       // A4 in CSS-Pixeln; 3 = 288 dpi
const fontData = {};                                        // schon eingebettete Schriften (Adresse -> data:-URL)
const dataURL = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
/* alle Regeln der Seite, dazu nur die Schriften, die auf dem Blatt wirklich vorkommen */
async function pageCSS() {
  const clean = s => s.replace(/["']/g, '').toLowerCase(), weight = w => w === 'bold' ? '700' : w === 'normal' ? '400' : w;
  const key = f => [clean(f.family), weight(f.weight), f.style].join('|');
  const used = new Set([...document.fonts].filter(f => f.status === 'loaded').map(key));
  const css = [], faces = [];
  for (const sh of document.styleSheets) for (const r of sh.cssRules) {
    if (r.type !== CSSRule.FONT_FACE_RULE) { css.push(r.cssText); continue; }
    const g = n => r.style.getPropertyValue(n), m = /url\(["']?([^"')]+\.woff2)["']?\)/.exec(g('src'));
    if (m && used.has(key({ family: g('font-family'), weight: g('font-weight') || '400', style: g('font-style') || 'normal' })))
      faces.push({ url: new URL(m[1], sh.href || location.href).href, head: 'font-family:' + g('font-family') + ';font-weight:' + (g('font-weight') || 400) + ';font-style:' + (g('font-style') || 'normal') });
  }
  const ff = await Promise.all(faces.map(async f => {
    if (!fontData[f.url]) { const res = await fetch(f.url); if (!res.ok) throw new Error(f.url); fontData[f.url] = await dataURL(await res.blob()); }
    return '@font-face{' + f.head + ';src:url(' + fontData[f.url] + ') format("woff2")}';
  }));
  return ff.join('\n') + '\n' + css.join('\n');
}
async function pageJPEG(pg, css, cls) {
  const box = document.createElement('div'); box.className = cls;
  const st = document.createElement('style'); st.textContent = css; box.append(st, pg.cloneNode(true));
  /* Das SVG bleibt in Originalgröße (viewBox = width × height) und wird erst von drawImage vergrößert: Safari ignoriert eine
     Vergrößerung im SVG selbst bei HTML mit position/overflow – die Seite käme dann nur 1/9 so groß oben links an. */
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + PW + '" height="' + PH + '" viewBox="0 0 ' + PW + ' ' + PH + '"><foreignObject width="100%" height="100%">' + new XMLSerializer().serializeToString(box) + '</foreignObject></svg>';
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
  const c = document.createElement('canvas'); c.width = PW * SCALE; c.height = PH * SCALE;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  if (/apple/i.test(navigator.vendor)) {                    // Safari lädt Schriften und Karo im SVG erst beim ersten Zeichnen: Probe zeichnen, kurz warten
    const t = document.createElement('canvas'); t.width = t.height = 8; t.getContext('2d').drawImage(img, 0, 0, 8, 8);
    await new Promise(ok => setTimeout(ok, 120));
  }
  x.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); if (!blob) throw new Error('JPEG');
  const out = { w: c.width, h: c.height, data: new Uint8Array(await blob.arrayBuffer()) };
  c.width = c.height = 0;                                   // Speicher sofort freigeben (iPhone)
  return out;
}
/* PDF nur aus ganzseitigen JPEG-Bildern (A4) */
function pdfFile(imgs, title) {
  const enc = new TextEncoder(), parts = [], pos = []; let len = 0;
  const put = d => { const u = typeof d === 'string' ? enc.encode(d) : d; parts.push(u); len += u.length; };
  const obj = (n, body, data) => { pos[n] = len; put(n + ' 0 obj\n' + body); if (data) { put('\nstream\n'); put(data); put('\nendstream'); } put('\nendobj\n'); };
  const hex = t => '<FEFF' + [...Array(t.length).keys()].map(i => t.charCodeAt(i).toString(16).padStart(4, '0')).join('').toUpperCase() + '>';
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, '<</Type/Pages/Count ' + imgs.length + '/Kids[' + imgs.map((_, i) => 4 + 3 * i + ' 0 R').join(' ') + ']>>');
  obj(3, '<</Title' + hex(title) + '/Author' + hex('mathe-tonak') + '>>');
  imgs.forEach((im, i) => {
    const n = 4 + 3 * i, draw = enc.encode('q 595.28 0 0 841.89 0 0 cm /B Do Q');
    obj(n, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</B ' + (n + 2) + ' 0 R>>>>/Contents ' + (n + 1) + ' 0 R>>');
    obj(n + 1, '<</Length ' + draw.length + '>>', draw);
    obj(n + 2, '<</Type/XObject/Subtype/Image/Width ' + im.w + '/Height ' + im.h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + im.data.length + '>>', im.data);
  });
  const x = len, size = 4 + 3 * imgs.length;
  put('xref\n0 ' + size + '\n0000000000 65535 f \n'); for (let n = 1; n < size; n++) put(String(pos[n]).padStart(10, '0') + ' 00000 n \n');
  put('trailer\n<</Size ' + size + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + x + '\n%%EOF\n');
  const out = new Uint8Array(len); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
/* html: innerHTML der Blätter; mode 'A' Aufgaben / 'L' Lösung; progress(i, n) für die Anzeige */
async function makePDF(html, mode, title, progress) {
  const cls = mode === 'L' ? 'show-lsg' : '', stage = document.createElement('div');
  stage.className = cls; stage.style.cssText = 'position:fixed;left:-12000px;top:0'; stage.innerHTML = html; document.body.appendChild(stage);
  try {
    stage.getBoundingClientRect(); await document.fonts.ready;       // Schriften anfordern, die nur auf diesem Blatt vorkommen
    const css = await pageCSS(), pgs = [...stage.querySelectorAll('.pg')], imgs = [];
    for (let i = 0; i < pgs.length; i++) { if (progress) progress(i, pgs.length); imgs.push(await pageJPEG(pgs[i], css, cls)); }
    return pdfFile(imgs, title);
  } finally { stage.remove(); }
}
/* Druckdatei (nur für die claude.ai-Vorschau ohne echtes PDF) */
function sheetDoc(base, html, mode, title) {
  return `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${title}</title><link rel="stylesheet" href="${base}katex/katex.min.css"><style>${$('sheetcss').textContent} body{margin:0;background:#888}@media screen{.pg{margin:10px auto}}</style></head><body><div class="${mode === 'L' ? 'show-lsg' : ''}">${html}</div><script>addEventListener('load',function(){setTimeout(function(){print()},600)})<\/script></body></html>`;
}

/* Am Ende von build() aufrufen: Waren beim Messen noch nicht alle Schriften geladen (erstes Öffnen), das Blatt
   danach noch einmal setzen. Sonst stimmen Feldbreiten und Höhen nicht, weil mit der Ersatzschrift gemessen wurde. */
let fontWait = false, fontRuns = 0;
function nachSchriften(build) {
  if (fontWait || fontRuns > 4 || !document.fonts || document.fonts.status !== 'loading') return;
  fontWait = true; fontRuns++;
  document.fonts.ready.then(() => { fontWait = false; build(); });
}

return { fitPages, fillSol, nachSchriften, makePDF, sheetDoc };
})();
