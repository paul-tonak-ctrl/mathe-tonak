<?php
/* mathe-tonak · nimmt Fehlermeldungen an (Fenster: shared/feedback.js). build.js kopiert diese Datei nach docs/meldung.php.
   Jede Meldung ist eine Datei in ~/meldungen, außerhalb der Website: von außen nicht abrufbar und beim Hochladen nicht betroffen.
   Gespeichert werden nur die Felder unten und die Uhrzeit, nie IP-Adresse oder Browser. Abruf und Löschen: regeln/meldungen.md */
declare(strict_types=1);
umask(077);
const ARTEN = ['falsch', 'unklar', 'idee'];
const OFFEN = 500;      // so viele Meldungen liegen höchstens da
const STUNDE = 40;      // shortcut: gilt für alle zusammen, weil keine IP gespeichert wird. Reicht das nicht, Sperre je Gerät überlegen

function ende(int $code): void {
  http_response_code($code);
  header('Content-Type: application/json');
  header('Cache-Control: no-store');
  echo json_encode(['ok' => $code === 200]);
  exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') ende(405);
if (($_SERVER['HTTP_ORIGIN'] ?? '') !== 'https://mathe-tonak.de') ende(403);      // fremde Websites
$roh = file_get_contents('php://input', false, null, 0, 16001);
if ($roh === false || strlen($roh) > 16000) ende(413);
$d = json_decode($roh, true);
if (!is_array($d)) ende(400);

$m = ['zeit' => gmdate('Y-m-d\TH:i\Z')];
foreach ([
  'art' => '/^(' . implode('|', ARTEN) . ')$/D',
  'seite' => '/^\/[!-~]{0,200}$/D',
  'nr' => '/^(\d{1,2}[a-z]?-\d{6,13})?$/D',
  'aufgabe' => '/^[A-Za-z0-9]{0,6}$/D',
  'text' => '/^.{0,1000}$/Dsu',
  'inhalt' => '/^.{0,1500}$/Dsu',
] as $feld => $muster) {
  $w = $d[$feld] ?? '';
  if (!is_string($w) || !preg_match($muster, $w)) ende(400);
  $m[$feld] = trim(preg_replace('/[^\P{C}\n]/u', '', $w));      // ohne Steuerzeichen
}
if ($m['text'] === '' && $m['nr'] === '') ende(400);

$ordner = getenv('MELDUNGEN') ?: '/usr/home/' . get_current_user() . '/meldungen';
if (!is_dir($ordner) && !@mkdir($ordner, 0700)) ende(500);
$da = glob($ordner . '/*.json') ?: [];
if (count($da) >= OFFEN) ende(503);
if (count(array_filter($da, fn($f) => @filemtime($f) > time() - 3600)) >= STUNDE) ende(429);
$datei = $ordner . '/' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.json';
$zeile = json_encode($m, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n";
if (@file_put_contents($datei, $zeile) !== strlen($zeile)) { @unlink($datei); ende(500); }
ende(200);
