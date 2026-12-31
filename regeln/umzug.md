# Umzug zu Hetzner

Stand 31.12.2026: **https://mathe-tonak.de/ ist online** (Hetzner, Webhosting L), hochgeladen vom Zweig `online`, mit Integralrechnung und e-Funktion, noch ohne die neue Funktionsuntersuchung (#11). Der Umzug ist abgeschlossen: Domain bestätigt, Anmeldung von Paul ausprobiert, alte Adresse zeigt die Umzugsseite. `mathe-to.de` hat Zertifikat und eigenen Ordner, aber keine Website. Offen: Repository privat stellen.

## Reihenfolge (nicht vertauschen)

1. In konsoleH je Domain ein eigenes Startverzeichnis: `public_html/mathe-tonak` und `public_html/mathe-to`.
2. SSL-Zertifikat (Let's Encrypt) für mathe-tonak.de, auch für www.
3. SSH-Schlüssel hinterlegen, `HETZNER_ZIEL` in `.env` eintragen.
4. Zweig `umzug-hetzner` in `main` holen, `node build.js`, `node test/test.js`, committen.
5. `node hochladen.mjs`, dann auf mathe-tonak.de prüfen: Startseite, ein Blatt, PDF, falsche Adresse, Anmeldung.
6. Alte Adresse: GitHub Pages zeigt nur noch eine schlichte Umzugsseite, ohne Weiterleitung und ohne Rücksicht auf alte Links (Paul, 29.12.2026). Sie liegt allein auf dem Zweig `umgezogen`, in den Einstellungen von GitHub Pages muss dieser Zweig mit „/ (root)“ gewählt sein. Pushen von `main` ändert dann online nichts mehr.

## Gut zu wissen

- **Zweig `online`:** nur nötig, wenn Paul etwas online haben will, während in `main` schon ein Thema liegt, das er noch ansehen will. Gibt Paul das Thema frei, wieder von `main` hochladen, in `build.js` die Kennung bei `FERN` ergänzen und `online` löschen. Zurzeit gibt es ihn (seit 31.12.2026, Arbeitskopie `.claude/worktrees/online`), weil Paul #11 noch ansieht. Aus der Arbeitskopie: `node --env-file=../../../.env hochladen.mjs`.
- Hochgeladen wird nur, was committet ist. Die vorige Fassung bleibt als `mathe-tonak-alt` auf dem Server.
- `src/shared/htaccess` ist die Einstellung des Webservers (https, ohne www, Seite „nicht gefunden“).
- Ohne Konto bleiben Merkliste und Favoriten an der alten Adresse zurück. Mit Konto kommen sie nach dem Anmelden mit.
- Wird das Repository privat, vorher prüfen, ob GitHub Pages im Tarif dann noch geht. Sonst verschwindet die Umzugsseite.
- Kommen Fotos oder Zahlungen auf den Server: AV-Vertrag bei Hetzner und Datenschutzseite ergänzen.
