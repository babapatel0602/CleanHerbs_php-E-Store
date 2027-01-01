<?php
require __DIR__ . '/includes/functions.php';
$recipes = require __DIR__ . '/includes/recipes.php';
$herbs = array_column(products(), null, 'slug');
$title = 'Recipes';
$seo_title = 'Easy Herb Recipes: Golden Milk, Roti and More';
$about = 'Fourteen recipes with herb powders, from golden milk, moringa roti and mulethi chai to henna paste and bhringraj hair oil. Exact amounts and clear steps.';
$page = 'shop';
require __DIR__ . '/includes/header.php';
?>
<section class="shop-head"><h1>Recipes</h1><p class="intro">Small, everyday ways to use one or two herbs. Most recipes take 30 minutes or less and use things you probably have at home. Exact amounts are given, and one tap puts the herbs in your cart. Open one and scroll to watch it being made.</p></section>
<section class="colour-card recipes"><?php foreach ($recipes as $slug => $r) require __DIR__ . '/includes/recipe-card.php' ?></section>
<?php require __DIR__ . '/includes/footer.php' ?>
