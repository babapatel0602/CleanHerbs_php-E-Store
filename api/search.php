<?php
require __DIR__ . '/../includes/functions.php';
$q = asked('q', 60);
if (mb_strlen($q) < 2) send_json(['results' => []]);
$like = '%' . addcslashes($q, '%_\\') . '%';
$found = products('p.name LIKE ? OR p.hindi LIKE ? OR p.latin LIKE ? OR p.short_text LIKE ?', [$like, $like, $like, $like], 'p.name LIMIT 6');
send_json(['results' => array_map(fn($p) => [
    'name' => $p['name'], 'hindi' => $p['hindi'], 'url' => 'product.php?herb=' . $p['slug'],
    'image' => product_image($p), 'price' => money($p['from_price']), 'field' => $p['color_field'],
], $found)]);
