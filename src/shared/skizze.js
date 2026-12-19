/* mathe-tonak · Baustein Skizzen zu Sachaufgaben (MTZ). Regeln: AGENTS.md, „Skizzen zu Sachaufgaben“.
   Grün = gegeben, Orange = gesucht. Ohne fertig steht überall „?“, wo gerechnet wird; mit fertig stehen dort die Ergebnisse.
   Werkzeuge: svg, t (Text), hoch und quer (Maßpfeile), punkt, strich, bogen (Brücke), text (Erklärung darunter).
   Fertige Skizzen: zaun, breite, stelle, aufstellen, hoechster, achsenWahl, messung, rechteck, winkel. Jede liefert { svg, text }. Geprüft von test/shared/skizze.js. */
var MTZ = (function () {
'use strict';
const C = { gruen: '#14685b', rot: '#b03c08', grau: '#4a5768', boden: '#354658', blau: '#2d69af' };
const r = v => +v.toFixed(1), z = n => String(+n.toFixed(4)).replace('.', ',').replace('-', '−');
/* o: a Anker (start, middle, end), c Farbe, f fett, g Größe, w weißer Rand */
const t = (x, y, s, o = {}) => `<text x="${r(x)}" y="${r(y)}" text-anchor="${o.a || 'start'}" fill="${o.c || '#14171f'}"${o.f ? ' font-weight="700"' : ''}${o.g ? ` font-size="${o.g}"` : ''}${o.i ? ' font-style="italic"' : ''}${o.w ? ' stroke="#fff" stroke-width="4" paint-order="stroke"' : ''}>${s}</text>`;
const pfad = (d, c, w = 2.2, dash) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"${dash ? ' stroke-dasharray="5 4"' : ''}/>`;
const strich = (x1, y1, x2, y2, c, w, dash) => pfad(`M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}`, c, w, dash);
const hoch = (x, a, e, c) => pfad(`M${r(x)} ${r(a)}V${r(e)}M${r(x - 4)} ${r(a + 7)}L${r(x)} ${r(a)}L${r(x + 4)} ${r(a + 7)}M${r(x - 4)} ${r(e - 7)}L${r(x)} ${r(e)}L${r(x + 4)} ${r(e - 7)}`, c);
const quer = (y, a, e, c) => pfad(`M${r(a)} ${r(y)}H${r(e)}M${r(a + 7)} ${r(y - 4)}L${r(a)} ${r(y)}L${r(a + 7)} ${r(y + 4)}M${r(e - 7)} ${r(y - 4)}L${r(e)} ${r(y)}L${r(e - 7)} ${r(y + 4)}`, c);
const punkt = (x, y, c) => `<circle cx="${r(x)}" cy="${r(y)}" r="5" fill="${c}"/>`;
const svg = (h, sagen, inhalt) => `<svg viewBox="4 10 332 ${h}" style="display:block;width:100%;background:#fff" role="img" aria-label="${sagen}"><g font-family="system-ui,sans-serif" font-size="17">${inhalt}</g></svg>`;
function text(gegeben, gesucht, dann, hinweis) {
  const p = (c, w, s) => `<p style="margin:6px 0"><b style="color:${c}">${w}</b> ${s}</p>`;
  return (gegeben ? p(C.gruen, 'Gegeben (grün):', gegeben) : '') + p(C.rot, 'Gesucht (orange):', gesucht) + p('inherit', 'Überlege dann:', dann) + `<p style="margin:6px 0;font-size:14px">${hinweis || 'Die Skizze ist nicht maßstabsgetreu.'}</p>`;
}
/* Brücke mit Parabelbogen: X und Y rechnen u = −1 (linkes Ende) … 1 (rechtes Ende) um, sockel = Höhe der Bogenenden in Bildpunkten */
const G = 196, S = 150;
const X = u => 170 + 128 * u, Y = (u, sockel = 0) => G - sockel - (S - sockel) * (1 - u * u);
function bogen(sockel = 0, wo = 22) {
  const b = G - sockel, o = b - 2 * (S - sockel);
  return `<path d="M14 ${G}V14H326V${G}H298V${b}Q170 ${o} 42 ${b}V${G}Z" fill="#e7ebf1"/>` + pfad(`M42 ${b}Q170 ${o} 298 ${b}`, C.blau, 3.5) + t(wo, 33, 'Brücke', { c: C.grau, g: 15 });
}
const achse = () => pfad(`M6 ${G}H332`, C.boden, 2.5) + pfad(`M325 ${G - 5}L333 ${G}L325 ${G + 5}`, C.boden, 2.5) + t(322, G - 9, 'x', { a: 'end', i: 1 });

/* Zaun an einer Mauer: x = Länge der beiden Seiten, die von der Mauer weggehen. Absichtlich nicht im Verhältnis der Lösung gezeichnet */
function zaun(u, fertig, mauer) {
  const x = u / 4, L = 92, R = 248, O = 44, U = 160, ja = { c: C.rot, f: 1 };
  let h = `<rect x="14" y="20" width="312" height="${O - 20}" fill="#d9d3ca"/>` + t(170, 38, mauer, { a: 'middle', c: C.grau, g: 15 });
  h += `<rect x="${L}" y="${O}" width="${R - L}" height="${U - O}" fill="#eef6ea"/>` + pfad(`M${L} ${O}V${U}H${R}V${O}`, C.gruen, 5);
  h += t(L - 12, 107, fertig ? z(x) + ' m' : 'x', { a: 'end', c: fertig ? C.rot : C.gruen, f: 1 }) + t(R + 12, 107, fertig ? z(x) + ' m' : 'x', { c: fertig ? C.rot : C.gruen, f: 1 });
  h += t(170, U + 24, fertig ? z(2 * x) + ' m' : '?', { a: 'middle', ...ja }) + t(170, 98, 'Fläche', { a: 'middle', c: C.grau, g: 15 }) + t(170, 120, fertig ? z(2 * x * x) + ' m²' : 'möglichst groß', { a: 'middle', c: fertig ? C.rot : C.grau, f: fertig });
  h += t(170, U + 48, `Zaun insgesamt: ${z(u)} m`, { a: 'middle', c: C.gruen, f: 1 });
  return { svg: svg(208, `Rechteck an einer ${mauer}, drei Seiten eingezäunt, Zaun insgesamt ${z(u)} Meter. ` + (fertig ? `Seiten ${z(x)} Meter und ${z(2 * x)} Meter.` : 'Zwei Seiten sind x lang, die dritte ist gesucht.'), h),
    text: text(`Der ganze Zaun reicht für drei Seiten. An der ${mauer} steht kein Zaun.`, 'Wie lang ist die dritte Seite, wenn die beiden anderen x Meter lang sind? Schreibe sie mit x.', 'Wie rechnest du damit die Fläche aus? Für welches x ist sie am größten?', 'Die Skizze ist nicht maßstabsgetreu. Die besten Maße zeigt erst deine Rechnung.') };
}
/* Breite der Öffnung in einer Höhe. b: { mitte, halb, hoehe, k, ziel } */
function breite(b, fertig) {
  const u = fertig ? b.k / b.halb : .74, y = Y(u), L = X(-u), R = X(u), o = { c: C.rot, f: 1 };
  let h = bogen() + achse() + strich(20, y, L, y, C.gruen, 2, 1) + hoch(20, y, G, C.gruen) + t(28, y - 7, z(b.ziel) + ' m', { c: C.gruen, f: 1 });
  h += strich(L, y, L, G + 6, C.rot, 2, 1) + strich(R, y, R, G + 6, C.rot, 2, 1) + quer(y, L, R, C.rot) + punkt(L, y, C.rot) + punkt(R, y, C.rot);
  h += t(170, y + 22, (fertig ? z(2 * b.k) : '?') + ' m', { a: 'middle', ...o, w: 1 });
  h += t(L, G + 24, 'x = ' + (fertig ? z(b.mitte - b.k) : '?'), { a: 'middle', ...o }) + t(R, G + 24, 'x = ' + (fertig ? z(b.mitte + b.k) : '?'), { a: 'middle', ...o });
  return { svg: svg(214, `Brückenbogen mit einer waagerechten Linie in ${z(b.ziel)} Meter Höhe. ` + (fertig ? `Die Öffnung ist dort ${z(2 * b.k)} Meter breit.` : 'Gesucht sind die beiden Stellen am Bogen und ihr Abstand.'), h),
    text: text('die Höhe, in der gemessen wird.', 'die beiden Stellen, an denen der Bogen genau diese Höhe hat, und ihr Abstand.', 'Was setzt du gleich, um die beiden x-Werte zu finden? Wie kommst du von ihnen zur Breite?') };
}
/* Höhe des Bogens an einer Stelle. b: { weite (ganze Breite, freiwillig), mitte: Abstand rechts der Mitte, rand: Abstand vom rechten Ende (eins von beiden),
   x, hoehe: Ergebnis, einheit, fahrbahn, spitze: Höhe des Scheitelpunkts (freiwillig), sockel: Bogenenden über dem Boden } */
function stelle(b, fertig) {
  const p = b.sockel ? 34 : 0, u = Math.min(.58, Math.max(.36, b.anteil)), x = X(u), y = Y(u, p), bahn = b.fahrbahn ? 16 : 0, o = { c: C.rot, f: 1 }, g = { c: C.gruen, f: 1 };
  let h = bogen(p) + achse();
  if (bahn) h += `<rect x="42" y="${G - bahn}" width="256" height="${bahn}" fill="#9aa5b3"/>` + t(68, G - bahn - 7, `Fahrbahn ${z(b.fahrbahn)} m`, { ...g, g: 15 });
  h += strich(170, G - 6, 170, G + 6, C.boden, 2) + t(170, G + 23, '0', { a: 'middle' });
  h += strich(x, G - bahn, x, y, C.rot, 3) + punkt(x, y, C.rot) + t(x + 8, y - 8, (fertig ? z(b.hoehe) : '?') + ' ' + b.einheit, o);
  if (b.spitze) h += punkt(170, G - S, C.gruen) + t(170, G - S - 9, `S(0|${z(b.spitze)})`, { a: 'middle', ...g });
  // Abstände unter der Achse: erst die Stelle, darunter die ganze Breite
  const A = b.rand === undefined ? 170 : x, E = b.rand === undefined ? x : 298;
  if (b.rand !== undefined) h += strich(x, G, x, G + 8, C.rot, 2) + t(x, G + 23, 'x = ' + (fertig ? z(b.x) : '?'), { a: 'middle', ...o });
  else h += strich(x, G, x, G + 34, C.gruen, 1.5, 1);
  h += quer(G + 36, A, E, C.gruen) + t((A + E) / 2, G + 55, z(b.rand === undefined ? b.mitte : b.rand) + ' m', { a: 'middle', ...g });
  if (b.weite) h += strich(42, G, 42, G + 76, C.gruen, 1.2, 1) + strich(298, G, 298, G + 76, C.gruen, 1.2, 1) + quer(G + 74, 42, 298, C.gruen) + t(106, G + 68, z(b.weite) + ' m', { a: 'middle', ...g });
  const rand = b.rand !== undefined;
  return { svg: svg(b.weite ? 272 : 250, `Brückenbogen, die Mitte liegt bei x = 0. ` + (rand ? `Die Stelle liegt ${z(b.rand)} Meter vom rechten Ende entfernt. ` : `Die Stelle liegt ${z(b.mitte)} Meter rechts der Mitte. `) + (fertig ? `Freie Höhe ${z(b.hoehe)} ${b.einheit}.` : 'Die Höhe dort ist gesucht.'), h),
    text: text((b.spitze ? 'der höchste Punkt S, ' : '') + (b.weite ? 'die ganze Breite ' : '') + (b.weite || b.spitze ? 'und ' : '') + (rand ? 'der Abstand vom rechten Ende' : 'der Abstand von der Mitte') + (bahn ? ' und die Höhe der Fahrbahn' : '') + '.',
      (rand ? 'zuerst der x-Wert der Stelle, dann ' : '') + 'die freie Höhe an dieser Stelle.',
      b.spitze ? 'Wo endet der Bogen am Boden? Mit diesem Punkt und S stellst du die Gleichung auf.' : rand ? 'x zählt ab der Mitte. Wie weit ist das rechte Ende von der Mitte entfernt?' + (bahn ? ' Was ziehst du am Ende ab?' : '') : 'Welche Zahl setzt du für x ein?') };
}
/* Parabel aus Breite und Höhe aufstellen. b: { weite, spitze, sockel, d: x-Wert der Mitte (0 = Ursprung in der Mitte) } */
function aufstellen(b, fertig) {
  const p = b.sockel ? 40 : 0, o = { c: C.rot, f: 1 }, g = { c: C.gruen, f: 1 }, N = b.d ? 42 : 170, w = b.weite / 2, F = G - p, pt = (n, x, y) => fertig ? `${n}(${z(x)}|${z(y)})` : `${n}(?|?)`;
  let h = bogen(p, b.d ? 54 : 22) + achse() + pfad(`M${N} ${G + 6}V16M${N - 5} 24L${N} 15L${N + 5} 24`, C.boden, 2) + t(N - 9, 29, 'y', { a: 'end', i: 1 }) + t(N, G + 24, '0', { a: 'middle' });
  const M = b.d ? 170 : 120;
  if (!b.d) h += strich(M, G - S, 170, G - S, C.gruen, 1.5, 1);
  h += hoch(M, G - S, G, C.gruen) + t(M + (b.d ? 9 : 8), 140, z(b.spitze) + ' m', { ...g, w: 1 });
  if (p) h += hoch(306, F, G, C.gruen) + strich(298, F, 312, F, C.gruen, 1.5, 1) + t(300, G - 13, z(b.sockel) + ' m', { a: 'end', ...g, w: 1 });
  h += strich(42, G, 42, G + 40, C.gruen, 1.2, 1) + strich(298, G, 298, G + 40, C.gruen, 1.2, 1) + quer(G + 38, 42, 298, C.gruen) + t(b.d ? 170 : 234, G + 31, z(b.weite) + ' m', { a: 'middle', ...g, w: 1 });
  h += punkt(170, G - S, C.rot) + t(180, G - S - 8, pt('S', b.d, b.spitze), o) + punkt(298, F, C.rot) + t(290, F - 12, pt('P', b.d + w, b.sockel), { a: 'end', ...o, w: 1 });
  return { svg: svg(234, `Brückenbogen, ${z(b.weite)} Meter breit und ${z(b.spitze)} Meter hoch. Der Ursprung liegt ` + (b.d ? 'am linken Ende des Bogens' : 'am Boden unter der Spitze') + '. ' + (fertig ? '' : 'Gesucht sind die Koordinaten von S und P.'), h),
    text: text('die Breite, die Höhe der Spitze' + (p ? ', die Höhe der Enden' : '') + ' und der Ursprung 0.', 'die Koordinaten des Scheitelpunkts S und des Endpunkts P. Zähle beide ab dem Ursprung.', 'Welcher Punkt liefert d und e? Wozu brauchst du den anderen?') };
}
/* Kennwerte deuten: höchster Punkt des Bogens. b: { x, hoehe } */
function hoechster(b, fertig) {
  const o = { c: C.rot, f: 1 };
  const h = bogen() + achse() + strich(170, G + 6, 170, G - S, C.rot, 3) + punkt(170, G - S, C.rot) + t(180, 126, (fertig ? z(b.hoehe) : '?') + ' m', o) + t(170, G + 24, 'x = ' + (fertig ? z(b.x) : '?'), { a: 'middle', ...o });
  return { svg: svg(214, 'Brückenbogen mit seinem höchsten Punkt. ' + (fertig ? `Er liegt bei x = ${z(b.x)} in ${z(b.hoehe)} Meter Höhe.` : 'Gesucht sind die Stelle x und die Höhe.'), h),
    text: text('', 'die Stelle x, an der der Bogen am höchsten ist, und die Höhe dort.', 'Wie heißt dieser Punkt bei einer Parabel? Welche Zahl in der Gleichung gehört zu x, welche zur Höhe?') };
}
/* Achsen selbst wählen: vorher nur der Bogen, erst am Ende mit Achsen. b: { weite, hoehe } */
function achsenWahl(b, fertig) {
  const o = { c: C.rot, f: 1 }, g = { c: C.gruen, f: 1 }, w = z(b.weite / 2), M = fertig ? 120 : 170;
  let h = bogen() + (fertig ? achse() + pfad(`M170 ${G + 6}V16M165 24L170 15L175 24`, C.boden, 2) + t(161, 29, 'y', { a: 'end', i: 1 }) + t(170, G + 24, '0', { a: 'middle' }) + strich(M, G - S, 170, G - S, C.gruen, 1.5, 1) : strich(6, G, 334, G, C.boden, 2.5));
  h += hoch(M, G - S, G, C.gruen) + t(M + 8, 140, z(b.hoehe) + ' m', { ...g, w: 1 });
  h += strich(42, G, 42, G + 40, C.gruen, 1.2, 1) + strich(298, G, 298, G + 40, C.gruen, 1.2, 1) + quer(G + 38, 42, 298, C.gruen) + t(234, G + 31, z(b.weite) + ' m', { a: 'middle', ...g, w: 1 });
  h += punkt(170, G - S, C.rot) + punkt(42, G, C.rot) + punkt(298, G, C.rot);
  h += t(180, G - S - 8, fertig ? `S(0|${z(b.hoehe)})` : '?', o) + t(52, G - 10, fertig ? `(−${w}|0)` : '?', { ...o, w: 1 }) + t(288, G - 10, fertig ? `(${w}|0)` : '?', { a: 'end', ...o, w: 1 });
  return { svg: svg(234, `Symmetrischer Brückenbogen ohne Achsen, ${z(b.weite)} Meter breit und ${z(b.hoehe)} Meter hoch.`, h),
    text: text('die Breite und die Höhe des Bogens.', 'die Koordinaten der drei markierten Punkte. Sie hängen davon ab, wo du die Achsen einzeichnest.', 'Wo muss der Ursprung liegen, damit der Bogen links und rechts der y-Achse gleich aussieht?') };
}
/* Modell prüfen: gemessene und berechnete Höhe an derselben Stelle. b: { x, gemessen, modell } */
function messung(b, fertig) {
  const x = X(.5), y = Y(.5), o = { c: C.rot, f: 1 }, g = { c: C.gruen, f: 1 };
  let h = bogen() + achse() + hoch(x - 13, y + 8, G, C.gruen) + strich(x, G, x, y, C.rot, 3) + punkt(x, y, C.rot) + strich(x, G, x, G + 7, C.boden, 2);
  h += t(x - 22, 137, 'gemessen', { a: 'end', ...g, g: 15 }) + t(x - 22, 157, z(b.gemessen) + ' m', { a: 'end', ...g });
  h += t(x + 10, y - 22, 'Modell', { ...o, g: 15 }) + t(x + 10, y - 3, (fertig ? z(b.modell) : '?') + ' m', o);
  h += t(x, G + 24, 'x = ' + z(b.x), { a: 'middle', ...g }) + t(170, G + 46, 'Abweichung: ' + (fertig ? z(b.gemessen - b.modell) : '?') + ' m', { a: 'middle', ...o });
  return { svg: svg(236, `Brückenbogen mit einer Messung bei x = ${z(b.x)}: gemessen ${z(b.gemessen)} Meter. ` + (fertig ? `Das Modell liefert ${z(b.modell)} Meter.` : 'Gesucht sind die Höhe nach dem Modell und die Abweichung.'), h),
    text: text('die Messstelle und die gemessene Höhe.', 'die Höhe, die die Gleichung an dieser Stelle liefert, und der Unterschied zur Messung.', 'Wie groß darf der Unterschied laut Aufgabe höchstens sein?', 'Die Skizze ist nicht maßstabsgetreu. Wie gut das Modell passt, zeigt erst deine Rechnung.') };
}
/* Rechteck, eine Seite ist um k länger: Quadrat x mal x und ein Streifen. b: { flaeche, k, x } */
function rechteck(b, fertig) {
  const L = 88, M = 198, R = 268, O = 52, U = 162, o = { c: C.rot, f: 1 }, g = { c: C.gruen, f: 1 }, x = fertig ? z(b.x) + ' cm' : 'x';
  let h = `<rect x="${L}" y="${O}" width="${R - L}" height="${U - O}" fill="#eef6ea" stroke="${C.blau}" stroke-width="3"/>` + strich(M, O, M, U, C.grau, 1.5, 1);
  h += quer(O - 10, L, M, C.rot) + t((L + M) / 2, O - 17, x, { a: 'middle', ...o }) + quer(O - 10, M, R, C.gruen) + t((M + R) / 2, O - 17, z(b.k) + ' cm', { a: 'middle', ...g });
  h += hoch(L - 12, O, U, C.rot) + t(L - 20, 112, x, { a: 'end', ...o }) + quer(U + 14, L, R, C.rot) + t((L + R) / 2, U + 34, fertig ? z(b.x + b.k) + ' cm' : '?', { a: 'middle', ...o });
  h += t((L + R) / 2, 103, 'Fläche', { a: 'middle', c: C.gruen, g: 15, w: 1 }) + t((L + R) / 2, 123, z(b.flaeche) + ' cm²', { a: 'middle', ...g, w: 1 });
  return { svg: svg(196, `Rechteck mit ${z(b.flaeche)} Quadratzentimetern Fläche, eine Seite ist ${z(b.k)} Zentimeter länger als die andere.` + (fertig ? ` Seiten ${z(b.x)} und ${z(b.x + b.k)} Zentimeter.` : ''), h),
    text: text('die Fläche und wie viel länger die eine Seite ist.', 'beide Seiten. Die kürzere heißt x.', 'Wie schreibst du die längere Seite mit x? Welche Gleichung ergibt sich aus der Fläche?') };
}
/* Steigungswinkel. b: { unten, seite: Höhe (null = gesucht), winkel (null = gesucht), einheit, strasse, erg: Ergebnis als Text } */
function winkel(b, fertig) {
  const A = [50, 176], B = [250, 56], o = { c: C.rot, f: 1 }, g = { c: C.gruen, f: 1 }, wo = Math.atan2(A[1] - B[1], B[0] - A[0]), r0 = 66, W = b.winkel === null;
  let h = b.strasse ? strich(10, 176, 330, 176, C.boden, 2.5) : pfad('M10 176H330M322 171L331 176L322 181', C.boden, 2.5) + t(322, 167, 'x', { a: 'end', i: 1 });
  h += strich(A[0] - (b.strasse ? 0 : 25), A[1] + (b.strasse ? 0 : 15), 275, 41, C.blau, b.strasse ? 6 : 4) + strich(B[0], A[1], B[0], B[1], W ? C.gruen : C.rot, 3) + strich(A[0], A[1], B[0], A[1], C.gruen, 3);
  h += pfad(`M${B[0] - 12} ${A[1]}V${A[1] - 12}H${B[0]}`, C.grau, 1.5) + pfad(`M${A[0] + r0} ${A[1]}A${r0} ${r0} 0 0 0 ${r(A[0] + r0 * Math.cos(wo))} ${r(A[1] - r0 * Math.sin(wo))}`, W ? C.rot : C.gruen, 3);
  h += t(150, A[1] + 22, b.unten + b.einheit, { a: 'middle', ...g }) + t(B[0] + 9, 122, W ? z(b.seite) + b.einheit : fertig ? 'm ≈ ' + b.erg : 'm = ?', W ? g : o);
  h += t(122, 162, W ? (fertig ? 'α ≈ ' + b.erg + '°' : 'α = ?') : `α = ${z(b.winkel)}°`, { ...(W ? o : g), w: 1 });
  return { svg: svg(200, (b.strasse ? 'Straße' : 'Gerade') + ' mit Steigungsdreieck und Steigungswinkel α an der Waagerechten.', h),
    text: text(W ? `die Steigung: ${b.unten}${b.einheit} nach rechts, ${z(b.seite)}${b.einheit} nach oben.` : 'der Winkel α zwischen Gerade und x-Achse.', W ? 'der Winkel α.' : 'die Höhe m im Steigungsdreieck, wenn du 1 nach rechts gehst.', 'tan α ist die Höhe geteilt durch die waagerechte Strecke. Rechnest du mit tan oder mit tan⁻¹?') };
}
return { C, r, z, t, pfad, strich, hoch, quer, punkt, svg, text, bogen, achse, X, Y, G, S, zaun, breite, stelle, aufstellen, hoechster, achsenWahl, messung, rechteck, winkel };
})();
if (typeof module !== 'undefined') module.exports = MTZ;
