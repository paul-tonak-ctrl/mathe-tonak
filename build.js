// Baut die Website aus src/ nach docs/
//   src/start/index.html                      ->  docs/index.html                     (Startseite)
//   src/themen/<slug>/app.html + gen.js       ->  docs/<klasse>/<slug>/index.html     (jedes fertige Thema)
//   src/themen/<vorlage>/app.html + <slug>/gen.js  (Thema mit vorlage in themen.js: nutzt die Seite eines anderen Themas mit)
//   src/mein-bereich/index.html               ->  docs/mein-bereich/index.html        (Arbeitsblatt einscannen, eigene Liste)
//                                             ->  docs/vorschau/mein-bereich/         (nur lokal: Fassung mit Fotoerkennung, wird als private Claude-Seite hochgeladen)
//   src/shared/favicon.svg                    ->  docs/favicon.svg                    (Tab-Symbol)
//   src/themen/<slug>/anim.js                 ->  docs/<klasse>/<slug>/anim.js        (falls vorhanden, sonst die der vorlage: Animationen, lädt die Seite erst auf Klick nach)
//   src/vorschau/pruefen/index.html           ->  docs/vorschau/pruefen/              (nur lokal: Prüfbereich, wird als private Claude-Seite hochgeladen)
//   src/vorschau/<name>.html                   ->  docs/vorschau/<name>.html          (nur lokal, nicht im Git: Bausteine ansehen)
// Platzhalter: /*@include pfad*/ (Datei aus src/ einsetzen), /*GEN*/ (gen.js des Themas),
//              %BASE% (relativer Weg zur Wurzel von docs/), %PDF% (true = echtes PDF),
//              %ID%, %TITEL%, %KLASSE% (Thema aus themen.js)
// Aufruf: node build.js
const fs = require('fs');
const path = require('path');

const root = __dirname, src = path.join(root, 'src'), docs = path.join(root, 'docs');
const THEMEN = require('./src/themen.js');

function includes(text) {
  return text.replace(/\/\*@include ([\w\/.-]+)\*\//g, (_, p) => includes(fs.readFileSync(path.join(src, p), 'utf8').trimEnd()));
}
/* Auszug aus einer Datei: /*@auszug pfad | Anfang | Ende*\/ (Anfang gehört dazu, Ende nicht). So zeichnet der Prüfbereich genau wie die Themenseite. */
function auszug(text) {
  return text.replace(/\/\*@auszug ([\w\/.-]+) \| (.+?) \| (.+?)\*\//g, (_, p, von, bis) => {
    const q = fs.readFileSync(path.join(src, p), 'utf8'), a = q.indexOf(von), b = q.indexOf(bis, a + von.length);
    if (a < 0 || b < 0) throw new Error(`Auszug aus ${p}: „${a < 0 ? von : bis}“ nicht gefunden`);
    return q.slice(a, b).replace(/\/\*@include $/, '').trimEnd();   // Ende darf der Name einer eingebundenen Datei sein
  });
}
function page(template, out, base, gen, t, mehr = {}) {
  let html = includes(auszug(includes(fs.readFileSync(template, 'utf8'))));
  if (gen) html = html.replace('/*GEN*/', () => includes(fs.readFileSync(gen, 'utf8')));
  if (t) html = html.split('%ID%').join(t.id).split('%TITEL%').join(t.titel).split('%KLASSE%').join(t.klasse);
  if (t && t.vorlage) html = html.replace(/(<meta name="claude:search" content=")[^"]*/, (_, a) => `${a}Übungsblatt-Generator für Mathematik Klasse ${t.klasse} zum Thema ${t.titel}: ${t.text}. Druckbare A4-Arbeitsblätter mit Lösungsblatt und Blattnummer.`);
  for (const k in mehr) html = html.split(k).join(mehr[k]);
  html = html.split('%BASE%').join(base).split('%PDF%').join('true');
  const left = html.match(/%(BASE|PDF|ID|TITEL|KLASSE|KI|START|FERN)%|\/\*(GEN|VERZEICHNIS|@include)[^*]*\*\//);
  if (left) throw new Error(`${path.relative(root, template)}: Platzhalter ${left[0]} nicht ersetzt`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log(`${path.relative(root, out).replace(/\\/g, '/')} gebaut (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
}

page(path.join(src, 'start', 'index.html'), path.join(docs, 'index.html'), '');
fs.copyFileSync(path.join(src, 'shared', 'favicon.svg'), path.join(docs, 'favicon.svg'));   // Tab-Symbol (Entwurf J, Paul 14.12.2026)
for (const t of THEMEN.alle()) {
  if (!t.fertig) continue;
  const dir = path.join(src, 'themen', t.slug);
  page(path.join(src, 'themen', t.vorlage || t.slug, 'app.html'), path.join(docs, String(t.klasse), t.slug, 'index.html'), '../../', path.join(dir, 'gen.js'), t);
  const anim = [t.slug, t.vorlage].filter(Boolean).map(s => path.join(src, 'themen', s, 'anim.js')).find(f => fs.existsSync(f));   // eigene oder die der Vorlage
  if (anim) { const js = includes(fs.readFileSync(anim, 'utf8')); fs.writeFileSync(path.join(docs, String(t.klasse), t.slug, 'anim.js'), js); console.log(`docs/${t.klasse}/${t.slug}/anim.js gebaut (${Math.round(Buffer.byteLength(js) / 1024)} KB, nur auf Klick)`); }
}

/* Vorschauseiten für gemeinsame Bausteine (docs/vorschau/ steht in .gitignore und wird nicht veröffentlicht) */
const vs = path.join(src, 'vorschau');
if (fs.existsSync(vs)) for (const f of fs.readdirSync(vs)) if (f.endsWith('.html')) page(path.join(vs, f), path.join(docs, 'vorschau', f), '../');

/* Prüfbereich für Paul: eigener Ordner mit KaTeX, damit er so wie er ist als private Claude-Seite hochgeladen werden kann */
const pr = path.join(docs, 'vorschau', 'pruefen');
page(path.join(vs, 'pruefen', 'index.html'), path.join(pr, 'index.html'), '');
fs.cpSync(path.join(docs, 'katex'), path.join(pr, 'katex'), { recursive: true });

/* Mein Bereich: Das Verzeichnis der Aufgabentypen entsteht aus den Generatoren. Die Website erkennt nur Text, ganz ohne Anfragen nach außen.
   Die private Fassung kann auch Fotos lesen. FERN: Themen, die schon auf GitHub Pages stehen, beim Veröffentlichen eines Themas ergänzen. */
const V = require('./src/mein-bereich/verzeichnis.js').bauen({ beispiele: true }), alsText = v => JSON.stringify(v).replace(/</g, '\\u003c'), { beispiele, ...ohne } = V;
const FERN = '1 2 3 5 6 7 8 9 10', mb = path.join(docs, 'vorschau', 'mein-bereich');
page(path.join(src, 'mein-bereich', 'index.html'), path.join(docs, 'mein-bereich', 'index.html'), '../', null, null, { '/*VERZEICHNIS*/': alsText(ohne), '%KI%': 'nein', '%START%': '../', '%FERN%': '' });
page(path.join(src, 'mein-bereich', 'index.html'), path.join(mb, 'index.html'), '', null, null, { '/*VERZEICHNIS*/': alsText(V), '%KI%': 'ja', '%START%': 'https://paul-tonak-ctrl.github.io/mathe-tonak/', '%FERN%': FERN });
fs.copyFileSync(path.join(src, 'shared', 'favicon.svg'), path.join(mb, 'favicon.svg'));
