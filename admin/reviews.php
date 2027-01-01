<?php
require __DIR__ . '/start.php';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (in_array(posted('status'), ['shown', 'hidden'], true)) { run('UPDATE reviews SET status = ? WHERE id = ?', [posted('status'), (int) posted('id')]); flash(posted('status') === 'shown' ? 'The review is on the product page.' : 'The review is hidden.'); }
    go('reviews.php');
}
$list = run("SELECT r.*, u.name AS who, p.name AS herb FROM reviews r JOIN users u ON u.id = r.user_id JOIN products p ON p.id = r.product_id ORDER BY r.status = 'waiting' DESC, r.id DESC LIMIT 100")->fetchAll();
admin_head('Reviews');
?>
<h1>Reviews</h1><?php if (!$list): ?><p class="soft">No reviews yet. Customers can write one after an order is delivered.</p><?php endif ?>
<?php foreach ($list as $review): ?><article class="item"><div><b><?= e($review['herb']) ?>, <?= $review['rating'] ?> out of 5</b><p><?= nl2br(e($review['body'])) ?></p><p class="soft"><?= e($review['who']) ?>, <?= date('j M Y', strtotime($review['created_at'])) ?>. <?= ['waiting' => 'Waiting for you', 'shown' => 'Shown', 'hidden' => 'Hidden'][$review['status']] ?></p></div><form method="post" class="inline"><?= csrf_field() ?><input type="hidden" name="id" value="<?= $review['id'] ?>"><?php if ($review['status'] !== 'shown'): ?><button class="button" name="status" value="shown">Show</button><?php endif ?><?php if ($review['status'] !== 'hidden'): ?><button class="button outline" name="status" value="hidden">Hide</button><?php endif ?></form></article><?php endforeach; admin_foot();
