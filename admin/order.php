<?php
require __DIR__ . '/start.php';
require __DIR__ . '/../includes/returns.php';
require __DIR__ . '/../includes/delivery.php';
$id = (int) asked('id');
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $new = posted('status');
    db()->beginTransaction();
    $now = run('SELECT status FROM orders WHERE id = ? FOR UPDATE', [$id])->fetchColumn();
    if ($now === 'Cancelled') flash('A cancelled order cannot be changed, because its stock has gone back on sale.', 'bad');
    elseif ($new === 'Cancelled' && return_of($id)) flash('This order has a return, so it cannot be cancelled.', 'bad');
    elseif (in_array($new, STATUSES, true) && $now && $new !== $now) {
        run('UPDATE orders SET status = ? WHERE id = ?', [$new, $id]);
        if ($new === 'Cancelled') run('UPDATE product_sizes s JOIN order_items i ON i.size_id = s.id SET s.stock = s.stock + i.quantity WHERE i.order_id = ?', [$id]);
        if (in_array($new, ['Packed', 'Shipped', 'Delivered'], true)) give_bill($id);
        if ($new === 'Delivered') run('UPDATE orders SET delivered_at = COALESCE(delivered_at, NOW()) WHERE id = ?', [$id]);
        flash('Order marked as ' . strtolower($new) . '.');
    }
    db()->commit();
    go('order.php?id=' . $id);
}
$order = run('SELECT * FROM orders WHERE id = ?', [$id])->fetch();
if (!$order) { flash('That order does not exist.', 'bad'); go('orders.php'); }
$items = run('SELECT * FROM order_items WHERE order_id = ?', [$id])->fetchAll();
$return = return_of($id);
admin_head('Order ' . $order['number']);
?>
<p><a href="orders.php">All orders</a></p><h1><?= e($order['number']) ?> <?= tag($order['status']) ?><?= is_late($order) ? ' ' . tag('Late') : '' ?></h1>
<div class="cols wide-left"><section><h2>Packs</h2><table><thead><tr><th>Herb</th><th>Size</th><th>Price</th><th>Packs</th><th class="num">Total</th></tr></thead><tbody><?php foreach ($items as $item): ?><tr><td><?= e($item['name']) ?></td><td><?= size_label($item['grams']) ?></td><td><?= money($item['price']) ?></td><td><?= $item['quantity'] ?></td><td class="num"><?= money($item['price'] * $item['quantity']) ?></td></tr><?php endforeach ?></tbody>
<tfoot><tr><td colspan="4">Items</td><td class="num"><?= money($order['subtotal']) ?></td></tr><?php if ($order['discount'] > 0): ?><tr><td colspan="4">Discount, <?= e($order['coupon']) ?></td><td class="num"><?= money(-$order['discount']) ?></td></tr><?php endif ?><tr><td colspan="4">Delivery</td><td class="num"><?= money($order['delivery']) ?></td></tr><tr><th colspan="4">Total</th><th class="num"><?= money($order['total']) ?></th></tr><?php if ($order['refunded'] > 0): ?><tr><td colspan="4">Refunded</td><td class="num"><?= money(-$order['refunded']) ?></td></tr><?php endif ?></tfoot></table></section>
<section><?php if ($order['status'] !== 'Cancelled'): ?><h2>Status</h2><form method="post" class="inline"><?= csrf_field() ?><select name="status" aria-label="Status"><?php foreach (STATUSES as $name): ?><option<?= $name === $order['status'] ? ' selected' : '' ?>><?= $name ?></option><?php endforeach ?></select><button class="button">Save</button></form><?php endif ?>
<h2>Deliver to</h2><p><?= e($order['name']) ?><br><?= e($order['address']) ?><br><?= e($order['city']) ?>, <?= e($order['state']) ?> <?= e($order['pincode']) ?></p><p><?= e($order['phone']) ?><br><?= e($order['email']) ?></p><?php if ($order['note'] !== ''): ?><h2>Note</h2><p><?= e($order['note']) ?></p><?php endif ?><h2>Payment</h2><p><?= $order['payment'] === 'cod' ? 'Cash on delivery' : 'Online payment (demo)' ?></p><?php if ($order['bill'] || $order['status'] !== 'Cancelled'): ?><h2>GST bill</h2><p><?php if ($order['bill']): ?><a href="../bill.php?number=<?= e($order['number']) ?>"><?= e($order['bill']) ?></a><?php else: ?>It is made when you mark the order as packed.<?php endif ?></p><?php endif ?><?php if ($return): ?><h2>Return</h2><p><a href="returns.php"><?= money($return['amount']) ?></a> <?= tag($return['status']) ?></p><?php endif ?><p class="soft">Placed <?= date('j F Y, g:i a', strtotime($order['created_at'])) ?><?= $order['expected_by'] ? '. Promised by ' . date('j F Y', strtotime($order['expected_by'])) : '' ?></p></section></div>
<?php admin_foot();
