<?php /** @var array $r @var string $slug @var array $herbs */ $first = $herbs[$r['herbs'][0]] ?? null; ?>
<a class="recipe-card" href="recipe.php?make=<?= e($slug) ?>"<?= $first ? ' style="' . e(colours($first)) . '"' : '' ?>>
  <img src="assets/img/recipes/<?= e($slug) ?>.webp" alt="<?= e($r['name']) ?>" width="1024" height="1024" loading="lazy">
  <span><b><?= e($r['name']) ?></b><small><?= (int) $r['minutes'] ?> minutes, <?= e($r['makes']) ?></small></span>
</a>
