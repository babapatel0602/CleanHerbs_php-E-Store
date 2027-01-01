<?php
require __DIR__ . '/includes/functions.php';
$cart = cart();
$title = 'Your cart';
require __DIR__ . '/includes/header.php';
?>
<section class="plain narrow"><?= part('cart-drawer', ['cart' => $cart]) ?></section>
<?php require __DIR__ . '/includes/footer.php' ?>
