<?php /** @var array $cart */ ?>
<form method="post" action="api/cart.php" data-cart class="coupon">
  <?= csrf_field() ?>
  <?php if ($cart['coupon']): ?>
  <input type="hidden" name="do" value="coupon"><input type="hidden" name="code" value="">
  <p>Code <b><?= e($cart['coupon']) ?></b> is on.</p><button class="text">Remove</button>
  <?php else: ?>
  <input type="hidden" name="do" value="coupon">
  <label class="sr" for="code-<?= $id = uniqid() ?>">Discount code</label>
  <input id="code-<?= $id ?>" name="code" placeholder="Discount code" maxlength="30" autocomplete="off"><button class="text">Apply</button>
  <?php endif ?>
</form>
<dl class="totals">
  <div><dt>Items</dt><dd><?= money($cart['subtotal']) ?></dd></div>
  <?php if ($cart['discount'] > 0): ?><div><dt>Discount</dt><dd><?= money(-$cart['discount']) ?></dd></div><?php endif ?>
  <div><dt>Delivery</dt><dd><?= $cart['delivery'] > 0 ? money($cart['delivery']) : 'Free' ?></dd></div>
  <div class="grand"><dt>Total</dt><dd><?= money($cart['total']) ?></dd></div>
</dl>
