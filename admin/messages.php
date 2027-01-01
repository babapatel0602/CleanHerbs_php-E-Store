<?php
require __DIR__ . '/start.php';
if ($_SERVER['REQUEST_METHOD'] === 'POST') { run('UPDATE messages SET done = 1 - done WHERE id = ?', [(int) posted('id')]); go('messages.php'); }
$list = run('SELECT * FROM messages ORDER BY done, id DESC LIMIT 100')->fetchAll();
admin_head('Messages');
?>
<h1>Messages</h1><?php if (!$list): ?><p class="soft">Messages from the contact page will show here.</p><?php endif ?>
<?php foreach ($list as $m): ?><article class="item<?= $m['done'] ? ' done' : '' ?>"><div><b><?= e($m['name']) ?></b>, <a href="mailto:<?= e($m['email']) ?>"><?= e($m['email']) ?></a><p><?= nl2br(e($m['body'])) ?></p><p class="soft"><?= date('j M Y, g:i a', strtotime($m['created_at'])) ?></p></div><form method="post"><?= csrf_field() ?><input type="hidden" name="id" value="<?= $m['id'] ?>"><button class="button outline"><?= $m['done'] ? 'Mark as open' : 'Mark as done' ?></button></form></article><?php endforeach; admin_foot();
