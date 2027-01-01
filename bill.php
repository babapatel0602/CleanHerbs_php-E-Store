<?php
require __DIR__ . '/includes/functions.php';
require __DIR__ . '/includes/bill.php';
$order = my_order(asked('number'));
if (!$order) { flash('Enter the order number and email to see that order.', 'bad'); go('track.php'); }
if (!$order['bill']) { flash('The bill is made when the order is packed.', 'bad'); go('order.php?number=' . $order['number']); }
$lines = bill_lines($order, run('SELECT i.*, p.slug FROM order_items i LEFT JOIN products p ON p.id = i.product_id WHERE i.order_id = ? ORDER BY i.id', [$order['id']])->fetchAll());
$sum = fn(string $what) => array_sum(array_column($lines, $what));
$rupees = fn(int $paise) => money($paise / 100);
$rate = $config['gst_rate'];
$own_state = $order['state'] === $config['shop_state'];
$title = 'Bill ' . $order['bill'];
require __DIR__ . '/includes/header.php';
?>
<section class="plain bill">
  <p class="no-print bill-tools"><a href="order.php?number=<?= e($order['number']) ?>">Back to the order</a><button class="button" data-print>Print or save as PDF</button></p>
  <?php if ($order['status'] === 'Cancelled'): ?><p><b>This order was cancelled.</b></p><?php endif ?>
  <div class="bill-head"><div><p class="logo">Clean Herbs</p><p><?= e($config['shop_address']) ?><br><?= e($config['shop_state']) ?> (<?= STATE_CODES[$config['shop_state']] ?>) <?= e($config['shop_pincode']) ?><br>GSTIN <?= e($config['gstin']) ?></p></div>
    <div><h1>Tax invoice</h1><p>Bill <b><?= e($order['bill']) ?></b><br>Date <?= date('j F Y', strtotime($order['billed_at'])) ?><br>Order <?= e($order['number']) ?></p></div></div>
  <div class="bill-head"><div><h2>Bill and deliver to</h2><p><?= e($order['name']) ?><br><?= e($order['address']) ?><br><?= e($order['city']) ?>, <?= e($order['state']) ?> <?= e($order['pincode']) ?><br><?= e($order['phone']) ?></p></div>
    <div><h2>Place of supply</h2><p><?= e($order['state']) ?> (<?= STATE_CODES[$order['state']] ?? '' ?>)</p><h2>Payment</h2><p><?= $order['payment'] === 'cod' ? 'Cash on delivery' : 'Online payment (demo)' ?></p></div></div>
  <div class="scroll"><table class="table"><thead><tr><th>Item</th><th>HSN</th><th class="num">Packs</th><th class="num">Price</th><?php if ($order['discount'] > 0): ?><th class="num">Discount</th><?php endif ?><th class="num">Before GST</th><th class="num">GST <?= $rate ?>%</th><th class="num">Total</th></tr></thead>
    <tbody><?php foreach ($lines as $line): ?><tr><td><?= e($line['name']) ?></td><td><?= e($line['hsn']) ?></td><td class="num"><?= $line['quantity'] ?></td><td class="num"><?= $rupees($line['price']) ?></td><?php if ($order['discount'] > 0): ?><td class="num"><?= $rupees($line['off']) ?></td><?php endif ?><td class="num"><?= $rupees($line['before']) ?></td><td class="num"><?= $rupees($line['tax']) ?></td><td class="num"><?= $rupees($line['total']) ?></td></tr><?php endforeach ?></tbody></table></div>
  <div class="bill-sum"><p><b>In words</b><br><?= in_words($sum('total')) ?></p>
    <dl class="totals"><div><dt>Before GST</dt><dd><?= $rupees($sum('before')) ?></dd></div><?php if ($own_state): ?><div><dt>CGST <?= $rate / 2 ?>%</dt><dd><?= $rupees(intdiv($sum('tax'), 2)) ?></dd></div><div><dt>SGST <?= $rate / 2 ?>%</dt><dd><?= $rupees(intdiv($sum('tax'), 2)) ?></dd></div><?php else: ?><div><dt>IGST <?= $rate ?>%</dt><dd><?= $rupees($sum('tax')) ?></dd></div><?php endif ?><div class="grand"><dt>Total</dt><dd><?= $rupees($sum('total')) ?></dd></div></dl></div>
  <?php if ($order['refunded'] > 0): ?><p><?= money($order['refunded']) ?> of this bill was refunded.</p><?php endif ?>
  <p class="soft">This is a sample bill from a demo shop. The GST number is not real, and this is not a valid tax invoice.</p>
</section>
<?php require __DIR__ . '/includes/footer.php' ?>
