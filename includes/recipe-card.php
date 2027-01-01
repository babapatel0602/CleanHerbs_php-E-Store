<?php /** @var array $r @var string $slug @var array $herbs */ $first = $herbs[$r['herbs'][0]] ?? null; ?>
<a class="recipe-card" href="recipe.php?make=<?= e($slug) ?>"<?= $first ? ' style="' . e(colours($first)) . '"' : '' ?>>
  <?= picture('assets/img/recipes/' . $slug . '.webp', $r['name'], '(max-width: 820px) 50vw, 33vw') ?>
  <span><b><?= e($r['name']) ?></b><small><?= (int) $r['minutes'] ?> minutes, <?= e($r['makes']) ?></small></span>
</a>
