<?php
require __DIR__ . '/includes/functions.php';
$need = isset(NEEDS[asked('need')]) ? asked('need') : '';
$q = asked('q', 60);
$sorts = ['popular' => ['Popular first', 'p.featured DESC, p.id'], 'low' => ['Price, low to high', 'from_price'], 'high' => ['Price, high to low', 'from_price DESC'], 'name' => ['Name, A to Z', 'p.name']];
$sort = isset($sorts[asked('sort')]) ? asked('sort') : 'popular';
$where = '1';
$values = [];
if ($need) { $where .= ' AND p.need = ?'; $values[] = $need; }
if ($q !== '') {
    $like = '%' . addcslashes($q, '%_\\') . '%';
    $where .= ' AND (p.name LIKE ? OR p.hindi LIKE ? OR p.latin LIKE ? OR p.short_text LIKE ?)';
    array_push($values, $like, $like, $like, $like);
}
$list = products($where, $values, $sorts[$sort][1]);
$words = (require __DIR__ . '/includes/content.php')['needs'][$need];
$heading = $q !== '' ? 'Results for “' . $q . '”' : $words['heading'];
$title = $heading;
$show_words = $q === '';
if ($show_words) $seo_title = $words['seo_title'];
$page = 'shop';
$address = 'shop.php' . ($need ? '?need=' . $need : '');
$about = $words['seo_text'];
if ($show_words) {
    $schema = ['@context' => 'https://schema.org', '@graph' => array_values(array_filter([
        ['@type' => 'ItemList', 'name' => $heading, 'itemListElement' => array_map(fn($p, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $p['name'] . ' powder', 'url' => site_url('product.php?herb=' . $p['slug'])], $list, array_keys($list))],
        $need ? crumbs_schema([['All herbs', 'shop.php'], [NEEDS[$need], null]]) : null,
        isset($words['faq']) ? array_diff_key(faq_schema($words['faq']), ['@context' => 1]) : null,
    ]))];
}
require __DIR__ . '/includes/header.php';
$link = fn(array $change) => rtrim('shop.php?' . http_build_query(array_filter(array_merge(['need' => $need, 'q' => $q, 'sort' => $sort === 'popular' ? '' : $sort], $change))), '?');
?>
<div data-shop>
<section class="shop-head">
  <h1><?= e($heading) ?></h1>
  <?php if ($show_words): ?><p class="intro"><?= e($words['intro']) ?></p><?php endif ?>
  <div class="shop-tools">
    <nav class="tabs" aria-label="Filter by need">
      <a href="<?= e($link(['need' => ''])) ?>"<?= $need === '' ? ' aria-current="true"' : '' ?>>All</a>
      <?php foreach (NEEDS as $key => $label): ?><a href="<?= e($link(['need' => $key])) ?>"<?= $need === $key ? ' aria-current="true"' : '' ?>><?= $label ?></a><?php endforeach ?>
    </nav>
    <form class="sort" action="shop.php">
      <?php if ($need): ?><input type="hidden" name="need" value="<?= e($need) ?>"><?php endif ?>
      <?php if ($q !== ''): ?><input type="hidden" name="q" value="<?= e($q) ?>"><?php endif ?>
      <label for="sort">Sort</label>
      <select id="sort" name="sort"><?php foreach ($sorts as $key => [$label]): ?><option value="<?= $key ?>"<?= $key === $sort ? ' selected' : '' ?>><?= $label ?></option><?php endforeach ?></select>
      <noscript><button class="text">Go</button></noscript>
    </form>
  </div>
</section>
<?php if ($list): ?>
<section class="colour-card" aria-label="<?= count($list) ?> herbs"><?php foreach ($list as $p) require __DIR__ . '/includes/product-card.php' ?></section>
<?php else: ?>
<div class="empty tall"><p>No herb matches that. Try a shorter word, or the Hindi name.</p><a class="button" href="shop.php">See all herbs</a></div>
<?php endif ?>
<?php if ($show_words): ?>
<section class="topic"><?php foreach ($words['sections'] as [$name, $text]): ?><div><h2><?= e($name) ?></h2><p><?= e($text) ?></p></div><?php endforeach ?></section>
<?php if (isset($words['faq'])): $faq = $words['faq'] ?><section class="ask"><h2>Questions</h2><?php require __DIR__ . '/includes/faq-list.php' ?></section><?php endif; endif ?>
</div>
<?php require __DIR__ . '/includes/footer.php' ?>
