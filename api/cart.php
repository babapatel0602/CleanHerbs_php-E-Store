<?php
// Every change to the cart comes here. Works with and without JavaScript.
require __DIR__ . '/../includes/functions.php';

$error = null;
$added = [];
$said = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $size = (int) posted('size');
    switch (posted('do')) {
        case 'add':
            $error = cart_add($size, (int) posted('quantity') ?: 1);
            $said = 'Added to your cart.';
            if (!$error) $added[$size] = (int) posted('quantity') ?: 1;
            break;
        case 'set':
            $quantity = min(20, (int) posted('quantity'));
            if (isset($_SESSION['cart'][$size])) {
                if ($quantity < 1) unset($_SESSION['cart'][$size]);
                else $_SESSION['cart'][$size] = $quantity; // cart() trims it to what is in stock
            }
            break;
        case 'bundle':
            $set = SETS[posted('set')] ?? (require __DIR__ . '/../includes/recipes.php')[posted('set')] ?? null;
            if (!$set) { $error = 'That set is not available.'; break; }
            $marks = implode(',', array_fill(0, count($set['herbs']), '?'));
            $ids = run("SELECT s.id FROM product_sizes s JOIN products p ON p.id = s.product_id WHERE s.grams = 100 AND p.slug IN ($marks)", $set['herbs'])->fetchAll(PDO::FETCH_COLUMN);
            foreach ($ids as $id) $error = cart_add((int) $id, 1) ?? $error;
            $added = array_fill_keys($ids, 1);
            $said = 'Added to your cart.';
            break;
        case 'again': // everything from an earlier order, at today's prices
            $order = my_order(posted('number', 9));
            if (!$order) { $error = 'That order is not here.'; break; }
            $problems = [];
            foreach (run('SELECT * FROM order_items WHERE order_id = ? ORDER BY id', [$order['id']])->fetchAll() as $item) {
                $problem = $item['size_id'] ? cart_add((int) $item['size_id'], (int) $item['quantity']) : $item['name'] . ' is no longer in the shop.';
                if ($problem) $problems[] = $problem; else $added[$item['size_id']] = (int) $item['quantity'];
            }
            $error = $problems ? implode(' ', $problems) : null;
            $said = 'Added to your cart.';
            break;
        case 'coupon':
            $code = strtoupper(posted('code', 30));
            unset($_SESSION['coupon']);
            if ($code === '') break;
            if (too_many('coupon', 15, 15)) { $error = 'Too many tries. Please wait 15 minutes.'; break; }
            $row = run('SELECT * FROM coupons WHERE code = ? AND active = 1', [$code])->fetch();
            if (!$row) { count_try('coupon'); $error = 'That code does not work.'; }
            elseif (cart()['subtotal'] < $row['min_total']) $error = 'This code needs ' . money($row['min_total']) . ' or more in your cart.';
            else { $_SESSION['coupon'] = $row['code']; $said = 'Code applied.'; }
            break;
    }
}
$cart = cart();
if (wants_json()) {
    $notes = take_flashes();
    send_json(['error' => $error ?? ($notes[0]['text'] ?? null), 'said' => $said, 'count' => $cart['count'],
        'added' => array_values(array_map(fn($item) => ga_item($item, $added[$item['size_id']]), array_filter($cart['items'], fn($item) => isset($added[$item['size_id']])))),
         'total' => money($cart['total']), 'drawer' => part('cart-drawer', ['cart' => $cart])]);
}
if ($error) flash($error, 'bad');
go('../cart.php');
