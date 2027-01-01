<?php
// A list of public pages for Google. Add its address in Search Console.
require __DIR__ . '/includes/functions.php';
header('Content-Type: application/xml; charset=utf-8');
$paths = ['', 'shop.php', 'finder.php', 'recipes.php', 'guides.php', 'questions.php', 'about.php', 'contact.php', 'delivery.php', 'privacy.php', 'terms.php'];
foreach (array_keys((require __DIR__ . '/includes/content.php')['guides']) as $slug) $paths[] = 'guide.php?read=' . $slug;
foreach (array_keys(NEEDS) as $need) $paths[] = 'shop.php?need=' . $need;
foreach (array_keys(require __DIR__ . '/includes/recipes.php') as $slug) $paths[] = 'recipe.php?make=' . $slug;
foreach (products() as $p) $paths[] = 'product.php?herb=' . $p['slug'];
echo '<?xml version="1.0" encoding="UTF-8"?>', "\n", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', "\n";
foreach ($paths as $path) echo '  <url><loc>', e(site_url($path)), "</loc></url>\n";
echo '</urlset>';
