<?php
require __DIR__ . '/includes/functions.php';
$cart = cart();
$title = 'Your cart';
$about = 'The herbs in your cart.';
require __DIR__ . '/includes/header.php';
?>
<section class="plain narrow"><?= str_replace(['<h2>Your cart</h2>'], ['<h1>Your cart</h1>'], part('cart-drawer', ['cart' => $cart])) ?></section>
<?php require __DIR__ . '/includes/footer.php' ?>
