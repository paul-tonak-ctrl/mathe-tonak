/* Fehlermeldungen von mathe-tonak.de lesen und löschen (Ablauf in regeln/meldungen.md).
   node meldungen.mjs                       alle offenen Meldungen zeigen
   node meldungen.mjs weg <Name> [<Name>]   erledigte Meldungen löschen
   Der Zugang steht wie bei hochladen.mjs als HETZNER_ZIEL in .env */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const ende = t => { console.error(t); process.exit(1); };
try { process.loadEnvFile(path.join(import.meta.dirname, '.env')); } catch (e) {}
const ziel = process.env.HETZNER_ZIEL || '', [was, ...namen] = process.argv.slice(2);
if (!/^[a-z0-9_]+@[a-z0-9.-]+$/i.test(ziel)) ende('In .env fehlt HETZNER_ZIEL=benutzer@wwwXXX.your-server.de');
const ssh = befehl => execFileSync('ssh', ['-p', '222', '-o', 'BatchMode=yes', ziel, befehl], { encoding: 'utf8', maxBuffer: 1e8 });
if (was === 'weg') {
  if (!namen.length || namen.some(n => !/^\d{8}-\d{6}-[0-9a-f]{6}$/.test(n))) ende('Name fehlt oder ist falsch, Beispiel: node meldungen.mjs weg 20270101-183000-a1b2c3');
  ssh('cd meldungen && rm -- ' + namen.map(n => n + '.json').join(' '));
  console.log(namen.length + ' gelöscht');
} else if (was) ende('Es gibt nur: node meldungen.mjs und node meldungen.mjs weg <Name>');
else {
  const L = ssh('[ -d meldungen ] || exit 0; cd meldungen; for f in *.json; do [ -f "$f" ] && echo "$f $(cat "$f")"; done; true').split('\n').filter(Boolean);
  for (const z of L) {
    const i = z.indexOf(' '), name = z.slice(0, i).replace('.json', ''); let m; try { m = JSON.parse(z.slice(i + 1)); } catch (e) { console.log(`${name}  nicht lesbar\n`); continue; }
    console.log(`${name}  ${m.art}${m.aufgabe ? ', Aufgabe ' + m.aufgabe : ''}\n  https://mathe-tonak.de${m.seite}${m.nr ? '?nr=' + m.nr : ''}${m.inhalt ? '\n  Zu sehen: ' + m.inhalt : ''}${m.text ? '\n  Text: ' + m.text.replace(/\n/g, '\n        ') : ''}\n`);
  }
  console.log(L.length ? L.length + ' offen' : 'Keine offenen Meldungen');
}
