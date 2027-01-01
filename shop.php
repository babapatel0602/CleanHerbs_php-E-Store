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
$heading = $q !== '' ? 'Results for “' . $q . '”' : ($need ? NEEDS[$need] : 'All herbs');
$title = $heading;
$page = 'shop';
$address = 'shop.php' . ($need ? '?need=' . $need : '');
$about = ($need ? NEEDS[$need] . ': ' : 'All herbs: ') . implode(', ', array_column($list, 'name')) . '.';
require __DIR__ . '/includes/header.php';
$link = fn(array $change) => 'shop.php?' . http_build_query(array_filter(array_merge(['need' => $need, 'q' => $q, 'sort' => $sort === 'popular' ? '' : $sort], $change)));
?>
<div data-shop>
<section class="shop-head">
  <h1><?= e($heading) ?></h1>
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
</div>
<?php require __DIR__ . '/includes/footer.php' ?>
