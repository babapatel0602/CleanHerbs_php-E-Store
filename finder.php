<?php
require __DIR__ . '/includes/functions.php';
// Each answer adds a point to the herbs that suit it. The herbs with the most points are shown.
$questions = [
    'for' => ['What is it for?', '#D3DAB4', ['hair' => 'Hair', 'skin' => 'Skin', 'daily' => 'Food and drinks']],
    'how' => ['How would you like to use it?', '#EBC9CC', ['mask' => 'As a pack or mask', 'wash' => 'As a wash', 'cook' => 'In food', 'drink' => 'In milk or tea']],
    'time' => ['How much time do you have?', '#EFD49B', ['quick' => 'Two minutes', 'some' => 'Ten to twenty minutes', 'long' => 'I can soak it overnight']],
];
$suits = [
    'moringa' => ['daily', 'cook', 'quick'], 'hibiscus' => ['hair', 'mask', 'drink', 'some'], 'amla' => ['hair', 'mask', 'cook', 'some', 'long'],
    'ashwagandha' => ['daily', 'drink', 'quick'], 'triphala' => ['daily', 'drink', 'quick', 'long'], 'reetha' => ['hair', 'wash', 'some', 'long'],
    'turmeric' => ['skin', 'daily', 'mask', 'cook', 'some', 'quick'], 'neem' => ['skin', 'mask', 'some'], 'shikakai' => ['hair', 'wash', 'quick', 'long'],
    'rose' => ['skin', 'mask', 'cook', 'quick', 'some'], 'tulsi' => ['daily', 'drink', 'some'], 'safed-musli' => ['daily', 'drink', 'quick'],
    'shatavari' => ['daily', 'drink', 'quick'], 'mulethi' => ['daily', 'skin', 'drink', 'mask', 'quick', 'some'], 'cinnamon' => ['daily', 'cook', 'drink', 'quick'], 'beetroot' => ['daily', 'cook', 'quick'],
    'methi' => ['daily', 'hair', 'cook', 'mask', 'some', 'long'], 'bhringraj' => ['hair', 'mask', 'some'], 'indigo' => ['hair', 'mask', 'some'], 'henna' => ['hair', 'mask', 'long'], 'brahmi' => ['hair', 'mask', 'some'],
    'manjistha' => ['skin', 'mask', 'some'], 'multani-mitti' => ['skin', 'mask', 'quick', 'some'], 'orange-peel' => ['skin', 'mask', 'quick'],
];
$picked = [];
foreach ($questions as $key => [, , $options]) if (isset($options[asked($key)])) $picked[$key] = asked($key);
$result = [];
if (isset($picked['for'])) {
    foreach (products() as $p) {
        $fits = $suits[$p['slug']] ?? [$p['need']];
        if (!in_array($picked['for'], $fits, true)) continue;
        $result[] = $p + ['points' => count(array_intersect($picked, $fits))];
    }
    usort($result, fn($a, $b) => $b['points'] <=> $a['points']);
    $result = array_slice($result, 0, 3);
}
$title = 'Herb finder';
$seo_title = 'Herb Finder: Which Powder Is Right for You?';
$about = 'Not sure which herb powder to buy? Answer three quick questions about what it is for, how you want to use it and your time, and get a short list.';
$page = $result ? 'shop' : 'finder-page';
require __DIR__ . '/includes/header.php';
if ($result): ?>
<section class="shop-head"><h1>Start with <?= e($result[0]['name']) ?></h1><p style="margin-top:1rem"><?= count($result) > 1 ? 'These herbs match your answers best, closest first.' : 'This herb matches your answers best.' ?> <a href="finder.php">Start again</a></p></section>
<section class="colour-card" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr))"><?php foreach ($result as $p) require __DIR__ . '/includes/product-card.php' ?></section>
<?php else: ?>
<form class="finder" data-finder>
  <div>
  <h1 class="sr">Herb finder</h1>
  <?php foreach ($questions as $key => [$question, $colour, $options]): ?>
  <fieldset data-field="<?= $colour ?>"><legend><?= $question ?></legend><div class="answers"><?php foreach ($options as $value => $label): ?><label><input type="radio" name="<?= $key ?>" value="<?= $value ?>"><span><?= $label ?></span></label><?php endforeach ?></div></fieldset>
  <?php endforeach ?>
  <div class="finder-foot"><button type="button" class="text" data-back hidden>Back</button><span data-step></span><noscript><button class="button">Show my herbs</button></noscript></div>
  </div>
  <ul class="finder-herbs" aria-hidden="true"><?php foreach (products() as $p): ?><li data-fits="<?= implode(' ', $suits[$p['slug']] ?? [$p['need']]) ?>" style="<?= e(colours($p)) ?>"><i></i><?= e($p['name']) ?></li><?php endforeach ?></ul>
</form>
<?php endif; require __DIR__ . '/includes/footer.php' ?>
