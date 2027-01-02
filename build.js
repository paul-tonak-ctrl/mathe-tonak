// Baut die Website aus src/ nach docs/
//   src/start/index.html                      ->  docs/index.html                     (Startseite)
//   ebenso mit src/start/nicht-gefunden.html  ->  docs/404.html                       (falsche Adresse)
//   src/themen/<slug>/app.html + gen.js       ->  docs/<klasse>/<slug>/index.html     (jedes fertige Thema)
//   src/shared/thema.html + Themenordner      ->  ebenso, für Themen ohne eigene app.html (neue Themen, siehe src/seite.js)
//   src/themen/<vorlage>/app.html + <slug>/gen.js  (Thema mit vorlage in themen.js: nutzt die Seite eines anderen Themas mit)
//   src/klassenarbeit/index.html              ->  docs/klassenarbeit/index.html       (Arbeitsblatt einscannen)
//                                             ->  docs/vorschau/mein-bereich/         (nur lokal: Fassung mit Fotoerkennung, wird als private Claude-Seite hochgeladen)
//   src/{mein-bereich,animationen,eltern,anleitung,impressum}/ ->  docs/<name>/index.html
//   src/shared/suche.js + Verzeichnis         ->  docs/suche.js                       (Startseite, lädt erst beim Suchen)
//   src/shared/spiel.js                       ->  docs/spiel.js                       (verstecktes Spiel, lädt erst beim Finden)
//   src/shared/meldung.php                    ->  docs/meldung.php                    (Empfang von „Fehler melden“)
//   src/app/                                  ->  docs/app/                           (App-Symbole, Manifest, Bild für geteilte Links)
//   src/shared/favicon.svg                    ->  docs/favicon.svg                    (Tab-Symbol)
//   src/themen/<slug>/anim.js                 ->  docs/<klasse>/<slug>/anim.js        (falls vorhanden, sonst die der vorlage: Animationen, lädt die Seite erst auf Klick nach)
//   src/vorschau/pruefen/index.html           ->  docs/vorschau/pruefen/              (nur lokal: Prüfbereich, wird als private Claude-Seite hochgeladen)
//   src/vorschau/<name>.html                   ->  docs/vorschau/<name>.html          (nur lokal, nicht im Git: Bausteine ansehen)
// Platzhalter: /*@include pfad*/ (Datei aus src/ einsetzen), /*GEN*/ (gen.js des Themas),
//              %BASE% (relativer Weg zur Wurzel von docs/), %PDF% (true = echtes PDF),
//              %ID%, %TITEL%, %TEXT%, %KLASSE%, %KLASSENTITEL% (Thema aus themen.js), %SLUG% (src/seite.js)
// Aufruf: node build.js
const fs = require('fs');
const path = require('path');

const root = __dirname, src = path.join(root, 'src'), docs = path.join(root, 'docs');
const THEMEN = require('./src/themen.js'), vorlage = require('./src/seite.js');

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
/* Kopf jeder veröffentlichten Seite: App-Symbol für den Startbildschirm und die Vorschau, wenn jemand den Link teilt (src/app/).
   Die Bildadresse muss vollständig sein, Messenger laden sie selbst. og:url fehlt mit Absicht: Sonst ginge bei geteilten Blättern ?nr=… verloren */
function kopf(html, t) {
  const titel = /<title>(.*?)<\/title>/.exec(html)[1], da = /<meta name="description" content="([^"]*)">/.exec(html), text = da ? da[1] : `${t.text}. Übungsblätter mit Rechenwegen als PDF.`;
  const og = (n, w) => `\n<meta property="og:${n}" content="${w}">`;
  return html.replace('<link rel="icon" type="image/svg+xml" href="%BASE%favicon.svg">', m => m + '\n<link rel="apple-touch-icon" href="%BASE%app/symbol-180.png">\n<link rel="manifest" href="%BASE%app/app.webmanifest">' + (da ? '' : `\n<meta name="description" content="${text}">`)
    + og('type', 'website') + og('site_name', 'mathe-tonak') + og('locale', 'de_DE') + og('title', titel) + og('description', text) + og('image', 'https://mathe-tonak.de/app/vorschau.png') + og('image:width', 1200) + og('image:height', 630));
}
function page(template, out, base, gen, t, mehr = {}) {
  let html = includes(auszug(includes(t ? vorlage(t) : fs.readFileSync(template, 'utf8'))));
  if (gen) html = html.replace('/*GEN*/', () => includes(fs.readFileSync(gen, 'utf8')));
  if (t) html = html.split('%ID%').join(t.id).split('%TITEL%').join(t.titel).split('%TEXT%').join(t.text).split('%KLASSENTITEL%').join('Klasse ' + String(t.klasse).replace('-', ' und ')).split('%KLASSE%').join(t.klasse);
  if (t && t.vorlage) html = html.replace(/(<meta name="claude:search" content=")[^"]*/, (_, a) => `${a}Übungsblatt-Generator für Mathematik Klasse ${t.klasse} zum Thema ${t.titel}: ${t.text}. Druckbare A4-Arbeitsblätter mit Lösungsblatt und Blattnummer.`);
  for (const k in mehr) html = html.split(k).join(mehr[k]);
  if (!/^vorschau/.test(path.relative(docs, out))) html = kopf(html, t);
  html = html.split('%BASE%').join(base).split('%PDF%').join('true');
  const left = html.match(/%(BASE|PDF|ID|TITEL|TEXT|SLUG|KLASSENTITEL|KLASSE|KI|START|MB|FERN)%|\/\*(GEN|LOKAL|VERZEICHNIS|@include)[^*]*\*\//);
  if (left) throw new Error(`${path.relative(root, out)}: Platzhalter ${left[0]} nicht ersetzt`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log(`${path.relative(root, out).replace(/\\/g, '/')} gebaut (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
}

page(path.join(src, 'start', 'index.html'), path.join(docs, 'index.html'), '');
/* Seite „nicht gefunden“: die Startseite mit anderem Kopf. Der Server zeigt sie bei jeder falschen Adresse, auch in Unterordnern. Deshalb setzt <base> die Wurzel */
{ let h = fs.readFileSync(path.join(docs, 'index.html'), 'utf8');
  for (const [alt, neu] of [
    ['<meta charset="utf-8">', `<meta charset="utf-8">\n<meta name="robots" content="noindex">\n<base href="/">`],
    [/<title>.*?<\/title>/, '<title>mathe-tonak · Seite nicht gefunden</title>'], [/<h1>[^]*?<\/p>/, () => fs.readFileSync(path.join(src, 'start', 'nicht-gefunden.html'), 'utf8').trim()],
    ['<a href="./" aria-current="page">', '<a href="./">']]) { const vor = h; h = h.replace(alt, neu); if (h === vor) throw new Error('404.html: ' + alt + ' nicht gefunden'); }
  fs.writeFileSync(path.join(docs, '404.html'), h); }
fs.copyFileSync(path.join(src, 'shared', 'spiel.js'), path.join(docs, 'spiel.js'));   // verstecktes Spiel, lädt erst, wenn es jemand findet
fs.copyFileSync(path.join(src, 'shared', 'meldung.php'), path.join(docs, 'meldung.php'));   // nimmt Fehlermeldungen an
fs.copyFileSync(path.join(src, 'shared', 'htaccess'), path.join(docs, '.htaccess'));   // Einstellungen des Webservers
fs.cpSync(path.join(src, 'app'), path.join(docs, 'app'), { recursive: true });   // Symbole, Vorschaubild und Manifest
fs.cpSync(path.join(src, 'merkblatt'), path.join(docs, 'merkblatt'), { recursive: true });   // Merkblätter als PDF, gesetzt aus latex/
fs.copyFileSync(path.join(src, 'shared', 'favicon.svg'), path.join(docs, 'favicon.svg'));   // Tab-Symbol (Entwurf J, Paul 14.12.2026)
for (const t of THEMEN.alle()) {
  if (!t.fertig) continue;
  const dir = path.join(src, 'themen', t.slug);
  page(null, path.join(docs, String(t.klasse), t.slug, 'index.html'), '../../', path.join(dir, 'gen.js'), t);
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

/* Klassenarbeit, Mein Bereich, Animationen, Für Eltern und die Suche der Startseite. Das Verzeichnis der Aufgabentypen entsteht aus den Generatoren.
   Die Website erkennt nur Text, ganz ohne Anfragen nach außen. Die private Fassung von „Klassenarbeit“ kann auch Fotos lesen und zeigt die Liste gleich darunter.
   FERN: Themen, die schon online stehen, beim Veröffentlichen eines Themas ergänzen. */
const V = require('./src/mein-bereich/verzeichnis.js').bauen({ beispiele: true }), alsText = v => JSON.stringify(v).replace(/</g, '\\u003c'), { beispiele, ...ohne } = V;
const klein = { themen: V.themen, typen: V.typen.map(({ g, ...t }) => t) };                    // „Mein Bereich“ braucht keine Vergleichswerte
const FERN = '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19', mb = path.join(docs, 'vorschau', 'mein-bereich'), WEB = { '%KI%': 'nein', '%START%': '../', '%MB%': '../mein-bereich/', '%FERN%': '' };
const seite = (name, mehr = {}) => page(path.join(src, name, 'index.html'), path.join(docs, name, 'index.html'), '../', null, null, { ...WEB, ...mehr });
seite('klassenarbeit', { '/*LOKAL*/': '', '/*VERZEICHNIS*/': alsText(V) });
seite('mein-bereich', { '/*VERZEICHNIS*/': alsText(klein) });
seite('animationen', { '<!--ANIMATIONEN-->': require('./src/animationen/liste.js').html(V, '../') });
seite('eltern');
seite('anleitung');
seite('impressum');
if (/\[\[/.test(fs.readFileSync(path.join(docs, 'impressum', 'index.html'), 'utf8'))) console.warn('ACHTUNG: Im Impressum fehlen noch Angaben ([[…]] in src/impressum/index.html). So nicht veröffentlichen.');
const suche = includes('/*@include shared/scannen.js*/\n/*@include shared/suche.js*/') + '\nconst VERZ=' + alsText(ohne) + ';\n';
fs.writeFileSync(path.join(docs, 'suche.js'), suche); console.log(`docs/suche.js gebaut (${Math.round(Buffer.byteLength(suche) / 1024)} KB, erst beim Suchen)`);
page(path.join(src, 'klassenarbeit', 'index.html'), path.join(mb, 'index.html'), '', null, null, { '/*VERZEICHNIS*/': alsText(V), '/*LOKAL*/': fs.readFileSync(path.join(src, 'klassenarbeit', 'lokal.js'), 'utf8'), '%KI%': 'ja', '%START%': 'https://mathe-tonak.de/', '%MB%': '#liste', '%FERN%': FERN });
fs.copyFileSync(path.join(src, 'shared', 'favicon.svg'), path.join(mb, 'favicon.svg'));
