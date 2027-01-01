<?php /** @var array $g @var string $slug */ ?>
<a class="guide-card" href="guide.php?read=<?= e($slug) ?>"><img src="<?= e($g['image']) ?>" alt="" width="1344" height="756" loading="lazy"><span><b><?= e($g['title']) ?></b><small><?= (int) $g['minutes'] ?> minute read</small></span></a>
