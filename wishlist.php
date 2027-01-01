<?php
require __DIR__ . '/includes/functions.php';
$ids = wishlist_ids();
$list = $ids ? products('p.id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')', $ids) : [];
$title = 'Wishlist';
$page = 'shop';
require __DIR__ . '/includes/header.php';
?>
<section class="shop-head"><h1>Wishlist</h1></section>
<?php if ($list): ?><section class="colour-card"><?php foreach ($list as $p) require __DIR__ . '/includes/product-card.php' ?></section>
<?php else: ?><div class="empty tall" style="padding-top:1rem"><p>Nothing saved yet. Open a herb and choose “Save to wishlist”.</p><a class="button" href="shop.php">See all herbs</a></div><?php endif ?>
<?php require __DIR__ . '/includes/footer.php' ?>
