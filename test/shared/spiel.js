// Verstecktes Spiel „Punkt P“ und der Weg dorthin
const fs = require('fs'), path = require('path'), S = require('../../src/shared/spiel.js'), C = require('../../src/shared/core.js');
module.exports = () => {
  let count = 0, bad = 0; const ok = (b, s) => { count++; if (!b) { bad++; console.log('FEHLER Spiel:', s); } };
  const zufall = n => () => (n = n * 16807 % 2147483647) / 2147483647;
  /* Jede Strecke ist zu schaffen: Wer mitten über dem Hindernis am höchsten ist, kommt durch, auch bei Höchsttempo. Etwas zu früh oder zu spät geht auch */
  const gesehen = new Set(); let frueh = 0;
  for (let n = 1; n <= 60; n++) for (const versatz of [-.05, 0, .05]) {
    const s = S.neu(), z = zufall(n * 7919); let hoch = 0, erste = Infinity;
    for (let i = 0; i < 120 * 60 && !s.ende; i++) {
      const h = s.H.find(h => h.x > s.x); if (h && !s.sprung && h.x - s.x <= s.v * (S.DAUER / 2 + versatz)) S.springe(s);
      S.schritt(s, 1 / 120, z); hoch = Math.max(hoch, S.y(s));
      for (const o of s.H) if (S.RECHNUNG.includes(o.t)) { gesehen.add(o.t); erste = Math.min(erste, o.x); }
    }
    ok(!s.ende && s.x > 400 && hoch > 2.6, `Strecke ${n}, Versatz ${versatz}: Schluss bei x = ${s.x}`);
    if (erste < 50) frueh++;
  }
  ok(gesehen.size === S.RECHNUNG.length, 'Rechnungen, die nie kommen: ' + S.RECHNUNG.filter(t => !gesehen.has(t)));
  ok(frueh > 150, `Rechnungen kommen zu spät: nur ${frueh} von 180 Strecken vor x = 50`);
  { const s = S.neu(), z = zufall(5); for (let i = 0; i < 5000; i++) S.schritt(s, 1 / 120, z); ok(s.ende && s.x < 30, 'ohne Springen ist beim ersten Hindernis Schluss'); }
  /* Der geheime Weg: Die Ziffern gelten als Blattnummer, das Blatt gibt es */
  for (const q of ['314159', '3,14159', '3.14159']) { const p = C.parseNr(q); ok(p && p.id === null && p.code === '314159', 'Pi-Nummer: ' + q); }
  ok(!!require('../../src/themen/gleichungen/gen.js').decode('314159'), 'Pi-Blatt fehlt');
  ok(!/localStorage|fetch\(|XMLHttpRequest/.test(fs.readFileSync(path.join(__dirname, '../../src/shared/spiel.js'), 'utf8')), 'Das Spiel speichert und lädt nichts');
  return { name: 'Verstecktes Spiel', count, bad };
};
