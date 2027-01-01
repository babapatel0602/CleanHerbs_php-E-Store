<?php
require __DIR__ . '/includes/functions.php';
require __DIR__ . '/includes/delivery.php';
$p = products('p.slug = ?', [asked('herb')])[0] ?? null;
if (!$p) { http_response_code(404); require __DIR__ . '/404.php'; exit; }
$id = (int) $p['id'];
$sizes = run('SELECT * FROM product_sizes WHERE product_id = ? ORDER BY grams', [$id])->fetchAll();

// A review can be written once, by someone who had the herb delivered.
$can_review = user() && run("SELECT 1 FROM order_items i JOIN orders o ON o.id = i.order_id WHERE o.user_id = ? AND i.product_id = ? AND o.status = 'Delivered' LIMIT 1", [user()['id'], $id])->fetch()
    && !run('SELECT 1 FROM reviews WHERE user_id = ? AND product_id = ?', [user()['id'], $id])->fetch();
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $can_review) {
    check_csrf();
    $rating = (int) posted('rating');
    $body = posted('body', 600);
    if ($rating < 1 || $rating > 5 || $body === '') flash('Please choose a rating and write a few words.', 'bad');
    else {
        run('INSERT INTO reviews (product_id, user_id, rating, body) VALUES (?, ?, ?, ?)', [$id, user()['id'], $rating, $body]);
        flash('Thank you. Your review will show once it has been checked.');
    }
    go('product.php?herb=' . urlencode($p['slug']));
}
$reviews = run("SELECT r.*, u.name FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.product_id = ? AND r.status = 'shown' ORDER BY r.created_at DESC LIMIT 20", [$id])->fetchAll();
$near = products('p.need = ? AND p.id <> ?', [$p['need'], $id], 'p.featured DESC, p.id LIMIT 4');
$seen = array_values(array_diff($_SESSION['seen'] ?? [], [$id]));
$_SESSION['seen'] = array_slice([$id, ...$seen], 0, 6);
$chosen = null;
foreach ($sizes as $size) if ($size['stock'] > 0) { $chosen = $size; break; }
$saved = in_array($id, wishlist_ids(), true);
$title = $p['name'] . ' powder';
$seo_title = $p['seo_title'] ?: null;
$about = $p['seo_text'] ?: $p['short_text'];
$uses = pairs($p['uses'], ':');
$faq = pairs($p['faq'], '|');
$crumbs = [['All herbs', 'shop.php'], [NEEDS[$p['need']], 'shop.php?need=' . $p['need']], [$p['name'], null]];
$page = 'product';
$vars = colours($p);
$address = 'product.php?herb=' . $p['slug'];
$picture = product_image($p);
$schema = ['@context' => 'https://schema.org', '@graph' => [
    array_filter(['@type' => 'Product', 'name' => $p['name'] . ' powder', 'description' => $p['description'], 'image' => site_url($picture), 'sku' => $p['slug'], 'brand' => ['@type' => 'Brand', 'name' => 'Clean Herbs'],
        'offers' => array_map(fn($size) => ['@type' => 'Offer', 'name' => size_label($size['grams']), 'price' => $size['price'], 'priceCurrency' => 'INR', 'url' => site_url($address),
            'availability' => 'https://schema.org/' . ($size['stock'] > 0 ? 'InStock' : 'OutOfStock')], $sizes),
        'aggregateRating' => $p['review_count'] ? ['@type' => 'AggregateRating', 'ratingValue' => round($p['rating'], 1), 'reviewCount' => (int) $p['review_count']] : null]),
    crumbs_schema($crumbs),
    ...($faq ? [array_diff_key(faq_schema($faq), ['@context' => 1])] : []),
]];
require __DIR__ . '/includes/header.php';
?>
<?= $chosen ? track('view_item', (float) $chosen['price'], [ga_item($p + $chosen)]) : '' ?>
<article class="pd">
  <div class="pd-image"><?= picture(product_image($p), 'Pouch of ' . $p['name'] . ' powder with the herb beside it', '(max-width: 820px) 100vw, 60vw', 'fetchpriority="high"') ?></div>
  <div class="pd-info">
    <nav class="crumbs" aria-label="You are here"><a href="index.php">Home</a><a href="shop.php">All herbs</a><a href="shop.php?need=<?= e($p['need']) ?>"><?= NEEDS[$p['need']] ?></a></nav>
    <p class="pd-hindi" lang="hi"><?= e($p['hindi']) ?></p>
    <h1><?= e($p['name']) ?></h1>
    <p class="pd-latin"><i><?= e($p['latin']) ?></i><?= $p['part'] ? ', ' . e(mb_strtolower($p['part'])) : '' ?></p>
    <?php if ($p['review_count']): ?><a class="pd-rating" href="#reviews"><span class="stars" style="--rate:<?= round($p['rating'], 1) ?>" role="img" aria-label="<?= round($p['rating'], 1) ?> out of 5"></span> <?= $p['review_count'] ?> <?= $p['review_count'] == 1 ? 'review' : 'reviews' ?></a><?php endif ?>
    <p class="pd-text"><?= e($p['description']) ?></p>

    <?php if ($chosen): ?>
    <form method="post" action="api/cart.php" data-cart class="pd-buy" id="buy">
      <?= csrf_field() ?><input type="hidden" name="do" value="add">
      <fieldset class="sizes"><legend>Pack size</legend>
        <?php foreach ($sizes as $size): ?>
        <label><input type="radio" name="size" value="<?= $size['id'] ?>" data-price="<?= money($size['price']) ?>" data-stock="<?= $size['stock'] ?>" data-grams="<?= (int) $size['grams'] ?>"<?= $size['id'] === $chosen['id'] ? ' checked' : '' ?><?= $size['stock'] < 1 ? ' disabled' : '' ?>>
          <span><b><?= size_label($size['grams']) ?></b><small><?= $size['stock'] < 1 ? 'Sold out' : money($size['price']) ?></small></span></label>
        <?php endforeach ?>
      </fieldset>
      <div class="heap" data-heap="assets/js/heap.js?v=<?= filemtime(__DIR__ . '/assets/js/heap.js') ?>"><p data-heap-words><?= spoon_words((int) $chosen['grams']) ?></p></div>
      <p class="pd-stock" data-stock-note aria-live="polite"><?= $chosen['stock'] <= 5 ? 'Only ' . $chosen['stock'] . ' left' : '' ?></p>
      <div class="pd-row">
        <div class="stepper big" data-stepper><button type="button" aria-label="One less">&minus;</button><input name="quantity" type="number" value="1" min="1" max="<?= min(20, $chosen['stock']) ?>" aria-label="Quantity" inputmode="numeric"><button type="button" aria-label="One more">+</button></div>
        <button class="button grow">Add to cart, <span data-price-now><?= money($chosen['price']) ?></span></button>
      </div>
    </form>
    <?php else: ?><p class="pd-stock">Sold out for now. Save it to your wishlist and check back soon.</p><?php endif ?>
    <?php $arrival = delivery_to($_SESSION['pin'] ?? '', time()) ?>
    <form method="post" action="api/pincode.php" data-pin class="pin" id="delivery"><?= csrf_field() ?><input type="hidden" name="herb" value="<?= e($p['slug']) ?>"><label for="pin">When does it reach you?</label><div><input id="pin" name="pin" value="<?= e($_SESSION['pin'] ?? '') ?>" placeholder="PIN code" inputmode="numeric" maxlength="6" autocomplete="postal-code" required><button class="button outline">Check</button></div><p class="pin-answer" aria-live="polite"><?= is_array($arrival) ? e(delivery_words($arrival)) : '' ?></p></form>
    <form method="post" action="api/wishlist.php" data-wish><?= csrf_field() ?><input type="hidden" name="product" value="<?= $id ?>"><button class="heart" aria-pressed="<?= $saved ? 'true' : 'false' ?>"><svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/></svg><span><?= $saved ? 'Saved' : 'Save to wishlist' ?></span></button></form>

    <div class="pd-more">
      <details open><summary>Good to know</summary><p><?= e($p['care']) ?></p></details>
      <details><summary>Delivery</summary><p>Free from <?= money($config['free_delivery_from']) ?>, otherwise <?= money($config['delivery_fee']) ?>. Pay on delivery anywhere in India.</p></details>
    </div>
  </div>
</article>

<?php if ($made = making($p)): ?>
<section class="mix making" aria-labelledby="made" <?= mix_attributes('make', [array_diff_key($made, ['steps' => 1]) + ['powder' => $p['color_pigment'], 'ink' => $p['color_ink'], 'field' => $p['color_field']]]) ?>>
  <div class="mix-stage"><button type="button" class="mix-view" data-steps="short">Show short list</button></div>
  <div class="mix-words">
    <h2 id="made">From plant to powder</h2>
    <button type="button" class="mix-view" data-steps="full" hidden>Show it in 3D</button>
    <ol class="mix-steps"><?php foreach ($made['steps'] as $step): ?><li><p><?= e($step) ?></p></li><?php endforeach ?></ol>
  </div>
</section>
<?php endif ?>

<section class="use<?= ($close = 'assets/img/close/' . $p['slug'] . '.webp') && is_file(__DIR__ . '/' . $close) ? '' : ' bare' ?>">
  <?php if (is_file(__DIR__ . '/' . $close)): ?><img src="<?= e($close) ?>" alt="Close view of <?= e(mb_strtolower($p['name'])) ?> powder" width="1344" height="756" loading="lazy"><?php endif ?>
  <div><h2>How to use it</h2><p><?= e($p['how_to_use']) ?></p>
  <?php foreach (require __DIR__ . '/includes/recipes.php' as $make => $recipe): if (!in_array($p['slug'], $recipe['herbs'], true)) continue; ?><a class="button light" href="recipe.php?make=<?= e($make) ?>"><?= e($recipe['name']) ?></a><?php endforeach ?></div>
</section>

<?php if ($p['story']): ?>
<section class="know">
  <div class="prose"><h2>About <?= e(mb_strtolower($p['name'])) ?> powder</h2><?php foreach (preg_split('/\R{2,}/', $p['story']) as $paragraph): ?><p><?= e($paragraph) ?></p><?php endforeach ?></div>
  <div class="facts"><h2>At a glance</h2><dl>
    <div><dt>Plant</dt><dd><i><?= e($p['latin']) ?></i></dd></div><div><dt>Hindi name</dt><dd lang="hi"><?= e($p['hindi']) ?></dd></div><div><dt>Part used</dt><dd><?= e($p['part']) ?></dd></div>
    <?php if ($p['taste']): ?><div><dt>Taste and smell</dt><dd><?= e($p['taste']) ?></dd></div><?php endif ?><?php if ($p['looks']): ?><div><dt>Colour</dt><dd><i class="dot" style="background:<?= e($p['color_pigment']) ?>"></i><?= e($p['looks']) ?></dd></div><?php endif ?>
    <div><dt>Packs</dt><dd><?= e(implode(', ', array_map(fn($size) => size_label($size['grams']), $sizes))) ?></dd></div><div><dt>Keep it</dt><dd>Closed, cool, dry and dark</dd></div></dl></div>
</section>
<?php endif; if ($uses): ?>
<section class="ways"><h2>Ways to use it</h2><div><?php foreach ($uses as [$name, $text]): ?><div><h3><?= e($name) ?></h3><p><?= e($text) ?></p></div><?php endforeach ?></div></section>
<?php endif; if ($faq): ?>
<section class="ask"><h2>Questions about <?= e(mb_strtolower($p['name'])) ?></h2><?php require __DIR__ . '/includes/faq-list.php' ?></section>
<?php endif ?>

<section class="reviews" id="reviews">
  <h2>Reviews</h2>
  <?php if (!$reviews): ?><p class="soft">No reviews yet. Anyone who has had this herb delivered can write the first one.</p><?php endif ?>
  <?php foreach ($reviews as $review): ?>
  <blockquote><span class="stars" style="--rate:<?= (int) $review['rating'] ?>" role="img" aria-label="<?= (int) $review['rating'] ?> out of 5"></span><p><?= nl2br(e($review['body'])) ?></p><footer><?= e($review['name']) ?>, <?= date('j F Y', strtotime($review['created_at'])) ?></footer></blockquote>
  <?php endforeach ?>
  <?php if ($can_review): ?>
  <form method="post" class="form review-form"><?= csrf_field() ?><h3>Write a review</h3>
    <fieldset class="rate"><legend>Your rating</legend><?php for ($i = 5; $i >= 1; $i--): ?><input type="radio" id="r<?= $i ?>" name="rating" value="<?= $i ?>" required><label for="r<?= $i ?>"><span class="sr"><?= $i ?> out of 5</span></label><?php endfor ?></fieldset>
    <label>Your review<textarea name="body" rows="4" maxlength="600" required></textarea></label><button class="button">Send review</button></form>
  <?php endif ?>
</section>

<?php if ($near): ?>
<section class="card-head"><h2>More for <?= e(mb_strtolower(NEEDS[$p['need']])) ?></h2></section>
<section class="colour-card four"><?php foreach ($near as $p) require __DIR__ . '/includes/product-card.php' ?></section>
<?php endif ?>
<?php require __DIR__ . '/includes/footer.php' ?>
