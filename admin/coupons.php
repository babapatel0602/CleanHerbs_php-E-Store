<?php
require __DIR__ . '/start.php';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $code = strtoupper(posted('code', 30));
    if (posted('do') === 'switch') run('UPDATE coupons SET active = 1 - active WHERE code = ?', [$code]);
    else {
        $kind = posted('kind') === 'flat' ? 'flat' : 'percent';
        $amount = (float) posted('amount'); $min = max(0, (float) posted('min_total'));
        if (!preg_match('/^[A-Z0-9]{3,30}$/', $code) || $amount <= 0 || ($kind === 'percent' && $amount > 90)) flash('Use 3 or more letters or numbers for the code. A percentage can be 90 at most.', 'bad');
        elseif (run('SELECT 1 FROM coupons WHERE code = ?', [$code])->fetch()) flash('That code already exists.', 'bad');
        else { run('INSERT INTO coupons (code, kind, amount, min_total) VALUES (?, ?, ?, ?)', [$code, $kind, $amount, $min]); flash($code . ' is ready to use.'); }
    }
    go('coupons.php');
}
$list = run('SELECT c.*, (SELECT COUNT(*) FROM orders o WHERE o.coupon = c.code) AS used FROM coupons c ORDER BY active DESC, code')->fetchAll();
admin_head('Discount codes');
?>
<h1>Discount codes</h1>
<div class="scroll"><table><thead><tr><th>Code</th><th>Takes off</th><th>Smallest cart</th><th>Used</th><th>On</th><th></th></tr></thead><tbody><?php foreach ($list as $c): ?><tr><td><b><?= e($c['code']) ?></b></td><td><?= $c['kind'] === 'percent' ? (float) $c['amount'] . '%' : money($c['amount']) ?></td><td><?= money($c['min_total']) ?></td><td><?= $c['used'] ?></td><td><?= $c['active'] ? 'Yes' : 'No' ?></td><td class="num"><form method="post"><?= csrf_field() ?><input type="hidden" name="do" value="switch"><input type="hidden" name="code" value="<?= e($c['code']) ?>"><button class="text"><?= $c['active'] ? 'Turn off' : 'Turn on' ?></button></form></td></tr><?php endforeach ?></tbody></table></div>
<section><h2>Add a code</h2><form method="post" class="form"><?= csrf_field() ?><div class="two"><label>Code<input name="code" maxlength="30" required></label><label>Type<select name="kind"><option value="percent">Percent off</option><option value="flat">Rupees off</option></select></label><label>Amount<input name="amount" type="number" step="0.01" min="1" required></label><label>Smallest cart total (₹)<input name="min_total" type="number" step="1" min="0" value="0"></label></div><div><button class="button">Add code</button></div></form></section>
<?php admin_foot();
