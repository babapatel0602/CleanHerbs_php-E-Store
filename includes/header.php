<?php
// Uses: $title, and if wanted $about (search description), $page (css class), $vars (colours),
// $seo_title (title for Google), $address (the main address of this page), $picture (for shared links)
// and $schema (facts for Google)
$flashes = take_flashes();
$cart_count = cart_count();
$here = basename($_SERVER['PHP_SELF'], '.php');
// Shared links use a wide JPG made from the page's picture, because every app can show it.
$share = 'assets/img/powders.webp';
foreach ([basename($picture ?? '', '.webp'), basename($picture ?? '', '.webp') . '-wide', 'powders-wide'] as $name) {
    if (is_file(__DIR__ . "/../assets/img/share/$name.jpg")) { $share = "assets/img/share/$name.jpg"; break; }
}
$private = in_array($here, ['cart', 'checkout', 'order', 'bill', 'return', 'account', 'login', 'register', 'track', 'wishlist', '404'], true);
$address ??= $here === 'index' ? '' : $here . '.php';
$about ??= 'Single-herb Ayurvedic powders for hair, skin and daily wellness.';
$need_now = $here === 'shop' ? asked('need') : '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e(($seo_title ?? $title) . ' | Clean Herbs') ?></title>
<meta name="description" content="<?= e($about) ?>">
<meta name="csrf" content="<?= csrf_token() ?>">
<meta name="theme-color" content="#1B2415">
<?php if ($private || http_response_code() === 404): ?><meta name="robots" content="noindex">
<?php else: ?><link rel="canonical" href="<?= e(site_url($address)) ?>">
<meta property="og:type" content="website"><meta property="og:site_name" content="Clean Herbs"><meta property="og:title" content="<?= e($seo_title ?? $title) ?>"><meta property="og:description" content="<?= e($about) ?>">
<meta property="og:url" content="<?= e(site_url($address)) ?>"><meta property="og:image" content="<?= e(site_url($share)) ?>"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<?php endif; if (!empty($schema)): ?><script type="application/ld+json"><?= json_in_page($schema) ?></script>
<?php endif; if (preg_match('/^G-[A-Z0-9]+$/', $config['ga4_id'])): ?><script async src="https://www.googletagmanager.com/gtag/js?id=<?= $config['ga4_id'] ?>"></script>
<script nonce="<?= nonce() ?>">window.dataLayer = window.dataLayer || []; function gtag() { dataLayer.push(arguments); } gtag('js', new Date()); gtag('config', '<?= $config['ga4_id'] ?>');</script>
<?php endif ?>
<link rel="icon" href="assets/img/icon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/rozha-one-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/mukta-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/fonts.css?v=<?= filemtime(__DIR__ . '/../assets/css/fonts.css') ?>">
<link rel="stylesheet" href="assets/css/style.css?v=<?= filemtime(__DIR__ . '/../assets/css/style.css') ?>">
<script src="assets/js/app.js?v=<?= filemtime(__DIR__ . '/../assets/js/app.js') ?>" defer></script>
</head>
<body class="<?= e($page ?? '') ?>"<?= isset($vars) ? ' style="' . e($vars) . '"' : '' ?>>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="logo" href="index.php">Clean Herbs</a>
  <nav class="top-nav" aria-label="Main">
    <a href="shop.php"<?= $here === 'shop' && $need_now === '' ? ' aria-current="page"' : '' ?>>All herbs</a>
    <?php foreach (NEEDS as $key => $label): ?>
    <a href="shop.php?need=<?= $key ?>"<?= $need_now === $key ? ' aria-current="page"' : '' ?>><?= $label ?></a>
    <?php endforeach ?>
    <a href="finder.php"<?= $here === 'finder' ? ' aria-current="page"' : '' ?>>Herb finder</a>
    <a href="recipes.php"<?= in_array($here, ['recipes', 'recipe'], true) ? ' aria-current="page"' : '' ?>>Recipes</a>
    <a href="guides.php"<?= in_array($here, ['guides', 'guide'], true) ? ' aria-current="page"' : '' ?>>Guides</a>
    <a href="about.php"<?= $here === 'about' ? ' aria-current="page"' : '' ?>>About</a>
  </nav>
  <div class="top-tools">
    <button type="button" data-open="search" aria-label="Search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/></svg></button>
    <a href="<?= user() ? 'account.php' : 'login.php' ?>" aria-label="<?= user() ? 'Your account' : 'Log in' ?>"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/></svg></a>
    <a href="cart.php" class="cart-link" data-open="cart" aria-label="Cart"><svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg><span class="count" data-count<?= $cart_count ? '' : ' hidden' ?>><?= $cart_count ?></span></a>
    <button type="button" class="menu-button" data-open="menu" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M3 8h18M3 16h18"/></svg></button>
  </div>
</header>

<dialog class="sheet" id="menu" aria-label="Menu">
  <button type="button" class="close" data-close aria-label="Close menu">&times;</button>
  <nav aria-label="Menu">
    <a href="shop.php">All herbs</a>
    <?php foreach (NEEDS as $key => $label): ?><a href="shop.php?need=<?= $key ?>"><?= $label ?></a><?php endforeach ?>
    <a href="finder.php">Herb finder</a>
    <a href="recipes.php">Recipes</a>
    <a href="guides.php">Guides</a>
    <a href="wishlist.php">Wishlist</a>
    <a href="track.php">Track an order</a>
    <a href="about.php">About</a>
  </nav>
</dialog>

<dialog class="search" id="search" aria-label="Search">
  <form action="shop.php" role="search">
    <label class="sr" for="q">Search herbs</label>
    <input id="q" name="q" type="search" placeholder="Search herbs, in English or हिन्दी" autocomplete="off" maxlength="60">
    <button type="button" class="close" data-close aria-label="Close search">&times;</button>
  </form>
  <div class="search-results" aria-live="polite"></div>
</dialog>

<dialog class="sheet" id="cart" aria-label="Your cart"><div data-drawer></div></dialog>

<div class="toasts" aria-live="polite">
  <?php foreach ($flashes as $flash): ?><p class="toast <?= e($flash['kind']) ?>"><?= e($flash['text']) ?></p><?php endforeach ?>
</div>
<main id="main">
