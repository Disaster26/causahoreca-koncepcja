<?php
// Formularz zapytania ofertowego CAUSA HORECA (PHP 8, bez bazy danych)
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const ODBIORCA = 'office@causahoreca.com';
const NADAWCA  = 'formularz@causahoreca.com';
const DOMENY   = ['causahoreca.com', 'www.causahoreca.com'];

function koniec(bool $ok, string $msg = ''): never {
    echo json_encode(['ok' => $ok, 'msg' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); koniec(false, 'Niedozwolona metoda.'); }

// tylko z naszej strony
$origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '', PHP_URL_HOST) ?: '';
if (!in_array(strtolower($origin), DOMENY, true)) { http_response_code(403); koniec(false, 'Nieprawidłowe źródło zapytania.'); }

// pulapka na boty
if (trim((string)($_POST['www'] ?? '')) !== '') koniec(true);

// limit: 5 zapytan na godzine z jednego IP
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$plik = sys_get_temp_dir() . '/ch_form_' . hash('sha256', $ip . __FILE__);
$czasy = is_file($plik) ? array_filter(array_map('intval', explode(',', (string)file_get_contents($plik))), fn($t) => $t > time() - 3600) : [];
if (count($czasy) >= 5) koniec(false, 'Za dużo zapytań w krótkim czasie. Prosimy o kontakt mailowy: ' . ODBIORCA);
$czasy[] = time();
@file_put_contents($plik, implode(',', $czasy), LOCK_EX);

function pole(string $k, int $max): string {
    $v = trim((string)($_POST[$k] ?? ''));
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    return mb_substr($v, 0, $max);
}
$n = pole('n', 120); $o = pole('o', 160); $t = pole('t', 40); $e = pole('e', 160); $s = pole('s', 80); $m = pole('m', 5000);
if ($n === '' || $m === '' || !filter_var($e, FILTER_VALIDATE_EMAIL) || empty($_POST['zg'])) koniec(false, 'Proszę uzupełnić imię, e-mail, wiadomość i zgodę.');
if (preg_match('/[\r\n]/', $n . $e)) koniec(false, 'Nieprawidłowe dane.');

function h(string $s): string { return nl2br(htmlspecialchars($s, ENT_QUOTES, 'UTF-8')); }
function wiersz(string $l, string $v): string {
    return '<tr><td style="padding:10px 0;border-bottom:1px solid #eee"><div style="font:13px Arial,sans-serif;color:#7a7378;margin-bottom:3px">' . $l . '</div><div style="font:16px/1.5 Arial,sans-serif;color:#1E1A1D">' . ($v === '' ? '-' : h($v)) . '</div></td></tr>';
}
function szata(string $tytul, string $tresc): string {
    return '<!doctype html><html><body style="margin:0;background:#F2F2F4"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F2F2F4"><tr><td align="center" style="padding:20px 10px">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#fff">'
        . '<tr><td style="background:#7F0047;padding:18px 22px;font:600 18px Arial,sans-serif;color:#fff;letter-spacing:.04em">CAUSA HORECA</td></tr>'
        . '<tr><td style="padding:22px"><h1 style="margin:0 0 14px;font:600 20px Arial,sans-serif;color:#1E1A1D">' . $tytul . '</h1>' . $tresc . '</td></tr>'
        . '<tr><td style="padding:14px 22px;background:#1E1A1D;font:13px/1.5 Arial,sans-serif;color:#C9C3C7">CAUSA HORECA sp. z o.o., ul. Marszałkowska 58 lok. 15, 00-545 Warszawa<br>tel. 22 252 31 75, office@causahoreca.com</td></tr>'
        . '</table></td></tr></table></body></html>';
}
function wyslij(string $do, string $temat, string $html, string $replyTo): bool {
    $nag = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n"
         . 'From: =?UTF-8?B?' . base64_encode('CAUSA HORECA') . '?= <' . NADAWCA . ">\r\nReply-To: " . $replyTo . "\r\n";
    return mail($do, '=?UTF-8?B?' . base64_encode($temat) . '?=', chunk_split(base64_encode($html)), $nag, '-f' . NADAWCA);
}

$dane = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' . wiersz('Imię i nazwisko', $n) . wiersz('Obiekt lub firma', $o)
      . wiersz('Telefon', $t) . wiersz('E-mail', $e) . wiersz('Czego dotyczy', $s) . wiersz('Wiadomość', $m) . '</table>';
$ok = wyslij(ODBIORCA, 'Zapytanie ofertowe: ' . ($o !== '' ? $o : $n), szata('Nowe zapytanie ze strony', $dane), $e);
if (!$ok) koniec(false, 'Nie udało się wysłać. Prosimy o kontakt: ' . ODBIORCA);
wyslij($e, 'Potwierdzenie zapytania - CAUSA HORECA', szata('Dziękujemy za zapytanie',
    '<p style="font:16px/1.6 Arial,sans-serif;color:#1E1A1D;margin:0 0 14px">Otrzymaliśmy Państwa zapytanie i odpowiemy możliwie szybko z propozycją i wyceną. Poniżej kopia wiadomości.</p>' . $dane), ODBIORCA);
koniec(true);
