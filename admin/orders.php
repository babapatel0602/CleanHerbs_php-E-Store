<?php
require __DIR__ . '/start.php';
require __DIR__ . '/../includes/delivery.php';
$status = in_array(asked('status'), STATUSES, true) ? asked('status') : '';
$q = asked('q');
$where = '1'; $values = [];
if ($status) { $where .= ' AND status = ?'; $values[] = $status; }
if ($q !== '') { $where .= ' AND (number LIKE ? OR name LIKE ? OR email LIKE ? OR phone LIKE ?)'; $like = '%' . addcslashes($q, '%_\\') . '%'; array_push($values, $like, $like, $like, $like); }
$per = 30;
$total = (int) run("SELECT COUNT(*) FROM orders WHERE $where", $values)->fetchColumn();
$sheet = max(1, min((int) (asked('page') ?: 1), max(1, (int) ceil($total / $per))));
$orders = run("SELECT * FROM orders WHERE $where ORDER BY created_at DESC, id DESC LIMIT $per OFFSET " . ($sheet - 1) * $per, $values)->fetchAll();
$link = fn(array $change) => 'orders.php?' . http_build_query(array_filter(array_merge(['status' => $status, 'q' => $q], $change)));
admin_head('Orders');
?>
<h1>Orders</h1>
<div class="tools"><nav class="tabs" aria-label="Status"><a href="<?= e($link(['status' => ''])) ?>"<?= $status === '' ? ' aria-current="true"' : '' ?>>All</a><?php foreach (STATUSES as $name): ?><a href="<?= e($link(['status' => $name])) ?>"<?= $name === $status ? ' aria-current="true"' : '' ?>><?= $name ?></a><?php endforeach ?></nav>
<form><input type="hidden" name="status" value="<?= e($status) ?>"><input type="search" name="q" value="<?= e($q) ?>" placeholder="Order, name, email or phone" aria-label="Search orders"></form></div>
<?php if (!$orders): ?><p class="soft">No orders here.</p><?php else: ?>
<div class="scroll"><table><thead><tr><th>Order</th><th>Customer</th><th>City</th><th>Date</th><th>Status</th><th class="num">Total</th></tr></thead><tbody><?php foreach ($orders as $order): ?><tr><td><a href="order.php?id=<?= $order['id'] ?>"><?= e($order['number']) ?></a></td><td><?= e($order['name']) ?></td><td><?= e($order['city']) ?></td><td><?= date('j M Y', strtotime($order['created_at'])) ?></td><td><?= tag($order['status']) ?><?= is_late($order) ? ' ' . tag('Late') : '' ?></td><td class="num"><?= money($order['total']) ?></td></tr><?php endforeach ?></tbody></table></div>
<p class="pages"><?php if ($sheet > 1): ?><a href="<?= e($link(['page' => $sheet - 1])) ?>">Newer</a><?php endif ?> <?php if ($sheet * $per < $total): ?><a href="<?= e($link(['page' => $sheet + 1])) ?>">Older</a><?php endif ?></p><?php endif; admin_foot();
