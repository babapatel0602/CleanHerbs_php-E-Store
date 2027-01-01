<?php
require __DIR__ . '/includes/functions.php';
$featured = products('p.featured = 1');
$all = products();
$by_slug = array_column($all, null, 'slug');
$counts = array_count_values(array_column($all, 'need'));
$opening = $featured; // the page opens with hibiscus, because its pink powder makes the strongest first impression
usort($opening, fn($a, $b) => ($b['slug'] === 'hibiscus') <=> ($a['slug'] === 'hibiscus'));
$first = $opening[0] ?? $all[0] ?? null;
$title = 'Herbs in their true colours';
$seo_title = 'Ayurvedic Herb Powders for Hair, Skin and Food';
$about = 'Single-herb Ayurvedic powders, from hibiscus and amla to moringa and turmeric. See the real colour of each herb, learn how to use it and compare prices.';
$words = require __DIR__ . '/includes/content.php';
$faq = [$words['questions']['About the powders'][0], $words['questions']['About the powders'][2], $words['questions']['Using them'][0], $words['questions']['Orders'][0]];
$schema = ['@context' => 'https://schema.org', '@graph' => [
    ['@type' => 'Organization', 'name' => 'Clean Herbs', 'url' => site_url(), 'logo' => site_url('assets/img/icon.svg')],
    ['@type' => 'WebSite', 'name' => 'Clean Herbs', 'url' => site_url(), 'potentialAction' => ['@type' => 'SearchAction', 'target' => site_url('shop.php?q={search_term_string}'), 'query-input' => 'required name=search_term_string']],
    array_diff_key(faq_schema($faq), ['@context' => 1]),
]];
$page = 'home';
if ($first) $vars = colours($first);
require __DIR__ . '/includes/header.php';
?>
<?php if ($first): ?>
<section class="hero" data-hero data-burst="assets/js/burst.js?v=<?= filemtime(__DIR__ . '/assets/js/burst.js') ?>">
  <div class="hero-text">
    <h1>Herbs in their true colours</h1>
    <p>Dried slowly, ground fine and packed as they are. The colour you see is the colour of the herb.</p>
    <p class="hero-actions"><a class="button" href="shop.php">See all <?= count($all) ?> herbs</a><a class="link" href="finder.php">Help me choose</a></p>
  </div>
  <a class="hero-product" href="product.php?herb=<?= e($first['slug']) ?>" data-hero-link>
    <?= picture(product_image($first), 'Pouch of ' . $first['name'] . ' powder', '(max-width: 820px) 100vw, 60vw', 'fetchpriority="high" data-hero-image') ?>
  </a>
  <p class="hero-name" aria-live="polite"><span lang="hi" data-hero-hindi><?= e($first['hindi']) ?></span><span data-hero-name><?= e($first['name']) ?></span><span data-hero-price>From <?= money($first['from_price']) ?></span></p>
  <div class="swatches" role="group" aria-label="Pick a herb">
    <?php foreach ($opening as $i => $p): ?>
    <button type="button" style="<?= e(colours($p)) ?>" aria-pressed="<?= $i === 0 ? 'true' : 'false' ?>"
      data-name="<?= e($p['name']) ?>" data-hindi="<?= e($p['hindi']) ?>" data-price="From <?= money($p['from_price']) ?>" data-image="<?= e(product_image($p)) ?>" data-set="<?= e(picture_set(product_image($p))) ?>" data-url="product.php?herb=<?= e($p['slug']) ?>"><span class="sr"><?= e($p['name']) ?></span></button>
    <?php endforeach ?>
  </div>
</section>
<?php endif ?>

<section class="card-head"><h2>The colour card</h2><p>Six herbs to start with.</p><a class="link" href="shop.php">See all herbs</a></section>
<section class="colour-card" aria-label="Popular herbs">
  <?php foreach ($featured as $p) require __DIR__ . '/includes/product-card.php' ?>
</section>

<?php $newest = array_filter($all, fn($p) => $p['id'] > 12) // the herbs that joined the first twelve ?>
<?php if ($newest): ?>
<section class="card-head"><h2>New in the shop</h2><p>Chosen from what people in India search for most.</p><a class="link" href="shop.php">See all <?= count($all) ?></a></section>
<section class="colour-card four" aria-label="New herbs">
  <?php foreach ($newest as $p) require __DIR__ . '/includes/product-card.php' ?>
</section>
<?php endif ?>

<section class="topic three">
  <div><h2>One herb in each pouch</h2><p>Most packs hold a single herb and nothing else. No colour, no perfume, no filler. Triphala is a mix of three fruits by definition, and multani mitti is a natural clay.</p></div>
  <div><h2>Colour tells you a lot</h2><p>A leaf dried well stays green. A petal dried well stays pink. That is why every page here shows the real shade of the powder, so you know what to expect when you open the pouch.</p></div>
  <div><h2>Clear advice, including the cautions</h2><p>Each herb has its own page with exact amounts, simple recipes and honest notes on who should avoid it. Natural does not always mean suitable for everyone.</p></div>
</section>

<section class="needs" aria-label="Shop by need">
  <?php foreach (NEEDS as $key => $label): $herbs = array_values(array_filter($all, fn($p) => $p['need'] === $key)); ?>
  <a href="shop.php?need=<?= $key ?>">
    <span class="needs-name"><?= $label ?></span>
    <span class="needs-dots" aria-hidden="true"><?php foreach ($herbs as $p): ?><i style="background:<?= e($p['color_pigment']) ?>"></i><?php endforeach ?></span>
    <span class="needs-list"><?= e(implode(', ', array_column($herbs, 'name'))) ?></span>
  </a>
  <?php endforeach ?>
</section>

<section class="story">
  <img src="assets/img/story-drying.webp" alt="Herbs, petals and roots drying in the shade on cloth and bamboo trays" width="1600" height="900" loading="lazy">
  <div><h2>Dried in the shade, not the sun</h2><p>Strong sunlight takes the colour and smell out of a leaf. Shade takes longer, but the green stays green.</p><a class="button light" href="about.php">How the powders are made</a></div>
</section>

<section class="sets">
  <h2>Use them together</h2>
  <div class="sets-grid">
  <?php foreach (SETS as $key => $set):
      $herbs = array_values(array_filter(array_map(fn($slug) => $by_slug[$slug] ?? null, $set['herbs'])));
      if (!$herbs) continue;
      $price = array_sum(array_column($herbs, 'from_price')); ?>
  <article class="set">
    <div class="set-images"><?php foreach ($herbs as $p): ?><a href="product.php?herb=<?= e($p['slug']) ?>" style="<?= e(colours($p)) ?>"><?= picture(product_image($p), $p['name'] . ' powder', '(max-width: 820px) 33vw, 15vw') ?></a><?php endforeach ?></div>
    <h3><?= e($set['name']) ?></h3>
    <p><?= e($set['text']) ?></p>
    <form method="post" action="api/cart.php" data-cart><?= csrf_field() ?><input type="hidden" name="do" value="bundle"><input type="hidden" name="set" value="<?= $key ?>"><button class="button outline">Add all <?= count($herbs) ?> for <?= money($price) ?></button></form>
  </article>
  <?php endforeach ?>
  </div>
</section>

<?php $drinks = array_filter(array_intersect_key(require __DIR__ . '/includes/recipes.php', array_flip(['golden-milk', 'hibiscus-iced-tea', 'rose-lassi', 'tulsi-kadha'])), fn($r) => isset($by_slug[$r['herbs'][0]])) ?>
<?php if ($drinks): ?>
<section class="mix menu" aria-labelledby="drinks" style="<?= e(colours($by_slug[reset($drinks)['herbs'][0]])) ?>" <?= mix_attributes('menu', array_map(fn($r) => mix_scene($r, $by_slug[$r['herbs'][0]]), array_values($drinks))) ?>>
  <div class="mix-stage"></div>
  <div class="mix-words">
    <h2 id="drinks">One spoon, one glass</h2>
    <ul class="mix-steps" role="list"><?php foreach ($drinks as $slug => $r): ?><li><div><span lang="hi"><?= e($r['hindi']) ?></span><h3><a href="recipe.php?make=<?= e($slug) ?>"><?= e($r['name']) ?></a></h3><p><?= e($r['text']) ?></p><small><?= time_label($r['minutes']) ?>, <?= e($r['makes']) ?></small></div></li><?php endforeach ?></ul>
    <p class="mix-end"><a class="button" href="recipes.php">See all recipes</a></p>
  </div>
</section>
<?php endif ?>

<section class="card-head"><h2>Good to read first</h2><a class="link" href="guides.php">See all guides</a></section>
<section class="guide-list"><?php foreach (array_slice($words['guides'], 0, 2) as $slug => $g) require __DIR__ . '/includes/guide-card.php' ?></section>
<section class="ask"><h2>Common questions</h2><?php require __DIR__ . '/includes/faq-list.php' ?><p><a class="link" href="questions.php">More questions and answers</a></p></section>

<section class="finder-call">
  <img src="assets/img/powders.webp" alt="" width="1600" height="900" loading="lazy">
  <div><h2>Not sure which herb?</h2><p>Answer three quick questions and get a short list.</p><a class="button" href="finder.php">Open the herb finder</a></div>
</section>
<?php require __DIR__ . '/includes/footer.php' ?>
