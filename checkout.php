<?php
require __DIR__ . '/includes/functions.php';
require __DIR__ . '/includes/delivery.php';
$cart = cart();
if (!$cart['items']) { flash('Your cart is empty.', 'bad'); go('cart.php'); }
$last = user() ? run('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 1', [user()['id']])->fetch() : null;
$fields = ['name' => 100, 'email' => 190, 'phone' => 15, 'address' => 255, 'city' => 80, 'state' => 80, 'pincode' => 6, 'note' => 300, 'payment' => 10];
$form = [];
foreach ($fields as $field => $max) $form[$field] = $last && $field !== 'note' && $field !== 'payment' ? $last[$field] : '';
$form['name'] = $form['name'] ?: (user()['name'] ?? '');
$form['email'] = user()['email'] ?? $form['email'];
$form['payment'] = 'cod';
if ($form['pincode'] === '' && isset($_SESSION['pin'])) { // the code they checked on a product page
    $form['pincode'] = $_SESSION['pin'];
    if ($form['state'] === '' && count(pin_states($form['pincode'])) === 1) $form['state'] = pin_states($form['pincode'])[0];
}
$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    foreach ($fields as $field => $max) $form[$field] = posted($field, $max);
    $form['phone'] = substr(preg_replace('/\D/', '', $form['phone']), -10);
    if ($form['name'] === '') $errors['name'] = 'Enter your name.';
    if (!filter_var($form['email'], FILTER_VALIDATE_EMAIL)) $errors['email'] = 'Enter an email like name@example.com.';
    if (!preg_match('/^[6-9]\d{9}$/', $form['phone'])) $errors['phone'] = 'Enter a 10-digit mobile number.';
    if (mb_strlen($form['address']) < 8) $errors['address'] = 'Enter the house number, street and area.';
    if ($form['city'] === '') $errors['city'] = 'Enter your city or town.';
    if (!in_array($form['state'], STATES, true)) $errors['state'] = 'Choose your state.';
    $delivery = delivery_to($form['pincode'], time());
    if (is_string($delivery)) $errors['pincode'] = $delivery;
    if (!in_array($form['payment'], ['cod', 'demo'], true)) $errors['payment'] = 'Choose how to pay.';

    if (!$errors && too_many('order', 10, 60)) $errors['all'] = 'Too many orders from here. Please try again in an hour.';
    if (!$errors) {
        $pdo = db();
        try {
            $pdo->beginTransaction();
            // Lock the stock rows first, always in the same order, so two people can never buy the last pack.
            $ids = array_column($cart['items'], 'size_id');
            sort($ids);
            $marks = implode(',', array_fill(0, count($ids), '?'));
            $stock = run("SELECT id, stock FROM product_sizes WHERE id IN ($marks) ORDER BY id FOR UPDATE", $ids)->fetchAll(PDO::FETCH_KEY_PAIR);
            foreach ($cart['items'] as $item) {
                if (($stock[$item['size_id']] ?? 0) < $item['quantity']) throw new DomainException($item['name'] . ' just sold out in that quantity. Please check your cart.');
            }
            do { $number = 'CH' . random_int(1000000, 9999999); } while (run('SELECT 1 FROM orders WHERE number = ?', [$number])->fetch());
            run('INSERT INTO orders (number, user_id, name, email, phone, address, city, state, pincode, note, payment, subtotal, discount, delivery, total, coupon, expected_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                [$number, user()['id'] ?? null, $form['name'], $form['email'], $form['phone'], $form['address'], $form['city'], $form['state'], $form['pincode'], $form['note'], $form['payment'], $cart['subtotal'], $cart['discount'], $cart['delivery'], $cart['total'], $cart['coupon'], date('Y-m-d', $delivery['to'])]);
            $order_id = (int) $pdo->lastInsertId();
            foreach ($cart['items'] as $item) {
                run('INSERT INTO order_items (order_id, product_id, size_id, name, grams, price, quantity) VALUES (?,?,?,?,?,?,?)', [$order_id, $item['id'], $item['size_id'], $item['name'], $item['grams'], $item['price'], $item['quantity']]);
                run('UPDATE product_sizes SET stock = stock - ? WHERE id = ?', [$item['quantity'], $item['size_id']]);
            }
            $pdo->commit();
            count_try('order');
            unset($_SESSION['cart'], $_SESSION['coupon']);
            $_SESSION['my_orders'][] = $number;
            go('order.php?number=' . $number . '&new=1');
        } catch (DomainException $problem) {
            $pdo->rollBack();
            flash($problem->getMessage(), 'bad');
            go('cart.php');
        } catch (PDOException $problem) {
            $pdo->rollBack();
            error_log($problem->getMessage());
            $errors['all'] = 'Your order was not placed, and nothing was charged. Please try again.';
        }
    }
}
$title = 'Checkout';
require __DIR__ . '/includes/header.php';
$input = function (string $name, string $label, string $more = '') use ($form, $errors) {
    $bad = $errors[$name] ?? '';
    echo '<label>' . $label . '<input name="' . $name . '" value="' . e($form[$name]) . '" ' . $more . ($bad ? ' aria-invalid="true" aria-describedby="e-' . $name . '"' : '') . '>' . ($bad ? '<span class="error" id="e-' . $name . '">' . e($bad) . '</span>' : '') . '</label>';
};
?>
<?= track('begin_checkout', $cart['total'], array_map(fn($item) => ga_item($item, $item['quantity']), $cart['items'])) ?>
<section class="plain">
  <h1>Checkout</h1>
  <?php if ($errors): ?><p class="error" role="alert" style="color:var(--bad);margin-bottom:1.5rem"><?= e($errors['all'] ?? 'Please fix the fields marked in red.') ?></p><?php endif ?>
  <div class="split">
    <form method="post" class="form" novalidate>
      <?= csrf_field() ?>
      <h2>Your details</h2>
      <?php $input('name', 'Full name', 'autocomplete="name" maxlength="100" required') ?>
      <div class="two"><?php $input('email', 'Email', 'type="email" autocomplete="email" maxlength="190" required'); $input('phone', 'Mobile number', 'type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="15" required') ?></div>
      <h2>Delivery address</h2>
      <?php $input('address', 'House number, street and area', 'autocomplete="street-address" maxlength="255" required') ?>
      <div class="two"><?php $input('city', 'City or town', 'autocomplete="address-level2" maxlength="80" required'); $input('pincode', 'PIN code', 'inputmode="numeric" autocomplete="postal-code" maxlength="6" required') ?></div>
      <?php $arrival = delivery_to($form['pincode'], time()) ?><p class="pin-answer" data-pin-note aria-live="polite"><?= is_array($arrival) ? e(delivery_words($arrival)) : '' ?></p>
      <label>State<select name="state" autocomplete="address-level1"<?= isset($errors['state']) ? ' aria-invalid="true"' : '' ?>><option value="">Choose</option><?php foreach (STATES as $state): ?><option<?= $state === $form['state'] ? ' selected' : '' ?>><?= $state ?></option><?php endforeach ?></select><?php if (isset($errors['state'])): ?><span class="error"><?= e($errors['state']) ?></span><?php endif ?></label>
      <?php $input('note', 'Note for delivery (optional)', 'maxlength="300"') ?>
      <h2>Payment</h2>
      <label class="pick"><input type="radio" name="payment" value="cod"<?= $form['payment'] !== 'demo' ? ' checked' : '' ?>><span><b>Cash on delivery</b>Pay when the parcel reaches you.</span></label>
      <label class="pick"><input type="radio" name="payment" value="demo"<?= $form['payment'] === 'demo' ? ' checked' : '' ?>><span><b>Online payment (demo)</b>No card details are asked for, and no money is taken.</span></label>
      <button class="button">Place order, <?= money($cart['total']) ?></button>
      <p class="soft">This is a demo shop. Please use made-up details.</p>
    </form>
    <aside class="summary"><h2>Your order</h2>
      <ul class="lines"><?php foreach ($cart['items'] as $item): ?><li style="<?= e(colours($item)) ?>"><img src="<?= e(product_image($item)) ?>" alt="" width="96" height="96"><div><span class="line-name"><?= e($item['name']) ?></span><span class="soft"><?= size_label($item['grams']) ?>, <?= $item['quantity'] ?> <?= $item['quantity'] === 1 ? 'pack' : 'packs' ?></span></div><span class="line-price"><?= money($item['line']) ?></span></li><?php endforeach ?></ul>
      <?php require __DIR__ . '/includes/cart-totals.php' ?>
      <a href="cart.php">Change the cart</a>
    </aside>
  </div>
</section>
<?php require __DIR__ . '/includes/footer.php' ?>
