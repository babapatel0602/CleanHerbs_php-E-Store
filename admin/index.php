<?php
require __DIR__ . '/start.php';
$sum = run("SELECT COUNT(*) AS orders, COALESCE(SUM(total - refunded), 0) AS sales, COALESCE(AVG(total - refunded), 0) AS average FROM orders WHERE status <> 'Cancelled' AND created_at > NOW() - INTERVAL 30 DAY")->fetch();
$customers = run('SELECT COUNT(DISTINCT email) FROM orders')->fetchColumn();
$by_day = run("SELECT DATE(created_at) AS day, SUM(total - refunded) AS sales FROM orders WHERE status <> 'Cancelled' AND created_at >= CURDATE() - INTERVAL 13 DAY GROUP BY day")->fetchAll(PDO::FETCH_KEY_PAIR);
$days = [];
for ($i = 13; $i >= 0; $i--) { $day = date('Y-m-d', strtotime("-$i day")); $days[$day] = (float) ($by_day[$day] ?? 0); }
$top_day = max(1, max($days));
$best = run("SELECT i.name, SUM(i.quantity) AS packs, SUM(i.quantity * i.price) AS sales, p.color_pigment FROM order_items i JOIN orders o ON o.id = i.order_id LEFT JOIN products p ON p.id = i.product_id WHERE o.status <> 'Cancelled' GROUP BY i.name, p.color_pigment ORDER BY sales DESC LIMIT 5")->fetchAll();
$low = run('SELECT p.id, p.name, s.grams, s.stock FROM product_sizes s JOIN products p ON p.id = s.product_id WHERE p.active = 1 AND s.stock <= 5 ORDER BY s.stock, p.name LIMIT 8')->fetchAll();
$latest = run('SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT 6')->fetchAll();
admin_head('Overview');
?>
<h1>Overview</h1>
<dl class="figures"><div><dt>Sales, last 30 days</dt><dd><?= money($sum['sales']) ?></dd></div><div><dt>Orders, last 30 days</dt><dd><?= $sum['orders'] ?></dd></div><div><dt>Average order</dt><dd><?= money(round($sum['average'])) ?></dd></div><div><dt>Customers so far</dt><dd><?= $customers ?></dd></div></dl>
<section><h2>Sales each day, last 14 days</h2>
  <div class="bars" role="img" aria-label="Sales each day. Highest day: <?= money($top_day === 1 ? 0 : $top_day) ?>"><?php foreach ($days as $day => $sales): ?><div title="<?= date('j M', strtotime($day)) ?>: <?= money($sales) ?>"><i style="height:<?= round($sales / $top_day * 100, 1) ?>%"></i><span><?= date('j', strtotime($day)) ?></span></div><?php endforeach ?></div>
  <p class="soft">Highest day: <?= money($top_day === 1 ? 0 : $top_day) ?></p></section>
<div class="cols">
  <section><h2>Best sellers</h2><?php if (!$best): ?><p class="soft">No sales yet.</p><?php endif ?><ul class="rows"><?php foreach ($best as $row): ?><li><span><i class="dot" style="background:<?= e($row['color_pigment'] ?? '#999') ?>"></i><?= e($row['name']) ?></span><span><?= $row['packs'] ?> sold</span><b><?= money($row['sales']) ?></b></li><?php endforeach ?></ul></section>
  <section><h2>Running low</h2><?php if (!$low): ?><p class="soft">Everything has more than 5 in stock.</p><?php endif ?><ul class="rows"><?php foreach ($low as $row): ?><li><a href="product.php?id=<?= $row['id'] ?>"><?= e($row['name']) ?>, <?= size_label($row['grams']) ?></a><b><?= $row['stock'] ? $row['stock'] . ' left' : 'Sold out' ?></b></li><?php endforeach ?></ul></section>
</div>
<section><h2>Latest orders</h2><?php if (!$latest): ?><p class="soft">Orders will show here.</p><?php else: ?><div class="scroll"><table><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th class="num">Total</th></tr></thead><tbody><?php foreach ($latest as $order): ?><tr><td><a href="order.php?id=<?= $order['id'] ?>"><?= e($order['number']) ?></a></td><td><?= e($order['name']) ?></td><td><?= date('j M, g:i a', strtotime($order['created_at'])) ?></td><td><?= tag($order['status']) ?></td><td class="num"><?= money($order['total']) ?></td></tr><?php endforeach ?></tbody></table></div><?php endif ?></section>
<?php admin_foot();
