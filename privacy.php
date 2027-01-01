<?php
require __DIR__ . '/includes/functions.php';
$title = 'Privacy';
$seo_title = 'Privacy: What This Shop Stores and Why';
$about = 'What Clean Herbs stores when you browse, order or send a message, how long it is kept, who can see it, and how to ask for it to be deleted.';
require __DIR__ . '/includes/header.php';
?>
<section class="plain prose"><h1>Privacy</h1>
  <p><b>This is a demo shop, so please use made-up details.</b> Here is exactly what the software stores.</p>
  <h2>When you browse</h2><p>One cookie, called “cleanherbs”. It remembers your cart, your wishlist, a PIN code you checked and whether you are logged in. It is deleted when you close the browser. If you choose the short list on a recipe, your own browser remembers that choice. There are no advertising cookies.</p>
  <?php if ($config['ga4_id'] !== ''): ?><p>This shop also uses Google Analytics to count visits, product views and sales. It does not receive your name, email, phone number or address.</p><?php endif ?>
  <h2>When you order</h2><p>Your name, email, phone number, address, and what you bought. They are used to send the order and to let you track it. Card details are never asked for and never stored.</p>
  <h2>When you create an account</h2><p>Your name, your email and a scrambled form of your password. Nobody can read the password itself, including the shop owner.</p>
  <h2>When you send a message or review</h2><p>Your message, name and email. Reviews show your name and the date. Your email is never shown.</p>
  <h2>To stop misuse</h2><p>Failed logins and repeated forms are counted under a scrambled code made from your internet address. The address itself is not stored. Old entries are cleared regularly.</p>
  <h2>Other companies</h2><p>The pictures and letter styles come from this site itself, not from other companies.<?php if ($config['ga4_id'] === ''): ?> No other company is told that you visited.<?php endif ?> Nothing is sold.</p>
  <h2>Seeing or deleting your details</h2><p>Your account page shows your orders. To have your details deleted, use the <a href="contact.php">contact page</a> from the same email address.</p></section>
<?php require __DIR__ . '/includes/footer.php' ?>
