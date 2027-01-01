<?php
require __DIR__ . '/includes/functions.php';
$guides = (require __DIR__ . '/includes/content.php')['guides'];
$slug = asked('read');
$g = $guides[$slug] ?? null;
if (!$g) { http_response_code(404); require __DIR__ . '/404.php'; exit; }
$herbs = array_column(products(), null, 'slug');
$used = array_values(array_filter(array_map(fn($herb) => $herbs[$herb] ?? null, $g['herbs'])));
$title = $g['title'];
$seo_title = $g['seo_title'];
$about = $g['seo_text'];
$address = 'guide.php?read=' . $slug;
$picture = $g['image'];
if ($used) $vars = colours($used[0]);
$schema = ['@context' => 'https://schema.org', '@graph' => [
    ['@type' => 'Article', 'headline' => $g['title'], 'description' => $about, 'image' => site_url($picture), 'datePublished' => '2027-01-01', 'mainEntityOfPage' => site_url($address), 'author' => ['@type' => 'Organization', 'name' => 'Clean Herbs'], 'publisher' => ['@type' => 'Organization', 'name' => 'Clean Herbs', 'logo' => site_url('assets/img/icon.svg')]],
    crumbs_schema([['Guides', 'guides.php'], [$g['title'], null]]),
]];
require __DIR__ . '/includes/header.php';
?>
<article class="guide">
  <header><nav class="crumbs" aria-label="You are here"><a href="index.php">Home</a><a href="guides.php">Guides</a></nav><h1><?= e($g['title']) ?></h1><p class="lead"><?= e($g['intro']) ?></p></header>
  <img src="<?= e($g['image']) ?>" alt="<?= e($g['alt']) ?>" width="1344" height="756" fetchpriority="high">
  <div class="prose"><?php foreach ($g['sections'] as [$heading, $body]): ?><h2><?= e($heading) ?></h2><?php if (is_array($body)): $tag = preg_match('/^How to (apply|make)/', $heading) ? 'ol' : 'ul' ?><<?= $tag ?>><?php foreach ($body as $line): ?><li><?= e($line) ?></li><?php endforeach ?></<?= $tag ?>><?php else: ?><p><?= e($body) ?></p><?php endif; endforeach ?></div>
</article>
<?php if ($used): ?><section class="card-head"><h2>Herbs in this guide</h2></section><section class="colour-card"><?php foreach ($used as $p) require __DIR__ . '/includes/product-card.php' ?></section><?php endif ?>
<section class="card-head"><h2>More guides</h2><a class="link" href="guides.php">See all guides</a></section>
<section class="guide-list"><?php foreach (array_slice(array_diff_key($guides, [$slug => 1]), 0, 2) as $slug => $g) require __DIR__ . '/includes/guide-card.php' ?></section>
<?php require __DIR__ . '/includes/footer.php' ?>
