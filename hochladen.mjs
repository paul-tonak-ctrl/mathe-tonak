/* Stellt mathe-tonak.de online: lädt docs/ aus dem letzten Commit zu Hetzner. Nur auf Pauls ausdrücklichen Wunsch.
   node hochladen.mjs            hochladen
   node hochladen.mjs zurueck    vorige Fassung wiederherstellen
   Der Zugang steht als HETZNER_ZIEL=benutzer@wwwXXX.your-server.de in .env, angemeldet wird mit dem SSH-Schlüssel, nie mit einem Passwort. */
import { spawn, execFileSync } from 'node:child_process';
import path from 'node:path';
const wurzel = import.meta.dirname, git = (...a) => execFileSync('git', a, { cwd: wurzel, encoding: 'utf8' }).trim();
const ende = t => { console.error(t); process.exit(1); };
try { process.loadEnvFile(path.join(wurzel, '.env')); } catch (e) {}
const ziel = process.env.HETZNER_ZIEL || '', was = process.argv[2];
if (!/^[a-z0-9_]+@[a-z0-9.-]+$/i.test(ziel)) ende('In .env fehlt HETZNER_ZIEL=benutzer@wwwXXX.your-server.de');
if (was && was !== 'zurueck') ende('Es gibt nur: node hochladen.mjs und node hochladen.mjs zurueck');
/* Zweig online: Stand ohne Themen, die Paul noch ansehen will */
if (!was && !['main', 'online'].includes(git('branch', '--show-current'))) ende('Hochgeladen wird nur vom Zweig main oder online.');

/* core.autocrlf=false: Windows-Zeilenenden würden die .htaccess stören. Erst vollständig in einen neuen Ordner, dann tauschen: Bricht die Verbindung ab, bleibt die alte Fassung online */
const tauschen = 'rm -rf mathe-tonak-alt; if [ -d mathe-tonak ]; then mv mathe-tonak mathe-tonak-alt; fi; mv mathe-tonak-neu mathe-tonak';
const befehl = 'set -e; cd public_html; ' + (was
  ? 'test -f mathe-tonak-alt/index.html; mv mathe-tonak mathe-tonak-neu; mv mathe-tonak-alt mathe-tonak; mv mathe-tonak-neu mathe-tonak-alt'
  : `rm -rf mathe-tonak-neu; mkdir mathe-tonak-neu; tar -xf - -C mathe-tonak-neu; test -f mathe-tonak-neu/index.html; test -f mathe-tonak-neu/404.html; ${tauschen}`);
const ssh = spawn('ssh', ['-p', '222', '-o', 'BatchMode=yes', ziel, befehl], { stdio: [was ? 'ignore' : 'pipe', 'inherit', 'inherit'] });
if (!was) { ssh.stdin.on('error', () => {}); spawn('git', ['-c', 'core.autocrlf=false', 'archive', '--format=tar', 'HEAD:docs'], { cwd: wurzel, stdio: ['ignore', 'pipe', 'inherit'] }).stdout.pipe(ssh.stdin); }
ssh.on('error', e => ende('ssh startet nicht: ' + e.message));
ssh.on('close', async code => {
  if (code) ende('Nicht hochgeladen, die bisherige Fassung ist noch online.');
  const r = await fetch('https://mathe-tonak.de/', { cache: 'no-store' }).catch(e => ({ status: e.message }));
  if (!r.ok || !(await r.text()).includes('mathe-tonak')) ende(`Übertragen, aber https://mathe-tonak.de/ antwortet nicht richtig (${r.status}).`);
  console.log(was ? 'Die vorige Fassung ist wieder online.' : `Online: https://mathe-tonak.de/ (Stand ${git('log', '-1', '--format=%h %s')})`);
});
