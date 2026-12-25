/* mathe-tonak · Baustein Skizzen zu Sachaufgaben (MTZ). Regeln: AGENTS.md, „Skizzen zu Sachaufgaben“.
   Grün = gegeben, Orange = gesucht. Ohne fertig steht überall „?“, wo gerechnet wird; mit fertig stehen dort die Ergebnisse.
   Werkzeuge: svg, t (Text), hoch und quer (Maßpfeile), punkt, strich, bogen (Brücke), text (Erklärung darunter).
   Fertige Skizzen: zaun, breite, stelle, aufstellen, achsenWahl, messung, rechteck, winkel, flug (Graph über der Zeit), zeitstrahl, spannen. Jede liefert { svg, text }. Geprüft von test/shared/skizze.js. */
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
/* trenn: { x, y } = ein dritter Zaun teilt die Fläche (beste Maße x und y) */
function zaun(u, fertig, mauer, trenn) {
  const x = trenn ? trenn.x : u / 4, y = trenn ? trenn.y : 2 * x, L = 92, R = 248, O = 44, U = 160, ja = { c: C.rot, f: 1 };
  let h = `<rect x="14" y="20" width="312" height="${O - 20}" fill="#d9d3ca"/>` + t(170, 38, mauer, { a: 'middle', c: C.grau, g: 15 });
  h += `<rect x="${L}" y="${O}" width="${R - L}" height="${U - O}" fill="#eef6ea"/>` + pfad(`M${L} ${O}V${U}H${R}V${O}`, C.gruen, 5);
  h += t(L - 12, 107, fertig ? z(x) + ' m' : 'x', { a: 'end', c: fertig ? C.rot : C.gruen, f: 1 }) + t(R + 12, 107, fertig ? z(x) + ' m' : 'x', { c: fertig ? C.rot : C.gruen, f: 1 });
  h += t(170, U + 24, fertig ? z(y) + ' m' : '?', { a: 'middle', ...ja });
  if (trenn) h += strich(170, O, 170, U, C.gruen, 5) + t(180, 107, fertig ? z(x) + ' m' : 'x', { c: fertig ? C.rot : C.gruen, f: 1 }) + t(170, U + 72, 'ganze Fläche: ' + (fertig ? z(x * y) + ' m²' : 'möglichst groß'), { a: 'middle', c: fertig ? C.rot : C.grau, f: fertig });
  else h += t(170, 98, 'Fläche', { a: 'middle', c: C.grau, g: 15 }) + t(170, 120, fertig ? z(x * y) + ' m²' : 'möglichst groß', { a: 'middle', c: fertig ? C.rot : C.grau, f: fertig });
  h += t(170, U + 48, `Zaun insgesamt: ${z(u)} m`, { a: 'middle', c: C.gruen, f: 1 });
  return { svg: svg(trenn ? 232 : 208, `Rechteck an einer ${mauer}, drei Seiten eingezäunt${trenn ? ', ein weiterer Zaun teilt es' : ''}, Zaun insgesamt ${z(u)} Meter. ` + (fertig ? `Seiten ${z(x)} Meter und ${z(y)} Meter.` : `${trenn ? 'Drei Zäune' : 'Zwei Seiten'} sind x lang, ${trenn ? 'der vierte' : 'die dritte'} ist gesucht.`), h),
    text: trenn ? text(`Der ganze Zaun reicht für vier Stücke. An der ${mauer} steht kein Zaun.`, 'Wie lang ist der vierte Zaun, wenn die drei gleichen x Meter lang sind? Schreibe ihn mit x.', 'Wie rechnest du damit die Fläche aus? Für welche ganze Zahl x ist sie am größten?', 'Die Skizze ist nicht maßstabsgetreu. Die besten Maße zeigt erst deine Rechnung.')
      : text(`Der ganze Zaun reicht für drei Seiten. An der ${mauer} steht kein Zaun.`, 'Wie lang ist die dritte Seite, wenn die beiden anderen x Meter lang sind? Schreibe sie mit x.', 'Wie rechnest du damit die Fläche aus? Für welches x ist sie am größten?', 'Die Skizze ist nicht maßstabsgetreu. Die besten Maße zeigt erst deine Rechnung.') };
}
/* Breite der Öffnung in einer Höhe. b: { mitte, halb, hoehe, k, ziel, mauer: Stelle einer senkrechten Mauer (freiwillig), links: frei ist der Teil links davon } */
function breite(b, fertig) {
  const u = fertig ? b.k / b.halb : .74, y = Y(u), L = X(-u), R = X(u), o = { c: C.rot, f: 1 };
  let h = bogen() + achse() + strich(20, y, L, y, C.gruen, 2, 1) + hoch(20, y, G, C.gruen) + t(28, y - 7, z(b.ziel) + ' m', { c: C.gruen, f: 1 });
  h += strich(L, y, L, G + 6, C.rot, 2, 1) + strich(R, y, R, G + 6, C.rot, 2, 1) + punkt(L, y, C.rot) + punkt(R, y, C.rot);
  const da = b.mauer !== undefined, v = da ? b.mauer - b.mitte : 0, W = da ? 170 + (R - 170) * (fertig ? v / b.k : v > 0 ? .5 : -.5) : 0, A = da && !b.links ? W : L, E = da && b.links ? W : R, frei = da ? b.k + Math.abs(v) : 2 * b.k;
  h += quer(y, A, E, C.rot) + t((A + E) / 2, y + 22, (fertig ? z(frei) : '?') + ' m', { a: 'middle', ...o, w: 1 });
  if (da) h += `<rect x="${r(b.links ? W : W - 9)}" y="${r(Y((W - 170) / 128))}" width="9" height="${r(G - Y((W - 170) / 128))}" fill="${C.gruen}"/>` + strich(W, G, W, G + 32, C.gruen, 1.5, 1) + t(W, G + 48, 'Mauer: x = ' + z(b.mauer), { a: 'middle', c: C.gruen, f: 1 });
  h += t(L, G + 24, 'x = ' + (fertig ? z(b.mitte - b.k) : '?'), { a: 'middle', ...o }) + t(R, G + 24, 'x = ' + (fertig ? z(b.mitte + b.k) : '?'), { a: 'middle', ...o });
  return { svg: svg(da ? 238 : 214, `Brückenbogen mit einer waagerechten Linie in ${z(b.ziel)} Meter Höhe. ` + (da ? `Bei x = ${z(b.mauer)} steht eine Mauer. ` : '') + (fertig ? `Die ${da ? 'freie ' : ''}Öffnung ist dort ${z(frei)} Meter breit.` : 'Gesucht sind die beiden Stellen am Bogen und ihr Abstand.'), h),
    text: da ? text('die Höhe, in der gemessen wird, und die Stelle der Mauer.', 'die beiden Stellen, an denen der Bogen genau diese Höhe hat, und die freie Breite bis zur Mauer.', 'Welche der beiden Stellen zählt noch? Wo endet die freie Öffnung auf der anderen Seite?') : text('die Höhe, in der gemessen wird.', 'die beiden Stellen, an denen der Bogen genau diese Höhe hat, und ihr Abstand.', 'Was setzt du gleich, um die beiden x-Werte zu finden? Wie kommst du von ihnen zur Breite?') };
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
/* Achsen selbst wählen: vorher nur der Bogen, erst am Ende mit Achsen. b: { weite, hoehe, lage }
   lage 'mitte': Ursprung gegeben, Achsen von Anfang an. 'beide': Ursprung in der Mitte und am linken Fußpunkt, gesucht ist S in beiden Fällen */
function achsenWahl(b, fertig) {
  const o = { c: C.rot, f: 1 }, g = { c: C.gruen, f: 1 }, w = z(b.weite / 2), zwei = b.lage === 'beide', da = fertig || b.lage, M = da ? 120 : 170;
  let h = bogen(0, zwei ? 54 : 22) + (da ? achse() + pfad(`M170 ${G + 6}V16M165 24L170 15L175 24`, C.boden, 2) + t(161, 29, 'y', { a: 'end', i: 1 }) + t(170, G + 24, zwei ? 'Mitte' : '0', { a: 'middle' }) + strich(M, G - S, 170, G - S, C.gruen, 1.5, 1) : strich(6, G, 334, G, C.boden, 2.5));
  h += hoch(M, G - S, G, C.gruen) + t(M + 8, 140, z(b.hoehe) + ' m', { ...g, w: 1 });
  h += strich(42, G, 42, G + 40, C.gruen, 1.2, 1) + strich(298, G, 298, G + 40, C.gruen, 1.2, 1) + quer(G + 38, 42, 298, C.gruen) + t(234, G + 31, z(b.weite) + ' m', { a: 'middle', ...g, w: 1 });
  if (zwei) {
    h += pfad(`M42 ${G + 6}V16M37 24L42 15L47 24`, C.boden, 2) + t(33, 29, 'y', { a: 'end', i: 1 }) + t(42, G + 24, 'links', { a: 'middle' }) + punkt(42, G, C.boden) + punkt(170, G, C.boden) + punkt(170, G - S, C.rot);
    h += t(332, G - S - 10, 'Mitte: ' + (fertig ? `S(0|${z(b.hoehe)})` : 'S(?|?)'), { a: 'end', ...o, g: 15 }) + t(332, G - S + 11, 'links: ' + (fertig ? `S(${w}|${z(b.hoehe)})` : 'S(?|?)'), { a: 'end', ...o, g: 15 });
    return { svg: svg(234, `Brückenbogen, ${z(b.weite)} Meter breit und ${z(b.hoehe)} Meter hoch, mit einer y-Achse in der Mitte und einer am linken Fußpunkt.`, h),
      text: text('die Breite, die Höhe und die beiden Stellen für den Ursprung.', 'die Koordinaten des Scheitelpunkts S, einmal ab der Mitte und einmal ab dem linken Fußpunkt gezählt.', 'Welche der beiden Koordinaten von S ändert sich? Was bedeutet das für die Gleichung?') };
  }
  h += punkt(170, G - S, C.rot) + punkt(42, G, C.rot) + punkt(298, G, C.rot);
  h += t(180, G - S - 8, fertig ? `S(0|${z(b.hoehe)})` : '?', o) + t(52, G - 10, fertig ? `(−${w}|0)` : '?', { ...o, w: 1 }) + t(288, G - 10, fertig ? `(${w}|0)` : '?', { a: 'end', ...o, w: 1 });
  return { svg: svg(234, `Symmetrischer Brückenbogen ${da ? 'mit dem Ursprung in der Mitte am Boden' : 'ohne Achsen'}, ${z(b.weite)} Meter breit und ${z(b.hoehe)} Meter hoch.`, h),
    text: b.lage ? text('die Breite, die Höhe und der Ursprung 0.', 'die Koordinaten der drei markierten Punkte. Zähle ab dem Ursprung.', 'Wie weit ist es vom Ursprung bis zu einem Fußpunkt?')
      : text('die Breite und die Höhe des Bogens.', 'die Koordinaten der drei markierten Punkte. Sie hängen davon ab, wo du die Achsen einzeichnest.', 'Wo muss der Ursprung liegen, damit der Bogen links und rechts der y-Achse gleich aussieht?') };
}
/* Modell prüfen: gemessene und berechnete Höhe an derselben Stelle. b: { x, gemessen, modell, genau: Gleichheit gefragt } oder { stellen: [drei davon mit err] } */
function messung(b, fertig) {
  if (b.stellen) return messungen(b.stellen, fertig);
  const x = X(.5), y = Y(.5), o = { c: C.rot, f: 1 }, g = { c: C.gruen, f: 1 };
  let h = bogen() + achse() + hoch(x - 13, y + 8, G, C.gruen) + strich(x, G, x, y, C.rot, 3) + punkt(x, y, C.rot) + strich(x, G, x, G + 7, C.boden, 2);
  h += t(x - 22, 137, 'gemessen', { a: 'end', ...g, g: 15 }) + t(x - 22, 157, z(b.gemessen) + ' m', { a: 'end', ...g });
  h += t(x + 10, y - 22, 'Modell', { ...o, g: 15 }) + t(x + 10, y - 3, (fertig ? z(b.modell) : '?') + ' m', o);
  h += t(x, G + 24, 'x = ' + z(b.x), { a: 'middle', ...g }) + t(170, G + 46, 'Abweichung: ' + (fertig ? z(Math.abs(b.gemessen - b.modell)) : '?') + ' m', { a: 'middle', ...o });
  return { svg: svg(236, `Brückenbogen mit einer Messung bei x = ${z(b.x)}: gemessen ${z(b.gemessen)} Meter. ` + (fertig ? `Das Modell liefert ${z(b.modell)} Meter.` : 'Gesucht sind die Höhe nach dem Modell und die Abweichung.'), h),
    text: text('die Messstelle und die gemessene Höhe.', 'die Höhe, die die Gleichung an dieser Stelle liefert, und der Unterschied zur Messung.', b.genau ? 'Sind beide Höhen genau gleich?' : 'Wie groß darf der Unterschied laut Aufgabe höchstens sein?', 'Die Skizze ist nicht maßstabsgetreu. Wie gut das Modell passt, zeigt erst deine Rechnung.') };
}
/* Drei Messungen: Pfosten im Bogen, darunter je Stelle gemessene Höhe, Höhe nach dem Modell und Abweichung */
function messungen(v, fertig) {
  const o = { c: C.rot, f: 1, a: 'middle', g: 15 }, g = { c: C.gruen, f: 1, a: 'middle', g: 15 };
  let h = bogen() + achse() + [['gemessen', C.gruen], ['Modell', C.rot], ['Abweichung', C.rot]].map(([s, c], i) => t(10, G + 48 + 24 * i, s, { c, g: 15 })).join('');
  v.forEach((p, i) => {
    const x = [130, 208, 286][i], y = Y((x - 170) / 128);
    h += strich(x, G + 6, x, y, C.gruen, 2.5) + punkt(x, y, C.gruen) + t(x, G + 24, 'x = ' + z(p.x), g) + t(x, G + 48, z(p.gemessen) + ' m', g) + t(x, G + 72, (fertig ? z(p.modell) : '?') + ' m', o) + t(x, G + 96, (fertig ? z(p.err) : '?') + ' m', o);
  });
  return { svg: svg(292, 'Brückenbogen mit drei Messungen: ' + v.map(p => `${z(p.gemessen)} Meter bei x = ${z(p.x)}`).join(', ') + '. ' + (fertig ? 'Höhen nach dem Modell und Abweichungen stehen darunter.' : 'Gesucht sind die Höhen nach dem Modell und die Abweichungen.'), h),
    text: text('die drei Messstellen und die gemessenen Höhen.', 'die Höhen, die die Gleichung an diesen Stellen liefert, und die Unterschiede zur Messung.', 'Wo ist der Unterschied am größten? Was weißt du über die Stellen dazwischen?', 'Die Skizze ist nicht maßstabsgetreu. Wie gut das Modell passt, zeigt erst deine Rechnung.') };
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
/* Höhe über der Zeit (Wurf, Rakete): der Graph, nicht die Flugbahn.
   b: { start: Anfangshöhe, gipfel: { t, h } (gesucht), gewinn: Höhengewinn gesucht, stumm: Anfangshöhe weder gegeben noch gefragt, ziel: Höhe, zeiten: [Zeiten zur Zielhöhe],
        dauer: gesuchte Dauer zwischen den beiden Zeiten, kamera: { ab } oder { bis }: gefilmt wird nur ein Teil. Im Bild steht die Kamera erst am Ende } */
function flug(b, fertig) {
  const L = 40, o = { c: C.rot, f: 1 }, g = { c: C.gruen, f: 1 }, m = b.start ? 138 : 151, w = 262 - m;
  const hy = u => G - S * (1 - ((u - m) / w) ** 2), anteil = v => G - S * v, y0 = hy(L), za = b.zeiten && b.ziel ? (b.zeiten.length > 1 ? .6 : .18) : 0;
  const zeit = (v, n) => 't' + n + ' ' + (fertig ? (Math.abs(v - +v.toFixed(2)) > 1e-9 ? '≈ ' : '= ') + z(+v.toFixed(2)) + ' s' : '= ?');
  let h = pfad(`M${L} ${G}V18M${L - 5} 26L${L} 17L${L + 5} 26`, C.boden, 2.5) + pfad(`M${L} ${G}H332M325 ${G - 5}L333 ${G}L325 ${G + 5}`, C.boden, 2.5) + t(50, 27, 'h in m', { g: 15 }) + t(332, G - 9, 't in s', { a: 'end', g: 15 });
  h += pfad(`M${L} ${r(y0)}Q${r((L + 262) / 2)} ${r(y0 - 2 * S * (m - L) / w * (262 - L) / (2 * w))} 262 ${G}`, C.blau, 3.5);
  const unten = (u, v, n = '') => t(u, G + 24, zeit(v, n), { a: 'middle', ...o });
  if (b.gipfel) {
    h += hoch(m, G - S, G, C.rot) + punkt(m, G - S, C.rot) + t(m + 10, 117, (fertig ? z(b.gipfel.h) : '?') + ' m', o) + unten(m, b.gipfel.t);
    if (b.gewinn) h += strich(m, G - S, 276, G - S, C.grau, 1.5, 1) + strich(L, y0, 276, y0, C.grau, 1.5, 1) + hoch(270, G - S, y0, C.rot) + t(278, 100, (fertig ? z(b.gipfel.h - b.start) : '?') + ' m', o);
  }
  if (b.stumm) h += t(50, G - 10, 'Start', { c: C.grau, g: 15 }) + punkt(L, y0, C.grau);
  else if (b.start) {
    const f = b.gewinn ? o : g;
    h += hoch(52, y0, G, f.c) + t(61, y0 + 19, (b.gewinn && !fertig ? '?' : z(b.start)) + ' m', f) + punkt(L, y0, f.c);
  } else h += punkt(L, G, C.gruen);
  if (b.zeiten) {
    const y = anteil(za), us = b.zeiten.map((v, i) => m + (b.zeiten.length > 1 && !i ? -1 : 1) * w * Math.sqrt(1 - za));
    if (za) h += strich(L, y, 284, y, C.gruen, 2, 1) + (us.length > 1 ? t(m, y - 8, z(b.ziel) + ' m', { a: 'middle', ...g }) : t(264, y - 7, z(b.ziel) + ' m', g));
    if (b.dauer) {
      const k = b.kamera, ort = v => us[0] + (us[1] - us[0]) * (v - b.zeiten[0]) / (b.zeiten[1] - b.zeiten[0]);
      const A = fertig && k && k.ab ? ort(k.ab) : us[0], E = fertig && k && k.bis ? ort(k.bis) : us[1], c = k && !fertig ? C.gruen : C.rot;
      if (k) h += t(170, G + 48, `Kamera: ${k.ab ? 'ab' : 'vom Start bis'} t = ${z(k.ab || k.bis)} s`, { a: 'middle', ...g }) + (fertig ? strich(k.ab ? A : E, y, k.ab ? A : E, G, C.gruen, 3) : '');
      if (!k || fertig) h += quer(y + 34, A, E, c);
      h += t(k && fertig ? (A + E) / 2 : m, y + 56, (k && !fertig ? 'gefilmt: ' : '') + (fertig ? z(b.dauer) : '?') + ' s', { a: 'middle', ...o, w: 1 });
    }
    us.forEach((u, i) => { h += (za ? strich(u, y, u, G, C.rot, 2, 1) : '') + punkt(u, y, C.rot) + unten(u, b.zeiten[i], us.length > 1 ? '₁₂'[i] : ''); });
  }
  const zwei = b.zeiten && b.zeiten.length > 1;
  return { svg: svg(b.kamera ? 236 : 214, 'Graph der Höhe über der Zeit. ' + (b.gipfel ? 'Markiert ist der höchste Punkt.' : zwei ? 'Markiert sind zwei Zeitpunkte mit derselben Höhe.' : za ? 'Markiert ist der Zeitpunkt, zu dem die Zielhöhe beim Sinken erreicht wird.' : 'Markiert ist die Landung.'), h),
    text: text(b.gipfel ? (b.start && !b.gewinn && !b.stumm ? 'die Höhe beim Start.' : '') : za ? (b.start ? 'die Höhe beim Start und die Höhe, die erreicht werden soll.' : 'die Höhe, die erreicht werden soll' + (b.kamera ? ', und die Zeit, in der die Kamera läuft.' : '.')) : b.start ? 'die Höhe beim Start. Am Boden ist die Höhe 0 m.' : 'Start und Landung am Boden. Dort ist die Höhe 0 m.',
      b.gipfel ? 'der höchste Punkt: wann er erreicht wird und wie hoch er liegt.' + (b.gewinn ? ' Dazu die Höhe beim Start und der Unterschied der beiden Höhen.' : '') : zwei ? 'die beiden Zeitpunkte, einmal beim Steigen und einmal beim Sinken' + (b.kamera ? ', und wie lange die Kamera davon filmt.' : b.dauer ? ', und die Dauer dazwischen.' : '.') : za ? 'der Zeitpunkt, zu dem die Höhe beim Sinken erreicht wird.' : 'der Zeitpunkt der Landung.',
      b.gipfel ? 'Wie heißt dieser Punkt bei einer Parabel?' + (b.gewinn ? ' Welche Zahl setzt du beim Start für t ein?' : '') : 'Welche Zahl setzt du für h(t) ein?' + (b.kamera ? ' Läuft die Kamera schon vor dem ersten und noch nach dem zweiten Zeitpunkt?' : zwei ? '' : ' Die Gleichung hat zwei Lösungen. Welche passt zur Aufgabe?'),
      'Das ist der Graph, nicht der Weg durch die Luft: Nach rechts läuft die Zeit. Das Bild ist nicht maßstabsgetreu.') };
}
/* Zeitstrahl mit Halbierungen oder Verdopplungen. Vorher steht nicht da, wie oft. b: { a: Anfangswert, T, n: Perioden, b: 2 oder 0.5, ende: Zeitangabe der Aufgabe } */
function zeitstrahl(b, fertig) {                             // b.rueck: Der Endwert ist gegeben und der Anfang gesucht
  const L = 78, R = fertig ? 310 : 296, A = 112, o = { a: 'middle', c: C.rot, f: 1 }, g = { a: 'middle', c: C.gruen, f: 1 }, auf = b.b > 1, kurz = fertig || b.n === 1;
  const schritt = (x, e, s) => pfad(`M${r(x + 3)} ${A - 10}Q${r((x + e) / 2)} ${A - 66} ${r(e - 3)} ${A - 10}`, C.gruen) + pfad(`M${r(e - 11)} ${A - 14}L${r(e - 3)} ${A - 10}L${r(e - 3)} ${A - 20}`, C.gruen) + t((x + e) / 2, A - 46, s, { ...g, g: 15 });
  const marke = (x, zeit, wert, fz, fw) => strich(x, A - 6, x, A + 6, C.boden, 2.5) + t(x, A + 26, zeit, { ...fz, g: fertig ? 14 : 16 }) + t(x, A + 52, wert, { ...fw, g: fertig ? 14 : 16 });
  const wort = auf ? 'verdoppelt' : 'halbiert';
  let h = pfad(`M${L - 8} ${A}H${kurz ? R + 18 : 190}`, C.boden, 2.5) + (kurz ? '' : strich(190, A, 258, A, C.boden, 2.5, 1) + pfad(`M258 ${A}H${R + 18}`, C.boden, 2.5)) + pfad(`M${R + 12} ${A - 5}L${R + 20} ${A}L${R + 12} ${A + 5}`, C.boden, 2.5);
  h += t(6, A + 26, 'Zeit', { c: C.grau, g: 14 }) + t(6, A + 52, 'in mg', { c: C.grau, g: 14 });
  if (fertig) for (let i = 0; i <= b.n; i++) {
    const x = L + (R - L) * i / b.n;
    h += marke(x, z(i * b.T) + ' h', z(b.a * b.b ** i), g, b.rueck ? (i < b.n ? o : g) : i ? o : g) + (i < b.n ? schritt(x, L + (R - L) * (i + 1) / b.n, auf ? '· 2' : ': 2') : '');
  } else {
    const am = b.rueck ? z(b.a * b.b ** b.n) : '?', em = b.rueck ? g : o;
    h += marke(L, '0 h', b.rueck ? '?' : z(b.a), g, b.rueck ? o : g);
    if (b.n === 1) h += schritt(L, R, wort) + marke(R, b.ende, am, g, em);
    else h += schritt(L, 168, wort) + marke(168, z(b.T) + ' h', '?', g, o) + t(232, A - 22, 'wie oft?', { ...o, g: 15 }) + marke(R, b.ende, am, g, em);
  }
  return { svg: svg(172, `Zeitstrahl: Nach jeweils ${z(b.T)} Stunden hat sich der Bestand ${wort}. ${b.rueck ? `Am Ende sind es ${z(b.a * b.b ** b.n)}` : `Am Anfang sind es ${z(b.a)}`} Milligramm.`, h),
    text: text(`der ${b.rueck ? 'Endwert' : 'Anfangswert'}, die ${auf ? 'Verdopplungszeit' : 'Halbwertszeit'} und die gesamte Zeit.`, `${b.n === 1 ? '' : `wie oft ${auf ? 'verdoppelt' : 'halbiert'} wird und `}wie viel am ${b.rueck ? 'Anfang da war' : 'Ende da ist'}.`,
      /min/.test(b.ende) ? 'Die Zeiten haben verschiedene Einheiten. Was rechnest du zuerst um? Wie oft passt die eine Zeit in die andere?' : b.n === 1 ? 'Wie viele Schritte sind es bis zum Ende?' : `Wie oft passen ${z(b.T)} h in die gesamte Zeit?`) };
}
/* Zwei Zeitspannen mit demselben Anfang: oben die bekannte, unten die gesuchte. Links und rechts an den Pfeilen steht, wie viel Prozent da sind.
   b: { oben: { dauer, was, offen, prozent }, unten: { dauer, offen, was, prozent }, gegeben, gesucht, dann, schluss: Satz zur fertigen Skizze, fest: unten ist sicher kürzer };
   [Gesuchtes] in Klammern. oben.offen: Prozent am Ende werden vor der Rechnung als „? %“ gezeigt; ohne prozent steht dort nichts */
function spannen(b, fertig) {
  const A = 66, W = 206, k = W / Math.max(b.oben.dauer, b.unten.dauer), w = (fertig ? [b.oben.dauer * k, b.unten.dauer * k] : b.fest ? [W, 80] : [112, W]).map(x => Math.max(x, 15));
  const zeile = (fertig ? b.unten.was : b.unten.offen).replace(/\[(.*?)\]/, `<tspan fill="${C.rot}">$1</tspan>`), ende = fertig ? b.oben.prozent : b.oben.offen ? '? %' : b.oben.prozent;
  const reihe = (y, e, was, farbe, pfeil, proz, pf) => t(A, y - 20, was, { c: C.gruen, f: 1 }) + strich(A, y - 11, A, y + 11, C.boden, 2.5) + pfeil
    + t(A - 8, y + 6, '100 %', { a: 'end', c: C.gruen, f: 1 }) + (proz ? strich(A + e, y - 11, A + e, y + 11, C.boden, 2.5) + t(A + e + 8, y + 6, proz, { c: pf, f: 1 }) : '');
  let h = reihe(56, w[0], b.oben.was, C.gruen, quer(56, A, A + w[0], C.gruen), ende, b.oben.offen ? C.rot : C.gruen);
  h += reihe(124, w[1], zeile, C.rot, fertig || b.fest ? quer(124, A, A + w[1], C.rot) : strich(A, 124, A + w[1], 124, C.rot, 2.2, 1), b.unten.prozent, C.gruen);
  h += t(A - 8, 152, 'Anfang', { a: 'end', c: C.grau, g: 15 }) + t(A + 4, 152, 'Länge der Pfeile = Zeit', { c: C.grau, g: 15 });
  return { svg: svg(152, `Zwei Zeitspannen mit demselben Anfang bei 100 Prozent. ${b.oben.was}. ${(fertig ? b.unten.was : b.unten.offen).replace(/[[\]]/g, '')}.`, h),
    schluss: 'Die Längen der Pfeile passen jetzt zu den Zeiten. ' + (b.schluss || ''),
    text: text(b.gegeben, b.gesucht, b.dann, b.fest ? 'Die Skizze ist nicht maßstabsgetreu.' : 'Die Skizze ist nicht maßstabsgetreu. Welche Zeit länger ist, zeigt erst deine Rechnung.') };
}
return { C, r, z, t, pfad, strich, hoch, quer, punkt, svg, text, bogen, achse, X, Y, G, S, zaun, breite, stelle, aufstellen, achsenWahl, messung, rechteck, winkel, flug, zeitstrahl, spannen };
})();
if (typeof module !== 'undefined') module.exports = MTZ;
