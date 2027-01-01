<?php /** @var array $cart */ ?>
<div class="drawer-head"><h2>Your cart</h2><button type="button" class="close" data-close aria-label="Close cart">&times;</button></div>
<?php if (!$cart['items']): ?>
<div class="empty"><p>Your cart is empty.</p><a class="button" href="shop.php">See all herbs</a></div>
<?php else: ?>
<div class="free-bar">
  <p><?= $cart['left_for_free'] > 0 ? 'Add ' . money($cart['left_for_free']) . ' more for free delivery.' : 'You have free delivery.' ?></p>
  <div class="bar"><span style="width:<?= $cart['progress'] ?>%"></span></div>
</div>
<ul class="lines">
  <?php foreach ($cart['items'] as $item): ?>
  <li style="<?= e(colours($item)) ?>">
    <a href="product.php?herb=<?= e($item['slug']) ?>"><img src="<?= e(product_image($item)) ?>" alt="" width="96" height="96"></a>
    <div>
      <a class="line-name" href="product.php?herb=<?= e($item['slug']) ?>"><?= e($item['name']) ?></a>
      <span class="soft"><?= size_label($item['grams']) ?></span>
      <form method="post" action="api/cart.php" data-cart class="stepper">
        <?= csrf_field() ?><input type="hidden" name="do" value="set"><input type="hidden" name="size" value="<?= (int) $item['size_id'] ?>">
        <button name="quantity" value="<?= $item['quantity'] - 1 ?>" aria-label="<?= $item['quantity'] === 1 ? 'Remove' : 'One less' ?> <?= e($item['name']) ?>">&minus;</button>
        <span aria-label="Quantity"><?= $item['quantity'] ?></span>
        <button name="quantity" value="<?= $item['quantity'] + 1 ?>" aria-label="One more <?= e($item['name']) ?>"<?= $item['quantity'] >= min(20, $item['stock']) ? ' disabled' : '' ?>>+</button>
      </form>
    </div>
    <span class="line-price"><?= money($item['line']) ?></span>
  </li>
  <?php endforeach ?>
</ul>
<?php require __DIR__ . '/cart-totals.php' ?>
<a class="button wide" href="checkout.php">Checkout</a>
<?php endif ?>
