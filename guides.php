<?php
require __DIR__ . '/includes/functions.php';
$guides = (require __DIR__ . '/includes/content.php')['guides'];
$title = 'Guides';
$seo_title = 'Herb Guides: Hair Wash, Ubtan and Storage';
$about = 'Short, practical guides to herb powders. Choose between reetha, shikakai and amla, make ubtan at home, store powders well and check their quality.';
require __DIR__ . '/includes/header.php';
?>
<section class="shop-head"><h1>Guides</h1><p style="margin-top:1rem">Short, practical answers to the things people ask most about herb powders.</p></section>
<section class="guide-list"><?php foreach ($guides as $slug => $g) require __DIR__ . '/includes/guide-card.php' ?></section>
<?php require __DIR__ . '/includes/footer.php' ?>
