# Umzug zu Hetzner

Stand 29.12.2026: Webhosting L mit `mathe-tonak.de` und `mathe-to.de` ist bestellt, der AV-Vertrag abgeschlossen. Noch ist die Website nur bei GitHub Pages online.

## Reihenfolge (nicht vertauschen)

1. In konsoleH je Domain ein eigenes Startverzeichnis: `public_html/mathe-tonak` und `public_html/mathe-to`.
2. SSL-Zertifikat (Let's Encrypt) für mathe-tonak.de, auch für www.
3. SSH-Schlüssel hinterlegen, `HETZNER_ZIEL` in `.env` eintragen.
4. Zweig `umzug-hetzner` in `main` holen, `node build.js`, `node test/test.js`, committen.
5. `node hochladen.mjs`, dann auf mathe-tonak.de prüfen: Startseite, ein Blatt, PDF, falsche Adresse, Anmeldung.
6. Erst danach zu GitHub pushen, nur auf Pauls Wunsch. **Dieser Push schaltet die Weiterleitung der alten Adresse ein** (erste Zeile in `src/shared/theme-head.js`). Vorher führt sie ins Leere.

## Gut zu wissen

- Hochgeladen wird nur, was committet ist. Die vorige Fassung bleibt als `mathe-tonak-alt` auf dem Server.
- `src/shared/htaccess` ist die Einstellung des Webservers (https, ohne www, Seite „nicht gefunden“).
- Ohne Konto bleiben Merkliste und Favoriten an der alten Adresse zurück. Mit Konto kommen sie nach dem Anmelden mit.
- GitHub Pages muss für die Weiterleitung weiter laufen. Wird das Repository privat, vorher prüfen, ob Pages im Tarif dann noch geht.
- Kommen Fotos oder Zahlungen auf den Server: AV-Vertrag bei Hetzner und Datenschutzseite ergänzen.
