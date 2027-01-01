<?php
require __DIR__ . '/includes/functions.php';
if (user()) go('account.php');
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $email = posted('email', 190);
    $password = secret('password');
    if (login_blocked($email)) $error = 'Too many tries. Please wait 15 minutes.';
    else {
        $row = run('SELECT id, password FROM users WHERE email = ?', [$email])->fetch();
        // Check a dummy password too, so the reply takes as long when the email is unknown.
        $ok = password_verify($password, $row['password'] ?? '$2y$10$AbwR26R2S3hEslJSVcy4l.5/ER0gsh0JqbBGXHrQh1u08mBenjvXm');
        if ($row && $ok) {
            run('DELETE FROM login_attempts WHERE who = ?', [limit_key('login|' . strtolower($email))]);
            sign_in((int) $row['id']);
            $to = $_SESSION['after_login'] ?? 'account.php';
            unset($_SESSION['after_login']);
            go($to);
        }
        count_try('login|' . strtolower($email));
        count_try('login');
        $error = 'That email and password do not match.';
    }
}
$title = 'Log in';
require __DIR__ . '/includes/header.php';
?>
<section class="plain narrow"><h1>Log in</h1>
  <form method="post" class="form"><?= csrf_field() ?><?php if ($error): ?><p class="error" role="alert"><?= e($error) ?></p><?php endif ?>
    <label>Email<input name="email" type="email" value="<?= e(posted('email')) ?>" autocomplete="email" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button class="button">Log in</button></form>
  <p>New here? <a href="register.php">Create an account</a></p></section>
<?php require __DIR__ . '/includes/footer.php' ?>
