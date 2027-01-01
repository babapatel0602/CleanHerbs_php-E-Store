<?php /** @var array $p */ $sold_out = (int) $p['total_stock'] === 0; ?>
<article class="chip" style="<?= e(colours($p)) ?>" data-slug="<?= e($p['slug']) ?>">
  <a class="chip-link" href="product.php?herb=<?= e($p['slug']) ?>">
    <img src="<?= e(product_image($p)) ?>" alt="Pouch of <?= e($p['name']) ?> powder" width="1024" height="1024" loading="lazy">
    <span class="chip-text">
      <span class="chip-name"><?= e($p['name']) ?></span>
      <span class="chip-hindi" lang="hi"><?= e($p['hindi']) ?></span>
      <span class="chip-short"><?= e($p['short_text']) ?></span>
    </span>
  </a>
  <div class="chip-foot">
    <span class="chip-price"><?= $sold_out ? 'Sold out' : 'From ' . money($p['from_price']) ?></span>
    <?php if (!$sold_out): ?>
    <form method="post" action="api/cart.php" data-cart>
      <?= csrf_field() ?><input type="hidden" name="do" value="add"><input type="hidden" name="size" value="<?= (int) $p['first_size'] ?>">
      <button class="round" aria-label="Add <?= e($p['name']) ?> to cart"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
    </form>
    <?php endif ?>
  </div>
</article>
