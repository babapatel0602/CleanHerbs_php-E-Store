<?php
require __DIR__ . '/includes/functions.php';
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $number = strtoupper(posted('number', 9));
    $email = posted('email', 190);
    if (login_blocked('track')) $error = 'Too many tries. Please wait 15 minutes.';
    elseif (run('SELECT 1 FROM orders WHERE number = ? AND email = ?', [$number, $email])->fetch()) { $_SESSION['my_orders'][] = $number; go('order.php?number=' . $number); }
    else { run('INSERT INTO login_attempts (who) VALUES (?)', [login_key('track')]); $error = 'We could not find an order with that number and email.'; }
}
$title = 'Track an order';
require __DIR__ . '/includes/header.php';
?>
<section class="plain narrow"><h1>Track an order</h1><p>Your order number starts with CH.</p>
  <form method="post" class="form"><?= csrf_field() ?><?php if ($error): ?><p class="error" role="alert"><?= e($error) ?></p><?php endif ?>
    <label>Order number<input name="number" value="<?= e(posted('number')) ?>" maxlength="9" required></label><label>Email used for the order<input name="email" type="email" value="<?= e(posted('email')) ?>" autocomplete="email" required></label><button class="button">Find my order</button></form></section>
<?php require __DIR__ . '/includes/footer.php' ?>
