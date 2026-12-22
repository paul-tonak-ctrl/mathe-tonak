// Klasse 8 „Lineare Funktionen“: Ableger der Funktionen. Die Rechnungen prüft test/themen/funktionen.js, hier geht es darum,
// dass jede Einstellung der Seite ein richtiges Blatt ohne Stoff der Klassen 9 und 10 liefert.
const fs = require('fs'), path = require('path');
const MT = require('../../src/themen/lineare-funktionen/gen.js'), MT10 = require('../../src/themen/funktionen/gen.js');
const pruefe = require('./funktionen.js');
const FREMD = /Normale|senkrecht auf|Tangente|winkel|\\tan|\\alpha|Parabel|quadratisch|Scheitel|pq-|x\^|binom/i;

module.exports = function () {
  const gesehen = new Set();
  const r = pruefe((check, fail) => {
    const blatt = (s, soll) => {
      const nr = MT.encode(s), wo = JSON.stringify(s);
      if (JSON.stringify(MT.decode(nr)) !== wo) fail('Blattnummer falsch ' + wo);
      const sh = MT.makeSheet(s);
      /* erlaubt: L16 fragt „Ist die Funktion linear?“ und nennt als Gegenbeispiel auch x² oder x³ (Lösung: nicht linear) */
      const ohneGegenbeispiel = t => !(t.typ === 'L16' && /x steht im Quadrat|x hat den Exponenten 3/.test(JSON.stringify(t.sol)) && /nicht linear/.test(JSON.stringify(t.sol)));
      const text = JSON.stringify([sh.groups.map(g => [g.txt, g.items.filter(ohneGegenbeispiel).map(t => [t.q, t.txt, t.kontext, t.sol, t.nb])]), sh.grund, sh.mehr]);
      const f = FREMD.exec(text); if (f) fail('Stoff aus Klasse 9/10: „' + f[0] + '“ in ' + wo);
      let n = 0;
      for (const g of sh.groups) {
        gesehen.add(g.typ); n += g.items.length;
        if (!/^L\d+p?$/.test(g.typ) || g.typ === 'L11') fail('Typ ' + g.typ + ' gehört nicht zu Klasse 8 ' + wo);
        if (soll && !/^L(1[3-9]|2[0-4])$/.test(soll) && g.typ !== soll) fail('falscher Typ ' + wo);
        if (!/^L(1[3-9]|2[0-4])$/.test(g.typ)) g.items.forEach(t => check(t, s.tr));          // ab L13: alle Blätter prüft schon funktionen.js
      }
      if (s.sp < 3 && !s.ty && n !== MT.CNT[s.c]) fail('Falsche Aufgabenzahl ' + wo);
      return sh;
    };
    for (let sp = 0; sp < 4; sp++) for (let d = 0; d < 3; d++) for (const tr of [false, true]) for (let c = 0; c < 4; c++) for (let k = 0; k < 60; k++) {
      const s = { art: 1, sp, d, tr, c, ty: 0, seed: 0 }; s.seed = (k * 113) % MT.varCount(s); blatt(s);
    }
    MT.TYPES.forEach((t, i) => {
      for (let d = 0; d < 3; d++) for (let k = 0; k < 8; k++) {
        const s = { art: 1, sp: i >= MT.ALT ? 3 : 0, d, tr: k % 2 === 1, c: k % 4, ty: i + 1, seed: k * 13 }, nr = MT.encode(s);
        if (/^Q|^L9n$|^L11$/.test(t.id)) { if (MT.decode(nr)) fail('Nummer ' + nr + ' (' + t.id + ') dürfte es in Klasse 8 nicht geben'); }
        else if (JSON.stringify(blatt(s, t.id)) !== JSON.stringify(MT10.makeSheet(s))) fail('Blatt mit einem Typ weicht von Klasse 10 ab ' + t.id);
      }
    });
    for (const art of [0, 2]) if (MT.decode(MT.encode({ art, sp: 0, d: 1, tr: false, c: 1, ty: 0, seed: 5 }))) fail('Nummer für gemischt oder quadratisch angenommen');
    for (const id of ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9p', 'L10', 'L12', 'L13', 'L14', 'L15', 'L16', 'L17', 'L18', 'L19', 'L20', 'L21', 'L22', 'L23', 'L24']) if (!gesehen.has(id)) fail(id + ' kommt nie vor');

    /* Seite: Klasse, Titel und Kennung eingesetzt, nichts von Klasse 10 in Kopfzeile und Titel */
    const datei = path.join(__dirname, '../../docs/8/lineare-funktionen/index.html');
    if (fs.existsSync(datei)) {
      const h = fs.readFileSync(datei, 'utf8');
      for (const x of ['<title>Lineare Funktionen · Klasse 8 · mathe-tonak</title>', '<span>Mathematik Klasse 8</span>', 'const THEMA=7,', 'placeholder="#7-482193"']) if (!h.includes(x)) fail('Seite Klasse 8: es fehlt ' + x);
      if (/Mathematik Klasse 10|>Klasse 10<\/a>/.test(h)) fail('Seite Klasse 8 nennt Klasse 10');
    }
  });
  return { name: 'Lineare Funktionen (Klasse 8)', count: r.count, bad: r.bad };
};
