<?php
require __DIR__ . '/includes/functions.php';
if (user()) go('account.php');
$errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $name = posted('name', 100);
    $email = posted('email', 190);
    $password = secret('password');
    if ($name === '') $errors[] = 'Enter your name.';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Enter an email like name@example.com.';
    if (strlen($password) < 8) $errors[] = 'Use at least 8 characters for the password.';
    if (strlen($password) > 72) $errors[] = 'Use 72 characters or fewer for the password.';
    if (!$errors) {
        // The very first account becomes the shop's admin.
        $first = (int) run('SELECT COUNT(*) FROM users')->fetchColumn() === 0;
        try {
            run('INSERT INTO users (name, email, password, is_admin) VALUES (?, ?, ?, ?)', [$name, $email, password_hash($password, PASSWORD_DEFAULT), (int) $first]);
            sign_in((int) db()->lastInsertId());
            flash($first ? 'Your account is ready. It is the first one, so you are the admin.' : 'Welcome, ' . $name . '.');
            go($first ? 'admin/index.php' : 'account.php');
        } catch (PDOException $problem) {
            if ($problem->getCode() !== '23000') throw $problem;
            $errors[] = 'There is already an account with that email. Try logging in.';
        }
    }
}
$title = 'Create an account';
require __DIR__ . '/includes/header.php';
?>
<section class="plain narrow"><h1>Create an account</h1>
  <form method="post" class="form"><?= csrf_field() ?><?php foreach ($errors as $error): ?><p class="error" role="alert"><?= e($error) ?></p><?php endforeach ?>
    <label>Name<input name="name" value="<?= e(posted('name')) ?>" autocomplete="name" maxlength="100" required></label><label>Email<input name="email" type="email" value="<?= e(posted('email')) ?>" autocomplete="email" maxlength="190" required></label><label>Password, 8 characters or more<input name="password" type="password" autocomplete="new-password" minlength="8" maxlength="72" required></label><button class="button">Create account</button></form>
  <p>Have an account? <a href="login.php">Log in</a></p></section>
<?php require __DIR__ . '/includes/footer.php' ?>
