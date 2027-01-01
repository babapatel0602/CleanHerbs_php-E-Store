<?php
require __DIR__ . '/start.php';
$list = run(PRODUCT_SQL . ' ORDER BY p.active DESC, p.name')->fetchAll();
admin_head('Products');
?>
<div class="tools"><h1>Products</h1><a class="button" href="product.php">Add a product</a></div>
<div class="scroll"><table><thead><tr><th>Herb</th><th>Need</th><th>From</th><th>In stock</th><th>Shown</th><th></th></tr></thead><tbody><?php foreach ($list as $p): ?><tr><td><span class="thumb" style="background:<?= e($p['color_field']) ?>"><img src="../<?= e(product_image($p)) ?>" alt=""></span><?= e($p['name']) ?></td><td><?= NEEDS[$p['need']] ?></td><td><?= money($p['from_price'] ?? 0) ?></td><td><?= $p['total_stock'] ?></td><td><?= $p['active'] ? 'Yes' : 'Hidden' ?></td><td class="num"><a href="product.php?id=<?= $p['id'] ?>">Edit</a></td></tr><?php endforeach ?></tbody></table></div>
<?php admin_foot();
