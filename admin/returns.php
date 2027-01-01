<?php
require __DIR__ . '/start.php';
require __DIR__ . '/../includes/returns.php';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $new = posted('status');
    $answer = posted('answer', 500);
    db()->beginTransaction();
    $return = run('SELECT * FROM order_returns WHERE id = ? FOR UPDATE', [(int) posted('id')])->fetch();
    $now = $return['status'] ?? '';
    if ($now === 'Asked' && $new === 'Refused' && $answer === '') flash('Write a message, so the customer knows why.', 'bad');
    elseif ($now === 'Asked' && in_array($new, ['Approved', 'Refused'], true)) {
        run('UPDATE order_returns SET status = ?, answer = ?, answered_at = NOW() WHERE id = ?', [$new, $answer, $return['id']]);
        flash($new === 'Approved' ? 'The return is approved. Refund it when the packs are back.' : 'The return is refused, and the customer can read your message.');
    } elseif ($now === 'Approved' && $new === 'Refunded') {
        run("UPDATE order_returns SET status = 'Refunded', refunded_at = NOW() WHERE id = ?", [$return['id']]);
        run('UPDATE orders SET refunded = ? WHERE id = ?', [$return['amount'], $return['order_id']]);
        if (isset($_POST['restock'])) run('UPDATE product_sizes s JOIN order_items i ON i.size_id = s.id JOIN return_items r ON r.item_id = i.id SET s.stock = s.stock + r.quantity WHERE r.return_id = ?', [$return['id']]);
        flash(money($return['amount']) . ' is marked as refunded.' . (isset($_POST['restock']) ? ' The packs are back on sale.' : ''));
    }
    db()->commit();
    go('returns.php');
}
$list = run("SELECT r.*, o.number, o.name, o.payment FROM order_returns r JOIN orders o ON o.id = r.order_id ORDER BY FIELD(r.status, 'Asked', 'Approved', 'Refunded', 'Refused'), r.id DESC LIMIT 100")->fetchAll();
admin_head('Returns');
?>
<h1>Returns</h1><?php if (!$list): ?><p class="soft">When a customer asks to return something, it shows here.</p><?php endif ?>
<?php foreach ($list as $r): ?><article class="item"><div><p><b><a href="order.php?id=<?= $r['order_id'] ?>"><?= e($r['number']) ?></a>, <?= e($r['name']) ?></b> <?= tag($r['status']) ?></p>
  <p><?= RETURN_REASONS[$r['reason']] ?>: <?= e(implode('; ', array_map('pack_line', return_of($r['order_id'])['packs']))) ?>.</p><?php if ($r['note'] !== ''): ?><p>“<?= nl2br(e($r['note'])) ?>”</p><?php endif ?><?php if ($r['answer'] !== ''): ?><p>Your message: <?= nl2br(e($r['answer'])) ?></p><?php endif ?>
  <p class="soft">Asked on <?= date('j M Y', strtotime($r['created_at'])) ?>. Refund <?= money($r['amount']) ?><?= $r['refunded_at'] ? ', paid on ' . date('j M Y', strtotime($r['refunded_at'])) : '' ?>. <?= $r['payment'] === 'cod' ? 'They paid cash on delivery.' : 'They paid online (demo).' ?></p></div>
  <?php if ($r['status'] === 'Asked'): ?><form method="post" class="answer"><?= csrf_field() ?><input type="hidden" name="id" value="<?= $r['id'] ?>"><label>Message to the customer<textarea name="answer" rows="2" maxlength="500"></textarea></label><div class="inline"><button class="button" name="status" value="Approved">Approve</button><button class="button outline" name="status" value="Refused">Refuse</button></div></form>
  <?php elseif ($r['status'] === 'Approved'): ?><form method="post" class="answer"><?= csrf_field() ?><input type="hidden" name="id" value="<?= $r['id'] ?>"><div class="checks"><label><input type="checkbox" name="restock"<?= $r['reason'] === 'wrong' ? ' checked' : '' ?>>Put the packs back on sale</label></div><button class="button" name="status" value="Refunded">Mark <?= money($r['amount']) ?> as refunded</button></form><?php endif ?></article><?php endforeach; admin_foot();
