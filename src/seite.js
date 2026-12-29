// Vorlage der Themenseite (nur Node): die eigene app.html, die der vorlage aus themen.js oder die gemeinsame shared/thema.html
const fs = require('fs'), path = require('path');
module.exports = t => {
  const eigen = path.join(__dirname, 'themen', t.vorlage || t.slug, 'app.html');
  return fs.existsSync(eigen) ? fs.readFileSync(eigen, 'utf8') : fs.readFileSync(path.join(__dirname, 'shared', 'thema.html'), 'utf8').split('%SLUG%').join(t.slug);
};
