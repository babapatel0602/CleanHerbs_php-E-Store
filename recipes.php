<?php
require __DIR__ . '/includes/functions.php';
$recipes = require __DIR__ . '/includes/recipes.php';
$herbs = array_column(products(), null, 'slug');
$title = 'Recipes';
$seo_title = 'Easy Herb Recipes: Golden Milk, Roti and More';
$about = 'Six short recipes with herb powders: golden milk, hibiscus iced tea, moringa roti, rose lassi, tulsi kadha and a hibiscus hair mask, with exact amounts.';
$page = 'shop';
require __DIR__ . '/includes/header.php';
?>
<section class="shop-head"><h1>Recipes</h1><p class="intro">Small, everyday ways to use one or two herbs. Each recipe takes 30 minutes or less and uses things you probably have at home. Exact amounts are given, and one tap puts the herbs in your cart.</p></section>
<section class="colour-card recipes"><?php foreach ($recipes as $slug => $r) require __DIR__ . '/includes/recipe-card.php' ?></section>
<?php require __DIR__ . '/includes/footer.php' ?>
