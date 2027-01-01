// „Fehler melden“: Fenster (feedback.js) und Empfang (meldung.php) passen zusammen, jede Seite hat den Knopf, im Datenschutz steht es auch
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '../../src'), lies = p => fs.readFileSync(path.join(src, p), 'utf8');
const THEMEN = require('../../src/themen.js').alle().filter(t => t.fertig), MTC = require('../../src/shared/core.js');
module.exports = () => {
  let count = 0, bad = 0; const ok = (b, s) => { count++; if (!b) { bad++; console.log('FEHLER Feedback:', s); } };
  const js = lies('shared/feedback.js'), php = lies('shared/meldung.php');
  const muster = Object.fromEntries([...php.matchAll(/^ {2}'(\w+)' => '\/(.*)\/D(s?)u?',$/gm)].map(m => [m[1], new RegExp(m[2].replace(/\\\//g, '/'), m[3] + 'u')]));
  const artenPhp = /const ARTEN = \[(.*?)\]/.exec(php)[1].match(/\w+/g), artenJs = [.../ARTEN=\{(.*?)\}/.exec(js)[1].matchAll(/(\w+):'/g)].map(m => m[1]);
  ok(artenJs.length === 3 && artenJs.join() === artenPhp.join(), 'Arten: ' + artenJs + ' und ' + artenPhp);
  const felder = /JSON\.stringify\(\{(.*?)\}\)/.exec(js)[1]; for (const f of ['art', 'text', 'seite', 'nr', 'aufgabe', 'inhalt']) ok(new RegExp('\\b' + f + '\\b').test(felder) && (f === 'art' || muster[f]), 'Feld ' + f);
  for (const t of THEMEN) {
    for (const c of ['000123', '0904860760', '1234567890123']) ok(muster.nr.test(MTC.fmtNr(t.id, c, t.version)), t.titel + ': Blattnummer ' + c);
    ok(muster.seite.test(`/${t.klasse}/${t.slug}/`), t.titel + ': Adresse');
  }
  ok(muster.seite.test('/Falsche/%C3%84dresse_1'), 'falsche Adresse');
  for (const a of ['', '1', '12b', '3a']) ok(muster.aufgabe.test(a), 'Aufgabe ' + a);
  for (const [f, w] of [['nr', '1-482193; rm'], ['nr', '<b>'], ['aufgabe', '../x'], ['seite', 'https://x.de/'], ['seite', '/a b'], ['text', 'ä'.repeat(1001)], ['inhalt', 'x'.repeat(1501)]]) ok(!muster[f].test(w), `${f}: „${w.slice(0, 20)}“ müsste abgelehnt werden`);
  ok(/maxlength="1000"/.test(js) && /slice\(0,1500\)/.test(js) && muster.text.test('Zeile 1\nZeile 2 😀'), 'Längen');
  ok(!/REMOTE_ADDR|USER_AGENT|X_FORWARDED/.test(php), 'meldung.php darf weder IP-Adresse noch Browser benutzen');
  for (const p of ['start', 'klassenarbeit', 'mein-bereich', 'animationen', 'eltern', 'anleitung', 'impressum']) { const h = lies(p + '/index.html'); ok(h.indexOf('/*@include shared/feedback.js*/') > h.indexOf('class="fuss"'), p + ': „Fehler melden“ fehlt'); }
  ok(lies('shared/themenseite.js').includes('/*@include shared/feedback.js*/'), 'Themenseiten: „Fehler melden“ fehlt');
  ok(lies('impressum/index.html').includes('id="meldung"') && js.includes('impressum/#meldung'), 'Datenschutz');
  return { name: 'Fehler melden', count, bad };
};
