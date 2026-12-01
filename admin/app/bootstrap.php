<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');
ini_set('session.cookie_httponly', '1');
ini_set('session.cookie_samesite', 'Lax');
$secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
session_name(SESSION_NAME);
session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>$secure,'httponly'=>true,'samesite'=>'Lax']);
session_start();
if (isset($_SESSION['LAST_ACTIVITY']) && time() - (int)$_SESSION['LAST_ACTIVITY'] > SESSION_LIFETIME) {
    $_SESSION = []; session_regenerate_id(true); session_destroy(); session_start();
}
$_SESSION['LAST_ACTIVITY'] = time();
function is_logged_in(): bool { return !empty($_SESSION['gas_token']) && !empty($_SESSION['user']); }
function require_login(): void { if (!is_logged_in()) { header('Location: ../login.php?expired=1'); exit; } }
function e(mixed $value): string { return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
