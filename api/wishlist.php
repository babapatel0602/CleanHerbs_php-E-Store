<?php
require __DIR__ . '/../includes/functions.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') go('../wishlist.php');
check_csrf();
$product = (int) posted('product');
if (!run('SELECT id FROM products WHERE id = ? AND active = 1', [$product])->fetch()) send_json(['error' => 'That product is no longer available.'], 404);
$saved = in_array($product, wishlist_ids(), true);
if (user()) {
    run($saved ? 'DELETE FROM wishlist WHERE user_id = ? AND product_id = ?' : 'INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)', [user()['id'], $product]);
} else {
    $list = $_SESSION['wishlist'] ?? [];
    $_SESSION['wishlist'] = $saved ? array_values(array_diff($list, [$product])) : [...$list, $product];
}
if (wants_json()) send_json(['saved' => !$saved]);
go('../wishlist.php');
