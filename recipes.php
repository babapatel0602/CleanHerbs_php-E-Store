<?php
require __DIR__ . '/includes/functions.php';
$recipes = require __DIR__ . '/includes/recipes.php';
$herbs = array_column(products(), null, 'slug');
$title = 'Recipes';
$about = 'Simple recipes with single herbs: ' . implode(', ', array_column($recipes, 'name')) . '.';
$page = 'shop';
require __DIR__ . '/includes/header.php';
?>
<section class="shop-head"><h1>Recipes</h1><p style="margin-top:1rem">Small, everyday ways to use one or two herbs.</p></section>
<section class="colour-card recipes"><?php foreach ($recipes as $slug => $r) require __DIR__ . '/includes/recipe-card.php' ?></section>
<?php require __DIR__ . '/includes/footer.php' ?>
