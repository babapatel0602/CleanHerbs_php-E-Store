<?php
require __DIR__ . '/includes/functions.php';
$groups = (require __DIR__ . '/includes/content.php')['questions'];
$title = 'Questions and answers';
$seo_title = 'Questions About Our Herb Powders and Orders';
$about = 'Answers about our herb powders: what is inside, how long a pouch lasts, which ones you can eat, who should be careful, and how orders work.';
$schema = faq_schema(array_merge(...array_values($groups)));
require __DIR__ . '/includes/header.php';
?>
<section class="plain"><h1>Questions and answers</h1>
  <?php foreach ($groups as $name => $faq): ?><div class="section"><h2><?= e($name) ?></h2><?php require __DIR__ . '/includes/faq-list.php' ?></div><?php endforeach ?>
  <p style="margin-top:2.5rem">Something else? <a href="contact.php">Send a message</a>.</p></section>
<?php require __DIR__ . '/includes/footer.php' ?>
