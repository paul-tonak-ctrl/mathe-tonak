// Pauls Schreibregeln (AGENTS.md, „Schreibweise und Kasten“), soweit ein Programm sie prüfen kann: verbotene Wörter in allen Themen, Umformungsschritte in Themen mit der gemeinsamen Seite
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '../../src'), THEMEN = require('../../src/themen.js');
const VERBOTEN = [
  [/(?<![A-Za-zÄÖÜäöüß])Äste?n?(?![a-zäöüß])/, 'nie „Äste“, sondern „nach oben geöffnet“'], [/Hochzahl/, 'Exponent'], [/Hochachse/, 'y-Achse'], [/Abszisse/, 'x-Wert'],
  [/(?<![A-Za-zÄÖÜäöüß])Scheitel(?!punkt)/, 'Scheitelpunkt'], [/x_\{?1\s*,\s*2/, 'x_{1;2}'], [/(?<!y-)Achsenabschnitt/, 'y-Achsenabschnitt'], [/Achsenschnitt/, 'Schnittpunkt mit der y-Achse, Nullstellen'],
  [/[Bb]eseitig/, 'Forme so um, dass x wegfällt'], [/y\s*=\s*[fgh]\(x\)\s*=/, 'y = … oder f(x) = …'], [/größere (Zahl|Stelle) minus/, 'x₂ − x₁'], [/also (positiv|negativ)/, 'f″(2) = 6 > 0']];
const BAUM = /^themen\/(wahrscheinlichkeit|vierfeldertafel|bedingt|binomial|tests)\//;   // Themen mit Baumdiagrammen: dort ist „Ast“ erlaubt (Paul, 01.01.2027)
const ALT = f => /gen-v\d+\.js$/.test(f);                                        // alte Versionen bleiben, wie sie sind
const alle = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? alle(path.join(d, e.name)) : /\.(js|html)$/.test(e.name) ? [path.join(d, e.name)] : []);
const ohneKommentar = s => s.replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, '')).replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, '')).replace(/(^|[\s;,{}()])\/\/ .*$/gm, '$1');
const verstoesse = s => ohneKommentar(s).split('\n').flatMap((z, i) => VERBOTEN.filter(([r]) => r.test(z)).map(([r, statt]) => ({ zeile: i + 1, wort: r.exec(z)[0], statt })));
/* Zwei Gleichungen untereinander, beide Seiten anders, dieselben Variablen: Dann fehlt oben der Strich mit dem Umformungsschritt */
const seiten = z => { const m = /^\$([^$]*)\$$/.exec(z || ''), p = m && m[1].replace(/\\quad.*$/, '').split('='); return p && p.length === 2 && p[0] ? p : null; };
const variablen = s => [...new Set(s.replace(/\\[a-zA-Z]+/g, '').match(/[a-z]/g) || [])].sort().join('');
function ohneSchritt(oben, unten) {
  const a = seiten(oben), b = seiten(unten);
  return !!(a && b && a[0] !== b[0] && a[1] !== b[1] && !/\\quad *\|/.test(oben) && !/\(/.test(a[0]) && !/_/.test(oben + unten) && !/\\cdot (0|\(?-?1\)?)(?![\d{])/.test(oben) && !/^[a-zA-Z]'*$/.test(a[0]) && variablen(a.join('')) && variablen(a.join('')) === variablen(b.join('')));
}
module.exports = () => {
  let count = 0, bad = 0; const ok = (b, s) => { count++; if (!b && bad++ < 30) console.log('FEHLER Regeln:', s); };
  for (const f of alle(src).filter(f => !ALT(f))) { const n = path.relative(src, f).replace(/\\/g, '/'), V = verstoesse(fs.readFileSync(f, 'utf8')).filter(v => !(n === 'themen/quadratische-funktionen/gen.js' && v.wort === 'Achsenschnitt') && !(BAUM.test(n) && /^Äste?n?$/.test(v.wort))); ok(!V.length, n + ': ' + V.map(v => `Zeile ${v.zeile} „${v.wort}“, besser ${v.statt}`).join(' · ')); }      // Ausnahme: Texte der Version 1
  for (const t of THEMEN.alle().filter(t => t.fertig && !fs.existsSync(path.join(src, 'themen', t.vorlage || t.slug, 'app.html')))) {
    const M = require('../../src/themen/' + t.slug + '/gen.js');
    for (const b of M.types.filter(b => !b.aus)) for (let d = b.nurExperte ? 2 : 0; d < 3; d++) for (let s = 1; s <= 40; s++) { const x = M.oneTask(b.id, d, s * 7919); x.sol.forEach((z, i) => ok(!i || !ohneSchritt(x.sol[i - 1], z), `${t.titel} ${b.id}: Umformungsschritt fehlt: ${x.sol[i - 1]} → ${z}`)); }
  }
  /* erkennt der Test Verstöße überhaupt? */
  ok(verstoesse("a='Die Äste zeigen';// Hochzahl\nb='Scheitel S';/* Abszisse */c='Scheitelpunkt'").map(v => v.zeile).join() === '1,2', 'Selbsttest Wörter');
  ok(ohneSchritt('$2x+4=10$', '$x=3$') && !ohneSchritt('$2x+4=10\\quad | -4$', '$2x=6$') && !ohneSchritt("$f'(x)=0$", '$2x=0$'), 'Selbsttest Umformung');
  return { name: 'Schreibregeln', count, bad };
};
