// Schülerkonten verwalten. Läuft nur auf Pauls Rechner und braucht SUPABASE_SECRET in der Datei .env.
//   node supabase/konten.mjs anlegen 25          25 Konten anlegen, Zettel zum Ausschneiden in konten/ (nicht im Git)
//   node supabase/konten.mjs passwort fuchs12    neues Passwort für ein Konto
//   node supabase/konten.mjs liste               alle Konten mit dem Tag der letzten Anmeldung
import fs from 'node:fs';
import path from 'node:path';
import { randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const wurzel = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
try { process.loadEnvFile(path.join(wurzel, '.env')); } catch {}
const quelle = fs.readFileSync(path.join(wurzel, 'src/shared/konto.js'), 'utf8'), aus = n => new RegExp(n + " = '([^']+)'").exec(quelle)[1];
const ADR = process.env.SUPABASE_URL || aus('ADR'), DOMAIN = aus('DOMAIN'), key = process.env.SUPABASE_SECRET;
const ende = s => { console.error(s); process.exit(1); };
if (!key) ende('Trage zuerst den Secret key von Supabase in die Datei .env ein: SUPABASE_SECRET=sb_secret_…');

const TIERE = 'adler biber dachs delfin eule falke fuchs gepard hase hecht igel iltis kauz koala krabbe kranich lachs lama luchs marder maus meise otter panda pinguin puma rabe reh robbe specht storch tiger uhu wal wiesel wolf zebra ziege'.split(' ');
const ZEICHEN = 'abcdefghjkmnpqrstuvwxyz23456789';                      // ohne i, l, o, 0 und 1: auf Papier leicht zu verwechseln
const passwort = () => [0, 1, 2].map(() => Array.from({ length: 4 }, () => ZEICHEN[randomInt(ZEICHEN.length)]).join('')).join('-');

async function ruf(weg, method = 'GET', inhalt) {
  const r = await fetch(ADR + '/auth/v1/admin/users' + weg, { method, headers: { apikey: key, 'Content-Type': 'application/json' }, body: inhalt && JSON.stringify(inhalt) }), j = await r.json().catch(() => ({}));
  if (!r.ok) ende(`Supabase meldet ${r.status}: ${j.msg || j.message || 'unbekannter Fehler'}`);
  return j;
}
async function alle() {
  const l = [];
  for (let s = 1; ; s++) { const { users } = await ruf(`?page=${s}&per_page=200`); l.push(...users); if (users.length < 200) return l.filter(u => u.email?.endsWith('@' + DOMAIN)).map(u => ({ id: u.id, name: u.email.split('@')[0], zuletzt: u.last_sign_in_at })); }
}
function zettel(l) {
  const dir = path.join(wurzel, 'konten'), datei = path.join(dir, `zugaenge-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.html`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(datei, `<!DOCTYPE html><html lang="de"><meta charset="utf-8"><title>Zugänge mathe-tonak</title><style>@page{size:A4;margin:15mm}body{font:15px/1.5 system-ui,sans-serif;display:grid;grid-template-columns:1fr 1fr;margin:0}div{border:1px dashed #999;padding:12px 16px;break-inside:avoid}b{font:600 17px Consolas,monospace}</style>` +
    l.map(k => `<div>mathe-tonak, „Mein Bereich“, dann oben rechts „Anmelden“<br>paul-tonak-ctrl.github.io/mathe-tonak/mein-bereich/<br>Benutzername: <b>${k.name}</b><br>Passwort: <b>${k.pw}</b><br>Name: ____________________</div>`).join('') + '</html>');
  return datei;
}

const [was, wert] = process.argv.slice(2);
if (was === 'anlegen') {
  const n = Number(wert); if (!Number.isInteger(n) || n < 1 || n > 100) ende('Wie viele Konten? Zum Beispiel: node supabase/konten.mjs anlegen 25');
  const da = new Set((await alle()).map(k => k.name)), neu = [];
  try {
    while (neu.length < n) {
      const name = TIERE[randomInt(TIERE.length)] + randomInt(10, 100); if (da.has(name)) continue; da.add(name);
      const pw = passwort(); await ruf('', 'POST', { email: name + '@' + DOMAIN, password: pw, email_confirm: true }); neu.push({ name, pw });
    }
  } finally { if (neu.length) console.log(`${neu.length} Konten angelegt. Zettel zum Ausdrucken: ${zettel(neu)}`); }
} else if (was === 'passwort') {
  const k = (await alle()).find(k => k.name === wert); if (!k) ende(`Das Konto „${wert || ''}“ gibt es nicht.`);
  const pw = passwort(); await ruf('/' + k.id, 'PUT', { password: pw }); console.log(`Neuer Zettel für ${k.name}: ${zettel([{ name: k.name, pw }])}`);
} else if (was === 'liste') {
  const l = await alle(); l.sort((a, b) => (b.zuletzt || '').localeCompare(a.zuletzt || '')).forEach(k => console.log(k.name.padEnd(14), k.zuletzt ? new Date(k.zuletzt).toLocaleDateString('de-DE') : 'noch nie angemeldet'));
  console.log(`${l.length} Konten, davon ${l.filter(k => k.zuletzt).length} schon benutzt`);
} else ende('Möglich: anlegen 25 · passwort fuchs12 · liste');
