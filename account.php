<?php
require __DIR__ . '/includes/functions.php';
$me = need_user();
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    if (posted('do') === 'name' && posted('name', 100) !== '') { run('UPDATE users SET name = ? WHERE id = ?', [posted('name', 100), $me['id']]); flash('Your name is saved.'); }
    if (posted('do') === 'password') {
        $old = secret('old'); $new = secret('new');
        if (too_many('password', 6, 15)) flash('Too many tries. Please wait 15 minutes.', 'bad');
        elseif (!password_verify($old, run('SELECT password FROM users WHERE id = ?', [$me['id']])->fetchColumn())) { count_try('password'); flash('Your current password is not right.', 'bad'); }
        elseif (strlen($new) < 8 || strlen($new) > 72) flash('Use 8 to 72 characters for the new password.', 'bad');
        else { run('UPDATE users SET password = ? WHERE id = ?', [password_hash($new, PASSWORD_DEFAULT), $me['id']]); sign_in($me['id']); flash('Your password is changed. Other devices are logged out.'); }
    }
    go('account.php');
}
$orders = run('SELECT o.*, (SELECT SUM(quantity) FROM order_items i WHERE i.order_id = o.id) AS packs FROM orders o WHERE user_id = ? ORDER BY id DESC LIMIT 50', [$me['id']])->fetchAll();
$title = 'Your account';
require __DIR__ . '/includes/header.php';
?>
<section class="plain"><h1>Hello, <?= e(strtok($me['name'], ' ')) ?></h1>
  <div style="display:flex;flex-wrap:wrap;gap:.8rem;align-items:center"><a class="button outline" href="wishlist.php">Wishlist</a><?php if ($me['is_admin']): ?><a class="button outline" href="admin/index.php">Admin</a><?php endif ?><form method="post" action="logout.php"><?= csrf_field() ?><button class="text">Log out</button></form></div>
  <div class="section"><h2>Your orders</h2>
  <?php if (!$orders): ?><p>You have no orders yet. <a href="shop.php">See all herbs</a></p><?php else: ?>
  <div class="scroll"><table class="table"><thead><tr><th>Order</th><th>Date</th><th>Packs</th><th>Status</th><th class="num">Total</th><th></th></tr></thead><tbody><?php foreach ($orders as $order): ?><tr><td><a href="order.php?number=<?= e($order['number']) ?>"><?= e($order['number']) ?></a></td><td><?= date('j M Y', strtotime($order['created_at'])) ?></td><td><?= (int) $order['packs'] ?></td><td><?= e($order['status']) ?></td><td class="num"><?= money($order['total']) ?></td><td class="num"><form method="post" action="api/cart.php" data-cart><?= csrf_field() ?><input type="hidden" name="do" value="again"><input type="hidden" name="number" value="<?= e($order['number']) ?>"><button class="text">Order again</button></form></td></tr><?php endforeach ?></tbody></table></div><?php endif ?></div>
  <div class="section split" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))">
    <form method="post" class="form"><h2>Your name</h2><?= csrf_field() ?><input type="hidden" name="do" value="name"><label>Name<input name="name" value="<?= e($me['name']) ?>" autocomplete="name" maxlength="100" required></label><div><button class="button outline">Save name</button></div></form>
    <form method="post" class="form"><h2>Change password</h2><?= csrf_field() ?><input type="hidden" name="do" value="password"><label>Current password<input type="password" name="old" autocomplete="current-password" required></label><label>New password<input type="password" name="new" autocomplete="new-password" minlength="8" maxlength="72" required></label><div><button class="button outline">Change password</button></div></form>
  </div></section>
<?php require __DIR__ . '/includes/footer.php' ?>
