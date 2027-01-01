<?php
require __DIR__ . '/includes/functions.php';
$recipes = require __DIR__ . '/includes/recipes.php';
$slug = asked('make');
$r = $recipes[$slug] ?? null;
if (!$r) { http_response_code(404); require __DIR__ . '/404.php'; exit; }
$herbs = array_column(products(), null, 'slug');
$used = array_values(array_filter(array_map(fn($herb) => $herbs[$herb] ?? null, $r['herbs'])));
$title = $r['name'];
$seo_title = $r['seo_title'];
$about = $r['seo_text'];
$page = 'product';
if ($used) $vars = colours($used[0]);
$address = 'recipe.php?make=' . $slug;
$picture = 'assets/img/recipes/' . $slug . '.webp';
if ($r['food']) $schema = ['@context' => 'https://schema.org', '@type' => 'Recipe', 'name' => $r['name'], 'description' => $r['text'], 'image' => site_url($picture), 'totalTime' => 'PT' . $r['minutes'] . 'M', 'recipeYield' => $r['makes'],
    'recipeIngredient' => $r['need'], 'recipeInstructions' => array_map(fn($step) => ['@type' => 'HowToStep', 'text' => $step], $r['steps']), 'author' => ['@type' => 'Organization', 'name' => 'Clean Herbs']];
$price = array_sum(array_column($used, 'from_price'));
require __DIR__ . '/includes/header.php';
?>
<article class="pd">
  <div class="pd-image"><?= picture($picture, $r['name'], '(max-width: 820px) 100vw, 60vw', 'fetchpriority="high"') ?></div>
  <div class="pd-info">
    <nav class="crumbs" aria-label="You are here"><a href="index.php">Home</a><a href="recipes.php">Recipes</a></nav>
    <p class="pd-hindi" lang="hi"><?= e($r['hindi']) ?></p>
    <h1 class="recipe-title"><?= e($r['name']) ?></h1>
    <p class="pd-latin"><?= time_label($r['minutes']) ?>, <?= e($r['makes']) ?></p>
    <p class="pd-text"><?= e($r['text']) ?></p>
    <p class="recipe-more"><?= e($r['more']) ?></p>
    <h2 class="small">You need</h2>
    <ul class="ingredients"><?php foreach ($r['need'] as $need): ?><li><label><input type="checkbox"><span><?= e($need) ?></span></label></li><?php endforeach ?></ul>
    <?php if ($used): ?>
    <form method="post" action="api/cart.php" data-cart><?= csrf_field() ?><input type="hidden" name="do" value="bundle"><input type="hidden" name="set" value="<?= e($slug) ?>"><button class="button"><?= count($used) > 1 ? 'Add ' . (count($used) > 2 ? 'all ' . count($used) : 'both') . ' herbs' : 'Add ' . e(mb_strtolower($used[0]['name'])) ?>, <?= money($price) ?></button></form>
    <p style="margin-top:1rem">About the <?= count($used) > 1 ? 'herbs' : 'herb' ?>: <?php foreach ($used as $i => $p): ?><?= $i ? ', ' : '' ?><a href="product.php?herb=<?= e($p['slug']) ?>"><?= e($p['name']) ?></a><?php endforeach ?></p>
    <?php endif ?>
  </div>
</article>
<section class="mix" aria-labelledby="steps"<?= $used ? ' ' . mix_attributes($r['mix']['kind'], [mix_scene($r, $used[0])]) : '' ?>>
  <div class="mix-stage"><button type="button" class="mix-view" data-steps="short">Show short list</button></div>
  <div class="mix-words">
    <h2 id="steps">How to make it</h2>
    <button type="button" class="mix-view" data-steps="full" hidden>Show it in 3D</button>
    <ol class="mix-steps"><?php foreach ($r['steps'] as $step): ?><li><p><?= e($step) ?></p></li><?php endforeach ?></ol>
  </div>
</section>
<section class="after"><h2>Tips</h2><ul class="tips"><?php foreach ($r['tips'] as $tip): ?><li><?= e($tip) ?></li><?php endforeach ?></ul></section>
<section class="card-head"><h2>More recipes</h2><a class="link" href="recipes.php">See all recipes</a></section>
<section class="colour-card recipes"><?php foreach (array_slice(array_diff_key($recipes, [$slug => 1]), 0, 3) as $slug => $r) require __DIR__ . '/includes/recipe-card.php' ?></section>
<?php require __DIR__ . '/includes/footer.php' ?>
