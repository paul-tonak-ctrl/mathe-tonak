// Kleiner lokaler Webserver für die Vorschau (ohne Zusatzpakete)
// Aufruf: node serve.js   ->   http://localhost:8080
const http = require('http');
const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, 'docs');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.pdf': 'application/pdf', '.webmanifest': 'application/manifest+json' };
const port = Number(process.env.PORT) || 8080;
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch (e) {}   // ohne .env läuft nur die Vorschau

/* Fotoerkennung zum Ausprobieren, nur auf diesem Rechner: nimmt { auftrag, bilder } an und fragt OpenRouter. Der Key steht nur in .env, nie in src/ oder docs/. */
const MAX = 25e6, hier = h => /^([\w-]+\.)?localhost(:\d+)?$/.test(h || '');
async function foto(req, res) {
  const sende = (status, inhalt) => { res.writeHead(status, { 'Content-Type': types['.json'] }); res.end(JSON.stringify(inhalt)); };
  // Fremde Geräte im WLAN und fremde Websites im selben Browser dürfen den Key nicht benutzen
  if (!/^(::1|(::ffff:)?127\.0\.0\.1)$/.test(req.socket.remoteAddress) || !hier(req.headers.host) || req.headers.origin !== 'http://' + req.headers.host) return sende(403, { fehler: 'Das geht nur auf diesem Rechner.' });
  const key = process.env.OPENROUTER_KEY; if (!key || !process.env.OPENROUTER_MODELL) return sende(503, { fehler: 'Trage zuerst deinen Key in die Datei .env ein und starte die Vorschau neu.' });
  try {
    const teile = []; let n = 0; for await (const t of req) { if ((n += t.length) > MAX) return sende(413, { fehler: 'Die Fotos sind zusammen zu groß.' }); teile.push(t); }
    const { auftrag, bilder } = JSON.parse(Buffer.concat(teile)), start = Date.now();
    const a = await fetch(process.env.OPENROUTER_URL || 'https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(120000),
      body: JSON.stringify({ models: process.env.OPENROUTER_MODELL.split(','), response_format: { type: 'json_object' }, messages: [{ role: 'user', content: [{ type: 'text', text: auftrag }, ...bilder.map(url => ({ type: 'image_url', image_url: { url } }))] }] })
    });
    const j = await a.json().catch(() => ({}));
    if (!a.ok || j.error) { const code = +(j.error && j.error.code) || a.status; console.log('OpenRouter:', code, j.error && j.error.message, j.error && j.error.metadata && j.error.metadata.raw || ''); return sende(502, { fehler: code === 429 ? 'Die kostenlosen Modelle sind gerade überlastet oder deine 50 Anfragen für heute sind aufgebraucht. Versuche es in ein paar Minuten noch einmal.' : code === 401 ? 'OpenRouter nimmt den Key nicht an. Prüfe die Datei .env.' : code >= 500 ? 'Die Modelle sind gerade gestört oder überlastet. Dein Foto ist in Ordnung. Versuche es in ein paar Minuten noch einmal.' : 'OpenRouter meldet den Fehler ' + code + '. Genaueres steht im Terminal, in dem node serve.js läuft.' }); }
    const text = j.choices[0].message.content;
    console.log(`OpenRouter: ${j.model}, ${Math.round((Date.now() - start) / 1000)} s, ${j.usage ? j.usage.total_tokens + ' Tokens, ' + (j.usage.cost || 0) + ' $' : ''}`);
    sende(200, JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)));
  } catch (e) { console.log('Fotoerkennung:', e.message); sende(502, { fehler: 'Die Antwort war nicht lesbar oder kam zu spät. Versuche es noch einmal.' }); }
}

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/foto') return foto(req, res);
  /* „Fehler melden“: Hier läuft kein PHP, die Vorschau zeigt die Meldung nur im Terminal */
  if (req.method === 'POST' && req.url === '/meldung.php') { let t = ''; req.on('data', x => { t += x; }).on('end', () => { console.log('Meldung (nur Vorschau):', t); res.writeHead(200, { 'Content-Type': types['.json'] }); res.end('{"ok":true}'); }); return; }
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(base, p));
  if (!file.startsWith(base)) { res.writeHead(403); return res.end(); }
  // Ordner ohne Schrägstrich (z. B. /10/gleichungen) weiterleiten, wie der Webserver es macht
  if (!p.endsWith('/') && fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    res.writeHead(301, { Location: p + '/' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '') }); return res.end();
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': types['.html'] }); return res.end(fs.readFileSync(path.join(base, '404.html'))); }      // wie der Webserver
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(port, () => console.log('Vorschau: http://localhost:' + port));
