<?php
// Every admin page loads this first. Nobody else gets past it.
require __DIR__ . '/../includes/functions.php';
if (!user() || !user()['is_admin']) { flash('Please log in as an admin.', 'bad'); go('../login.php'); }
if ($_SERVER['REQUEST_METHOD'] === 'POST') check_csrf();

function admin_head(string $title): void
{
    $links = ['index' => 'Overview', 'orders' => 'Orders', 'returns' => 'Returns', 'products' => 'Products', 'reviews' => 'Reviews', 'coupons' => 'Discount codes', 'messages' => 'Messages'];
    $here = ['order' => 'orders', 'product' => 'products'][basename($_SERVER['PHP_SELF'], '.php')] ?? basename($_SERVER['PHP_SELF'], '.php');
    $waiting = run("SELECT (SELECT COUNT(*) FROM orders WHERE status = 'Placed') AS orders, (SELECT COUNT(*) FROM order_returns WHERE status IN ('Asked', 'Approved')) AS returns, (SELECT COUNT(*) FROM reviews WHERE status = 'waiting') AS reviews, (SELECT COUNT(*) FROM messages WHERE done = 0) AS messages")->fetch();
    ?>
<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title><?= e($title) ?> | Clean Herbs admin</title>
<meta name="robots" content="noindex"><link rel="icon" href="../assets/img/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../assets/css/fonts.css?v=<?= filemtime(__DIR__ . '/../assets/css/fonts.css') ?>"><link rel="stylesheet" href="../assets/css/admin.css?v=<?= filemtime(__DIR__ . '/../assets/css/admin.css') ?>"></head>
<body><aside><a class="logo" href="index.php">Clean Herbs</a><nav aria-label="Admin"><?php foreach ($links as $file => $label): ?><a href="<?= $file ?>.php"<?= $file === $here ? ' aria-current="page"' : '' ?>><?= $label ?><?php if (!empty($waiting[$file])): ?><b><?= $waiting[$file] ?></b><?php endif ?></a><?php endforeach ?></nav>
<div class="aside-foot"><a href="../index.php">View shop</a><form method="post" action="../logout.php"><?= csrf_field() ?><button>Log out</button></form></div></aside>
<main><?php foreach (take_flashes() as $flash): ?><p class="note <?= e($flash['kind']) ?>" role="status"><?= e($flash['text']) ?></p><?php endforeach ?>
<?php
}
function admin_foot(): void { echo '</main></body></html>'; }
function tag(string $status): string { return '<span class="tag ' . strtolower($status) . '">' . e($status) . '</span>'; }
