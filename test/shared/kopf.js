// Kopf jeder gebauten Seite: App-Symbol und Vorschau für geteilte Links (src/app/, kopf in build.js)
const fs = require('fs'), path = require('path'), docs = path.join(__dirname, '../../docs');
module.exports = () => {
  let count = 0, bad = 0; const ok = (b, s) => { count++; if (!b) { bad++; console.log('FEHLER Kopf:', s); } };
  const seiten = require('../../src/themen.js').alle().filter(t => t.fertig).map(t => `${t.klasse}/${t.slug}/index.html`).concat('index.html', '404.html', ...['klassenarbeit', 'mein-bereich', 'animationen', 'eltern', 'anleitung', 'impressum'].map(x => x + '/index.html'));
  for (const s of seiten) {
    const h = fs.readFileSync(path.join(docs, s), 'utf8').split('<style')[0], eins = re => (h.match(re) || []).length === 1;
    ok(eins(/<meta name="description" content="[^"]{20,}">/g), s + ': Beschreibung');
    for (const n of ['title', 'description', 'image']) ok(eins(new RegExp(`<meta property="og:${n}" content="[^"]+">`, 'g')), `${s}: og:${n}`);
    for (const [, a] of h.matchAll(/<link rel="(?:apple-touch-icon|manifest)" href="([^"]+)">/g)) ok(fs.existsSync(path.join(docs, path.dirname(s), a)), `${s}: ${a} fehlt`);
    ok(eins(/rel="apple-touch-icon"/g) && eins(/rel="manifest"/g), s + ': App-Symbol');
  }
  const bild = n => { const d = fs.readFileSync(path.join(docs, 'app', n)); return d.readUInt32BE(16) + 'x' + d.readUInt32BE(20); };
  for (const i of JSON.parse(fs.readFileSync(path.join(docs, 'app/app.webmanifest'), 'utf8')).icons) ok(bild(i.src) === i.sizes, i.src + ': Größe');
  ok(bild('symbol-180.png') === '180x180' && bild('vorschau.png') === '1200x630', 'Bildgrößen');
  for (const [s, K] of [['9/gleichungen-loesen', [9]], ['10/gleichungen', [10, 9]]]) {   // Merkblätter: verlinkt, vorhanden, Vorlage dazu
    ok(fs.readFileSync(path.join(docs, s, 'index.html'), 'utf8').includes('merkblatt/gleichungen-klasse-'), s + ': Link zum Merkblatt fehlt');
    for (const k of K) { const f = path.join(docs, `merkblatt/gleichungen-klasse-${k}.pdf`); ok(fs.existsSync(f) && fs.readFileSync(f).subarray(0, 5).toString() === '%PDF-', `Merkblatt Klasse ${k} fehlt`); ok(fs.existsSync(path.join(__dirname, `../../latex/mathe-tonak_Merkblatt_Gleichungen_Klasse_${k}.tex`)), `LaTeX-Vorlage Klasse ${k} fehlt`); }
  }
  return { name: 'App-Symbol, Vorschau beim Teilen und Merkblätter', count, bad };
};
