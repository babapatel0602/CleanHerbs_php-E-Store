<?php
require __DIR__ . '/includes/functions.php';
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    [$name, $email, $body] = [posted('name', 100), posted('email', 190), posted('body', 1500)];
    if (posted('website') !== '') go('contact.php'); // hidden box that only bots fill in
    if ($name === '' || $body === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) $error = 'Please fill in your name, a valid email and a message.';
    elseif (too_many('message', 5, 60)) $error = 'You have sent several messages. Please try again in an hour.';
    else { run('INSERT INTO messages (name, email, body) VALUES (?, ?, ?)', [$name, $email, $body]); count_try('message'); flash('Your message is sent. Thank you.'); go('contact.php'); }
}
$title = 'Contact';
$seo_title = 'Contact Clean Herbs';
$about = 'Ask Clean Herbs about a herb, a recipe, an order or a larger pack. Send a message here, or check the questions page for quick answers first.';
require __DIR__ . '/includes/header.php';
?>
<section class="plain narrow"><h1>Contact</h1><p>Ask about a herb, an order or a larger pack. Include your order number if you have one.</p><p>Many answers are already on the <a href="questions.php">questions page</a>. For health questions, please speak to a doctor or pharmacist. Never send passwords or card details in a message.</p>
  <form method="post" class="form"><?= csrf_field() ?><?php if ($error): ?><p class="error" role="alert"><?= e($error) ?></p><?php endif ?>
    <label>Name<input name="name" value="<?= e(posted('name') ?: (user()['name'] ?? '')) ?>" autocomplete="name" required></label><label>Email<input name="email" type="email" value="<?= e(posted('email') ?: (user()['email'] ?? '')) ?>" autocomplete="email" required></label><label>Message<textarea name="body" rows="6" maxlength="1500" required><?= e(posted('body', 1500)) ?></textarea></label><label class="sr" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><button class="button">Send message</button></form></section>
<?php require __DIR__ . '/includes/footer.php' ?>
