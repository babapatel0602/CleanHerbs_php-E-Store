<?php
require_once __DIR__ . '/includes/functions.php';
http_response_code(404);
$title = 'Page not found';
require __DIR__ . '/includes/header.php';
?>
<section class="plain"><h1>That page is not here</h1><p>The herb may have been removed, or the link may be wrong.</p><p style="margin-top:2rem"><a class="button" href="shop.php">See all herbs</a></p></section>
<?php require __DIR__ . '/includes/footer.php' ?>
