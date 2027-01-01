<?php
require __DIR__ . '/includes/functions.php';
require __DIR__ . '/includes/returns.php';
$order = my_order(asked('number'));
if (!$order) { flash('Enter the order number and email to see that order.', 'bad'); go('track.php'); }
$back = 'order.php?number=' . $order['number'];
if (!can_return($order)) { flash('This order cannot be returned here. Please send us a message.', 'bad'); go($back); }
$items = order_packs($order['id']);
$picked = array_fill(0, count($items), 0);
$reason = '';
$note = '';
$errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    foreach ($items as $i => $item) $picked[$i] = max(0, min((int) $item['quantity'], (int) (is_string($_POST['packs'][$i] ?? null) ? $_POST['packs'][$i] : 0)));
    $reason = posted('reason', 10);
    $note = posted('note', 500);
    if (!array_sum($picked)) $errors['packs'] = 'Choose at least one pack.';
    if (!isset(RETURN_REASONS[$reason])) $errors['reason'] = 'Choose what went wrong.';
    if (!$errors) {
        db()->beginTransaction();
        run('SELECT id FROM orders WHERE id = ? FOR UPDATE', [$order['id']]); // two quick clicks must not make two returns
        if (can_return($order)) {
            run('INSERT INTO order_returns (order_id, reason, note, amount) VALUES (?, ?, ?, ?)', [$order['id'], $reason, $note, refund_for($order, $items, $picked) / 100]);
            $id = (int) db()->lastInsertId();
            foreach ($items as $i => $item) if ($picked[$i]) run('INSERT INTO return_items (return_id, item_id, quantity) VALUES (?, ?, ?)', [$id, $item['id'], $picked[$i]]);
            flash('We have your request.');
        }
        db()->commit();
        go($back);
    }
}
$title = 'Return something';
require __DIR__ . '/includes/header.php';
?>
<section class="plain"><h1>Return something</h1>
  <p>Order <b><?= e($order['number']) ?></b>. Opened pouches cannot come back, because they are food and skin care. If something went wrong, tell us here.</p>
  <form method="post" class="form return-form" novalidate><?= csrf_field() ?>
    <h2>Which packs?</h2><?php if (isset($errors['packs'])): ?><p class="error" role="alert"><?= e($errors['packs']) ?></p><?php endif ?>
    <ul class="lines"><?php foreach ($items as $i => $item): ?><li<?= $item['slug'] ? ' style="' . e(colours($item)) . '"' : '' ?>><img src="<?= e(product_image($item)) ?>" alt="" width="96" height="96"><div><span class="line-name"><?= e($item['name']) ?></span><span class="soft"><?= size_label($item['grams']) ?></span></div><select name="packs[<?= $i ?>]" aria-label="Packs of <?= e($item['name']) ?> to return"><?php for ($n = 0; $n <= $item['quantity']; $n++): ?><option value="<?= $n ?>"<?= $n === $picked[$i] ? ' selected' : '' ?>><?= $n === 0 ? 'Keep' : $n . ' of ' . $item['quantity'] ?></option><?php endfor ?></select></li><?php endforeach ?></ul>
    <h2>What went wrong?</h2><?php if (isset($errors['reason'])): ?><p class="error" role="alert"><?= e($errors['reason']) ?></p><?php endif ?>
    <?php foreach (RETURN_REASONS as $key => $label): ?><label class="pick"><input type="radio" name="reason" value="<?= $key ?>"<?= $key === $reason ? ' checked' : '' ?>><span><b><?= $label ?></b></span></label><?php endforeach ?>
    <label>Anything else? (optional)<textarea name="note" rows="3" maxlength="500"><?= e($note) ?></textarea></label>
    <p class="soft">You get back what you paid for these packs. If the whole order comes back, you also get the delivery charge.</p>
    <div class="order-tools"><button class="button">Ask for a return</button><a class="button outline" href="<?= e($back) ?>">Go back</a></div>
  </form></section>
<?php require __DIR__ . '/includes/footer.php' ?>
