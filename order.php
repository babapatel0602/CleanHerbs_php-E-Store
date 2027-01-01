<?php
require __DIR__ . '/includes/functions.php';
require __DIR__ . '/includes/returns.php';
require __DIR__ . '/includes/delivery.php';
$number = asked('number');
$order = my_order($number);
if (!$order) { flash('Enter the order number and email to see that order.', 'bad'); go('track.php'); }
if ($_SERVER['REQUEST_METHOD'] === 'POST' && posted('do') === 'cancel') {
    check_csrf();
    db()->beginTransaction();
    $now = run('SELECT status FROM orders WHERE id = ? FOR UPDATE', [$order['id']])->fetchColumn();
    if ($now === 'Placed') {
        run("UPDATE orders SET status = 'Cancelled' WHERE id = ?", [$order['id']]);
        run('UPDATE product_sizes s JOIN order_items i ON i.size_id = s.id SET s.stock = s.stock + i.quantity WHERE i.order_id = ?', [$order['id']]);
        flash('Your order is cancelled.');
    } else flash('This order can no longer be cancelled.', 'bad');
    db()->commit();
    go('order.php?number=' . $number);
}
$items = order_packs($order['id']);
$return = return_of($order['id']);
$steps = array_slice(STATUSES, 0, 4);
$at = array_search($order['status'], $steps, true);
$title = 'Order ' . $number;
require __DIR__ . '/includes/header.php';
?>
<?= isset($_GET['new']) ? track('purchase', (float) $order['total'], array_map(fn($item) => ga_item($item, (int) $item['quantity']), $items), ['transaction_id' => $number, 'shipping' => (float) $order['delivery'], 'coupon' => $order['coupon'] ?? '']) : '' ?>
<section class="plain">
  <h1><?= isset($_GET['new']) ? 'Thank you, ' . e(strtok($order['name'], ' ')) : 'Order ' . e($number) ?></h1>
  <p>Order <b><?= e($number) ?></b>, placed on <?= date('j F Y', strtotime($order['created_at'])) ?>.<?= isset($_GET['new']) ? ' Keep this number to track it.' : '' ?></p>
  <?php if ($order['expected_by'] && in_array($order['status'], ['Placed', 'Packed', 'Shipped'], true)): ?><p><?= is_late($order) ? 'Sorry, this is taking longer than we promised. It was expected by' : 'Expected by' ?> <b><?= date('l j F', strtotime($order['expected_by'])) ?></b>.</p><?php endif ?>
  <?php if ($order['status'] === 'Cancelled'): ?><p style="margin:2rem 0"><b>This order was cancelled.</b></p>
  <?php else: ?><ol class="steps"><?php foreach ($steps as $i => $step): ?><li class="<?= $i <= $at ? 'done' : '' ?>"<?= $i === $at ? ' aria-current="step"' : '' ?>><?= $step ?></li><?php endforeach ?></ol><?php endif ?>
  <div class="split">
    <div><ul class="lines"><?php foreach ($items as $item): ?><li<?= $item['slug'] ? ' style="' . e(colours($item)) . '"' : '' ?>><img src="<?= e(product_image($item)) ?>" alt="" width="96" height="96"><div><span class="line-name"><?= e($item['name']) ?></span><span class="soft"><?= size_label($item['grams']) ?>, <?= $item['quantity'] ?> <?= $item['quantity'] == 1 ? 'pack' : 'packs' ?></span><?php if ($order['status'] === 'Delivered' && $item['slug']): ?><br><a href="product.php?herb=<?= e($item['slug']) ?>#reviews">Write a review</a><?php endif ?></div><span class="line-price"><?= money($item['price'] * $item['quantity']) ?></span></li><?php endforeach ?></ul>
      <?php if ($return): ?><div class="return-box"><h2>Your return</h2><p><?= e(return_news($return)) ?></p><?php if ($return['answer'] !== ''): ?><p>Message from the shop: <?= nl2br(e($return['answer'])) ?></p><?php endif ?><p class="soft"><?= e(implode('; ', array_map('pack_line', $return['packs']))) ?>. <?= $return['status'] === 'Refused' ? 'You can send us a message if something is not clear.' : 'Refund: ' . money($return['amount']) . '.' ?></p></div><?php endif ?>
      <?php if ($order['bill'] || $order['status'] === 'Cancelled'): ?><div class="order-tools no-print"><form method="post" action="api/cart.php" data-cart><?= csrf_field() ?><input type="hidden" name="do" value="again"><input type="hidden" name="number" value="<?= e($number) ?>"><button class="button">Order again</button></form><?php if ($order['bill']): ?><a class="button outline" href="bill.php?number=<?= e($number) ?>">See the GST bill</a><?php endif ?><?php if (can_return($order)): ?><a class="button outline" href="return.php?number=<?= e($number) ?>">Return something</a><?php endif ?></div><p class="soft no-print">Ordering again uses today’s prices.</p>
      <?php else: ?><p class="soft no-print order-tools">Your GST bill will be ready when the order is packed.</p><?php endif ?></div>
    <aside class="summary"><h2>Summary</h2>
      <dl class="totals"><div><dt>Items</dt><dd><?= money($order['subtotal']) ?></dd></div><?php if ($order['discount'] > 0): ?><div><dt>Discount (<?= e($order['coupon']) ?>)</dt><dd><?= money(-$order['discount']) ?></dd></div><?php endif ?><div><dt>Delivery</dt><dd><?= $order['delivery'] > 0 ? money($order['delivery']) : 'Free' ?></dd></div><div class="grand"><dt>Total</dt><dd><?= money($order['total']) ?></dd></div><?php if ($order['refunded'] > 0): ?><div><dt>Refunded</dt><dd><?= money(-$order['refunded']) ?></dd></div><?php endif ?></dl>
      <p><b>Payment</b><br><?= $order['payment'] === 'cod' ? 'Cash on delivery' : 'Online payment (demo)' ?></p>
      <p style="margin-top:1rem"><b>Deliver to</b><br><?= e($order['name']) ?><br><?= e($order['address']) ?><br><?= e($order['city']) ?>, <?= e($order['state']) ?> <?= e($order['pincode']) ?><br><?= e($order['phone']) ?></p>
      <p class="no-print" style="margin-top:1.4rem"><button class="text" style="padding-left:0" data-print>Print</button></p>
      <?php if ($order['status'] === 'Placed'): ?><form method="post" class="no-print"><?= csrf_field() ?><input type="hidden" name="do" value="cancel"><button class="text" style="padding-left:0">Cancel this order</button></form><?php endif ?>
    </aside>
  </div>
</section>
<?php require __DIR__ . '/includes/footer.php' ?>
