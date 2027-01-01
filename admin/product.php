<?php
require __DIR__ . '/start.php';
$id = (int) asked('id');
$p = $id ? run('SELECT * FROM products WHERE id = ?', [$id])->fetch() : null;
if ($id && !$p) { flash('That product does not exist.', 'bad'); go('products.php'); }
$p ??= ['name' => '', 'hindi' => '', 'latin' => '', 'part' => '', 'need' => 'daily', 'short_text' => '', 'description' => '', 'how_to_use' => '', 'care' => '', 'seo_title' => '', 'seo_text' => '', 'taste' => '', 'looks' => '', 'story' => '', 'uses' => '', 'faq' => '', 'image' => '', 'color_field' => '#D3DAB4', 'color_pigment' => '#5F8F1F', 'color_ink' => '#23380B', 'featured' => 0, 'active' => 1];
$sizes = $id ? run('SELECT grams, price, stock FROM product_sizes WHERE product_id = ?', [$id])->fetchAll(PDO::FETCH_UNIQUE) : [];
$errors = [];

/** Checks the picture, then draws it again as a clean WebP. This removes anything hidden in the file. */
function save_picture(array $file, string $slug): string
{
    if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] > 5 * 1024 * 1024) throw new DomainException('The picture must be 5 MB or smaller.');
    $info = @getimagesize($file['tmp_name']);
    $open = [IMAGETYPE_JPEG => 'imagecreatefromjpeg', IMAGETYPE_PNG => 'imagecreatefrompng', IMAGETYPE_WEBP => 'imagecreatefromwebp'][$info[2] ?? 0] ?? null;
    if (!$open || $info[0] * $info[1] > 25_000_000 || !($from = @$open($file['tmp_name']))) throw new DomainException('Please choose a JPG, PNG or WebP picture.');
    $side = min($info[0], $info[1]);
    $size = min($side, 1024);
    $to = imagecreatetruecolor($size, $size);
    imagefill($to, 0, 0, imagecolorallocate($to, 255, 255, 255));
    imagecopyresampled($to, $from, 0, 0, intdiv($info[0] - $side, 2), intdiv($info[1] - $side, 2), $size, $size, $side, $side);
    $name = $slug . '-' . bin2hex(random_bytes(4)) . '.webp';
    if (!imagewebp($to, __DIR__ . '/../assets/img/products/' . $name, 88)) throw new DomainException('The picture could not be saved.');
    return $name;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    foreach (['name' => 120, 'hindi' => 120, 'latin' => 160, 'part' => 80, 'short_text' => 200, 'description' => 2000, 'how_to_use' => 2000, 'care' => 2000, 'seo_title' => 70, 'seo_text' => 170, 'taste' => 120, 'looks' => 80, 'story' => 5000, 'uses' => 2000, 'faq' => 4000, 'need' => 10, 'color_field' => 7, 'color_pigment' => 7, 'color_ink' => 7] as $field => $max) $p[$field] = posted($field, $max);
    $p['featured'] = (int) isset($_POST['featured']);
    $p['active'] = (int) isset($_POST['active']);
    foreach (['name' => 'a name', 'short_text' => 'a short line', 'description' => 'a description', 'how_to_use' => 'how to use it'] as $field => $what) if ($p[$field] === '') $errors[] = "Enter $what.";
    if (!isset(NEEDS[$p['need']])) $errors[] = 'Choose a need.';
    foreach (['color_field', 'color_pigment', 'color_ink'] as $field) if (!preg_match('/^#[0-9a-f]{6}$/i', $p[$field])) $errors[] = 'Choose valid colours.';
    $sizes = [];
    foreach ([100, 250, 500] as $grams) {
        $price = is_string($_POST['price'][$grams] ?? null) ? trim($_POST['price'][$grams]) : '';
        if ($price === '') continue;
        $stock = is_string($_POST['stock'][$grams] ?? null) ? (int) $_POST['stock'][$grams] : 0;
        if (!is_numeric($price) || $price <= 0 || $price > 99999 || $stock < 0) $errors[] = "Check the price and stock for $grams g.";
        $sizes[$grams] = ['price' => $price, 'stock' => $stock];
    }
    if (!$sizes) $errors[] = 'Give a price for at least one pack size.';
    $slug = $p['slug'] ?? (trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($p['name'])), '-') ?: 'herb');
    if (!$id && run('SELECT 1 FROM products WHERE slug = ?', [$slug])->fetch()) $slug .= '-' . random_int(100, 999);
    if (!$errors && ($_FILES['picture']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
        try { $p['image'] = save_picture($_FILES['picture'], $slug); } catch (DomainException $problem) { $errors[] = $problem->getMessage(); }
    }
    if (!$errors) {
        $columns = ['name', 'hindi', 'latin', 'part', 'need', 'short_text', 'description', 'how_to_use', 'care', 'seo_title', 'seo_text', 'taste', 'looks', 'story', 'uses', 'faq', 'image', 'color_field', 'color_pigment', 'color_ink', 'featured', 'active'];
        $values = array_map(fn($column) => $p[$column], $columns);
        db()->beginTransaction();
        if ($id) run('UPDATE products SET ' . implode(' = ?, ', $columns) . ' = ? WHERE id = ?', [...$values, $id]);
        else { run('INSERT INTO products (' . implode(', ', $columns) . ', slug) VALUES (' . str_repeat('?, ', count($columns)) . '?)', [...$values, $slug]); $id = (int) db()->lastInsertId(); }
        foreach ([100, 250, 500] as $grams) {
            if (isset($sizes[$grams])) run('INSERT INTO product_sizes (product_id, grams, price, stock) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE price = VALUES(price), stock = VALUES(stock)', [$id, $grams, $sizes[$grams]['price'], $sizes[$grams]['stock']]);
            else run('DELETE FROM product_sizes WHERE product_id = ? AND grams = ?', [$id, $grams]);
        }
        db()->commit();
        flash($p['name'] . ' is saved.');
        go('products.php');
    }
}
admin_head($id ? 'Edit ' . $p['name'] : 'Add a product');
$text = fn(string $name, string $label, string $more = '') => '<label>' . $label . '<input name="' . $name . '" value="' . e($p[$name]) . '" ' . $more . '></label>';
$area = fn(string $name, string $label, int $rows = 3) => '<label>' . $label . '<textarea name="' . $name . '" rows="' . $rows . '">' . e($p[$name]) . '</textarea></label>';
?>
<p><a href="products.php">All products</a></p><h1><?= $id ? e($p['name']) : 'Add a product' ?></h1>
<?php foreach ($errors as $error): ?><p class="note bad" role="alert"><?= e($error) ?></p><?php endforeach ?>
<form method="post" enctype="multipart/form-data" class="form"><?= csrf_field() ?>
  <div class="two"><?= $text('name', 'Name', 'maxlength="120" required'), $text('hindi', 'Name in Hindi', 'maxlength="120" lang="hi"'), $text('latin', 'Plant name', 'maxlength="160"'), $text('part', 'Part used, such as leaf or root', 'maxlength="80"') ?></div>
  <label>Need<select name="need"><?php foreach (NEEDS as $key => $label): ?><option value="<?= $key ?>"<?= $key === $p['need'] ? ' selected' : '' ?>><?= $label ?></option><?php endforeach ?></select></label>
  <?= $text('short_text', 'Short line for the shop page', 'maxlength="200" required'), $area('description', 'Description'), $area('how_to_use', 'How to use it'), $area('care', 'Good to know, including who should avoid it') ?>
  <div class="two"><?= $text('taste', 'Taste and smell', 'maxlength="120"'), $text('looks', 'Colour, in words', 'maxlength="80"') ?></div>
  <?= $area('story', 'About this herb. Leave an empty line between paragraphs', 9), $area('uses', 'Ways to use it, one per line, like this: Dal: Stir in a teaspoon at the end', 5), $area('faq', 'Questions, one per line, like this: Can I cook it?|Yes, but add it near the end', 6) ?>
  <?= $text('seo_title', 'Title for Google, up to 60 letters', 'maxlength="70"'), $text('seo_text', 'Description for Google, 120 to 160 letters', 'maxlength="170"') ?>
  <fieldset><legend>Packs. Leave the price empty for a size you do not sell.</legend><table><thead><tr><th>Size</th><th>Price (₹)</th><th>Stock</th></tr></thead><tbody><?php foreach ([100, 250, 500] as $grams): ?><tr><td><?= size_label($grams) ?></td><td><input name="price[<?= $grams ?>]" type="number" step="0.01" min="1" value="<?= e($sizes[$grams]['price'] ?? '') ?>" aria-label="Price for <?= $grams ?> g"></td><td><input name="stock[<?= $grams ?>]" type="number" min="0" value="<?= e($sizes[$grams]['stock'] ?? 0) ?>" aria-label="Stock for <?= $grams ?> g"></td></tr><?php endforeach ?></tbody></table></fieldset>
  <div class="two"><div><label>Picture, square works best<input type="file" name="picture" accept="image/jpeg,image/png,image/webp"></label><?php if ($p['image']): ?><img class="preview" src="../<?= e(product_image($p)) ?>" alt="Current picture"><?php endif ?></div>
  <fieldset class="colours"><legend>Colours</legend><label><input type="color" name="color_field" value="<?= e($p['color_field']) ?>">Page background, same as the picture’s background</label><label><input type="color" name="color_pigment" value="<?= e($p['color_pigment']) ?>">Powder</label><label><input type="color" name="color_ink" value="<?= e($p['color_ink']) ?>">Text, dark</label></fieldset></div>
  <div class="checks"><label><input type="checkbox" name="active"<?= $p['active'] ? ' checked' : '' ?>>Show in the shop</label><label><input type="checkbox" name="featured"<?= $p['featured'] ? ' checked' : '' ?>>Show on the home page</label></div>
  <div><button class="button">Save product</button></div></form>
<?php admin_foot();
