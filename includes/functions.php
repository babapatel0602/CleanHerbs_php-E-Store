<?php
declare(strict_types=1);

$config = require __DIR__ . '/config.php';
date_default_timezone_set('Asia/Kolkata');
error_reporting(E_ALL);
ini_set('display_errors', $config['show_errors'] ? '1' : '0');
ini_set('log_errors', '1');

ini_set('session.use_strict_mode', '1'); // ignore session ids the shop did not make
ini_set('session.use_only_cookies', '1');
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Lax',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
]);
session_name('cleanherbs');
session_start();

send_safety_headers();

const NEEDS = ['hair' => 'Hair', 'skin' => 'Skin', 'daily' => 'Daily wellness'];
const STATUSES = ['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
// Each state with its GST code
const STATE_CODES = ['Andhra Pradesh' => '37', 'Arunachal Pradesh' => '12', 'Assam' => '18', 'Bihar' => '10', 'Chhattisgarh' => '22', 'Delhi' => '07', 'Goa' => '30', 'Gujarat' => '24', 'Haryana' => '06', 'Himachal Pradesh' => '02', 'Jammu and Kashmir' => '01', 'Jharkhand' => '20', 'Karnataka' => '29', 'Kerala' => '32', 'Ladakh' => '38', 'Madhya Pradesh' => '23', 'Maharashtra' => '27', 'Manipur' => '14', 'Meghalaya' => '17', 'Mizoram' => '15', 'Nagaland' => '13', 'Odisha' => '21', 'Puducherry' => '34', 'Punjab' => '03', 'Rajasthan' => '08', 'Sikkim' => '11', 'Tamil Nadu' => '33', 'Telangana' => '36', 'Tripura' => '16', 'Uttar Pradesh' => '09', 'Uttarakhand' => '05', 'West Bengal' => '19', 'Andaman and Nicobar Islands' => '35', 'Chandigarh' => '04', 'Dadra and Nagar Haveli and Daman and Diu' => '26', 'Lakshadweep' => '31'];
const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep'];

// Ready-made sets on the home page. Each one adds 100 g of every herb in it.
const SETS = [
    'wash-day' => ['name' => 'Wash day', 'text' => 'Reetha for lather, shikakai to clean, amla to finish. Soak all three overnight and strain.', 'herbs' => ['reetha', 'shikakai', 'amla']],
    'ubtan' => ['name' => 'Sunday ubtan', 'text' => 'Turmeric, rose and neem, mixed with gram flour and milk. Ten minutes, then rinse.', 'herbs' => ['turmeric', 'rose', 'neem']],
    'morning' => ['name' => 'Morning glass', 'text' => 'Moringa in your smoothie, tulsi in your tea. A small habit that is easy to keep.', 'herbs' => ['moringa', 'tulsi']],
    'hair-oil' => ['name' => 'Sunday hair oil', 'text' => 'Bhringraj, brahmi and amla, warmed slowly in coconut oil. Strain it, then take your time with the massage.', 'herbs' => ['bhringraj', 'brahmi', 'amla']],
    'summer-face' => ['name' => 'Summer face pack', 'text' => 'Cool clay, orange peel and rose petals, mixed with rose water. Made for hot, sticky afternoons.', 'herbs' => ['multani-mitti', 'orange-peel', 'rose']],
    'hair-colour' => ['name' => 'Two-step hair colour', 'text' => 'Henna first for red-brown, indigo after it for a darker shade. Do the patch test two days before.', 'herbs' => ['henna', 'indigo']],
];

/* ---------- Safety headers ---------- */

/** A new random word for every page. Only scripts that carry it may run inside the page. */
function nonce(): string
{
    static $nonce = null;
    return $nonce ??= bin2hex(random_bytes(16));
}

/** Tells the browser to run only this shop's own scripts, so an injected one is ignored. */
function send_safety_headers(): void
{
    global $config;
    $ga = $config['ga4_id'] !== '';
    header_remove('X-Powered-By');
    header("Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-" . nonce() . "'" . ($ga ? ' https://www.googletagmanager.com' : '')
        . "; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:" . ($ga ? ' https://*.google-analytics.com https://*.googletagmanager.com' : '')
        . "; connect-src 'self'" . ($ga ? ' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com' : '')
        . "; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'");
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()');
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') header('Strict-Transport-Security: max-age=31536000');
}

/* ---------- Small helpers ---------- */

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        global $config;
        try {
            $pdo = new PDO(
                "mysql:host={$config['db_host']};port={$config['db_port']};dbname={$config['db_name']};charset=utf8mb4",
                $config['db_user'], $config['db_pass'],
                [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]
            );
            $pdo->exec("SET time_zone = '+05:30'"); // the database and PHP must agree on what day it is
        } catch (PDOException $e) {
            error_log($e->getMessage());
            http_response_code(503);
            exit('The shop cannot reach its database. Start MySQL, import database/cleanherbs.sql and check includes/config.php.');
        }
    }
    return $pdo;
}

function run(string $sql, array $values = []): PDOStatement
{
    $statement = db()->prepare($sql);
    $statement->execute($values);
    return $statement;
}

function e(mixed $text): string
{
    return htmlspecialchars((string) $text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** 1234567.5 becomes ₹12,34,567.50, and 210.00 becomes ₹210. */
function money(float|string $amount): string
{
    $amount = round((float) $amount, 2);
    [$whole, $paise] = explode('.', number_format(abs($amount), 2, '.', ''));
    if (strlen($whole) > 3) {
        $whole = preg_replace('/\B(?=(\d{2})+(?!\d))/', ',', substr($whole, 0, -3)) . ',' . substr($whole, -3);
    }
    return ($amount < 0 ? '-' : '') . '₹' . $whole . ($paise === '00' ? '' : '.' . $paise);
}

function size_label(int|string $grams): string
{
    return $grams . ' g';
}

/** "250 g is about 85 teaspoons." A level teaspoon of herb powder weighs about 3 g. */
function spoon_words(int $grams): string
{
    $spoons = $grams / 3;
    $step = $spoons < 100 ? 5 : ($spoons < 1000 ? 10 : 100);
    return ($grams < 1000 ? $grams . ' g' : $grams / 1000 . ' kg') . ' is about ' . number_format(round($spoons / $step) * $step) . ' teaspoons.';
}

function go(string $to): never
{
    header('Location: ' . $to);
    exit;
}

function flash(string $text, string $kind = 'ok'): void
{
    $_SESSION['flash'][] = ['text' => $text, 'kind' => $kind];
}

function take_flashes(): array
{
    $all = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return $all;
}

function posted(string $key, int $max = 255): string
{
    $value = $_POST[$key] ?? '';
    return is_string($value) ? mb_substr(trim($value), 0, $max) : '';
}

/** A password from a form, exactly as it was typed. */
function secret(string $key): string
{
    return is_string($_POST[$key] ?? null) ? $_POST[$key] : '';
}

/** Reads something from the web address. Anything that is not plain text counts as empty. */
function asked(string $key, int $max = 80): string
{
    $value = $_GET[$key] ?? '';
    return is_string($value) ? mb_substr(trim($value), 0, $max) : '';
}

function wants_json(): bool
{
    return str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');
}

function send_json(array $data, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    exit(json_encode($data, JSON_UNESCAPED_UNICODE));
}

/* ---------- Protection against forged forms ---------- */

function csrf_token(): string
{
    return $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . csrf_token() . '">';
}

function check_csrf(): void
{
    $sent = $_POST['csrf'] ?? '';
    if (!is_string($sent) || !hash_equals(csrf_token(), $sent)) {
        if (wants_json()) send_json(['error' => 'This page is out of date. Please reload it.'], 419);
        flash('This page was out of date. Please try again.', 'bad');
        // Only ever go back to a page on this site.
        $back = parse_url($_SERVER['HTTP_REFERER'] ?? '');
        $same = ($back['host'] ?? '') . (isset($back['port']) ? ':' . $back['port'] : '') === ($_SERVER['HTTP_HOST'] ?? '');
        go($same && !empty($back['path']) ? '/' . ltrim($back['path'], '/') : 'index.php');
    }
}

/* ---------- People ---------- */

function user(): ?array
{
    static $user = false;
    if ($user === false) {
        $user = empty($_SESSION['user_id']) ? null
            : (run('SELECT id, name, email, password, is_admin, created_at FROM users WHERE id = ?', [$_SESSION['user_id']])->fetch() ?: null);
        // Changing the password logs out every other device.
        if ($user && !hash_equals(login_mark($user['password']), $_SESSION['login_mark'] ?? '')) {
            unset($_SESSION['user_id'], $_SESSION['login_mark']);
            $user = null;
        }
        if ($user) unset($user['password']);
    }
    return $user;
}

function login_mark(string $password_hash): string
{
    return hash('sha256', 'login|' . $password_hash);
}

function sign_in(int $id): void
{
    session_regenerate_id(true); // stops a stolen session id from being reused
    $_SESSION['user_id'] = $id;
    $_SESSION['login_mark'] = login_mark(run('SELECT password FROM users WHERE id = ?', [$id])->fetchColumn());
    foreach ($_SESSION['wishlist'] ?? [] as $product) {
        run('INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)', [$id, $product]);
    }
    unset($_SESSION['wishlist']);
}

function need_user(): array
{
    if (!user()) {
        $_SESSION['after_login'] = basename($_SERVER['PHP_SELF']);
        flash('Please log in first.', 'bad');
        go('login.php');
    }
    return user();
}

/* Limits. Each try is counted under a scrambled key, so no address or email is stored here. */

function limit_key(string $what): string
{
    return hash('sha256', $what . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''));
}

function count_try(string $what): void
{
    run('INSERT INTO login_attempts (who) VALUES (?)', [limit_key($what)]);
    if (random_int(1, 50) === 1) run('DELETE FROM login_attempts WHERE tried_at < NOW() - INTERVAL 1 DAY');
}

/** True when one visitor has done something too often. */
function too_many(string $what, int $most, int $minutes): bool
{
    return (int) run('SELECT COUNT(*) FROM login_attempts WHERE who = ? AND tried_at > NOW() - INTERVAL ? MINUTE', [limit_key($what), $minutes])->fetchColumn() >= $most;
}

/** Six wrong passwords for one account, or thirty for any accounts, and the visitor waits 15 minutes. */
function login_blocked(string $email): bool
{
    return too_many('login|' . strtolower($email), 6, 15) || too_many('login', 30, 15);
}

/**
 * Who may create the admin account. On your own computer, the first person to register.
 * On a public server, only someone who knows the setup code from the config file.
 */
function may_become_admin(string $code): bool
{
    global $config;
    if ((int) run('SELECT COUNT(*) FROM users WHERE is_admin = 1')->fetchColumn() > 0) return false;
    if ($config['setup_code'] !== '') return hash_equals($config['setup_code'], $code);
    $proxied = isset($_SERVER['HTTP_X_FORWARDED_FOR']) || isset($_SERVER['HTTP_FORWARDED']) || isset($_SERVER['HTTP_X_REAL_IP']);
    return in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true) && !$proxied;
}

/* ---------- Products ---------- */

const PRODUCT_SQL = "SELECT p.*,
    (SELECT MIN(price) FROM product_sizes s WHERE s.product_id = p.id) AS from_price,
    (SELECT s.id FROM product_sizes s WHERE s.product_id = p.id ORDER BY s.stock = 0, s.grams LIMIT 1) AS first_size,
    (SELECT COALESCE(SUM(stock), 0) FROM product_sizes s WHERE s.product_id = p.id) AS total_stock,
    (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id AND r.status = 'shown') AS review_count,
    (SELECT AVG(rating) FROM reviews r WHERE r.product_id = p.id AND r.status = 'shown') AS rating
    FROM products p";

function products(string $where = '1', array $values = [], string $order = 'p.id'): array
{
    return run(PRODUCT_SQL . " WHERE p.active = 1 AND ($where) ORDER BY $order", $values)->fetchAll();
}

function colours(array $p): string
{
    return "--field:{$p['color_field']};--pigment:{$p['color_pigment']};--ink:{$p['color_ink']}";
}

/** What the 3D mixing scene needs to know about one recipe: its own colours, plus those of its first herb. */
function mix_scene(array $recipe, array $herb): array
{
    return $recipe['mix'] + ['powder' => $herb['color_pigment'], 'ink' => $herb['color_ink'], 'field' => $herb['color_field']];
}

/** The story of one herb, from the plant to the powder. Null for a product that has none, such as one added in the admin area. */
function making(array $p): ?array
{
    static $all = null;
    $all ??= require __DIR__ . '/making.php';
    return $all[$p['slug']] ?? null;
}

/** 15 becomes "15 minutes" and 240 becomes "4 hours". */
function time_label(int $minutes): string
{
    return $minutes < 120 ? $minutes . ' minutes' : round($minutes / 60, 1) . ' hours';
}

function mix_attributes(string $kind, array $scenes): string
{
    return 'data-mix="assets/js/mix.js?v=' . filemtime(__DIR__ . '/../assets/js/mix.js') . '" data-kind="' . e($kind) . '" data-scenes="' . e(json_encode($scenes)) . '"';
}

function product_image(array $p): string
{
    $file = $p['image'] ?? '';
    return $file !== '' && is_file(__DIR__ . '/../assets/img/products/' . $file) ? 'assets/img/products/' . $file : 'assets/img/no-image.svg';
}

/** Lists the smaller versions of a picture, when there are any, so a phone can pick the right one. */
function picture_set(string $file): string
{
    $set = '';
    foreach ([512, 768] as $width) {
        $small = preg_replace('/\.webp$/', "-$width.webp", $file);
        if ($small !== $file && is_file(__DIR__ . '/../' . $small)) $set .= "$small {$width}w, ";
    }
    return $set . $file . ' 1024w';
}

function picture(string $file, string $alt, string $sizes, string $more = 'loading="lazy"'): string
{
    return '<img src="' . e($file) . '" srcset="' . e(picture_set($file)) . '" sizes="' . $sizes . '" alt="' . e($alt) . '" width="1024" height="1024" ' . $more . '>';
}

/** Splits text saved one per line, such as "Dal: Stir it in" or "Question?|Answer". */
function pairs(?string $text, string $between): array
{
    $pairs = [];
    foreach (preg_split('/\R/', trim((string) $text)) as $line) {
        $parts = array_map('trim', explode($between, $line, 2));
        if (count($parts) === 2 && $parts[0] !== '' && $parts[1] !== '') $pairs[] = $parts;
    }
    return $pairs;
}

function wishlist_ids(): array
{
    static $ids = null;
    return $ids ??= user()
        ? array_map('intval', run('SELECT product_id FROM wishlist WHERE user_id = ?', [user()['id']])->fetchAll(PDO::FETCH_COLUMN))
        : array_map('intval', $_SESSION['wishlist'] ?? []);
}

/* ---------- Cart. The session keeps size id => how many. ---------- */

function cart_count(): int
{
    return array_sum($_SESSION['cart'] ?? []);
}

/** Reads prices and stock from the database every time, so nobody can change a price in the browser. */
function cart(): array
{
    global $config;
    $items = [];
    $wanted = $_SESSION['cart'] ?? [];
    if ($wanted) {
        $marks = implode(',', array_fill(0, count($wanted), '?'));
        $rows = run("SELECT s.id AS size_id, s.grams, s.price, s.stock, p.* , s.id AS size_id
            FROM product_sizes s JOIN products p ON p.id = s.product_id WHERE p.active = 1 AND s.id IN ($marks)", array_keys($wanted))->fetchAll();
        $found = array_column($rows, null, 'size_id');
        foreach ($wanted as $id => $quantity) {
            $row = $found[$id] ?? null;
            $quantity = min($quantity, (int) ($row['stock'] ?? 0));
            if ($quantity < 1) {
                unset($_SESSION['cart'][$id]);
                flash(($row['name'] ?? 'An item') . ' is sold out, so it was taken out of your cart.', 'bad');
                continue;
            }
            $_SESSION['cart'][$id] = $quantity;
            $items[] = $row + ['quantity' => $quantity, 'line' => $row['price'] * $quantity];
        }
    }
    $subtotal = array_sum(array_column($items, 'line'));
    $discount = 0.0;
    $coupon = null;
    if ($items && !empty($_SESSION['coupon'])) {
        $row = run('SELECT * FROM coupons WHERE code = ? AND active = 1', [$_SESSION['coupon']])->fetch();
        if ($row && $subtotal >= $row['min_total']) {
            $coupon = $row['code'];
            $discount = min($subtotal, $row['kind'] === 'percent' ? round($subtotal * $row['amount'] / 100, 2) : (float) $row['amount']);
        }
    }
    $after = $subtotal - $discount;
    $delivery = !$items || $after >= $config['free_delivery_from'] ? 0.0 : (float) $config['delivery_fee'];
    return [
        'items' => $items, 'count' => array_sum(array_column($items, 'quantity')),
        'subtotal' => $subtotal, 'discount' => $discount, 'coupon' => $coupon,
        'delivery' => $delivery, 'total' => $after + $delivery,
        'left_for_free' => max(0, $config['free_delivery_from'] - $after),
        'progress' => min(100, round($after / $config['free_delivery_from'] * 100)),
    ];
}

/** The order with this number, but only for the person who placed it, or an admin. */
function my_order(string $number): ?array
{
    $order = run('SELECT * FROM orders WHERE number = ?', [$number])->fetch();
    $mine = $order && (in_array($number, $_SESSION['my_orders'] ?? [], true) || (user() && ($order['user_id'] === user()['id'] || user()['is_admin'])));
    return $mine ? $order : null;
}

/** Returns an error message, or null if it worked. */
function cart_add(int $size_id, int $quantity): ?string
{
    $row = run('SELECT s.stock, s.grams, p.name FROM product_sizes s JOIN products p ON p.id = s.product_id WHERE s.id = ? AND p.active = 1', [$size_id])->fetch();
    if (!$row) return 'That product is no longer available.';
    if ($row['stock'] < 1) return $row['name'] . ' ' . size_label($row['grams']) . ' is sold out.';
    $now = $_SESSION['cart'][$size_id] ?? 0;
    $new = min($now + max(1, $quantity), 20, (int) $row['stock']);
    $_SESSION['cart'][$size_id] = $new;
    return $new === $now ? 'You already have the most we can send of ' . $row['name'] . '.' : null;
}

/* ---------- Search engines and analytics ---------- */

/** The full address of a page, for search engines and shared links. */
function site_url(string $path = ''): string
{
    $https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    $folder = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');
    $host = $_SERVER['HTTP_HOST'] ?? '';
    if (!preg_match('/^[a-z0-9.-]+(:\d+)?$/i', $host)) $host = 'localhost';
    return ($https ? 'https://' : 'http://') . $host . $folder . '/' . $path;
}

function json_in_page(array $data): string
{
    return json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
}

function faq_schema(array $faq): array
{
    return ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => array_map(fn($pair) => ['@type' => 'Question', 'name' => $pair[0], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $pair[1]]], $faq)];
}

/** The path to a page, such as All herbs > Hair > Amla. Each step is [name, address or null]. */
function crumbs_schema(array $steps): array
{
    return ['@type' => 'BreadcrumbList', 'itemListElement' => array_map(fn($step, $i) => array_filter(['@type' => 'ListItem', 'position' => $i + 1, 'name' => $step[0], 'item' => $step[1] === null ? null : site_url($step[1])]), $steps, array_keys($steps))];
}

/** One product line in the shape Google Analytics expects. */
function ga_item(array $item, int $quantity = 1): array
{
    return ['item_id' => $item['slug'] ?? '', 'item_name' => $item['name'], 'item_variant' => size_label($item['grams']), 'price' => (float) $item['price'], 'quantity' => $quantity];
}

/** Leaves a sales event in the page for app.js to send. Does nothing until a GA4 ID is set. */
function track(string $event, float $value, array $items, array $more = []): string
{
    global $config;
    if ($config['ga4_id'] === '') return '';
    return '<script type="application/json" data-track="' . e($event) . '">' . json_in_page(['currency' => 'INR', 'value' => $value, 'items' => $items] + $more) . '</script>';
}

function part(string $file, array $with = []): string
{
    extract($with);
    ob_start();
    require __DIR__ . '/' . $file . '.php';
    return ob_get_clean();
}
